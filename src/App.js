/**
 * SmartNav
 * Created by: Vidhan Chavda
 * 
 * Main app entry point - handles navigation and app structure
 */

import React from 'react';
import {StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar as ExpoStatusBar} from 'expo-status-bar';
import AppNavigator from './navigation/AppNavigator';

const App = () => {
  return (
    <SafeAreaProvider>
      <ExpoStatusBar style="dark" />
      <View style={styles.container}>
        <AppNavigator />
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default App;

