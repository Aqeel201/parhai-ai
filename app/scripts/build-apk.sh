#!/usr/bin/env bash
# Builds a release APK + Play Store AAB for Parhai AI (com.parhaiai.app).
# Needs JDK 17 + Android SDK (ANDROID_HOME). Signing: put PARHAI_STORE_FILE / PARHAI_STORE_PASSWORD /
# PARHAI_KEY_ALIAS / PARHAI_KEY_PASSWORD in ~/.gradle/gradle.properties (see plugins/withReleaseSigning.js).
# Without them the APK is signed with the debug key (installable, not Play-ready).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./app.json').expo.version")
npx expo prebuild --platform android --clean --no-install
cd android
./gradlew assembleRelease bundleRelease -x lint --no-daemon --console=plain -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
mkdir -p ../dist
cp app/build/outputs/apk/release/app-release.apk "../dist/ParhaiAI-v$VERSION.apk"
# Stable name too, so .../releases/latest/download/ParhaiAI.apk always points at the newest build.
cp app/build/outputs/apk/release/app-release.apk "../dist/ParhaiAI.apk"
# Play Store upload bundle (AAB), signed with the same upload key
cp app/build/outputs/bundle/release/app-release.aab "../dist/ParhaiAI-v$VERSION.aab"
echo "APK: $(cd .. && pwd)/dist/ParhaiAI-v$VERSION.apk (+ dist/ParhaiAI.apk)"
echo "AAB: $(cd .. && pwd)/dist/ParhaiAI-v$VERSION.aab"
