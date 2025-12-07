/**
 * AppNavigator
 * Created by: Vidhan Chavda
 * 
 * Sets up navigation between screens - Home, Tracking, Analysis
 */

import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import TrackingScreen from '../screens/TrackingScreen';
import AnalysisScreen from '../screens/AnalysisScreen';

// Note: For production, you'll need to install:
// npm install @react-navigation/native @react-navigation/native-stack
// npm install react-native-screens react-native-safe-area-context

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2196F3',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{title: 'SmartNav'}}
        />
        <Stack.Screen
          name="Tracking"
          component={TrackingScreen}
          options={{title: 'Motion Tracking'}}
        />
        <Stack.Screen
          name="Analysis"
          component={AnalysisScreen}
          options={{title: 'Path Analysis'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

