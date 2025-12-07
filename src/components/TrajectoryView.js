/**
 * TrajectoryView
 * Created by: Vidhan Chavda
 * 
 * Draws the trajectory paths on screen - red for DR, blue for SLAM
 * Uses SVG to render the paths and markers
 */

import React, {useMemo} from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import Svg, {Polyline, Circle, Line, Text as SvgText} from 'react-native-svg';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const PLOT_SIZE = SCREEN_WIDTH - 40;
const PLOT_PADDING = 40;
const PLOT_WIDTH = PLOT_SIZE - PLOT_PADDING * 2;

const TrajectoryView = React.memo(({drTrajectory = [], slamTrajectory = []}) => {
  /**
   * Normalize trajectory points to fit in plot area
   */
  const normalizeTrajectory = (trajectory) => {
    if (!trajectory || trajectory.length === 0) return [];

    // Extract x, y coordinates and filter out invalid values
    const isValidNumber = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);
    
    const points = trajectory
      .map(point => {
        const x = point.x || point.position?.x || 0;
        const y = point.y || point.position?.y || 0;
        return {x, y};
      })
      .filter(p => isValidNumber(p.x) && isValidNumber(p.y));

    if (points.length === 0) return [];

    // Find bounds
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    // Calculate scale and offset
    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    
    // Use a minimum range to ensure small movements are visible
    const minRange = 0.3; // Minimum 0.3m range for visualization
    const effectiveRangeX = Math.max(rangeX, minRange);
    const effectiveRangeY = Math.max(rangeY, minRange);
    
    const scale = Math.min(PLOT_WIDTH / effectiveRangeX, PLOT_WIDTH / effectiveRangeY) * 0.85;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    // Normalize points and validate
    return points.map(point => {
      const x = PLOT_PADDING + PLOT_WIDTH / 2 + (point.x - centerX) * scale;
      const y = PLOT_PADDING + PLOT_WIDTH / 2 - (point.y - centerY) * scale; // Flip Y axis
      
      // Ensure points are within bounds
      const clampedX = Math.max(PLOT_PADDING, Math.min(PLOT_PADDING + PLOT_WIDTH, x));
      const clampedY = Math.max(PLOT_PADDING, Math.min(PLOT_PADDING + PLOT_WIDTH, y));
      
      return {x: clampedX, y: clampedY};
    }).filter(p => isValidNumber(p.x) && isValidNumber(p.y));
  };

  const drPoints = useMemo(() => normalizeTrajectory(drTrajectory), [drTrajectory]);
  const slamPoints = useMemo(() => normalizeTrajectory(slamTrajectory), [slamTrajectory]);

  // Create polyline points string (only if we have valid points) - memoized
  const drPointsString = useMemo(() => {
    return drPoints.length > 0 
      ? drPoints.map(p => `${p.x},${p.y}`).join(' ')
      : '';
  }, [drPoints]);
  
  const slamPointsString = useMemo(() => {
    return slamPoints.length > 0
      ? slamPoints.map(p => `${p.x},${p.y}`).join(' ')
      : '';
  }, [slamPoints]);
  
  // Limit markers to reduce rendering overhead
  const drMarkers = useMemo(() => {
    return drPoints.filter((_, i) => i % 20 === 0); // Show marker every 20 points instead of 10
  }, [drPoints]);
  
  const slamMarkers = useMemo(() => {
    return slamPoints.filter((_, i) => i % 20 === 0); // Show marker every 20 points instead of 10
  }, [slamPoints]);

  // Debug info
  const hasDRTrajectory = drTrajectory && drTrajectory.length > 0;
  const hasSLAMTrajectory = slamTrajectory && slamTrajectory.length > 0;
  const hasDRPoints = drPoints.length > 0;
  const hasSLAMPoints = slamPoints.length > 0;

  return (
    <View style={styles.container}>
      <Svg width={PLOT_SIZE} height={PLOT_SIZE} style={styles.svg}>
        {/* Grid lines */}
        <Line
          x1={PLOT_PADDING}
          y1={PLOT_PADDING + PLOT_WIDTH / 2}
          x2={PLOT_PADDING + PLOT_WIDTH}
          y2={PLOT_PADDING + PLOT_WIDTH / 2}
          stroke="#cbd5e1"
          strokeWidth="1.5"
          strokeDasharray="4,4"
          opacity="0.6"
        />
        <Line
          x1={PLOT_PADDING + PLOT_WIDTH / 2}
          y1={PLOT_PADDING}
          x2={PLOT_PADDING + PLOT_WIDTH / 2}
          y2={PLOT_PADDING + PLOT_WIDTH}
          stroke="#cbd5e1"
          strokeWidth="1.5"
          strokeDasharray="4,4"
          opacity="0.6"
        />

        {/* Origin marker */}
        <Circle
          cx={PLOT_PADDING + PLOT_WIDTH / 2}
          cy={PLOT_PADDING + PLOT_WIDTH / 2}
          r="4"
          fill="#64748b"
          opacity="0.8"
        />

        {/* SLAM trajectory (blue) */}
        {slamPoints.length > 1 && (
          <>
            <Polyline
              points={slamPointsString}
              fill="none"
              stroke="#667eea"
              strokeWidth="3.5"
              strokeOpacity="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Add markers for visibility */}
            {slamMarkers.map((point, idx) => (
              <Circle
                key={`slam-${idx}`}
                cx={point.x}
                cy={point.y}
                r="2"
                fill="#2196F3"
                opacity="0.6"
              />
            ))}
          </>
        )}

        {/* DR trajectory (red) */}
        {drPoints.length > 1 && (
          <>
            <Polyline
              points={drPointsString}
              fill="none"
              stroke="#ef4444"
              strokeWidth="3.5"
              strokeOpacity="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Add markers for visibility */}
            {drMarkers.map((point, idx) => (
              <Circle
                key={`dr-${idx}`}
                cx={point.x}
                cy={point.y}
                r="2"
                fill="#f44336"
                opacity="0.6"
              />
            ))}
          </>
        )}
        
        {/* Show single point if only one point exists */}
        {drPoints.length === 1 && (
          <Circle
            cx={drPoints[0].x}
            cy={drPoints[0].y}
            r="6"
            fill="#f44336"
            stroke="#fff"
            strokeWidth="2"
          />
        )}
        {slamPoints.length === 1 && (
          <Circle
            cx={slamPoints[0].x}
            cy={slamPoints[0].y}
            r="6"
            fill="#2196F3"
            stroke="#fff"
            strokeWidth="2"
          />
        )}

        {/* Start points - larger and more visible */}
        {drPoints.length > 1 && (
          <Circle
            cx={drPoints[0].x}
            cy={drPoints[0].y}
            r="6"
            fill="#f44336"
            stroke="#fff"
            strokeWidth="2"
          />
        )}
        {slamPoints.length > 1 && (
          <Circle
            cx={slamPoints[0].x}
            cy={slamPoints[0].y}
            r="6"
            fill="#2196F3"
            stroke="#fff"
            strokeWidth="2"
          />
        )}

        {/* End points - larger and more visible */}
        {drPoints.length > 1 && (
          <Circle
            cx={drPoints[drPoints.length - 1].x}
            cy={drPoints[drPoints.length - 1].y}
            r="7"
            fill="#f44336"
            stroke="#fff"
            strokeWidth="3"
          />
        )}
        {slamPoints.length > 1 && (
          <Circle
            cx={slamPoints[slamPoints.length - 1].x}
            cy={slamPoints[slamPoints.length - 1].y}
            r="7"
            fill="#2196F3"
            stroke="#fff"
            strokeWidth="3"
          />
        )}

        {/* Legend */}
        <SvgText
          x={PLOT_PADDING + 10}
          y={PLOT_PADDING + PLOT_WIDTH - 10}
          fontSize="13"
          fill="#1e293b"
          fontWeight="700">
          DR (Red) | SLAM (Blue)
        </SvgText>
        
        {/* Debug info - show point counts */}
        {hasDRTrajectory && (
          <SvgText
            x={PLOT_PADDING + 10}
            y={PLOT_PADDING + 25}
            fontSize="10"
            fill="#f44336">
            DR: {drTrajectory.length} pts ({drPoints.length} visible)
          </SvgText>
        )}
        {hasSLAMTrajectory && (
          <SvgText
            x={PLOT_PADDING + 10}
            y={PLOT_PADDING + 40}
            fontSize="10"
            fill="#2196F3">
            SLAM: {slamTrajectory.length} pts ({slamPoints.length} visible)
          </SvgText>
        )}
        
        {/* Show message if no trajectories */}
        {!hasDRTrajectory && !hasSLAMTrajectory && (
          <SvgText
            x={PLOT_PADDING + PLOT_WIDTH / 2}
            y={PLOT_PADDING + PLOT_WIDTH / 2}
            fontSize="15"
            fill="#94a3b8"
            fontWeight="500"
            textAnchor="middle">
            Start tracking to see trajectory
          </SvgText>
        )}
      </Svg>
    </View>
  );
});

TrajectoryView.displayName = 'TrajectoryView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    minHeight: 300,
  },
  svg: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
});

export default TrajectoryView;

