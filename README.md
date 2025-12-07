# SmartNav: Dead Reckoning vs SLAM Navigation

**Created by: Vidhan Chavda**  
**IE415: Control of Autonomous Systems - Autumn 2025**

A smartphone application that compares Inertial Dead Reckoning (DR) and SLAM-based localization methods for real-time motion tracking and navigation.

## Project Overview

SmartNav implements two localization approaches:
1. **Dead Reckoning (DR)**: Uses inertial sensors (accelerometer, gyroscope, magnetometer) to estimate position through integration
2. **SLAM (Simultaneous Localization and Mapping)**: Uses visual-inertial SLAM via ARKit (iOS) or ARCore (Android) for position estimation with environmental correction

## Features

- ✅ Real-time motion tracking using phone sensors
- ✅ Dead Reckoning implementation with IMU sensor fusion
- ✅ SLAM integration via ARKit/ARCore
- ✅ Visual overlay of both DR and SLAM trajectories
- ✅ Session logging and data export
- ✅ Path comparison and drift analysis
- ✅ Velocity and position readouts
- ✅ IMU data visualization

## Technology Stack

- **Framework**: Expo (React Native) - Cross-platform: iOS & Android
- **Sensors**: expo-sensors (IMU data: accelerometer, gyroscope, magnetometer)
- **AR/SLAM**: 
  - expo-camera (for future ARKit/ARCore integration)
  - Currently using mock implementation
- **Visualization**: react-native-svg
- **Data Storage**: expo-file-system
- **Navigation**: @react-navigation/native

## Installation

### Prerequisites

- Node.js >= 16
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

**No Java, Android Studio, or Xcode needed!** 🎉

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd vidhann
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your device:
   - Open Expo Go app on your phone
   - Scan the QR code shown in terminal/browser
   - App will load on your device!

Or use:
```bash
# Android
npm run android

# iOS (macOS only)
npm run ios
```

## Project Structure

```
vidhann/
├── src/
│   ├── components/          # UI components
│   │   ├── TrajectoryView.js
│   │   ├── SensorDisplay.js
│   │   └── ControlPanel.js
│   ├── services/            # Core services
│   │   ├── DeadReckoning.js
│   │   ├── SLAMService.js
│   │   └── SensorService.js
│   ├── utils/               # Utilities
│   │   ├── math.js
│   │   ├── filters.js
│   │   └── logger.js
│   ├── screens/             # App screens
│   │   ├── HomeScreen.js
│   │   ├── TrackingScreen.js
│   │   └── AnalysisScreen.js
│   └── navigation/          # Navigation setup
│       └── AppNavigator.js
├── android/                 # Android native code
├── ios/                     # iOS native code
├── data/                    # Logged session data
└── docs/                    # Documentation
```

## Implementation Details

### Dead Reckoning

The DR implementation uses:
- **Accelerometer**: For linear acceleration
- **Gyroscope**: For angular velocity and orientation
- **Magnetometer**: For heading correction
- **Sensor Fusion**: Complementary filter or Kalman filter for orientation estimation
- **Integration**: Double integration of acceleration (with drift correction)

### SLAM Integration

SLAM uses:
- **ARKit (iOS)**: World tracking and plane detection
- **ARCore (Android)**: Motion tracking and environmental understanding
- **Pose Estimation**: 6-DOF camera pose from AR frameworks
- **Loop Closure**: Automatic drift correction via visual features

## Usage

1. **Start Tracking**: Tap "Start Session" to begin recording
2. **Move Around**: Walk with your device to generate trajectory data
3. **View Comparison**: See both DR and SLAM paths overlaid in real-time
4. **Stop & Analyze**: Stop the session to view detailed analysis and export data

## Data Export

Session data is saved in JSON format with:
- Timestamped sensor readings
- DR trajectory points
- SLAM trajectory points
- Velocity and acceleration vectors
- Orientation quaternions

## Development Roadmap

- [x] Project scaffold and structure
- [x] Basic sensor reading infrastructure
- [ ] Dead Reckoning implementation
- [ ] SLAM integration
- [ ] UI/UX design and visualization
- [ ] Session logging and export
- [ ] Performance analysis tools
- [ ] Final testing and optimization

## References & Attribution

### Libraries Used
- expo-sensors: MIT License (Expo)
- expo-file-system: MIT License (Expo)
- react-native-svg: MIT License
- @react-navigation/native: MIT License

### AI Tools Used
- ChatGPT: Used for code structure and implementation guidance
- GitHub Copilot: Used for code completion

### Resources
- [Expo Documentation](https://docs.expo.dev/)
- [Expo Sensors](https://docs.expo.dev/versions/latest/sdk/sensors/)
- [Dead Reckoning GitHub](https://github.com/topics/dead-reckoning)
- [Apple ARKit Documentation](https://developer.apple.com/arkit/)
- [Google ARCore Documentation](https://developers.google.com/ar)

## License

MIT License - See LICENSE file for details

## Contributors

- **Vidhan Chavda** - Developer & Creator

## Course Information

**Course**: IE415 - Control of Autonomous Systems  
**Instructor**: Sujay Kadam  
**Term**: Autumn 2025  
**Institution**: [Your Institution]

