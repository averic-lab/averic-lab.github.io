#!/bin/bash
# src/ → ../home/a.js(20개 언어가 같이 쓰는 코드)와 dist/(페이지에 넣을 스타일·첫 스크립트)
# 쓰는 법: ./build.sh  — 그다음 python3 fonts.py(문장이 바뀌었을 때) → python3 ../i18n/build.py
# 3D 모양(home/bin)은 미리 구워 둔 파일이다. 집·방 모양을 고칠 때만 src/bake.mjs 로 다시 굽는다(README.md)
set -e; cd "$(dirname "$0")/src"; ES=../../_shorts-build/remotion/node_modules/.bin/esbuild; mkdir -p ../dist; T=$(mktemp -d)
(echo '(()=>{'; cat engine.js mini.js core.js; echo "A.ICON='/home/icon.webp';"; cat gl.js village.js porch.js room.js letter.js meal.js play.js app.js; echo '})()') > $T/a.js
$ES $T/a.js --minify --target=es2021 --charset=utf8 --log-level=warning --outfile=../../home/a.js --allow-overwrite
$ES style.css --minify --charset=utf8 --log-level=warning --outfile=../dist/style.css --allow-overwrite
cp inline.js $T/i.js; $ES $T/i.js --minify --charset=utf8 --log-level=warning --outfile=../dist/inline.js --allow-overwrite; rm -r $T
ls -l ../../home/a.js ../dist | awk '{print $5,$9}'
