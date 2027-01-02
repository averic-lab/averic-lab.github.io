#!/bin/bash
# 홈 「쇼츠 홍보 영상」 작은 그림을 전부 다시 만든다 — 이미 있는 편의 포스터를 바꿨을 때만. 새 편은 i18n/build.py 가 알아서 만든다
cd "$(dirname "$0")/.."; rm -f home/v/*.webp; python3 i18n/build.py; ls home/v | wc -l; du -sh home/v
