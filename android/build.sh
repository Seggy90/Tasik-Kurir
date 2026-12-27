#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SDK_JAR:?Android 36 android.jar}" "${BT:?Android Build Tools}" "${BUNDLE:?bundletool jar}" "${KS:?upload keystore}" "${KS_PASS:?password}"
export KS_PASS
mkdir -p out/{classes,assets,base/dex}
cp Tasik-Kurir.html out/assets/index.html
java com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$SDK_JAR" -d out/classes android/MainActivity.java
"$BT/d8" --min-api 26 --lib "$SDK_JAR" --output out/base/dex out/classes/id/seggy90/tasikkurir/*.class
"$BT/aapt2" compile --dir android/res -o out/res.zip
linkapp() { "$BT/aapt2" link -I "$SDK_JAR" -A out/assets --manifest android/AndroidManifest.xml out/res.zip "$@"; }
linkapp -o out/plain.apk
(cd out/base/dex && zip -q -u ../../plain.apk classes.dex)
"$BT/zipalign" -f 4 out/plain.apk out/aligned.apk
"$BT/apksigner" sign --ks "$KS" --ks-pass env:KS_PASS --ks-key-alias upload --out out/Tasik-Kurir.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/Tasik-Kurir.apk
linkapp --proto-format -o out/proto.zip
unzip -qo out/proto.zip -d out/base
(cd out/base && mkdir -p manifest && mv AndroidManifest.xml manifest/ && zip -qr ../base.zip .)
java -jar "$BUNDLE" build-bundle --modules=out/base.zip --output=out/Tasik-Kurir.aab --overwrite
java sun.security.tools.jarsigner.Main -keystore "$KS" -storepass:env KS_PASS out/Tasik-Kurir.aab upload
java sun.security.tools.jarsigner.Main -verify out/Tasik-Kurir.aab
java -jar "$BUNDLE" validate --bundle=out/Tasik-Kurir.aab
