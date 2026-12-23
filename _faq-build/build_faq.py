#!/usr/bin/env python3
"""copy/{lang}.json → ../{lang}/faq.html (자주 묻는 질문, 20개 언어 — 주제별 접이식 + 실제 앱 화면 세 장)

    python3 build_faq.py            # 전체
    python3 build_faq.py ko en      # 일부

- 문구의 @키는 앱 번역 파일, @push_* 는 서버 알림 문구(anbucheck-server/i18n/messages.py)에서 바로 읽는다 — 옮겨 적지 않는다.
- 그림은 build_guide.py 와 같은 캡처(앱 저장소 .ref/guide-shots, `--name "FAQ 안내"`)를 잘라 쓴다.
- 번역은 page-tr/<lang>.txt 를 고치고 tr_pages.py 로 다시 만든다(copy/ko.json 만 직접 고친다).
"""
import importlib.util, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "i18n"))
import extract_strings as ex  # noqa: E402
from build_guide import crop  # noqa: E402
from common import SITE, og_tags, META, ORDER, LANG_TO_STRINGS, css, esc, head_links, interpolate, switcher  # noqa: E402

SERVER = os.path.join(ROOT, "../anbucheck-server/i18n/messages.py")
SHOT = {"battery": 41, "steps": 70, "location": 117}   # 안내 상자 위로 보일 높이(pt) — 시작 y는 언어마다 상자 위치에서 계산
H = 168


def shots(code):
    src = os.path.join(ROOT, "_shorts-build/3d-guide/shots", code); out = os.path.join(ROOT, "media/guide", code); os.makedirs(out, exist_ok=True)
    rects = json.load(open(os.path.join(src, "rects.json"), encoding="utf-8")); html = {}
    for k, above in SHOT.items():
        x, t, w, h = rects["faq_" + k]["box"]; y = max(0, min(max(round(t - above), round(t + h + 8 - H)), 852 - H))
        if not (y + 4 <= t and t + h <= y + H - 4): sys.exit(f"오류: {code} {k} 안내({t}~{t + h})가 그림 밖이다")
        crop(os.path.join(src, f"faq_{k}.png"), os.path.join(out, f"q-{k}.webp"), y, H)
        p = 4; box = f"left:{(x-p)/3.93:.1f}%;top:{(t-p-y)/H*100:.1f}%;width:{(w+2*p)/3.93:.1f}%;height:{(h+2*p)/H*100:.1f}%"
        html[k] = f'<span class="fq-shot" style="aspect-ratio:393/{H}"><img src="/media/guide/{code}/q-{k}.webp" width="786" height="{H*2}" alt="" loading="lazy"><i style="{box}"></i></span>'
    return html


def main(code):
    copy = json.load(open(os.path.join(HERE, "copy", code + ".json"), encoding="utf-8")); raw = json.dumps(copy, ensure_ascii=False)
    spec = importlib.util.spec_from_file_location("srv", SERVER); srv = importlib.util.module_from_spec(spec); spec.loader.exec_module(srv)
    keys = set(re.findall(r"@([a-z][a-z0-9_]{3,})", raw))
    ex.KEYS = sorted(set(ex.KEYS) | {k for k in keys if not k.startswith("push_")})
    text = ex.extract(LANG_TO_STRINGS[code]) | {k: v for k, v in srv.MESSAGES[srv.resolve_locale(META[code][2])].items() if k in keys}
    pic = shots(code)

    def T(s):
        out = interpolate(s, text); bad = re.findall(r"@[a-z][a-z0-9_]{3,}", out)
        if bad: sys.exit(f"오류: 문구에 없는 @키 {bad}")
        return out

    # 앱 버튼 문구에는 대괄호가 이미 든 것이 있다([📍 위치 전달하기]) — 겹치면 안 된다
    para = lambda p: "<ul>" + "".join(f"<li>{T(x)}</li>" for x in p["ul"]) + "</ul>" if isinstance(p, dict) else f"<p>{T(p)}</p>"
    secs, ids = [], []
    for s in copy["sections"]:
        ids.append(s["id"]); qs = []
        for i in s["items"]:
            ids.append(i["id"])
            qs.append(f'        <details class="fq" id="{i["id"]}"><summary>{T(i["q"])}</summary><div class="fq-a">{"".join(map(para, i["a"]))}{pic[i["img"]] if i.get("img") else ""}</div></details>')
        secs.append(f'      <section class="fq-sec" id="{s["id"]}">\n        <h2>{T(s["h"])}</h2>\n' + (f'        <p class="fq-sec-p">{T(s["p"])}</p>\n' if s.get("p") else "") + (f'        <p class="fq-sec-p fq-since">{T(s["since"])}</p>\n' if s.get("since") else "") + "\n".join(qs) + "\n      </section>")
    if len(ids) != len(set(ids)): sys.exit("오류: id 가 겹친다")

    bcp, direction = META[code][:2]; langs = list(META)
    R = {k.upper(): T(v) for k, v in copy.items() if isinstance(v, str)}
    R |= {"META_TITLE": esc(copy["meta_title"]), "META_DESC": esc(copy["meta_desc"]), "HTML_LANG": bcp, "DIR_ATTR": ' dir="rtl"' if direction == "rtl" else "",
          "PATH": f"/{code}/", "BRAND": esc(text["app_name"]), "HEAD_LINKS": head_links(code, langs, "faq.html"), "SWITCHER": switcher(code, langs, "faq.html"),
          "OG_TAGS": og_tags(f"{SITE}/{code}/faq.html", copy["meta_title"], copy["meta_desc"], META[code][2], text["app_name"]),
          "CSS_BASE": css("base.css"), "CSS_FOOTER": css("footer.css"),
          "JS_LANG": css("lang-menu.js"),
          "TOC": "".join(f'<li><a class="fq-link" href="#{s["id"]}">{T(s["h"])}</a></li>' for s in copy["sections"]), "SECTIONS": "\n".join(secs)}
    page = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
    for k, v in R.items(): page = page.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{[A-Z_]+\}\}", page)
    if left: sys.exit(f"오류: 채우지 않은 자리 {set(left)}")
    open(os.path.join(ROOT, code, "faq.html"), "w", encoding="utf-8").write(page)
    print(f"  생성  /{code}/faq.html  질문 {sum(len(s['items']) for s in copy['sections'])}개")


if __name__ == "__main__":
    for c in sys.argv[1:] or ORDER: main(c)
