/**
 * AnalysisScreen
 * Created by: Vidhan Chavda
 * 
 * Shows saved sessions and lets you analyze them - view trajectories, 
 * compare distances, check drift, etc.
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import TrajectoryView from '../components/TrajectoryView';
import Logger from '../utils/logger';
import {distance2D} from '../utils/math';

const AnalysisScreen = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    loadSessions();
  }, []);

  /**
   * Load all saved sessions
   */
  const loadSessions = async () => {
    const sessionList = await Logger.listSessions();
    setSessions(sessionList);
  };

  /**
   * Load and analyze a session
   */
  const loadSession = async (filePath) => {
    try {
      const sessionData = await Logger.loadSession(filePath);
      
      // Ensure path is included in session data
      const sessionWithPath = {
        ...sessionData,
        path: filePath,
      };
      
      setSelectedSession(sessionWithPath);
      
      // Perform analysis
      const analysisData = analyzeSession(sessionWithPath);
      
      if (!analysisData) {
        Alert.alert(
          'No Data',
          'This session does not contain trajectory data. It may be empty or corrupted.'
        );
        setAnalysis(null);
        return;
      }
      
      setAnalysis(analysisData);
    } catch (error) {
      console.error('Error loading session:', error);
      Alert.alert(
        'Error', 
        `Failed to load session: ${error.message}\n\nPlease check if the file exists and is valid.`
      );
      setSelectedSession(null);
      setAnalysis(null);
    }
  };

  /**
   * Analyze session data
   * Uses saved metrics if available, otherwise calculates them
   */
  const analyzeSession = (sessionData) => {
    if (!sessionData) {
      return null;
    }
    
    const {drTrajectory, slamTrajectory, metrics} = sessionData;
    
    // If metrics are already saved, use them
    if (metrics) {
      return {
        drDistance: (metrics.drDistance || 0).toFixed(2),
        slamDistance: (metrics.slamDistance || 0).toFixed(2),
        drDrift: (metrics.drDrift || 0).toFixed(2),
        slamDrift: (metrics.slamDrift || 0).toFixed(2),
        drPoints: metrics.drPoints || drTrajectory?.length || 0,
        slamPoints: metrics.slamPoints || slamTrajectory?.length || 0,
        duration: sessionData.duration ? (sessionData.duration / 1000).toFixed(1) : '0.0', // seconds
      };
    }

    // Otherwise, calculate metrics (backward compatibility with old sessions)
    // Check if we have at least one trajectory
    const hasDRTrajectory = drTrajectory && Array.isArray(drTrajectory) && drTrajectory.length > 0;
    const hasSLAMTrajectory = slamTrajectory && Array.isArray(slamTrajectory) && slamTrajectory.length > 0;
    
    if (!hasDRTrajectory && !hasSLAMTrajectory) {
      return null;
    }

    // Calculate total distance for each trajectory
    let drDistance = 0;
    let drDrift = 0;
    if (hasDRTrajectory && drTrajectory.length > 1) {
      for (let i = 1; i < drTrajectory.length; i++) {
        const prev = drTrajectory[i - 1];
        const curr = drTrajectory[i];
        
        const prevX = prev.x || prev.position?.x || 0;
        const prevY = prev.y || prev.position?.y || 0;
        const currX = curr.x || curr.position?.x || 0;
        const currY = curr.y || curr.position?.y || 0;
        
        drDistance += distance2D(
          {x: prevX, y: prevY},
          {x: currX, y: currY}
        );
      }

      // Calculate drift (end-to-end distance)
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
      drDrift = distance2D(drStart, drEnd);
    }

    let slamDistance = 0;
    let slamDrift = 0;
    if (hasSLAMTrajectory && slamTrajectory.length > 1) {
      for (let i = 1; i < slamTrajectory.length; i++) {
        const prev = slamTrajectory[i - 1];
        const curr = slamTrajectory[i];
        
        // Handle both formats: {x, y, z} and {position: {x, y, z}}
        const prevX = prev.x || prev.position?.x || 0;
        const prevY = prev.y || prev.position?.y || 0;
        const currX = curr.x || curr.position?.x || 0;
        const currY = curr.y || curr.position?.y || 0;
        
        slamDistance += distance2D(
          {x: prevX, y: prevY},
          {x: currX, y: currY}
        );
      }

      // Calculate drift (end-to-end distance)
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
      slamDrift = distance2D(slamStart, slamEnd);
    }

    return {
      drDistance: drDistance.toFixed(2),
      slamDistance: slamDistance.toFixed(2),
      drDrift: drDrift.toFixed(2),
      slamDrift: slamDrift.toFixed(2),
      drPoints: drTrajectory?.length || 0,
      slamPoints: slamTrajectory?.length || 0,
      duration: sessionData.duration ? (sessionData.duration / 1000).toFixed(1) : '0.0', // seconds
    };
  };

  /**
   * Delete a session
   */
  const deleteSession = async (filePath) => {
    Alert.alert(
      'Delete Session',
      'Are you sure you want to delete this session?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await Logger.deleteSession(filePath);
            loadSessions();
            if (selectedSession && selectedSession.path === filePath) {
              setSelectedSession(null);
              setAnalysis(null);
            }
          },
        },
      ]
    );
  };

  const renderSessionItem = ({item}) => (
    <TouchableOpacity
      style={styles.sessionItem}
      onPress={() => loadSession(item.path)}>
      <View style={styles.sessionInfo}>
        <Text style={styles.sessionName}>{item.name}</Text>
        <Text style={styles.sessionMeta}>
          Size: {(item.size / 1024).toFixed(2)} KB
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteSession(item.path)}>
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Session List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Sessions</Text>
          {sessions.length === 0 ? (
            <Text style={styles.emptyText}>No sessions found</Text>
          ) : (
            <FlatList
              data={sessions}
              renderItem={renderSessionItem}
              keyExtractor={item => item.path}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Selected Session Analysis */}
        {selectedSession && (
          <View style={styles.section}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sectionTitle}>Session Analysis</Text>
              <Text style={styles.sessionFileName}>{selectedSession.name || 'Unknown Session'}</Text>
            </View>
            
            {analysis ? (
              <>
                {/* Trajectory Visualization */}
                <View style={styles.visualizationContainer}>
                  <TrajectoryView
                    drTrajectory={selectedSession.drTrajectory || []}
                    slamTrajectory={selectedSession.slamTrajectory || []}
                  />
                </View>

            {/* Statistics */}
            <View style={styles.statsContainer}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Duration:</Text>
                <Text style={styles.statValue}>{analysis.duration}s</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>DR Distance:</Text>
                <Text style={styles.statValue}>{analysis.drDistance}m</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>SLAM Distance:</Text>
                <Text style={styles.statValue}>{analysis.slamDistance}m</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>DR Drift:</Text>
                <Text style={[styles.statValue, styles.driftValue]}>
                  {analysis.drDrift}m
                </Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>SLAM Drift:</Text>
                <Text style={[styles.statValue, styles.driftValue]}>
                  {analysis.slamDrift}m
                </Text>
              </View>
            </View>
              </>
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>⚠️ No trajectory data available</Text>
                <Text style={styles.noDataSubtext}>
                  This session may be empty or the data format is not supported.
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  sessionHeader: {
    marginBottom: 20,
  },
  sessionFileName: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 4,
  },
  noDataContainer: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  noDataText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 14,
    color: '#78350f',
    textAlign: 'center',
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  sessionMeta: {
    fontSize: 13,
    color: '#64748b',
  },
  deleteButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    shadowColor: '#ef4444',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: 30,
    fontSize: 15,
    fontStyle: 'italic',
  },
  visualizationContainer: {
    height: 320,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  statsContainer: {
    marginTop: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  statLabel: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    fontFamily: 'monospace',
  },
  driftValue: {
    color: '#ef4444',
  },
});

export default AnalysisScreen;

