# SmartNav Setup Guide

## Prerequisites

### Required Software
1. **Node.js** (v16 or higher)
   - Download from [nodejs.org](https://nodejs.org/)

2. **React Native CLI**
   ```bash
   npm install -g react-native-cli
   ```

3. **For iOS Development:**
   - macOS (required)
   - Xcode (latest version)
   - CocoaPods: `sudo gem install cocoapods`
   - Xcode Command Line Tools: `xcode-select --install`

4. **For Android Development:**
   - Android Studio
   - JDK 11 or higher
   - Android SDK (API level 28+)
   - Android Virtual Device (AVD) or physical device

## Installation Steps

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd vidhann

# Install npm dependencies
npm install

# For iOS, install CocoaPods
cd ios && pod install && cd ..
```

### 2. Platform-Specific Setup

#### iOS Setup

1. Open Xcode:
   ```bash
   open ios/SmartNav.xcworkspace
   ```

2. Configure signing:
   - Select your development team in Xcode
   - Ensure bundle identifier is unique

3. Run on iOS Simulator or device:
   ```bash
   npm run ios
   ```

#### Android Setup

1. Start Android Studio and open the project

2. Configure Android SDK:
   - Ensure Android SDK Platform 28+ is installed
   - Set ANDROID_HOME environment variable

3. Start an emulator or connect a physical device

4. Run on Android:
   ```bash
   npm run android
   ```

### 3. Permissions Configuration

#### iOS (Info.plist)
Add to `ios/SmartNav/Info.plist`:
```xml
<key>NSCameraUsageDescription</key>
<string>Camera access required for SLAM tracking</string>
<key>NSMotionUsageDescription</key>
<string>Motion sensors required for dead reckoning</string>
```

#### Android (AndroidManifest.xml)
Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera.ar" android:required="false" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

## Running the App

### Development Mode

```bash
# Start Metro bundler
npm start

# In another terminal, run on iOS
npm run ios

# Or run on Android
npm run android
```

### Troubleshooting

#### Common Issues

1. **Metro bundler cache issues:**
   ```bash
   npm start -- --reset-cache
   ```

2. **iOS build errors:**
   ```bash
   cd ios && pod deintegrate && pod install && cd ..
   ```

3. **Android build errors:**
   ```bash
   cd android && ./gradlew clean && cd ..
   ```

4. **Node modules issues:**
   ```bash
   rm -rf node_modules && npm install
   ```

## Native Module Setup (For AR Integration)

### ARKit (iOS) - TODO
The current implementation uses a mock SLAM service. To integrate real ARKit:

1. Create native iOS module bridge
2. Configure ARSession in native code
3. Expose pose data to React Native

### ARCore (Android) - TODO
The current implementation uses a mock SLAM service. To integrate real ARCore:

1. Create native Android module bridge
2. Configure ARSession in native code
3. Expose pose data to React Native

## Testing

### Run Tests
```bash
npm test
```

### Manual Testing Checklist
- [ ] Sensor calibration works
- [ ] Dead reckoning tracking starts/stops
- [ ] SLAM tracking starts/stops (mock mode)
- [ ] Trajectory visualization updates
- [ ] Session data saves correctly
- [ ] Analysis screen loads sessions
- [ ] Path comparison displays correctly

## Project Structure

```
vidhann/
├── src/
│   ├── components/      # UI components
│   ├── services/        # Core services (DR, SLAM, Sensors)
│   ├── screens/         # App screens
│   ├── utils/           # Utilities (math, filters, logger)
│   └── navigation/      # Navigation setup
├── android/             # Android native code
├── ios/                 # iOS native code
└── data/                # Session data (created at runtime)
```

## Next Steps

1. **Complete AR Integration:**
   - Implement native ARKit bridge for iOS
   - Implement native ARCore bridge for Android
   - Replace mock SLAM service

2. **Enhance Dead Reckoning:**
   - Implement Kalman filter for better orientation estimation
   - Add zero velocity update (ZUPT) detection
   - Improve drift correction

3. **UI/UX Improvements:**
   - Add 3D trajectory visualization
   - Implement real-time statistics
   - Add export options (CSV, JSON)

4. **Testing:**
   - Add unit tests for services
   - Add integration tests
   - Test on multiple devices

## Resources

- [React Native Documentation](https://reactnative.dev/)
- [ARKit Documentation](https://developer.apple.com/arkit/)
- [ARCore Documentation](https://developers.google.com/ar)
- [React Native Sensors](https://github.com/react-native-sensors/react-native-sensors)

