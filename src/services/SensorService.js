/**
 * SensorService
 * Created by: Vidhan Chavda
 * 
 * Manages all the sensor readings from the phone - accelerometer, gyroscope, magnetometer
 * Uses expo-sensors library to get raw sensor data at ~50Hz
 */

import {
  Accelerometer,
  Gyroscope,
  Magnetometer,
} from 'expo-sensors';
import { Platform } from 'react-native';

class SensorService {
  constructor() {
    this.accelerometerSubscription = null;
    this.gyroscopeSubscription = null;
    this.magnetometerSubscription = null;
    
    this.accelerometerData = {x: 0, y: 0, z: 0, timestamp: 0};
    this.gyroscopeData = {x: 0, y: 0, z: 0, timestamp: 0};
    this.magnetometerData = {x: 0, y: 0, z: 0, timestamp: 0};
    
    // Update interval in milliseconds
    // Balanced update rate for good responsiveness without excessive CPU usage
    this.updateInterval = 20; // 50Hz - good balance between responsiveness and performance
    
    this.listeners = [];
  }

  // Start reading sensors - check if they're available first
  async start() {
    try {
      // Check if sensors are available (iOS might ask for permission)
      let accelAvailable = false;
      try {
        accelAvailable = await Accelerometer.isAvailableAsync();
      } catch (error) {
        console.error('[SensorService] Error checking accelerometer:', error);
        throw new Error(`Failed to check accelerometer availability: ${error.message}`);
      }

      let gyroAvailable = false;
      try {
        gyroAvailable = await Gyroscope.isAvailableAsync();
      } catch (error) {
        console.error('[SensorService] Error checking gyroscope:', error);
        throw new Error(`Failed to check gyroscope availability: ${error.message}`);
      }

      let magAvailable = false;
      try {
        magAvailable = await Magnetometer.isAvailableAsync();
      } catch (error) {
        console.warn('[SensorService] Magnetometer check failed (optional):', error);
        magAvailable = false;
      }

      if (!accelAvailable || !gyroAvailable) {
        const errorMsg = `Required sensors not available.\n\n` +
          `Accelerometer: ${accelAvailable ? '✓ Available' : '✗ Not Available'}\n` +
          `Gyroscope: ${gyroAvailable ? '✓ Available' : '✗ Not Available'}\n\n` +
          `Please ensure:\n` +
          `- Your device has motion sensors (use a real device, not simulator)\n` +
          `- Permissions are granted (check device Settings > SmartNav)\n` +
          `- App has been rebuilt after adding sensor permissions`;
        throw new Error(errorMsg);
      }

      // Set update interval using the sensor's setUpdateInterval method
      try {
        Accelerometer.setUpdateInterval(this.updateInterval);
      } catch (error) {
        console.error('[SensorService] Error setting accelerometer interval:', error);
        // Don't throw - continue even if interval setting fails
      }

      try {
        Gyroscope.setUpdateInterval(this.updateInterval);
      } catch (error) {
        console.error('[SensorService] Error setting gyroscope interval:', error);
        // Don't throw - continue even if interval setting fails
      }

      if (magAvailable) {
        try {
          Magnetometer.setUpdateInterval(this.updateInterval);
          console.log('[SensorService] Magnetometer interval set to:', this.updateInterval, 'ms');
        } catch (error) {
          console.warn('[SensorService] Error setting magnetometer interval (optional):', error);
        }
      }

      // Subscribe to accelerometer
      try {
        this.accelerometerSubscription = Accelerometer.addListener((data) => {
          try {
            if (data && typeof data.x === 'number' && typeof data.y === 'number' && typeof data.z === 'number') {
              this.accelerometerData = {
                x: data.x,
                y: data.y,
                z: data.z,
                timestamp: Date.now()
              };
              // Only notify if we also have gyroscope data
              if (this.gyroscopeData && typeof this.gyroscopeData.x === 'number') {
                this.notifyListeners();
              }
            }
          } catch (error) {
            console.error('[SensorService] Error processing accelerometer data:', error);
          }
        });
      } catch (error) {
        console.error('[SensorService] Error subscribing to accelerometer:', error);
        throw new Error(`Failed to subscribe to accelerometer: ${error.message}`);
      }

      // Subscribe to gyroscope
      try {
        this.gyroscopeSubscription = Gyroscope.addListener((data) => {
          try {
            if (data && typeof data.x === 'number' && typeof data.y === 'number' && typeof data.z === 'number') {
              this.gyroscopeData = {
                x: data.x,
                y: data.y,
                z: data.z,
                timestamp: Date.now()
              };
              // Only notify if we also have accelerometer data
              if (this.accelerometerData && typeof this.accelerometerData.x === 'number') {
                this.notifyListeners();
              }
            }
          } catch (error) {
            console.error('[SensorService] Error processing gyroscope data:', error);
          }
        });
      } catch (error) {
        console.error('[SensorService] Error subscribing to gyroscope:', error);
        throw new Error(`Failed to subscribe to gyroscope: ${error.message}`);
      }

      // Subscribe to magnetometer (if available)
      if (magAvailable) {
        try {
          this.magnetometerSubscription = Magnetometer.addListener((data) => {
            try {
              if (data && typeof data.x === 'number' && typeof data.y === 'number' && typeof data.z === 'number') {
                this.magnetometerData = {
                  x: data.x,
                  y: data.y,
                  z: data.z,
                  timestamp: Date.now()
                };
              }
            } catch (error) {
              console.error('[SensorService] Error processing magnetometer data:', error);
            }
          });
        } catch (error) {
          console.warn('[SensorService] Error subscribing to magnetometer (optional):', error);
        }
      }

      // Wait for first readings to arrive
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('[SensorService] ✗ Error starting sensors:', error);
      console.error('[SensorService] Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      throw error;
    }
  }

  // Stop all sensor subscriptions
  stop() {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
    }
    if (this.gyroscopeSubscription) {
      this.gyroscopeSubscription.remove();
      this.gyroscopeSubscription = null;
    }
    if (this.magnetometerSubscription) {
      this.magnetometerSubscription.remove();
      this.magnetometerSubscription = null;
    }
  }

  // Get the latest sensor data we've collected
  getSensorData() {
    try {
      // Ensure we have valid data before returning
      if (!this.accelerometerData || !this.gyroscopeData) {
        return null;
      }

      if (typeof this.accelerometerData.x === 'undefined' || typeof this.gyroscopeData.x === 'undefined') {
        return null;
      }
      
      const result = {
        accelerometer: {
          x: this.accelerometerData.x || 0,
          y: this.accelerometerData.y || 0,
          z: this.accelerometerData.z || 0,
          timestamp: this.accelerometerData.timestamp || Date.now(),
        },
        gyroscope: {
          x: this.gyroscopeData.x || 0,
          y: this.gyroscopeData.y || 0,
          z: this.gyroscopeData.z || 0,
          timestamp: this.gyroscopeData.timestamp || Date.now(),
        },
        magnetometer: this.magnetometerData && typeof this.magnetometerData.x !== 'undefined' 
          ? {
              x: this.magnetometerData.x || 0,
              y: this.magnetometerData.y || 0,
              z: this.magnetometerData.z || 0,
              timestamp: this.magnetometerData.timestamp || Date.now(),
            }
          : {x: 0, y: 0, z: 0, timestamp: 0},
        timestamp: Date.now(),
      };
      
      return result;
    } catch (error) {
      console.error('[SensorService] ✗ Error in getSensorData:', error);
      console.error('[SensorService] Error details:', {
        message: error.message,
        stack: error.stack,
        accelerometerData: this.accelerometerData,
        gyroscopeData: this.gyroscopeData
      });
      return null;
    }
  }

  /**
   * Add listener for sensor updates
   */
  addListener(callback) {
    this.listeners.push(callback);
  }

  /**
   * Remove listener
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  /**
   * Notify all listeners of sensor update
   */
  notifyListeners() {
    try {
      const data = this.getSensorData();
      // Only notify if we have valid sensor data
      if (!data || !data.accelerometer || !data.gyroscope ||
          typeof data.accelerometer.x !== 'number' || typeof data.gyroscope.x !== 'number') {
        return;
      }
      
      this.listeners.forEach(listener => {
        try {
          if (listener && typeof listener === 'function') {
            listener(data);
          }
        } catch (error) {
          console.error('Error in sensor listener:', error);
        }
      });
    } catch (error) {
      console.error('Error in notifyListeners:', error);
    }
  }

  /**
   * Check if sensors are available
   */
  async checkAvailability() {
    try {
      const accelerometer = await Accelerometer.isAvailableAsync();
      const gyroscope = await Gyroscope.isAvailableAsync();
      const magnetometer = await Magnetometer.isAvailableAsync();
      
      return {
        accelerometer,
        gyroscope,
        magnetometer,
      };
    } catch (error) {
      console.error('Error checking sensor availability:', error);
      return {
        accelerometer: false,
        gyroscope: false,
        magnetometer: false,
      };
    }
  }
}

export default new SensorService();

