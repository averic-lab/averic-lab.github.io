#!/bin/bash
# 홈 「쇼츠 홍보 영상」 그림: media/shorts/<언어>/의 포스터를 너비 400 webp 로 줄여 ../home/v/ 에 둔다
cd "$(dirname "$0")/.."; mkdir -p home/v
for d in media/shorts/*/; do c=$(basename $d); [ $c = ko ] && L="app-intro-3d app-howto-3d self-care-3d before-departure-3d disaster-72h" || L="anbu-3d app-howto-3d self-care-3d before-departure-3d disaster-72h"
  for i in $L; do s=$d$i; [ $c = ko ] || s=$s-$c; [ -f $s.jpg ] && cwebp -quiet -q 74 -resize 400 711 $s.jpg -o home/v/$c-$i.webp || echo "없음 $s.jpg"; done; done; ls home/v | wc -l; du -sh home/v
