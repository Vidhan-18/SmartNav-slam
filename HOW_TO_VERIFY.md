# How to Verify Dead Reckoning is Working Correctly

## ✅ Quick Verification Checklist

### 1. **Check the Display Values (No NaN/Infinity)**

**What to Check:**
- Open the app and go to "Start Tracking"
- Look at the **Dead Reckoning** panel on the screen

**✅ CORRECT - Should See:**
```
Position: (0.12, -0.05, 0.03)
Velocity: 0.15 m/s
Orientation: R:2.3° P:-1.5° Y:45.2°
Trajectory Points: 150
```

**❌ WRONG - If You See:**
```
Position: (NaN, NaN, NaN)          ← BAD!
Velocity: NaN m/s                  ← BAD!
Orientation: R:Infinity°           ← BAD!
```

**What This Means:**
- ✅ **Numbers like 0.12, -0.05** = Working correctly
- ❌ **NaN or Infinity** = Still has problems (should be fixed now)

---

### 2. **Check Console Logs**

**How to View Logs:**
- In Expo Go: Shake device → "Debug Remote JS"
- Or check terminal where you ran `npm start`

**✅ CORRECT - Should See:**
```
[DeadReckoning] ✓ Sensors initialized
[DeadReckoning] update called with sensorData: {...}
[DeadReckoning] Processing sensor data: {...}
```

**❌ WRONG - If You See:**
```
[DeadReckoning] ✗ Error in update method
[DeadReckoning] Invalid accelerometer values
[DeadReckoning] Invalid orientation values, resetting
```

**What This Means:**
- ✅ **No error messages** = Working correctly
- ⚠️ **Occasional warnings** = OK (system is protecting itself)
- ❌ **Many errors** = Problem with sensors

---

### 3. **Test Movement Detection**

**How to Test:**
1. Start tracking
2. Keep device **still** for 2 seconds
3. Then **move device slowly** (walk around room)

**✅ CORRECT Behavior:**
- Position values **change slowly** when you move
- Velocity increases when moving, decreases when still
- Trajectory points **increase** (150 → 200 → 250...)
- **No sudden jumps** to huge numbers

**❌ WRONG Behavior:**
- Position jumps to huge numbers (1000, -5000, etc.)
- Values become NaN after a few seconds
- Velocity explodes to very high values (>10 m/s)
- Trajectory stops updating

---

### 4. **Test Stability Over Time**

**How to Test:**
1. Start tracking
2. Let it run for **30-60 seconds**
3. Watch the values continuously

**✅ CORRECT:**
- Values stay **finite** (no NaN/Infinity)
- Position drifts slowly (expected for DR)
- No crashes or freezes
- App remains responsive

**❌ WRONG:**
- Values become NaN after 5-10 seconds
- App becomes slow or freezes
- Values explode to infinity
- App crashes

---

### 5. **Check Trajectory Visualization**

**What to Check:**
- Look at the **trajectory plot** on screen
- Two lines: **Blue (DR)** and **Red (SLAM)**

**✅ CORRECT:**
- Lines appear and **grow smoothly** as you move
- Lines follow your movement pattern
- No sudden jumps or gaps
- Both lines visible

**❌ WRONG:**
- Lines disappear
- Lines jump to edges of screen
- Only one line appears
- Lines become jagged/chaotic

---

### 6. **Test Calibration**

**How to Test:**
1. Tap **"Calibrate"** button
2. Keep device **completely still** for 2 seconds
3. Wait for confirmation

**✅ CORRECT:**
- Calibration completes successfully
- After calibration, position starts near (0, 0, 0)
- No error messages

**❌ WRONG:**
- Calibration fails
- Error message appears
- Position starts at weird values

---

### 7. **Test Session Save/Load**

**How to Test:**
1. Start tracking, move around for 10 seconds
2. Stop tracking
3. Go to "View Analysis"
4. Select the saved session

**✅ CORRECT:**
- Session appears in list
- Analysis shows:
  - DR Distance: (some number like 2.45 m)
  - SLAM Distance: (some number)
  - DR Drift: (some number)
  - **All values are numbers, not NaN**

**❌ WRONG:**
- Session not saved
- Analysis shows NaN values
- App crashes when loading session

---

## 🔍 Detailed Verification Steps

### Step 1: Start the App
```bash
npm start
```
- Scan QR code with Expo Go
- App should load without errors

### Step 2: Navigate to Tracking
- Tap "Start Tracking" on home screen
- Should see tracking screen with visualization

### Step 3: Calibrate (Optional but Recommended)
- Tap "Calibrate" button
- Keep device still
- Wait for success message

### Step 4: Start Tracking
- Tap "Start" button
- Watch the Dead Reckoning panel

### Step 5: Monitor Values
Watch for 30 seconds and check:
- [ ] Position values are numbers (not NaN)
- [ ] Velocity is reasonable (< 5 m/s for walking)
- [ ] Orientation angles are finite
- [ ] Trajectory points increase
- [ ] No error messages in console

### Step 6: Move Around
- Walk slowly in a circle or square
- Watch trajectory visualization
- Check that path follows your movement

### Step 7: Stop and Save
- Tap "Stop" button
- Go to "View Analysis"
- Check that session saved correctly
- Verify all metrics are numbers

---

## 🎯 Expected Values (Reference)

### When Device is Still:
- **Position**: Should drift slowly (0.01 - 0.1 m/s drift)
- **Velocity**: Should be near 0 m/s (< 0.5 m/s)
- **Orientation**: Should be stable (small changes)

### When Moving Slowly (Walking):
- **Position**: Changes at ~1-2 m/s
- **Velocity**: 0.5 - 2.0 m/s
- **Orientation**: Changes with device rotation

### When Moving Fast:
- **Position**: Changes faster
- **Velocity**: 2.0 - 5.0 m/s (clamped at 10 m/s max)
- **Orientation**: More dynamic changes

---

## 🚨 Red Flags (Indicates Problems)

1. **NaN or Infinity values** → System not handling invalid data
2. **Values explode** → No velocity clamping
3. **App crashes** → Unhandled errors
4. **Values freeze** → Update loop stopped
5. **Trajectory disappears** → State reset incorrectly
6. **Many console errors** → Sensor issues

---

## ✅ Success Criteria

Your Dead Reckoning is working correctly if:

1. ✅ **No NaN/Infinity** in display after 60+ seconds
2. ✅ **Values respond** to device movement
3. ✅ **Trajectory visualizes** your path
4. ✅ **Session saves** with valid metrics
5. ✅ **No crashes** during normal use
6. ✅ **Console shows** only occasional warnings (not errors)

---

## 🐛 If Something is Wrong

### If you see NaN values:
1. Check console for error messages
2. Look for which value first becomes NaN
3. Check if sensors are providing data
4. Try recalibrating

### If values explode:
1. Check velocity clamping (should be ±10 m/s max)
2. Check if orientation is valid
3. Try resetting and starting over

### If app crashes:
1. Check console for stack trace
2. Look for unhandled errors
3. Try restarting the app

---

## 📊 Quick Test Script

Run this quick test:

1. **Start app** → ✅ Loads
2. **Go to tracking** → ✅ Screen appears
3. **Calibrate** → ✅ Completes
4. **Start tracking** → ✅ Values appear
5. **Wait 10 seconds** → ✅ Still showing numbers (not NaN)
6. **Move device** → ✅ Values change
7. **Wait 30 more seconds** → ✅ Still stable (no NaN)
8. **Stop tracking** → ✅ Saves successfully
9. **View analysis** → ✅ Shows valid metrics

**If all 9 steps pass → Your system is working correctly! ✅**

---

## 💡 Tips

- **Use a real device** (not emulator) for accurate sensor testing
- **Keep device flat** during calibration for best results
- **Move slowly** to see smooth trajectory
- **Check console logs** for detailed debugging info
- **Test multiple times** to ensure consistency

