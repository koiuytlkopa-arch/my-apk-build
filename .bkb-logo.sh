#!/bin/bash
cd "$GITHUB_WORKSPACE" || exit 0
SRC=__bkb_logo__
[ -d "$SRC" ] || exit 0
find . -name AndroidManifest.xml -path '*src/main/*' -not -path '*/build/*' -not -path '*/node_modules/*' -not -path './__bkb_logo__/*' | while read M; do
  R="$(dirname "$M")/res"
  for D in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
    mkdir -p "$R/mipmap-$D"
    rm -f "$R"/mipmap-$D/ic_launcher*
    cp "$SRC/mipmap-$D/"*.png "$R/mipmap-$D/"
  done
  rm -f "$R"/mipmap-anydpi*/ic_launcher*.xml
  sed -i -E 's#android:icon="[^"]*"#android:icon="@mipmap/ic_launcher"#; s#android:roundIcon="[^"]*"#android:roundIcon="@mipmap/ic_launcher_round"#' "$M"
  grep -q 'android:icon=' "$M" || sed -i '0,/<application/s##<application android:icon="@mipmap/ic_launcher"#' "$M"
  grep -q 'android:roundIcon=' "$M" || sed -i '0,/<application/s##<application android:roundIcon="@mipmap/ic_launcher_round"#' "$M"
  echo "logo applied to $M"
done
