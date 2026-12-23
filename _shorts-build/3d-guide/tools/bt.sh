#!/bin/bash
# tools/bt.sh <장면> <박들 쉼표> [폭] — 박 단위 정지 화면
T=$(python3 -c "print(','.join(f'{float(x)*${BEAT:-0.48}:.2f}' for x in '$2'.split(',')))"); "$(dirname "$0")/st.sh" $1 $T ${3:-300}
