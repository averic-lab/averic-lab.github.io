#!/usr/bin/env python3
"""언어별 정지 화면 확인: python3 tools/chk.py <언어> [howto|careA|careB ...] → out/<언어>/chk_<장면>.jpg
시각은 한국어판과 같은 핵심 순간(박). 샘플 6장이라 거칠지만 글자·자리 확인에는 충분하다."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T = {'howto': (0.48, [6, 13, 17, 26, 30.6, 35.5, 42, 47.6, 54.2, 59.5, 62, 65.5, 76, 82.5, 90.5, 93.2, 99, 108.5, 114.5, 126]),
     'careA': (0.53581, [10.5, 20, 23, 38, 50, 60, 66, 74, 77, 83]),
     'careB': (0.53581, [3, 7.5, 9.6, 13.5, 16, 17.6, 22, 24.7, 27.6, 29.7, 34, 44])}
def go(lang, seg):
    b, ts = T[seg]; ts = [round(x * b, 2) for x in ts]; d = os.path.join('out', '' if lang == 'ko' else lang, seg)
    subprocess.run(['rm', '-rf', d]); r = subprocess.run(['node', 'tools/render.mjs', seg, 'stills', ','.join(map(str, ts)), '6'], env={**os.environ, 'LANGID': lang}, capture_output=True, text=True)
    bad = [l for l in (r.stdout + r.stderr).split('\n') if l and not l.startswith('still') and '404' not in l]
    return lang, seg, bad
def sheet(lang):
    d = os.path.join('out', '' if lang == 'ko' else lang); fs = [f'{d}/{g}/still_{round(x * T[g][0], 2):.2f}.png' for g in T for x in T[g][1]]; n, W = len(fs), 206
    f = ''.join(f'[{i}:v]scale={W}:-1[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n))
    lay = '|'.join(f'{(i % 11) * (W + 2)}_{(i // 11) * (W * 16 // 9 + 2)}' for i in range(n)); o = f'{d}/chk.jpg'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *sum((['-i', f] for f in fs), []), '-filter_complex', f'{f}xstack=inputs={n}:layout={lay}:fill=black', '-frames:v', '1', '-q:v', '2', o], check=True)
if __name__ == '__main__':
    langs = sys.argv[1].split(','); segs = sys.argv[2:] or list(T)
    with ThreadPoolExecutor(3) as p:
        for r in p.map(lambda x: go(*x), [(l, s) for l in langs for s in segs]): print(*r)
    for l in langs:
        if not sys.argv[2:]: sheet(l)
