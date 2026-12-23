#!/usr/bin/env python3
"""guide-copy/{lang}.json + 앱 화면 캡처 → ../{lang}/guide.html (사용설명, 20개 언어)

    python3 build_guide.py            # 전체
    python3 build_guide.py ko en      # 일부

- 카피의 @키는 앱 번역 파일에서 **바로** 읽는다(없는 키면 실패). app-strings.json 은 홈 목업용이라 쓰지 않는다.
- 화면 그림은 앱을 그대로 캡처한 _shorts-build/3d-guide/shots/<lang>(앱 저장소 .ref/guide-shots/run.sh)에서
  누를 곳만 잘라 ../media/guide/<lang>/ 에 만든다. 캡처 PNG 는 커밋하지 않고 위치표(rects.json)와 잘라 낸 webp 만 커밋한다
  — PNG 가 없으면 이미 있는 webp 를 그대로 쓴다.
- 영상 두 편(VIDEOS)은 publish.json 에 유튜브 ID 가 있는 언어에만 나온다.
- 번역은 page-tr/<lang>.txt 를 고치고 tr_pages.py 로 다시 만든다(guide-copy/ko.json 만 직접 고친다).
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "i18n"))
import extract_strings as ex  # noqa: E402
from build import video_figs, SHORTS, YOUTUBE, media_name  # noqa: E402
from common import SITE, og_tags, META, ORDER, LANG_TO_STRINGS, css, esc, head_links, interpolate, switcher  # noqa: E402

VIDEOS = ("app-howto-3d", "self-care-3d")
H = 300   # 잘라 낼 높이(pt, 폭은 393 전체)
# 그림 = (캡처, 기준 상자(rects.json 이름), 기준 상자 위로 보일 높이, 강조 상자[, 잘라 낼 높이])
# 위치는 언어마다 글 길이에 따라 달라지므로 고정값을 쓰지 않고 기준 상자에서 계산한다. 강조가 그림 밖이면 멈춘다.
SELF = lambda r: r
SHOT = {
    "c1": ("settings", "gs", 72, SELF), "c2": ("settings_dialog", "btn", 213, SELF), "c3": ("home_new", "icons", 54, "icons2"),
    "c4": ("dash_empty", "addBox", 96, SELF), "c5": ("add_n1", "code", 168, SELF), "c6": ("add_nameN", "name", 83, SELF),
    "c7": ("add_ok", "ok", 175, SELF), "c8": ("dash_new", "card", 46, None),
    # 걸음수 공개(넓은 카드)
    "h1": ("share_off", "box", 13, "sw", "box"), "h2": ("dash_normal", "card", 8, None, 226), "h3": ("dash_steps", "card", 8, None, 226),
    "d1": ("dash_normal", "card", 46, None), "d2": ("dash_caution", "confirmBox", 180, SELF), "d3": ("home", "sos", 160, SELF),
    "s1": ("settings", "care", 95, SELF), "s2": ("care_1b", "d5box", 94, "days"), "s3": ("care_2c", "contact", 222, SELF),
    "s4": ("care_3b", "msgField", 71, "msgBox"), "s5": ("care_4b", "agree", 186, SELF),
}


def _slice(path, start, end):
    """style.css / site.js 의 마커 구간을 그대로 가져온다 — 영상 플레이어 규칙을 두 벌로 만들지 않으려는 것."""
    with open(os.path.join(ROOT, path), encoding="utf-8") as f: text = f.read()
    a = text.index("\n", text.index(start)) + 1
    return text[a:text.index(end, a)]


def crop(png, out, y, h):
    """폭 전체 × (y, 높이 h)pt 를 잘라 webp 로. 캡처가 없거나 이미 최신이면 그대로 둔다."""
    if not os.path.exists(png):
        if not os.path.exists(out): sys.exit(f"오류: 캡처도 그림도 없습니다 — {png}")
        return
    if os.path.exists(out) and os.path.getmtime(out) > max(os.path.getmtime(png), os.path.getmtime(os.path.abspath(sys.argv[0]))): return
    subprocess.run(["cwebp", "-quiet", "-q", "82", "-crop", "0", str(y * 3), "1179", str(h * 3), "-resize", "786", "0", png, "-o", out], check=True)


def shots(code):
    src = os.path.join(ROOT, "_shorts-build/3d-guide/shots", code); out = os.path.join(ROOT, "media/guide", code)
    os.makedirs(out, exist_ok=True)
    rects = json.load(open(os.path.join(src, "rects.json"), encoding="utf-8")); html = {}
    for k, (name, base, above, ring, *tall) in SHOT.items():
        if name == "add_nameN": name = f'add_n{rects["add_meta"]["nameN"][0]}'   # 이름을 다 친 마지막 장
        rc = rects[name]; bx = rc[base]
        H_ = round(bx[3] + 2 * above) if tall == ["box"] else tall[0] if tall else H
        y = max(0, min(max(round(bx[1] - above), round(bx[1] + bx[3] + 8 - H_)), 852 - H_))   # 기준 상자가 길면 그만큼 내려 자른다
        f = os.path.join(out, k + ".webp")
        crop(os.path.join(src, name + ".png"), f, y, H_)
        r = None
        if ring == "icons2":   # 복사·공유 두 버튼(아랍어는 왼쪽에 있다)
            x0 = 47 if META[code][1] == "rtl" else 258; r = [x0 + 4, bx[1] + .5, 80, 37]
        elif ring == "days": r = [29, bx[1], 334, 108]
        elif ring == "msgBox": m = rc["msg"]; r = [32, m[1] - 10, 329, m[3] + 21]   # 이름표를 뺀 입력 상자만
        elif ring is SELF: r = bx
        elif ring: r = rc[ring]
        mark = ""
        if r:
            p = 4; x, t, w, h = r[0] - p, r[1] - p - y, r[2] + 2 * p, r[3] + 2 * p
            if t < 0 or t + h > H_ + 1: sys.exit(f"오류: {code} {k} 강조({t:.0f}~{t + h:.0f})가 그림({H_}) 밖이다")
            mark = f'<i style="left:{x/3.93:.1f}%;top:{t/H_*100:.1f}%;width:{w/3.93:.1f}%;height:{h/H_*100:.1f}%"></i>'
        html[k] = f'<span class="gd-shot"' + (f' style="aspect-ratio:393/{H_}"' if tall else "") + f'><img src="/media/guide/{code}/{k}.webp" width="786" height="{H_ * 2}" alt="" loading="lazy">{mark}</span>'
    return html


def main(code):
    copy = json.load(open(os.path.join(HERE, "guide-copy", code + ".json"), encoding="utf-8"))
    app = ex.extract(LANG_TO_STRINGS[code]); pic = shots(code)

    def T(s):
        out = interpolate(s, app); bad = re.findall(r"@[a-z][a-z0-9_]{3,}", out)
        if bad: sys.exit(f"오류: 앱 문구에 없는 @키 {bad}")
        return out

    def cards(rows, num=True):
        out = []
        for i, s in enumerate(rows, 1):
            top = f'<span class="gd-n">{i}</span>' if num else ""
            if s.get("who"): top += f'<span class="gd-who {s["who"]}">{copy["who_" + s["who"]]}</span>'
            if s.get("compare"):   # 넓은 카드: 왼쪽 설명 + 오른쪽에 내 폰에서 보이는 모습 비교
                fig = "".join(f'<figure>{pic[c["img"]]}<figcaption><b>{T(c["h"])}</b>{T(c["d"])}</figcaption></figure>' for c in s["compare"])
                out.append(f'<li class="gd-card gd-wide"><div class="gd-txt"><div class="gd-top">{top}</div><p class="h">{T(s["h"])}</p><p class="d">{T(s["d"])}</p>{pic[s["img"]]}</div>'
                           f'<div class="gd-cmp"><p>{T(s["compare_h"])}</p><div>{fig}</div></div></li>')
                continue
            out.append(f'<li class="gd-card">{pic[s["img"]]}<div class="gd-txt">' + (f'<div class="gd-top">{top}</div>' if top else "")
                       + f'<p class="h">{T(s["h"])}</p><p class="d">{T(s["d"])}</p></div></li>')
        return "\n".join(out)

    play, replay = SHORTS[code]["play"], SHORTS[code]["replay"]
    def vid(v, cap):   # 유튜브에 올라가고 포스터가 있는 언어에만 낸다
        if (v, code) not in YOUTUBE or not os.path.exists(os.path.join(ROOT, "media/shorts", code, media_name(code, v) + ".jpg")):
            print(f"  ⚠ {code} {v}: 유튜브 ID 나 포스터가 없어 영상을 뺍니다"); return ""
        return f'<div class="vlist guide-video">\n{video_figs(code, [(v, cap)], play, replay, "      ", youtube=True)}\n    </div>'

    bcp, direction = META[code][:2]; langs = list(META)
    R = {k.upper(): T(v) for k, v in copy.items() if isinstance(v, str)}
    R |= {"META_TITLE": esc(copy["meta_title"]), "META_DESC": esc(copy["meta_desc"]), "HTML_LANG": bcp, "DIR_ATTR": ' dir="rtl"' if direction == "rtl" else "",
          "PATH": f"/{code}/", "BRAND": esc(app["app_name"]), "HEAD_LINKS": head_links(code, langs, "guide.html"), "SWITCHER": switcher(code, langs, "guide.html"),
          "OG_TAGS": og_tags(f"{SITE}/{code}/guide.html", copy["meta_title"], copy["meta_desc"], META[code][2], app["app_name"]),
          "CSS_BASE": css("base.css"), "CSS_FOOTER": css("footer.css"), "CSS_VIDEO": _slice("style.css", "@video-css:start", "/* @video-css:end"),
          "JS_VIDEO": _slice("site.js", "@video-js:start", "// @video-js:end"), "JS_LANG": css("lang-menu.js"),
          "VIDEO_HOWTO": vid(VIDEOS[0], copy["video_howto"]), "VIDEO_CARE": vid(VIDEOS[1], copy["video_care"]),
          "CONNECT": cards(copy["connect"]), "DAILY": cards(copy["daily"], False), "CARE_STEPS": cards(copy["care_steps"]),
          "CARE_FLOW": "\n".join(f'<li><p class="h">{T(s["h"])}</p><p class="d">{T(s["d"])}</p></li>' for s in copy["care_flow"]),
          "CARE_NOTES": "\n".join(f"<li>{T(s)}</li>" for s in copy["care_notes"])}
    page = open(os.path.join(HERE, "guide-template.html"), encoding="utf-8").read()
    for k, v in R.items(): page = page.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{[A-Z_]+\}\}", page)
    if left: sys.exit(f"오류: 채우지 않은 자리 {set(left)}")
    open(os.path.join(ROOT, code, "guide.html"), "w", encoding="utf-8").write(page); print(f"  생성  /{code}/guide.html  ({len(page) / 1024:.1f} KB)")


if __name__ == "__main__":
    for c in sys.argv[1:] or ORDER: main(c)
