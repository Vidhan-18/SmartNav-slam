/**
 * DeadReckoning Service
 * Created by: Vidhan Chavda
 * 
 * Handles dead reckoning using phone's IMU sensors (accelerometer, gyro, magnetometer)
 * Basically integrates acceleration twice to get position, but drift is a real pain
 * Uses complementary filter for orientation and ZUPT (zero velocity update) to reduce drift
 */

import SensorService from './SensorService';
import {ComplementaryFilter} from '../utils/filters';

class DeadReckoning {
  constructor() {
    // State variables
    this.position = {x: 0, y: 0, z: 0}; // Position in meters
    this.velocity = {x: 0, y: 0, z: 0}; // Velocity in m/s
    this.orientation = {roll: 0, pitch: 0, yaw: 0}; // Euler angles in radians
    this.quaternion = {w: 1, x: 0, y: 0, z: 0}; // Quaternion representation
    
    // Filter for orientation estimation
    this.orientationFilter = new ComplementaryFilter(0.98); // Alpha = 0.98
    
    // Initial state
    this.initialized = false;
    this.lastTimestamp = null;
    this.startTime = null;
    
    // Gravity vector (will be calibrated)
    this.gravity = {x: 0, y: 0, z: 9.81};
    
    // Trajectory history (limited to prevent memory issues)
    this.trajectory = [];
    this.maxTrajectoryPoints = 2000; // Limit trajectory to last 2000 points
    
    // Calibration
    this.accelBias = {x: 0, y: 0, z: 0};
    this.gyroBias = {x: 0, y: 0, z: 0};
    this.calibrated = false;
    
    // ZUPT (Zero Velocity Update) - detects when phone is still to stop drift
    this.stationaryThreshold = {
      accel: 0.2,      // if linear accel is less than this, probably not moving
      gyro: 0.03,      // if gyro is less than this, not rotating
      velocity: 0.03,  // if velocity is less than this, basically stopped
      accelMag: 0.3,   // check if total accel is close to gravity (means stationary)
    };
    this.stationaryCount = 0;
    this.stationaryRequired = 5; // need 5 readings in a row to confirm we're stationary
    this.isStationary = false;
    
    // Low-pass filter for linear acceleration
    this.lastLinearAccel = null;
  }

  // Start everything up - initialize sensors and get ready to track
  async initialize() {
    this.position = {x: 0, y: 0, z: 0};
    this.velocity = {x: 0, y: 0, z: 0};
    this.orientation = {roll: 0, pitch: 0, yaw: 0};
    this.quaternion = {w: 1, x: 0, y: 0, z: 0};
    this.trajectory = [];
    this.lastTimestamp = null;
    this.startTime = Date.now();
    
    // Start sensor service first
    try {
      await SensorService.start();
      
      // Add listener - it will handle missing data gracefully
      SensorService.addListener(this.update.bind(this));
      
      // Wait longer for sensors to start sending data (up to 1 second)
      let attempts = 0;
      const maxAttempts = 10;
      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100));
        const testData = SensorService.getSensorData();
        if (testData && testData.accelerometer && testData.gyroscope) {
          console.log('Sensors ready after', attempts + 1, 'attempts');
          this.initialized = true;
          return;
        }
        attempts++;
      }
      
      // If we get here, sensors might not be sending data yet, but we'll still initialize
      // The update function will handle missing data gracefully
      console.warn('Sensors started but no data received yet - will wait for first reading');
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize sensors:', error);
      this.initialized = false;
      throw new Error(`Failed to initialize sensors: ${error.message}`);
    }
  }

  // Calibrate sensors - keep phone still for 2 seconds to measure bias
  calibrate(duration = 2000) {
    return new Promise((resolve) => {
      const samples = [];
      const startTime = Date.now();
      
      const calibrationListener = (data) => {
        samples.push(data);
        
        if (Date.now() - startTime >= duration) {
          SensorService.removeListener(calibrationListener);
          
          // Calculate bias (mean of samples)
          const accelSum = {x: 0, y: 0, z: 0};
          const gyroSum = {x: 0, y: 0, z: 0};
          
          samples.forEach(sample => {
            accelSum.x += sample.accelerometer.x;
            accelSum.y += sample.accelerometer.y;
            accelSum.z += sample.accelerometer.z;
            gyroSum.x += sample.gyroscope.x;
            gyroSum.y += sample.gyroscope.y;
            gyroSum.z += sample.gyroscope.z;
          });
          
          const count = samples.length;
          this.accelBias = {
            x: accelSum.x / count,
            y: accelSum.y / count,
            z: (accelSum.z / count) - 9.81, // Remove gravity from Z
          };
          this.gyroBias = {
            x: gyroSum.x / count,
            y: gyroSum.y / count,
            z: gyroSum.z / count,
          };
          
          this.calibrated = true;
          resolve();
        }
      };
      
      SensorService.addListener(calibrationListener);
    });
  }

  // Main update loop - called every time we get new sensor data
  update(sensorData) {
    if (!this.initialized) {
      return;
    }
    
    // Check if sensor data is valid
    if (!sensorData || !sensorData.accelerometer || !sensorData.gyroscope) {
      return; // Skip if data is not ready
    }
    
    try {
      const {accelerometer, gyroscope, magnetometer, timestamp} = sensorData;
    
    // Calculate delta time
    const currentTime = timestamp || Date.now();
    const dt = this.lastTimestamp 
      ? (currentTime - this.lastTimestamp) / 1000.0 // Convert to seconds
      : 0;
    
    if (dt <= 0 || dt > 0.1) { // Skip invalid or too large time steps
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Validate sensor values before processing
    const isValidNumber = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);
    
    if (!isValidNumber(accelerometer.x) || !isValidNumber(accelerometer.y) || !isValidNumber(accelerometer.z) ||
        !isValidNumber(gyroscope.x) || !isValidNumber(gyroscope.y) || !isValidNumber(gyroscope.z)) {
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Remove bias from sensor readings
    // Scale up acceleration for better sensitivity to small movements
    const sensitivity = 1.5; // Increase sensitivity for room-scale movements
    const accel = {
      x: (accelerometer.x - this.accelBias.x) * sensitivity,
      y: (accelerometer.y - this.accelBias.y) * sensitivity,
      z: (accelerometer.z - this.accelBias.z) * sensitivity,
    };
    
    const gyro = {
      x: (gyroscope.x - this.gyroBias.x) * (Math.PI / 180), // Convert to rad/s
      y: (gyroscope.y - this.gyroBias.y) * (Math.PI / 180),
      z: (gyroscope.z - this.gyroBias.z) * (Math.PI / 180),
    };
    
    // Validate processed values
    if (!isValidNumber(accel.x) || !isValidNumber(accel.y) || !isValidNumber(accel.z) ||
        !isValidNumber(gyro.x) || !isValidNumber(gyro.y) || !isValidNumber(gyro.z)) {
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Update orientation using complementary filter
    this.updateOrientation(accel, gyro, magnetometer, dt);
    
    // Validate orientation values
    if (!isValidNumber(this.orientation.roll) || !isValidNumber(this.orientation.pitch) || !isValidNumber(this.orientation.yaw)) {
      this.orientation = {roll: 0, pitch: 0, yaw: 0};
      this.updateQuaternion();
    }
    
    // Transform acceleration to world frame FIRST (needed for proper stationary detection)
    const worldAccel = this.transformToWorldFrame(accel);
    
    // Validate world acceleration
    if (!isValidNumber(worldAccel.x) || !isValidNumber(worldAccel.y) || !isValidNumber(worldAccel.z)) {
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Calculate gravity vector and linear acceleration (remove gravity)
    const gravityMag = 9.81;
    const gravityWorld = {x: 0, y: 0, z: -gravityMag};
    const linearAccel = {
      x: worldAccel.x - gravityWorld.x,
      y: worldAccel.y - gravityWorld.y,
      z: worldAccel.z - gravityWorld.z,
    };
    
    // Zero Velocity Update (ZUPT) Detection
    // Check if device is stationary by examining:
    // 1. Linear acceleration magnitude (should be near zero when stationary, excluding gravity)
    // 2. Angular velocity magnitude (should be near zero when stationary)
    // 3. Current velocity magnitude (should be small when stationary)
    const linearAccelMag = Math.sqrt(linearAccel.x ** 2 + linearAccel.y ** 2 + linearAccel.z ** 2);
    const gyroMag = Math.sqrt(gyro.x ** 2 + gyro.y ** 2 + gyro.z ** 2);
    const velocityMag = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2 + this.velocity.z ** 2);
    
    // Also check if raw acceleration magnitude is close to gravity (additional check)
    const accelMag = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);
    const accelCloseToGravity = Math.abs(accelMag - gravityMag) < this.stationaryThreshold.accelMag;
    
    // Device is stationary if all conditions are met
    const isStationary = 
      linearAccelMag < this.stationaryThreshold.accel &&
      gyroMag < this.stationaryThreshold.gyro &&
      velocityMag < this.stationaryThreshold.velocity &&
      accelCloseToGravity;
    
    if (isStationary) {
      this.stationaryCount++;
      
      // If stationary for enough consecutive readings, apply ZUPT
      if (this.stationaryCount >= this.stationaryRequired) {
        this.isStationary = true;
        
        // Zero Velocity Update: reset velocity to zero immediately
        this.velocity.x = 0;
        this.velocity.y = 0;
        this.velocity.z = 0;
        
        // Also reset linear acceleration filter to prevent accumulation
        this.lastLinearAccel = {x: 0, y: 0, z: 0};
        
        // Position should NOT change when stationary - it's already locked
        // Just store trajectory point with current (locked) position
        this.lastTimestamp = currentTime;
        
        // Store trajectory point with zero velocity
        this.trajectory.push({
          position: {...this.position},
          velocity: {x: 0, y: 0, z: 0},
          orientation: {...this.orientation},
          timestamp: currentTime,
        });
        
        // Limit trajectory size
        if (this.trajectory.length > this.maxTrajectoryPoints) {
          this.trajectory = this.trajectory.slice(-this.maxTrajectoryPoints);
        }
        
        return; // Exit early - don't integrate anything when stationary
      } else {
        // Approaching stationary - apply very strong damping
        const veryStrongDamping = 0.80; // Very aggressive damping
        this.velocity.x *= veryStrongDamping;
        this.velocity.y *= veryStrongDamping;
        this.velocity.z *= veryStrongDamping;
      }
    } else {
      // Device is moving - reset stationary counter and state
      this.stationaryCount = 0;
      this.isStationary = false;
    }
    
    // Apply low-pass filter to linear acceleration to reduce noise
    // Use stronger filtering when stationary to reduce drift
    if (!this.lastLinearAccel) {
      this.lastLinearAccel = {x: 0, y: 0, z: 0};
    }
    const alpha = this.isStationary ? 0.9 : 0.75; // Stronger filtering when stationary
    const filteredLinearAccel = {
      x: alpha * this.lastLinearAccel.x + (1 - alpha) * linearAccel.x,
      y: alpha * this.lastLinearAccel.y + (1 - alpha) * linearAccel.y,
      z: alpha * this.lastLinearAccel.z + (1 - alpha) * linearAccel.z,
    };
    this.lastLinearAccel = filteredLinearAccel;
    
    // Validate linear acceleration
    if (!isValidNumber(filteredLinearAccel.x) || !isValidNumber(filteredLinearAccel.y) || !isValidNumber(filteredLinearAccel.z)) {
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Only integrate acceleration when NOT stationary
    if (!isStationary || this.stationaryCount < this.stationaryRequired) {
      // Integrate acceleration to get velocity (only when moving)
      this.velocity.x += filteredLinearAccel.x * dt;
      this.velocity.y += filteredLinearAccel.y * dt;
      this.velocity.z += filteredLinearAccel.z * dt;
      
      // Validate and clamp velocity to prevent explosion
      const maxVelocity = 10.0; // m/s
      this.velocity.x = Math.max(-maxVelocity, Math.min(maxVelocity, this.velocity.x));
      this.velocity.y = Math.max(-maxVelocity, Math.min(maxVelocity, this.velocity.y));
      this.velocity.z = Math.max(-maxVelocity, Math.min(maxVelocity, this.velocity.z));
      
      // Apply normal velocity damping to reduce drift
      const damping = 0.98; // Normal damping when moving
      this.velocity.x *= damping;
      this.velocity.y *= damping;
      this.velocity.z *= damping;
    }
    
    // Validate velocity after damping
    if (!isValidNumber(this.velocity.x) || !isValidNumber(this.velocity.y) || !isValidNumber(this.velocity.z)) {
      this.velocity = {x: 0, y: 0, z: 0};
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Integrate velocity to get position
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;
    
    // Validate position
    if (!isValidNumber(this.position.x) || !isValidNumber(this.position.y) || !isValidNumber(this.position.z)) {
      this.position = {x: 0, y: 0, z: 0};
      this.velocity = {x: 0, y: 0, z: 0};
      this.lastTimestamp = currentTime;
      return;
    }
    
    // Only store trajectory point if not stationary (stationary points already stored above)
    if (!this.isStationary) {
      // Store trajectory point (limit array size)
      this.trajectory.push({
        position: {...this.position},
        velocity: {...this.velocity},
        orientation: {...this.orientation},
        timestamp: currentTime,
      });
      
      // Limit trajectory size to prevent memory issues
      if (this.trajectory.length > this.maxTrajectoryPoints) {
        this.trajectory = this.trajectory.slice(-this.maxTrajectoryPoints);
      }
    }
    
    this.lastTimestamp = currentTime;
    } catch (error) {
      console.error('[DeadReckoning] ✗ Error in update method:', error);
      console.error('[DeadReckoning] Error details:', {
        message: error.message,
        stack: error.stack,
        sensorData: sensorData
      });
    }
  }

  /**
   * Update orientation using complementary filter
   */
  updateOrientation(accel, gyro, magnetometer, dt) {
    // Validate inputs
    const isValidNumber = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);
    
    if (!isValidNumber(accel.x) || !isValidNumber(accel.y) || !isValidNumber(accel.z) ||
        !isValidNumber(gyro.x) || !isValidNumber(gyro.y) || !isValidNumber(gyro.z)) {
      return;
    }
    
    // Estimate orientation from accelerometer (pitch and roll)
    const accelNorm = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);
    
    // Validate accelNorm
    if (!isValidNumber(accelNorm) || accelNorm === 0) {
      // If acceleration is invalid, rely only on gyro
      this.orientation.roll += gyro.x * dt;
      this.orientation.pitch += gyro.y * dt;
      this.orientation.yaw += gyro.z * dt;
    } else if (accelNorm > 0.05) {
      // Lower threshold to detect smaller movements for room-scale tracking
      const pitchAccel = Math.asin(Math.max(-1, Math.min(1, -accel.x / accelNorm))); // Clamp to valid range
      const rollAccel = Math.atan2(accel.y, accel.z);
      
      // Validate calculated angles
      if (!isValidNumber(pitchAccel) || !isValidNumber(rollAccel)) {
        // Fallback to gyro only
        this.orientation.roll += gyro.x * dt;
        this.orientation.pitch += gyro.y * dt;
        this.orientation.yaw += gyro.z * dt;
      } else {
        // Integrate gyroscope
        this.orientation.roll += gyro.x * dt;
        this.orientation.pitch += gyro.y * dt;
        this.orientation.yaw += gyro.z * dt;
        
        // Complementary filter: combine accel and gyro
        this.orientation.roll = this.orientationFilter.filter(
          this.orientation.roll,
          rollAccel
        );
        this.orientation.pitch = this.orientationFilter.filter(
          this.orientation.pitch,
          pitchAccel
        );
      }
    } else {
      // If acceleration is too small, rely only on gyro
      this.orientation.roll += gyro.x * dt;
      this.orientation.pitch += gyro.y * dt;
      this.orientation.yaw += gyro.z * dt;
    }
    
    // Clamp orientation angles to prevent overflow
    const maxAngle = Math.PI * 2; // 2π radians
    this.orientation.roll = ((this.orientation.roll % maxAngle) + maxAngle) % maxAngle;
    this.orientation.pitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.orientation.pitch)); // Clamp pitch
    this.orientation.yaw = ((this.orientation.yaw % maxAngle) + maxAngle) % maxAngle;
    
    // Use magnetometer for yaw correction (if available)
    if (magnetometer && isValidNumber(magnetometer.x) && isValidNumber(magnetometer.y) && Math.abs(magnetometer.x) > 0.1) {
      const magYaw = Math.atan2(magnetometer.y, magnetometer.x);
      if (isValidNumber(magYaw)) {
        this.orientation.yaw = this.orientationFilter.filter(
          this.orientation.yaw,
          magYaw
        );
      }
    }
    
    // Validate final orientation
    if (!isValidNumber(this.orientation.roll) || !isValidNumber(this.orientation.pitch) || !isValidNumber(this.orientation.yaw)) {
      this.orientation = {roll: 0, pitch: 0, yaw: 0};
    }
    
    // Update quaternion representation
    this.updateQuaternion();
  }

  /**
   * Update quaternion from Euler angles
   */
  updateQuaternion() {
    const {roll, pitch, yaw} = this.orientation;
    
    const cy = Math.cos(yaw * 0.5);
    const sy = Math.sin(yaw * 0.5);
    const cp = Math.cos(pitch * 0.5);
    const sp = Math.sin(pitch * 0.5);
    const cr = Math.cos(roll * 0.5);
    const sr = Math.sin(roll * 0.5);
    
    this.quaternion.w = cr * cp * cy + sr * sp * sy;
    this.quaternion.x = sr * cp * cy - cr * sp * sy;
    this.quaternion.y = cr * sp * cy + sr * cp * sy;
    this.quaternion.z = cr * cp * sy - sr * sp * cy;
  }

  /**
   * Transform acceleration from body frame to world frame
   */
  transformToWorldFrame(accel) {
    const {roll, pitch, yaw} = this.orientation;
    
    // Validate orientation values
    const isValidNumber = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);
    if (!isValidNumber(roll) || !isValidNumber(pitch) || !isValidNumber(yaw)) {
      return {x: accel.x, y: accel.y, z: accel.z}; // Return untransformed if invalid
    }
    
    // Rotation matrices
    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    
    // Rotation matrix (ZYX Euler order)
    const worldAccel = {
      x: (cosY * cosP) * accel.x + 
         (cosY * sinP * sinR - sinY * cosR) * accel.y + 
         (cosY * sinP * cosR + sinY * sinR) * accel.z,
      y: (sinY * cosP) * accel.x + 
         (sinY * sinP * sinR + cosY * cosR) * accel.y + 
         (sinY * sinP * cosR - cosY * sinR) * accel.z,
      z: (-sinP) * accel.x + 
         (cosP * sinR) * accel.y + 
         (cosP * cosR) * accel.z,
    };
    
    // Validate result
    if (!isValidNumber(worldAccel.x) || !isValidNumber(worldAccel.y) || !isValidNumber(worldAccel.z)) {
      return {x: accel.x, y: accel.y, z: accel.z}; // Return untransformed if invalid
    }
    
    return worldAccel;
  }

  /**
   * Reset dead reckoning state
   */
  reset() {
    this.position = {x: 0, y: 0, z: 0};
    this.velocity = {x: 0, y: 0, z: 0};
    this.orientation = {roll: 0, pitch: 0, yaw: 0};
    this.quaternion = {w: 1, x: 0, y: 0, z: 0};
    this.trajectory = [];
    this.lastTimestamp = null;
    this.initialized = false;
    this.stationaryCount = 0; // Reset ZUPT counter
    this.isStationary = false; // Reset stationary state
    this.lastLinearAccel = null; // Reset low-pass filter
  }

  /**
   * Stop dead reckoning
   */
  stop() {
    SensorService.removeListener(this.update.bind(this));
    SensorService.stop();
    this.initialized = false;
  }

  /**
   * Get current state
   */
  getState() {
    return {
      position: {...this.position},
      velocity: {...this.velocity},
      orientation: {...this.orientation},
      quaternion: {...this.quaternion},
      trajectory: [...this.trajectory],
    };
  }

  /**
   * Get trajectory
   */
  getTrajectory() {
    return this.trajectory.map(point => ({
      x: point.position.x,
      y: point.position.y,
      z: point.position.z,
      timestamp: point.timestamp,
    }));
  }
}

export default new DeadReckoning();

