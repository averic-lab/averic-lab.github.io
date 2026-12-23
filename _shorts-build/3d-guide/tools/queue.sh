#!/bin/bash
# 19개 언어 렌더 큐: howto 전 언어 → care 전 언어. 끝난 편은 건너뛴다. 진행: out/queue.log
cd "$(dirname "$0")/.." || exit 1
LS="en ja de es fr it pt-BR nl ru pl tr sv zh-CN zh-TW vi th id hi ar"
say() { echo "$(date +%H:%M:%S) $*" >> out/queue.log; }
one() { # 편 언어
  [ -f "out/$2/done-$1" ] && return
  if [ "$1" = howto ]; then LANGID=$2 tools/parts.sh howto 63.36 32 4 > "out/$2/r-howto.log" 2>&1
  else LANGID=$2 tools/parts.sh careA 45.008 32 4 > "out/$2/r-careA.log" 2>&1; LANGID=$2 tools/parts.sh careB 25.719 32 4 > "out/$2/r-careB.log" 2>&1; fi
  if r=$(python3 tools/assemble.py "$1" "$2" 2>&1); then touch "out/$2/done-$1"; say "$1 $2 완료 $(echo "$r" | tail -1 | grep -oE 'I: [-0-9.]+ LUFS|Peak: [-0-9.]+ dBFS' | tr '\n' ' ') 프레임 $(ffprobe -v error -show_entries stream=nb_frames -select_streams v -of csv=p=0 "out/$2/final-$1.mp4")"
  else say "$1 $2 실패 $(echo "$r" | tail -1)"; fi
}
for v in howto care; do for l in $LS; do one $v "$l"; done; done; say 끝
