/**
 * SensorDisplay
 * Created by: Vidhan Chavda
 * 
 * Shows current sensor readings - position, velocity, orientation
 * Updates in real-time as you move around
 */

import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {magnitude3D, radToDeg} from '../utils/math';

const SensorDisplay = React.memo(({drState, slamState}) => {
  const formatNumber = (num, decimals = 2) => {
    if (num === null || num === undefined || isNaN(num) || !isFinite(num)) {
      return '0.00';
    }
    return Number(num).toFixed(decimals);
  };

  const formatAngle = (rad) => {
    return formatNumber(radToDeg(rad), 1) + '°';
  };

  return (
    <ScrollView 
      style={styles.container}
      horizontal
      showsHorizontalScrollIndicator={false}>
      {/* Dead Reckoning Display */}
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Dead Reckoning</Text>
        
        {drState ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Position:</Text>
              <Text style={styles.value}>
                ({formatNumber(drState.position.x)}, {formatNumber(drState.position.y)}, {formatNumber(drState.position.z)})
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.label}>Velocity:</Text>
              <Text style={styles.value}>
                {formatNumber(magnitude3D(drState.velocity))} m/s
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.label}>Orientation:</Text>
              <Text style={styles.value}>
                R:{formatAngle(drState.orientation.roll)} P:{formatAngle(drState.orientation.pitch)} Y:{formatAngle(drState.orientation.yaw)}
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.label}>Trajectory Points:</Text>
              <Text style={styles.value}>{drState.trajectory?.length || 0}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.noData}>No data</Text>
        )}
      </View>

      {/* SLAM Display */}
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>SLAM</Text>
        
        {slamState ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Position:</Text>
              <Text style={styles.value}>
                ({formatNumber(slamState.position.x)}, {formatNumber(slamState.position.y)}, {formatNumber(slamState.position.z)})
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.label}>Status:</Text>
              <Text style={styles.value}>Tracking</Text>
            </View>
          </>
        ) : (
          <Text style={styles.noData}>No data</Text>
        )}
      </View>
    </ScrollView>
  );
});

SensorDisplay.displayName = 'SensorDisplay';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  panel: {
    minWidth: 220,
    padding: 16,
    marginRight: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#667eea',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  label: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    color: '#1e293b',
    fontWeight: '700',
    flex: 2,
    textAlign: 'right',
    fontFamily: 'monospace',
  },
  noData: {
    fontSize: 13,
    color: '#94a3b8',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default SensorDisplay;

