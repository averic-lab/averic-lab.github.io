#!/usr/bin/env python3
"""페이지에 나오는 글자만 남긴 글꼴을 언어마다 만든다 → ../home/fonts/, dist/fonts-<언어>.css

    python3 -m venv <폴더> && <폴더>/bin/pip install fonttools brotli
    <폴더>/bin/python3 fonts.py [언어 …]      # 문장이 바뀌면 다시 돌리고, 이어서 python3 ../i18n/build.py

원본 글꼴(모두 SIL OFL)은 처음 한 번 fontcache/ 에 받는다(git 제외). 제목 = 명조, 본문 = 고딕.
유럽어는 글자 수가 적어 통째로 페이지에 넣고, 한국어·한자권은 첫 화면 글자만 페이지에 넣고 나머지는 파일로 받는다.
아랍어·힌디어·태국어는 글자가 이어 붙으므로 둘로 나누지 않는다(나누면 글자 모양이 깨진다) — 파일로 받고 미리 불러온다."""
import base64, io, os, re, subprocess, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path[:0] = [HERE, os.path.join(ROOT, "i18n")]
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
import build as B, home
GF = "https://github.com/google/fonts/raw/main/ofl/"
SRC = {"gb": GF + "gowunbatang/GowunBatang-Bold.ttf", "pv": "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2",
       "ns": GF + "notoserif/NotoSerif%5Bwdth%2Cwght%5D.ttf", "jaS": GF + "zenoldmincho/ZenOldMincho-Bold.ttf", "jaG": GF + "notosansjp/NotoSansJP%5Bwght%5D.ttf",
       "scS": GF + "notoserifsc/NotoSerifSC%5Bwght%5D.ttf", "scG": GF + "notosanssc/NotoSansSC%5Bwght%5D.ttf", "tcS": GF + "notoseriftc/NotoSerifTC%5Bwght%5D.ttf", "tcG": GF + "notosanstc/NotoSansTC%5Bwght%5D.ttf",
       "arS": GF + "notonaskharabic/NotoNaskhArabic%5Bwght%5D.ttf", "arG": GF + "notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf",
       "hiS": GF + "notoserifdevanagari/NotoSerifDevanagari%5Bwdth%2Cwght%5D.ttf", "hiG": GF + "notosansdevanagari/NotoSansDevanagari%5Bwdth%2Cwght%5D.ttf",
       "thS": GF + "notoserifthai/NotoSerifThai%5Bwdth%2Cwght%5D.ttf", "thG": GF + "notosansthai/NotoSansThai%5Bwdth%2Cwght%5D.ttf"}
# 언어 → (제목 글꼴 차례, 본문 글꼴 차례). 앞 글꼴에 없는 글자만 다음 글꼴이 맡는다
USE = {"ko": (["gb"], ["pv"]), "ja": (["jaS"], ["jaG"]), "zh-CN": (["scS"], ["scG"]), "zh-TW": (["tcS"], ["tcG"]), "ru": (["ns"], ["pv"]), "vi": (["ns"], ["pv"]),
       "ar": (["arS", "gb"], ["arG", "pv"]), "hi": (["hiS", "gb"], ["hiG", "pv"]), "th": (["thS", "gb"], ["thG", "pv"])}
WHOLE = {"ar", "hi", "th"}; SPLIT = {"ko", "ja", "zh-CN", "zh-TW"}
SCRIPT = {"ar": r"[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff\u200c\u200d]", "hi": r"[\u0900-\u097f\u200c\u200d\u25cc]", "th": r"[\u0e00-\u0e7f]"}


def src(k):
    p = os.path.join(HERE, "fontcache", k + (".woff2" if k == "pv" else ".ttf"))
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True); subprocess.run(["curl", "-sSfL", "-o", p, SRC[k]], check=True)
    return p


_cmap = {}
def cmap(k):
    if k not in _cmap: _cmap[k] = set(TTFont(src(k), lazy=True).getBestCmap())
    return _cmap[k]


def make(k, chars, title):
    f = TTFont(src(k))
    if "fvar" in f:
        ax = {a.axisTag: a for a in f["fvar"].axes}; lim = {}
        if "wdth" in ax: lim["wdth"] = 100
        if title: lim["wght"] = 700
        f = instancer.instantiateVariableFont(f, lim) if lim else f
        if "gvar" in f: [f["gvar"].variations.setdefault(g, []) for g in f.getGlyphOrder()]  # 변하지 않는 글자(빈칸 등)는 값이 비어 있어 자르다가 멈춘다
    o = subset.Options(); o.layout_features = ["*"] if title or k not in ("pv",) else ["kern", "liga", "calt", "ccmp", "mark", "mkmk", "locl"]; o.flavor = "woff2"; o.notdef_outline = True; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f); f.flavor = "woff2"; b = io.BytesIO(); f.save(b); return b.getvalue()


ur = lambda cs: ",".join("U+%X" % ord(c) for c in sorted(cs))
def run(code):
    import json
    ts = json.load(open(os.path.join(ROOT, "i18n", "translations.json"), encoding="utf-8")); en = json.load(open(os.path.join(ROOT, "i18n", "strings.en.json"), encoding="utf-8"))
    tr = dict(en); tr.update({k: v for k, v in ts[code].items() if v}); tok, T = home.data(code, tr, B); page = home.fill(tok); page = re.sub(r"<(script|style|svg)\b.*?</\1>", "", page, flags=re.S)
    import html as H
    body = H.unescape(re.sub(r"<[^>]+>", "", page)) + json.dumps(T, ensure_ascii=False); full = set(body) | set(body.upper()) | set(map(chr, range(32, 127)))
    full = {c for c in full if c >= " " and unicodedata.category(c) not in ("So", "Co", "Cs", "Cn") and ord(c) not in range(0xFE00, 0xFE10) and c != "\u20e3"}
    # 언어 이름 20개는 각 나라 글자라 이 언어 글꼴로 그리지 않는다
    own = H.unescape(re.sub(r"<[^>]+>", "", re.sub(r'<a href="[^"]*" lang="[^"]*" data-l.*?</a>', "", page, flags=re.S))) + json.dumps(T, ensure_ascii=False); own = set(own) | set(own.upper()) | set(map(chr, range(32, 127))); full &= own
    a = page.index("<header"); b = page.index('data-s="day"'); first = {c for c in H.unescape(re.sub(r"<[^>]+>", "", re.sub(r'<div id="lm".*?</div>', "", page[a:b], flags=re.S))) + "".join(T[k][0] for k in T if k.startswith("who_")) + "App Store Google Play" if c > " "} & full
    css, total = "", 0; os.makedirs(os.path.join(ROOT, "home", "fonts"), exist_ok=True); pre = ""
    for name, weight, ks, title, tag in (("Gowun Batang", "700", USE.get(code, (["gb"],))[0], True, "serif"), ("AB Sans", "45 920", USE.get(code, (0, ["pv"]))[1], False, "sans")):
        left = set(full)
        for i, k in enumerate(ks):
            mine = {c for c in left if ord(c) in cmap(k)}
            if code in SCRIPT: mine = {c for c in mine if re.match(SCRIPT[code], c)} if i == 0 else mine
            left -= mine; rng = "" if len(ks) == 1 else ";unicode-range:" + ur(mine); w = make(k, mine | ({" "} if code in SCRIPT else set()), title); total += len(w)
            inline = lambda d, r: f"@font-face{{font-family:'{name}';font-weight:{weight};src:url(data:font/woff2;base64,{base64.b64encode(d).decode()}) format('woff2'){r}}}\n"
            if code in SPLIT or (code in WHOLE and i == 0):
                p = f"/home/fonts/{code}-{tag}.woff2"; open(ROOT + p, "wb").write(w); css += f"@font-face{{font-family:'{name}';font-weight:{weight};font-display:swap;src:url({p}) format('woff2'){rng}}}\n"
                if code in SPLIT: f = first & mine; css += inline(make(k, f, title), ";unicode-range:" + ur(f))
                else: pre += p + " "
            else: css += inline(w, rng)
        if left - set("\u200b\u00a0\u2011"): print("  ⚠", code, tag, "글꼴에 없는 글자:", "".join(sorted(left)))
    if code == "vi": css += ""
    open(os.path.join(HERE, "dist", f"fonts-{code}.css"), "w", encoding="utf-8").write(css); print(f"{code}: 글자 {len(full)} · 글꼴 {total//1024}KB · 페이지에 넣은 것 {len(css)//1024}KB {pre}")


if __name__ == "__main__":
    for c in sys.argv[1:] or B.ORDER: run(c)
