# Monodot Paper — Galaxy Watch 7 Wear OS Watch Face

This folder contains a standalone **Wear OS 5 Watch Face Format (v2)** Android project (`com.monodot.watchface.watch7`) designed for the Samsung Galaxy Watch 7.

## Automatic APK Build via GitHub Actions

Push this repository to GitHub to automatically trigger `.github/workflows/build-wearos-apk.yml`.
Once the workflow finishes, open the **Actions** tab on GitHub and download the **`monodot-watch7-wearos-apk`** artifact (`monodot-watch7-wearos.apk`).

## Local Build & Install

```bash
cd wearos-watchface
gradle :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
