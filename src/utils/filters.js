/**
 * Filter Utilities
 * Created by: Vidhan Chavda
 * 
 * Various filters for cleaning up sensor data - complementary, low-pass, high-pass, etc.
 */

/**
 * Complementary Filter
 * Mixes gyro (high freq) and accel (low freq) data together
 * alpha controls how much to trust gyro vs accel
 */
export class ComplementaryFilter {
  constructor(alpha = 0.98) {
    this.alpha = alpha;
    this.lastValue = 0;
  }

  filter(gyroValue, accelValue) {
    // Validate inputs
    const isValidNumber = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);
    
    if (!isValidNumber(gyroValue)) {
      console.warn('[ComplementaryFilter] Invalid gyroValue:', gyroValue);
      gyroValue = 0;
    }
    
    if (!isValidNumber(accelValue)) {
      console.warn('[ComplementaryFilter] Invalid accelValue:', accelValue);
      accelValue = this.lastValue; // Use last value if accel is invalid
    }
    
    if (!isValidNumber(this.lastValue)) {
      console.warn('[ComplementaryFilter] Invalid lastValue, resetting');
      this.lastValue = 0;
    }
    
    // Complementary filter: alpha * gyro + (1 - alpha) * accel
    this.lastValue = this.alpha * (this.lastValue + gyroValue) + 
                     (1 - this.alpha) * accelValue;
    
    // Validate output
    if (!isValidNumber(this.lastValue)) {
      console.warn('[ComplementaryFilter] Filter produced invalid value, resetting');
      this.lastValue = accelValue || 0;
    }
    
    return this.lastValue;
  }

  reset() {
    this.lastValue = 0;
  }
}

/**
 * Low-Pass Filter
 * Smooths out high-frequency noise
 */
export class LowPassFilter {
  constructor(alpha = 0.8) {
    this.alpha = alpha;
    this.lastValue = 0;
  }

  filter(value) {
    this.lastValue = this.alpha * this.lastValue + (1 - this.alpha) * value;
    return this.lastValue;
  }

  reset() {
    this.lastValue = 0;
  }
}

/**
 * High-Pass Filter
 * Removes low-frequency drift
 */
export class HighPassFilter {
  constructor(alpha = 0.8) {
    this.alpha = alpha;
    this.lastValue = 0;
    this.lastInput = 0;
  }

  filter(value) {
    const filtered = this.alpha * (this.lastValue + value - this.lastInput);
    this.lastValue = filtered;
    this.lastInput = value;
    return filtered;
  }

  reset() {
    this.lastValue = 0;
    this.lastInput = 0;
  }
}

/**
 * Moving Average Filter
 * Simple moving average for smoothing
 */
export class MovingAverageFilter {
  constructor(windowSize = 10) {
    this.windowSize = windowSize;
    this.values = [];
  }

  filter(value) {
    this.values.push(value);
    if (this.values.length > this.windowSize) {
      this.values.shift();
    }
    
    const sum = this.values.reduce((a, b) => a + b, 0);
    return sum / this.values.length;
  }

  reset() {
    this.values = [];
  }
}

