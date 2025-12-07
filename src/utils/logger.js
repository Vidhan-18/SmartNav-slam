/**
 * Logger
 * Created by: Vidhan Chavda
 * 
 * Saves session data to JSON files - trajectories, sensor data, metrics
 * Also handles loading and deleting saved sessions
 */

import * as FileSystem from 'expo-file-system/legacy';
import {Platform} from 'react-native';
import {distance2D} from './math';

class Logger {
  constructor() {
    this.sessionData = null;
    this.logging = false;
  }

  /**
   * Start a new logging session
   */
  startSession(sessionName) {
    this.sessionData = {
      name: sessionName,
      startTime: Date.now(),
      drTrajectory: [],
      slamTrajectory: [],
      sensorData: [],
      metadata: {
        platform: Platform.OS,
        timestamp: new Date().toISOString(),
      },
    };
    this.logging = true;
  }

  /**
   * Log DR trajectory point
   */
  logDRPoint(point) {
    if (!this.logging || !this.sessionData) return;
    this.sessionData.drTrajectory.push({
      ...point,
      timestamp: point.timestamp || Date.now(),
    });
  }

  /**
   * Log SLAM trajectory point
   */
  logSLAMPoint(point) {
    if (!this.logging || !this.sessionData) return;
    
    // Extract position from point (handle both {position: {x,y,z}} and {x,y,z} formats)
    const position = point.position || point;
    const x = position.x || 0;
    const y = position.y || 0;
    const z = position.z || 0;
    
    // Store in consistent format: {x, y, z, timestamp}
    this.sessionData.slamTrajectory.push({
      x: x,
      y: y,
      z: z,
      timestamp: point.timestamp || Date.now(),
    });
  }

  /**
   * Log sensor data
   */
  logSensorData(data) {
    if (!this.logging || !this.sessionData) return;
    // Sample sensor data (don't log every reading to save space)
    if (Math.random() < 0.1) { // Log 10% of readings
      this.sessionData.sensorData.push({
        ...data,
        timestamp: data.timestamp || Date.now(),
      });
    }
  }

  /**
   * Stop logging and finalize session
   * Calculates and stores distance and drift metrics
   */
  stopSession() {
    if (!this.sessionData) return;
    
    this.sessionData.endTime = Date.now();
    this.sessionData.duration = this.sessionData.endTime - this.sessionData.startTime;
    
    // Calculate distance and drift metrics
    const metrics = this.calculateMetrics();
    this.sessionData.metrics = metrics;
    
    this.logging = false;
    
    return this.sessionData;
  }

  /**
   * Calculate distance and drift metrics from trajectory data
   */
  calculateMetrics() {
    const {drTrajectory, slamTrajectory} = this.sessionData;
    
    const metrics = {
      drDistance: 0,
      slamDistance: 0,
      drDrift: 0,
      slamDrift: 0,
      drPoints: drTrajectory?.length || 0,
      slamPoints: slamTrajectory?.length || 0,
    };

    // Calculate DR total distance
    if (drTrajectory && drTrajectory.length > 1) {
      for (let i = 1; i < drTrajectory.length; i++) {
        const prev = drTrajectory[i - 1];
        const curr = drTrajectory[i];
        
        const prevX = prev.x || prev.position?.x || 0;
        const prevY = prev.y || prev.position?.y || 0;
        const currX = curr.x || curr.position?.x || 0;
        const currY = curr.y || curr.position?.y || 0;
        
        metrics.drDistance += distance2D(
          {x: prevX, y: prevY},
          {x: currX, y: currY}
        );
      }

      // Calculate DR drift (start to end distance)
      const drStart = {
        x: drTrajectory[0].x || drTrajectory[0].position?.x || 0,
        y: drTrajectory[0].y || drTrajectory[0].position?.y || 0,
      };
      const drEnd = {
        x: drTrajectory[drTrajectory.length - 1].x || 
           drTrajectory[drTrajectory.length - 1].position?.x || 0,
        y: drTrajectory[drTrajectory.length - 1].y || 
           drTrajectory[drTrajectory.length - 1].position?.y || 0,
      };
      metrics.drDrift = distance2D(drStart, drEnd);
    }

    // Calculate SLAM total distance
    if (slamTrajectory && slamTrajectory.length > 1) {
      for (let i = 1; i < slamTrajectory.length; i++) {
        const prev = slamTrajectory[i - 1];
        const curr = slamTrajectory[i];
        
        // Handle both formats: {x, y, z} and {position: {x, y, z}}
        const prevX = prev.x || prev.position?.x || 0;
        const prevY = prev.y || prev.position?.y || 0;
        const currX = curr.x || curr.position?.x || 0;
        const currY = curr.y || curr.position?.y || 0;
        
        metrics.slamDistance += distance2D(
          {x: prevX, y: prevY},
          {x: currX, y: currY}
        );
      }

      // Calculate SLAM drift (start to end distance)
      const first = slamTrajectory[0];
      const last = slamTrajectory[slamTrajectory.length - 1];
      
      const slamStart = {
        x: first.x || first.position?.x || 0,
        y: first.y || first.position?.y || 0,
      };
      const slamEnd = {
        x: last.x || last.position?.x || 0,
        y: last.y || last.position?.y || 0,
      };
      metrics.slamDrift = distance2D(slamStart, slamEnd);
    }

    // Round to 2 decimal places
    metrics.drDistance = parseFloat(metrics.drDistance.toFixed(2));
    metrics.slamDistance = parseFloat(metrics.slamDistance.toFixed(2));
    metrics.drDrift = parseFloat(metrics.drDrift.toFixed(2));
    metrics.slamDrift = parseFloat(metrics.slamDrift.toFixed(2));

    return metrics;
  }

  /**
   * Save session to file
   */
  async saveSession() {
    if (!this.sessionData) {
      throw new Error('No session data to save');
    }

    // Create filename with date and time: YYYY-MM-DD_HH-MM-SS.json
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const fileName = `session_${year}-${month}-${day}_${hours}-${minutes}-${seconds}.json`;
    const filePath = `${FileSystem.documentDirectory}${fileName}`;
    
    try {
      // Use the new API: writeAsStringAsync with just path and content (encoding is optional)
      const content = JSON.stringify(this.sessionData, null, 2);
      await FileSystem.writeAsStringAsync(filePath, content);
      console.log('[Logger] Session saved to:', filePath);
      return filePath;
    } catch (error) {
      console.error('[Logger] Error saving session:', error);
      console.error('[Logger] Error details:', {
        message: error.message,
        stack: error.stack,
        filePath: filePath
      });
      throw error;
    }
  }

  /**
   * Load session from file
   */
  async loadSession(filePath) {
    try {
      // Check if file exists first
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        throw new Error(`File does not exist: ${filePath}`);
      }
      
      // Use the new API: readAsStringAsync with just path (encoding defaults to utf8)
      const content = await FileSystem.readAsStringAsync(filePath);
      
      if (!content || content.trim().length === 0) {
        throw new Error('File is empty');
      }
      
      const parsedData = JSON.parse(content);
      
      // Validate that it's a valid session object
      if (!parsedData || typeof parsedData !== 'object') {
        throw new Error('Invalid session data format');
      }
      
      // Store in sessionData for backward compatibility
      this.sessionData = parsedData;
      
      console.log('[Logger] Session loaded from:', filePath);
      console.log('[Logger] Session data:', {
        name: parsedData.name,
        drTrajectoryLength: parsedData.drTrajectory?.length || 0,
        slamTrajectoryLength: parsedData.slamTrajectory?.length || 0,
        hasMetrics: !!parsedData.metrics
      });
      
      return parsedData;
    } catch (error) {
      console.error('[Logger] Error loading session:', error);
      console.error('[Logger] Error details:', {
        message: error.message,
        stack: error.stack,
        filePath: filePath
      });
      throw error;
    }
  }

  /**
   * List all saved sessions
   */
  async listSessions() {
    try {
      const files = await FileSystem.readDirectoryAsync(FileSystem.documentDirectory);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      const sessions = await Promise.all(
        jsonFiles.map(async (fileName) => {
          const filePath = `${FileSystem.documentDirectory}${fileName}`;
          const fileInfo = await FileSystem.getInfoAsync(filePath);
          return {
            name: fileName,
            path: filePath,
            size: fileInfo.size || 0,
            mtime: fileInfo.modificationTime || Date.now(),
          };
        })
      );
      
      return sessions;
    } catch (error) {
      console.error('Error listing sessions:', error);
      return [];
    }
  }

  /**
   * Delete session file
   */
  async deleteSession(filePath) {
    try {
      await FileSystem.deleteAsync(filePath, { idempotent: true });
      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    }
  }

  /**
   * Get current session data
   */
  getSessionData() {
    return this.sessionData;
  }

  /**
   * Clear current session
   */
  clearSession() {
    this.sessionData = null;
    this.logging = false;
  }
}

export default new Logger();

