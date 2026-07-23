# Convert DnG to an Android APK

This project is a web app. To use it as a mobile APK, wrap it with Capacitor.

## What You Need To Install

Install these once:

1. Node.js LTS: https://nodejs.org/
2. Android Studio: https://developer.android.com/studio
3. In Android Studio, install:
   - Android SDK Platform
   - Android SDK Build-Tools
   - Android Emulator, optional

## Build The Android Project

Open PowerShell in this folder:

```powershell
cd "C:\Users\shiva\Documents\Codex\2026-06-07\i-wana-build-an-app-from"
```

Install the app-building tools:

```powershell
npm.cmd install
```

Copy the web app into Capacitor's `www` folder:

```powershell
npm.cmd run build:web
```

Create the Android project:

```powershell
npx.cmd cap add android
```

Sync the web app into Android:

```powershell
npx.cmd cap sync android
```

Open it in Android Studio:

```powershell
npx.cmd cap open android
```

## Create An APK For Your Phone

In Android Studio:

1. Wait for Gradle sync to finish.
2. Click **Build**.
3. Click **Build Bundle(s) / APK(s)**.
4. Click **Build APK(s)**.
5. When it finishes, click **locate**.

Your debug APK should be here:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

Send that APK to your phone, open it, and allow installation from unknown sources when Android asks.

## After You Edit The App

Every time you change `index.html`, `styles.css`, `app.js`, or `food-data.js`, run:

```powershell
npm.cmd run build:web
npx.cmd cap sync android
```

Then rebuild the APK in Android Studio.

## Notes

- Debug APKs are fine for your own phone.
- For Play Store release, you need a signed release APK or AAB.
- Food product search needs internet access because it calls Open Food Facts.
