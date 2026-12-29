#!/usr/bin/env bash
# Build the local, offline Jade Table game using the Android SDK and a JDK.
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$PWD"
T="$ROOT/.tools"
if [[ -f "$T/android-34/android.jar" && -x "$T/android-14/aapt2" ]]; then
    SDK_JAR="$T/android-34/android.jar"
    SDK_BIN="$T/android-14"
else
    SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
    SDK_JAR="$SDK/platforms/android-34/android.jar"
    SDK_BIN="$SDK/build-tools/34.0.0"
fi
JAR="${ANDROID_JAR:-$SDK_JAR}"
BIN="${ANDROID_BUILD_TOOLS:-$SDK_BIN}"
if [[ ! -f "$JAR" || ! -x "$BIN/aapt2" ]]; then
    echo "Install Android SDK Platform 34 and Build Tools 34.0.0. See android/README.md." >&2
    exit 1
fi
ASSETS="${ASSETS_DIR:-$ROOT/assets}"
RES="${RES_DIR:-$ROOT/android/res}"
OUT="${OUTPUT_DIR:-$T/out}"
KEYDIR="${SIGNING_DIR:-$T/signing}"
KEY="$KEYDIR/jadetable.p12"
PASS="$KEYDIR/pass"
if [[ ! -s "$ASSETS/index.html" || ! -s "$RES/drawable-nodpi/icon.png" ]]; then
    echo "Expected index.html and drawable-nodpi/icon.png in the game assets and resources." >&2
    exit 1
fi
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
TMP="$(mktemp -d "$OUT/work.XXXXXXXX")"
trap 'rm -rf -- "$TMP"' EXIT
mkdir "$TMP/classes" "$TMP/dex"

"$BIN/aapt2" compile --dir "$RES" -o "$TMP/res.zip"
"$BIN/aapt2" link -I "$JAR" --manifest "$ROOT/android/AndroidManifest.xml" \
    -A "$ASSETS" -o "$TMP/base.apk" "$TMP/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -parameters -source 8 -target 8 -Xlint:-options -encoding UTF-8 \
    -bootclasspath "$JAR" -d "$TMP/classes" "$ROOT/android/src/at/jadetable/mahjong/GameActivity.java"
"$BIN/d8" --release --min-api 26 --lib "$JAR" --output "$TMP/dex" \
    "$TMP"/classes/at/jadetable/mahjong/*.class
(cd "$TMP/dex" && zip -q -0 -X "$TMP/base.apk" classes.dex)
"$BIN/zipalign" -f 4 "$TMP/base.apk" "$TMP/aligned.apk"

if [[ ! -e "$KEY" && ! -e "$PASS" ]]; then
    (
        umask 077
        mkdir -p "$KEYDIR"
        openssl rand -hex 32 > "$PASS"
        keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$KEY" \
            -storepass:file "$PASS" -keypass:file "$PASS" -alias jadetable \
            -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Jade Table"
    )
elif [[ ! -s "$KEY" || ! -s "$PASS" ]]; then
    echo "Incomplete signing files in $KEYDIR. Restore the matching key and password." >&2
    exit 1
fi
VERSION=$(sed -n 's/^ *android:versionName="\([0-9.]*\)".*/\1/p' "$ROOT/android/AndroidManifest.xml")
[[ -n "$VERSION" ]] || { echo "Missing numeric app version in AndroidManifest.xml" >&2; exit 1; }
NAME="JadeTable-$VERSION.apk"
"$BIN/apksigner" sign --ks "$KEY" --ks-key-alias jadetable --ks-pass "file:$PASS" \
    --v4-signing-enabled false --out "$TMP/$NAME" "$TMP/aligned.apk"
"$BIN/apksigner" verify --verbose "$TMP/$NAME"
"$BIN/zipalign" -c 4 "$TMP/$NAME"
mv "$TMP/$NAME" "$OUT/$NAME"
echo "Built $OUT/$NAME"
