/**
 * TrackingScreen
 * Created by: Vidhan Chavda
 * 
 * Main tracking screen - shows real-time trajectory and sensor data
 * Handles starting/stopping sessions and displaying live updates
 */

import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import TrajectoryView from '../components/TrajectoryView';
import SensorDisplay from '../components/SensorDisplay';
import ControlPanel from '../components/ControlPanel';
import DeadReckoning from '../services/DeadReckoning';
import SLAMService from '../services/SLAMService';
import Logger from '../utils/logger';

const TrackingScreen = ({navigation}) => {
  const [isTracking, setIsTracking] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [drState, setDRState] = useState(null);
  const [slamState, setSlamState] = useState(null);
  const [sessionName, setSessionName] = useState('');

  const drUpdateInterval = useRef(null);
  const slamUpdateInterval = useRef(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (drUpdateInterval.current) {
        clearInterval(drUpdateInterval.current);
      }
      if (slamUpdateInterval.current) {
        clearInterval(slamUpdateInterval.current);
      }
      DeadReckoning.stop();
      SLAMService.stop();
    };
  }, []);

  /**
   * Start calibration
   */
  const startCalibration = async () => {
    setIsCalibrating(true);
    try {
      // First ensure sensors are initialized
      if (!DeadReckoning.initialized) {
        await DeadReckoning.initialize();
      }
      await DeadReckoning.calibrate(2000); // 2 second calibration
      Alert.alert('Success', 'Calibration complete! Keep device still during calibration.');
    } catch (error) {
      Alert.alert(
        'Calibration Error', 
        `Calibration failed: ${error.message}\n\nMake sure:\n- Device has motion sensors\n- Permissions are granted\n- Device is kept still during calibration`
      );
    } finally {
      setIsCalibrating(false);
    }
  };

  /**
   * Start tracking session
   */
  const startTracking = async () => {
    try {
      // Generate session name with date and time
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const name = `session_${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
      setSessionName(name);
      
      // Initialize services with better error handling
      try {
        await DeadReckoning.initialize();
      } catch (error) {
        Alert.alert(
          'Sensor Error',
          `Failed to initialize sensors: ${error.message}\n\nMake sure your device has accelerometer and gyroscope sensors.`,
          [{text: 'OK'}]
        );
        return;
      }
      
      try {
        await SLAMService.initialize();
      } catch (error) {
        console.warn('SLAM initialization failed (using mock):', error);
        // Continue with mock SLAM
      }
      
      // Start logging
      Logger.startSession(name);
      
      // Start tracking
      try {
        await SLAMService.start();
      } catch (error) {
        console.warn('SLAM start failed (using mock):', error);
        // Continue with mock SLAM
      }
      
      // Set up update intervals - optimized for performance
      drUpdateInterval.current = setInterval(() => {
        const state = DeadReckoning.getState();
        setDRState(state);
        Logger.logDRPoint({
          position: state.position,
          velocity: state.velocity,
          orientation: state.orientation,
        });
      }, 100); // Update every 100ms (10Hz) - good balance between smoothness and performance
      
      slamUpdateInterval.current = setInterval(() => {
        const pose = SLAMService.getPose();
        setSlamState(pose);
        Logger.logSLAMPoint({
          position: pose.position,
          orientation: pose.orientation,
        });
      }, 100); // Update every 100ms (10Hz) - good balance between smoothness and performance
      
      setIsTracking(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start tracking: ' + error.message);
    }
  };

  /**
   * Stop tracking session
   */
  const stopTracking = async () => {
    setIsTracking(false);
    
    // Clear intervals
    if (drUpdateInterval.current) {
      clearInterval(drUpdateInterval.current);
      drUpdateInterval.current = null;
    }
    if (slamUpdateInterval.current) {
      clearInterval(slamUpdateInterval.current);
      slamUpdateInterval.current = null;
    }
    
    // Stop services
    DeadReckoning.stop();
    SLAMService.stop();
    
    // Finalize and save session
    const sessionData = Logger.stopSession();
    if (sessionData) {
      try {
        const filePath = await Logger.saveSession();
        Alert.alert(
          'Session Saved',
          `Session saved to: ${filePath}`,
          [
            {
              text: 'View Analysis',
              onPress: () => navigation.navigate('Analysis'),
            },
            {text: 'OK'},
          ]
        );
      } catch (error) {
        Alert.alert('Error', 'Failed to save session: ' + error.message);
      }
    }
  };

  /**
   * Reset tracking
   */
  const resetTracking = () => {
    DeadReckoning.reset();
    SLAMService.reset();
    setDRState(null);
    setSlamState(null);
  };

  return (
    <View style={styles.container}>
      {/* Trajectory Visualization */}
      <View style={styles.visualizationContainer}>
        <TrajectoryView
          drTrajectory={drState?.trajectory || []}
          slamTrajectory={SLAMService.getTrajectory()}
        />
      </View>

      {/* Sensor Display */}
      <View style={styles.sensorContainer}>
        <SensorDisplay
          drState={drState}
          slamState={slamState}
        />
      </View>

      {/* Control Panel */}
      <View style={styles.controlContainer}>
        <ControlPanel
          isTracking={isTracking}
          isCalibrating={isCalibrating}
          onCalibrate={startCalibration}
          onStart={startTracking}
          onStop={stopTracking}
          onReset={resetTracking}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  visualizationContainer: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 20,
    shadowColor: '#667eea',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  sensorContainer: {
    height: 140,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  controlContainer: {
    marginBottom: 12,
  },
});

export default TrackingScreen;

