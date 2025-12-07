# Expo Setup Guide

## Quick Start

The project has been converted to use Expo! No Java, Android Studio, or Xcode needed.

### 1. Install Expo Go on Your Phone

- **iOS**: Download from [App Store](https://apps.apple.com/app/expo-go/id982107779)
- **Android**: Download from [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

### 2. Start the Development Server

```bash
npm start
```

This will:
- Start the Metro bundler
- Open Expo DevTools in your browser
- Show a QR code

### 3. Run on Your Device

**Option A: Scan QR Code**
- Open Expo Go app on your phone
- Scan the QR code from terminal/browser
- App will load on your device!

**Option B: Use Expo CLI**
```bash
# For Android
npm run android

# For iOS (macOS only)
npm run ios
```

## What Changed?

✅ **No Native Setup Required**
- No Java/JDK installation
- No Android Studio setup
- No Xcode (for iOS) setup
- No environment variables needed

✅ **Expo APIs Used**
- `expo-sensors` - For IMU sensors (accelerometer, gyroscope, magnetometer)
- `expo-file-system` - For session data logging
- `expo-camera` - For SLAM (when implemented)
- `expo-location` - For location features

✅ **Easy Development**
- Hot reloading
- Over-the-air updates
- Easy testing on physical devices

## Running the App

### Development Mode
```bash
npm start
```

Then:
1. Press `a` for Android emulator (if you have one)
2. Press `i` for iOS simulator (macOS only)
3. Scan QR code with Expo Go app on your phone

### Building for Production

When ready to build standalone apps:

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build
eas build --platform android
eas build --platform ios
```

## Troubleshooting

### Metro Bundler Issues
```bash
npm start -- --clear
```

### Cache Issues
```bash
npx expo start -c
```

### App Not Loading
- Make sure phone and computer are on same WiFi network
- Check firewall settings
- Try using tunnel mode: `npx expo start --tunnel`

## Next Steps

1. **Test on Device**: Use Expo Go to test the app
2. **Implement AR**: Add ARKit/ARCore via Expo modules
3. **Build Standalone**: Use EAS Build when ready for production

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Sensors](https://docs.expo.dev/versions/latest/sdk/sensors/)
- [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/)
- [EAS Build](https://docs.expo.dev/build/introduction/)

