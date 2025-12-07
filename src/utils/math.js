/**
 * Math Utilities
 * Created by: Vidhan Chavda
 * 
 * Basic math helpers - distance calculations, vector operations, angle conversions
 */

/**
 * Calculate distance between two 3D points
 */
export function distance3D(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dz = p2.z - p1.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Calculate distance between two 2D points
 */
export function distance2D(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate magnitude of a 3D vector
 */
export function magnitude3D(v) {
  if (!v || typeof v.x !== 'number' || typeof v.y !== 'number' || typeof v.z !== 'number') {
    return 0;
  }
  const mag = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
  return isNaN(mag) || !isFinite(mag) ? 0 : mag;
}

/**
 * Normalize a 3D vector
 */
export function normalize3D(v) {
  const mag = magnitude3D(v);
  if (mag === 0) return {x: 0, y: 0, z: 0};
  return {
    x: v.x / mag,
    y: v.y / mag,
    z: v.z / mag,
  };
}

/**
 * Dot product of two 3D vectors
 */
export function dotProduct3D(v1, v2) {
  return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
}

/**
 * Cross product of two 3D vectors
 */
export function crossProduct3D(v1, v2) {
  return {
    x: v1.y * v2.z - v1.z * v2.y,
    y: v1.z * v2.x - v1.x * v2.z,
    z: v1.x * v2.y - v1.y * v2.x,
  };
}

/**
 * Convert quaternion to Euler angles (ZYX order)
 */
export function quaternionToEuler(q) {
  const {w, x, y, z} = q;
  
  // Roll (x-axis rotation)
  const sinr_cosp = 2 * (w * x + y * z);
  const cosr_cosp = 1 - 2 * (x * x + y * y);
  const roll = Math.atan2(sinr_cosp, cosr_cosp);
  
  // Pitch (y-axis rotation)
  const sinp = 2 * (w * y - z * x);
  let pitch;
  if (Math.abs(sinp) >= 1) {
    pitch = Math.sign(sinp) * Math.PI / 2; // Use 90 degrees if out of range
  } else {
    pitch = Math.asin(sinp);
  }
  
  // Yaw (z-axis rotation)
  const siny_cosp = 2 * (w * z + x * y);
  const cosy_cosp = 1 - 2 * (y * y + z * z);
  const yaw = Math.atan2(siny_cosp, cosy_cosp);
  
  return {roll, pitch, yaw};
}

/**
 * Convert Euler angles to quaternion (ZYX order)
 */
export function eulerToQuaternion(euler) {
  const {roll, pitch, yaw} = euler;
  
  const cy = Math.cos(yaw * 0.5);
  const sy = Math.sin(yaw * 0.5);
  const cp = Math.cos(pitch * 0.5);
  const sp = Math.sin(pitch * 0.5);
  const cr = Math.cos(roll * 0.5);
  const sr = Math.sin(roll * 0.5);
  
  return {
    w: cr * cp * cy + sr * sp * sy,
    x: sr * cp * cy - cr * sp * sy,
    y: cr * sp * cy + sr * cp * sy,
    z: cr * cp * sy - sr * sp * cy,
  };
}

/**
 * Clamp value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation
 */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

/**
 * Convert radians to degrees
 */
export function radToDeg(rad) {
  if (typeof rad !== 'number' || isNaN(rad) || !isFinite(rad)) {
    return 0;
  }
  return rad * (180 / Math.PI);
}

/**
 * Convert degrees to radians
 */
export function degToRad(deg) {
  return deg * (Math.PI / 180);
}

