#!/usr/bin/env python3
"""사용설명·FAQ 번역 파일 만들기. 원문 = guide-copy/ko.json(사용설명), copy/ko.json(FAQ).
번역은 page-tr/<언어>.txt 에 '# guide' / '# faq' 두 묶음, 원문 문자열 순서대로 한 줄에 하나.
  python3 tr_pages.py list          원문을 번호와 함께 보기
  python3 tr_pages.py <언어...>     번역 json 만들기(태그·@키 개수가 원문과 다르면 오류)
"""
import copy, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); SKIP = {"id", "img", "who", "footer_copyright", "footer_home", "footer_faq", "footer_guide", "footer_privacy", "footer_terms"}
def walk(o, f):
    if isinstance(o, dict): return {k: (v if k in SKIP and not isinstance(v, (list, dict)) else walk(v, f)) for k, v in o.items()}
    if isinstance(o, list): return [walk(x, f) for x in o]
    return f(o)
DIR = {"guide": "guide-copy", "faq": "copy"}
def src(p): return json.load(open(f"{H}/{DIR[p]}/ko.json", encoding="utf-8"))
def flat(o): r = []; walk(o, lambda s: r.append(s) or s); return r
sig = lambda s: (sorted(re.findall(r"@[a-z_0-9]+", s)), len(re.findall(r"<b>", s)), len(re.findall(r"</b>", s)), len(re.findall(r"<a ", s)), len(re.findall(r"</a>", s)), len(re.findall(r"<strong>", s)))
def footers(l):
    c = json.load(open(f"{H}/guide-copy/{l}.json", encoding="utf-8")), json.load(open(f"{H}/copy/{l}.json", encoding="utf-8")); return {k: v for d in c for k, v in d.items() if k.startswith("footer_")}
def make(l):
    t = open(f"{H}/page-tr/{l}.txt", encoding="utf-8").read(); parts = re.split(r"^# (guide|faq)\n", t, flags=re.M); d = dict(zip(parts[1::2], parts[2::2])); foot = footers(l); err = 0
    foot["footer_guide"] = [x for x in d["guide"].split("\n") if x.strip()][2]   # 바닥글의 사용설명 이름 = 사용설명 페이지 눈썹 글
    for p in ("guide", "faq"):
        ko = src(p); want = flat(ko); got = [x for x in d[p].split("\n") if x.strip()]
        if len(got) != len(want):
            print(l, p, "줄 수", len(got), "≠", len(want))
            for i, (a, b) in enumerate(zip(want, got)):
                if sig(a) != sig(b): print("  처음 어긋난 곳", i + 1, a[:60], "|", b[:60]); break
            err = 1; continue
        for i, (a, b) in enumerate(zip(want, got)):
            if sig(a) != sig(b): print(l, p, i + 1, "태그·키 다름", sig(a), sig(b), b[:90]); err = 1
        it = iter(got); out = walk(copy.deepcopy(ko), lambda s: next(it).replace("/ko/", f"/{l}/"))
        for k in list(out):
            if k.startswith("footer_") and k in foot: out[k] = foot[k]
        json.dump(out, open(f"{H}/{DIR[p]}/{l}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(l, "오류" if err else "ok")
if __name__ == "__main__":
    if sys.argv[1] == "list":
        for p in ("guide", "faq"): [print(p, i + 1, s) for i, s in enumerate(flat(src(p)))]
    else: [make(x) for x in sys.argv[1:]]
