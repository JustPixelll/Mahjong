# Jade Table 1.4 for Android

Open the APK on an Android 8.0 or newer device and select Install. Launch **Jade Table 1.4** in landscape. The game uses the device's Android System WebView. Keep it up to date for the JavaScript and layout features used by the game.

## Keeping a 1.1 game

Version 1.4 uses the separate package ID `at.jadetable.mahjong.jade`. You can leave version 1.1 installed and finish a saved game there. Version 1.4 stores its own games and settings locally. Uninstalling an app or clearing its storage erases that app's saves.

## Offline operation

The activity loads the bundled `assets/index.html`, scripts, fonts, illustrations and audio from the APK. The manifest requests no permissions. The WebView allows JavaScript and local storage, blocks network loads and external navigation, and exposes no Java bridge.

## Build a private copy

Use Linux with Bash, a JDK (17 or 21), OpenSSL, Info-ZIP's `zip`, Android SDK Platform 34 and Android SDK Build Tools 34.0.0. Set `ANDROID_HOME` to your SDK root. With the Android command-line tools installed, run the following commands from the project root.

```bash
sdkmanager "platforms;android-34" "build-tools;34.0.0"
bash build.sh
```

The script compiles the activity and bundles all assets. It aligns the archive, signs the APK, and verifies its signature and alignment. The result is `.tools/out/JadeTable-1.4.apk`. On a connected device with USB debugging enabled, use `adb install -r .tools/out/JadeTable-1.4.apk`.

## Signing and updates

The first build creates a signing key and password in `.tools/signing/`. Back up this directory privately. Keep it out of source archives and version control. The build reuses these files automatically. You can point `SIGNING_DIR` at a private folder containing your existing `jadetable.p12` and `pass` files.

Android requires the matching package ID and signing key for in-place updates. The distributed source excludes the APK's private signing key. A rebuild with a different key cannot update the supplied APK. To install your own build beside it, choose a unique package ID and launcher label in `android/AndroidManifest.xml`. Keep the fully qualified activity name `at.jadetable.mahjong.GameActivity`.

For future releases of your own build, reuse your signing files, increment `android:versionCode` and update `android:versionName` and `android:label` in the manifest. The build script derives the output filename from the numeric version name.
