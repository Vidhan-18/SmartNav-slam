# Quick Start Guide

## Getting Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. For iOS (macOS only)
```bash
cd ios && pod install && cd ..
```

### 3. Run the App
```bash
# iOS
npm run ios

# Android
npm run android
```

## First Time Setup

### Prerequisites Checklist
- [ ] Node.js 16+ installed
- [ ] React Native CLI installed (`npm install -g react-native-cli`)
- [ ] For iOS: Xcode and CocoaPods installed
- [ ] For Android: Android Studio and SDK configured

### Initial Setup
1. Clone the repository
2. Run `npm install`
3. For iOS: Run `cd ios && pod install && cd ..`
4. Start Metro bundler: `npm start`
5. Run on device/simulator: `npm run ios` or `npm run android`

## Using the App

### Starting a Tracking Session

1. **Calibrate Sensors** (Recommended)
   - Tap "Calibrate" button
   - Keep device stationary for 2 seconds
   - Wait for confirmation

2. **Start Tracking**
   - Tap "Start" button
   - Move around with your device
   - Watch real-time trajectory visualization

3. **Stop and Save**
   - Tap "Stop" button
   - Session is automatically saved
   - View analysis or start a new session

### Viewing Analysis

1. Navigate to "View Analysis" from home screen
2. Select a saved session
3. View trajectory comparison and statistics
4. Compare DR vs SLAM drift

## Troubleshooting

### Common Issues

**Metro bundler won't start:**
```bash
npm start -- --reset-cache
```

**Build errors:**
```bash
# iOS
cd ios && pod deintegrate && pod install && cd ..

# Android
cd android && ./gradlew clean && cd ..
```

**Module not found:**
```bash
rm -rf node_modules && npm install
```

## Next Steps

- Read [SETUP.md](SETUP.md) for detailed setup instructions
- Check [PROJECT_NOTES.md](PROJECT_NOTES.md) for implementation details
- Review [README.md](README.md) for full documentation

