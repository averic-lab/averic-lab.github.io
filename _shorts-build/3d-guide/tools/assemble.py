# 사용설명 영상 두 편 잇기:  python3 tools/assemble.py howto|care [언어=ko]
#   → out/<언어>/<편>.mp4 (유튜브용 고화질)  · 소리 -22 LUFS / TP -1.5 dBTP(2단계 loudnorm)
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); BGM = os.path.join(ROOT, '../../media/bgm/')
which, lang = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'ko'); O = os.path.join(ROOT, 'out') if lang == 'ko' else os.path.join(ROOT, 'out', lang)
# 곡 시작 = 원곡 첫 박(tempo.py 실측). 1마디 뒤로 밀지 않는다 — 장면은 모두 마디에서 시작한다
CFG = {'howto': dict(segs=['howto'], music='sports-highlights.mp3', start=0.11, loop=(44 * 0.48, 28 * 0.48), mv=0.5, sv=2.2), 'care': dict(segs=['careA', 'careB'], music='forever-in-my-heart.mp3', start=0.25, mv=0.75, sv=1.9)}[which]
def run(c):
    r = subprocess.run(c, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-3000:]); sys.exit(1)
    return r.stderr
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
V = [os.path.join(O, s + '.mp4') for s in CFG['segs']]; D = [dur(v) for v in V]; T = sum(D); n = len(V); inp = []; fl = []
for i, v in enumerate(V): inp += ['-i', v]; fl.append(f'[{i}:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[v{i}]')
fl.append(''.join(f'[v{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0[vo]'); inp += ['-ss', str(CFG['start']), '-i', BGM + CFG['music']]
src = f'[{n}:a]'
if 'loop' in CFG:  # 곡의 loop[0]초에서 loop[1]초로 한 번 되돌아간다(4마디 되풀이, 20ms 교차)
    a, z = CFG['loop']; fl.append(f'[{n}:a]asplit[h0][t0];[h0]atrim=0:{a+0.02:.3f}[h1];[t0]atrim=start={z:.3f},asetpts=PTS-STARTPTS[t1];[h1][t1]acrossfade=d=0.02:c1=tri:c2=tri[bg]'); src = '[bg]'
am = [f"{src}aformat=sample_rates=48000:channel_layouts=stereo,volume={CFG['mv']},apad,atrim=0:{T:.3f},afade=t=out:st={T-1.8:.3f}:d=1.8[m]"]; lb = ['[m]']; at = 0
for i, s in enumerate(CFG['segs']):
    inp += ['-i', os.path.join(O, s + '_sfx.wav')]; ms = int(at * 1000); am.append(f"[{n+1+i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={CFG['sv']},adelay={ms}|{ms}[e{i}]"); lb.append(f'[e{i}]'); at += D[i]
am.append(''.join(lb) + f'amix=inputs={len(lb)}:normalize=0:duration=first[mix]')
wav, vid, fin = [os.path.join(O, f'_{which}{x}') for x in ('.wav', '_v.mp4')] + [os.path.join(O, f"final-{which}.mp4")]
run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fl + am), '-map', '[vo]', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', vid, '-map', '[mix]', wav])
r = run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-22:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']); m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-22:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vid, '-i', wav, '-af', af, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{T:.3f}', fin])
r = run(['ffmpeg', '-hide_banner', '-i', fin, '-af', 'ebur128=peak=true', '-f', 'null', '-']); print(fin, f'{T:.2f}s'); print(' '.join(r[r.rindex('Summary:'):].split()))
