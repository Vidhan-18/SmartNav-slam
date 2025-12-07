/**
 * ControlPanel
 * Created by: Vidhan Chavda
 * 
 * Buttons to control tracking - calibrate, start, stop, reset
 * Pretty straightforward stuff
 */

import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';

const ControlPanel = React.memo(({
  isTracking,
  isCalibrating,
  onCalibrate,
  onStart,
  onStop,
  onReset,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.calibrateButton, (isTracking || isCalibrating) && styles.buttonDisabled]}
          activeOpacity={0.7}
          onPress={onCalibrate}
          disabled={isTracking || isCalibrating}>
          <LinearGradient
            colors={['#FF9800', '#F57C00']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.buttonGradient}>
            {isCalibrating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.buttonText}>⚙️ Calibrate</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {!isTracking ? (
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.7}
            onPress={onStart}>
            <LinearGradient
              colors={['#4CAF50', '#388E3C']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.buttonGradient}>
              <Text style={styles.buttonText}>▶️ Start</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.7}
            onPress={onStop}>
            <LinearGradient
              colors={['#f44336', '#d32f2f']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.buttonGradient}>
              <Text style={styles.buttonText}>⏹️ Stop</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, styles.resetButton, isTracking && styles.buttonDisabled]}
          activeOpacity={0.7}
          onPress={onReset}
          disabled={isTracking}>
          <View style={[styles.resetButtonContent, isTracking && styles.resetButtonDisabled]}>
            <Text style={[styles.buttonText, isTracking && styles.buttonTextDisabled]}>
              🔄 Reset
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {isTracking && (
        <View style={styles.statusContainer}>
          <View style={styles.statusIndicator}>
            <View style={styles.statusPulse} />
          </View>
          <Text style={styles.statusText}>Tracking Active</Text>
        </View>
      )}
    </View>
  );
});

ControlPanel.displayName = 'ControlPanel';

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginHorizontal: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    marginHorizontal: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calibrateButton: {
    // Gradient handled by LinearGradient
  },
  resetButton: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  resetButtonContent: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonDisabled: {
    opacity: 0.5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  buttonTextDisabled: {
    color: '#94a3b8',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusPulse: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    opacity: 0.6,
  },
  statusText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default ControlPanel;

