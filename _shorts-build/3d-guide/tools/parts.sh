#!/bin/bash
# tools/parts.sh <장면> <초> [샘플=32] [조각=4] — 긴 장면을 프레임 구간으로 나눠 동시에 렌더하고 잇는다 → out/<장면>.mp4
cd "$(dirname "$0")/.." || exit 1; S=$1; N=$(python3 -c "print(round($2*30))"); SM=${3:-32}; P=${4:-4}; O=out; [ "${LANGID:-ko}" != ko ] && O=out/$LANGID
mkdir -p $O; rm -f $O/${S}_0*.mp4; : > $O/$S.list
for i in $(seq 0 $((P-1))); do a=$((N*i/P)); z=$((N*(i+1)/P)); f=$(printf "%s_%05d.mp4" $S $a); echo "file '$f'" >> $O/$S.list; node tools/render.mjs $S video $SM $a $z > $O/$S.$i.log 2>&1 & done
node tools/render.mjs $S sfx > $O/$S.sfx.log 2>&1 & wait
ffmpeg -loglevel error -y -f concat -safe 0 -i $O/$S.list -c copy $O/$S.mp4; tail -qn1 $O/$S.?.log $O/$S.sfx.log; ffprobe -v error -show_entries stream=nb_frames,width,height -of csv=p=0 $O/$S.mp4
