"""홈 20개 언어 페이지를 만든다 — i18n/build.py 가 불러 쓴다(단독 실행하지 않는다).

- 틀: src/index.html ({{토큰}}), 스타일·첫 스크립트: dist/(build.sh 산출물), 글꼴: dist/fonts-<언어>.css(fonts.py 산출물)
- 문장: strings/<언어>.json — 이 페이지에만 있는 문장. 메뉴·문의·회사 정보·공유 문구는 i18n/translations.json 을 그대로 쓴다
- **앱 화면 문구와 알림·메일 문구는 번역하지 않는다** — 앱 번역 파일(_dart_value)과 서버 i18n/messages.py·dates.py 에서 읽는다.
  문장 속에서 인용할 때는 @이름@ 으로 쓴다(아래 QUOTE). 앱에서 버튼 이름이 바뀌면 다시 빌드만 하면 따라온다
- 그림(3D 폰 화면·알림)과 놀이·체험이 쓰는 문장은 페이지 머리의 $T 에 JSON 으로 들어간다
"""
import datetime, hashlib, html, importlib.util, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SERVER = os.path.join(os.path.dirname(ROOT), "anbucheck-server")
H12 = {"ko", "ja", "zh-CN", "zh-TW", "en", "hi", "ar"}
# 문장 안의 @이름@ → 앱 번역 파일의 키
QUOTE = {"create": "gs_enable_button", "add": "add_subject_button", "connect": "add_subject_connect", "pause": "self_care_pause_row",
         "share": "nse_delivered_action", "ok": "self_care_ok_action", "contact": "self_care_contact", "care": "self_care_title",
         "settings": "settings_title", "sos": "subject_home_emergency_button", "nick": "self_care_nickname", "msg": "self_care_message"}
# 손글씨 글꼴(Google Fonts). 편지와 체험 편지지에만 쓴다
PEN = {"ko": "Nanum Pen Script", "ja": "Klee One", "zh-CN": "Ma Shan Zheng", "zh-TW": "LXGW WenKai TC", "ar": "Aref Ruqaa",
       "hi": "Kalam", "th": "Mali", "vi": "Patrick Hand"}
APPLE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M17 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9s-1.9-.9-3.2-.8c-1.6 0-3.1.9-4 2.4-1.7 2.9-.4 7.3 1.2 9.7.8 1.2 1.8 2.500 3.100 2.400 1.200 0 1.700-.8 3.200-.8s1.900.8 3.200.8c1.300 0 2.200-1.200 3-2.400.9-1.300 1.300-2.600 1.300-2.700 0 0-2.700-1-2.700-3.900zM14.600 5.400c.7-.8 1.100-1.900 1-3-1 0-2.100.6-2.800 1.400-.6.7-1.200 1.800-1 2.900 1.100.1 2.200-.5 2.800-1.300z"/></svg>'
PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#00c3ff" d="M4 2.500v19l9.500-9.500z"/><path fill="#00e676" d="M4 2.500 13.500 12l3-3z"/><path fill="#ff3a44" d="M4 21.500 13.500 12l3 3z"/><path fill="#ffc900" d="m16.500 9-3 3 3 3 4.500-3z"/></svg>'


def _read(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


_DATES = None
def _dates():
    """서버 i18n/dates.py — 메일·알림의 날짜 모양과 같게. 같은 폴더의 messages 를 불러 쓰므로 서버 경로를 잠깐 연다."""
    global _DATES
    if _DATES is None:
        keep = {k: sys.modules.pop(k) for k in list(sys.modules) if k == "i18n" or k.startswith("i18n.")}
        sys.path.insert(0, SERVER)
        try:
            import i18n.dates as d; _DATES = d
        finally:
            sys.path.remove(SERVER); [sys.modules.pop(k) for k in list(sys.modules) if k == "i18n" or k.startswith("i18n.")]; sys.modules.update(keep)
    return _DATES


def _hash(*paths):
    h = hashlib.sha1()
    for p in paths:
        with open(p, "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:8]


def bin_ver():
    d = os.path.join(ROOT, "home", "bin")
    return _hash(*[os.path.join(d, n) for n in sorted(os.listdir(d))])


def strings(code):
    return json.loads(_read(HERE, "strings", code + ".json"))


def thumb(code, i, base):
    """영상 줄의 작은 그림. 없으면 포스터를 너비 400 webp 로 줄여 만든다(포스터를 바꿨으면 thumbs.sh 로 전부 다시)."""
    p = f"/home/v/{code}-{i}.webp"
    if not os.path.exists(ROOT + p):
        os.makedirs(ROOT + "/home/v", exist_ok=True)
        subprocess.run(["cwebp", "-quiet", "-q", "74", "-resize", "400", "711", ROOT + base + ".jpg", "-o", ROOT + p], check=True)
    return p


def data(code, tr, B):
    """(페이지 토큰, $T). tr = i18n 의 합친 번역, B = i18n/build.py 모듈."""
    S = dict(strings(code)); lc = B.LANG_TO_STRINGS[code]; loc = lc[:2] + "_" + lc[3:].upper()
    sm = B._server_messages().MESSAGES[loc]; app = lambda k: B._dart_value(code, k).replace("\u00a0", " "); d = _dates()
    q = {k: app(v) for k, v in QUOTE.items()}; q["ok"] = q["ok"].strip("[]"); q["share"] = q["share"].strip("[]"); q["okt"] = re.sub(r"^\W+\s*", "", q["ok"])
    sub = lambda s: re.sub(r"@(\w+)@", lambda m: q[m.group(1)], s) if isinstance(s, str) else [sub(x) for x in s]
    S = {k: sub(v) for k, v in S.items()}
    # 시각이 줄 끝에서 둘로 갈라지지 않게(20 h, kl. 20, 20:00 น.)
    stick = lambda v: re.sub(r"(?i)\b(kl\.|godz\.|saat|pukul|um|alle|às|as|las|om) (?=\d)", "\\1\u00a0", re.sub(r"(\d) (?=(?:h|Uhr|น\.|giờ|PM|AM|uur)\b|น\.)", "\\1\u00a0", v)) if isinstance(v, str) and code != "ko" else v
    S = {k: stick(v) for k, v in S.items()}
    at = lambda h, m: d.month_day_time(loc, datetime.datetime(2027, 1, 2, h, m))[len(d.month_day(loc, datetime.date(2027, 1, 2))) + 1:]
    act = app("guardian_activity_prefix") + B.app_sep(code, ko_spaced=True) + app("guardian_activity_active")
    plain = lambda s: re.sub(r"^[^\w]+", "", s)
    nine = re.sub(r"(^|\s)0(\d:)", r"\1\2", at(9, 0)); 
    for k, v in dict(t900=nine, stamp=nine, sent=plain(app("nse_delivered_title")), linked=app("common_connected"), env_h=q["care"], msg_l=q["msg"], m_noact=S["sw_idle"]).items(): S.setdefault(k, v)
    T = {k: S[k] for k in ("bye ins1 ins2 ins3 linked m_usual m_check m_noact m_sleep m_boot m_on s_cut s_back s_shut s_off s_sleep s_boot s_close s_idle s_2h "
         "s_hold s_noact s_ok s_d2 s_d3 more who_me who_mom who_girl who_pal who_sis who_unc day_n today t900 stamp c_sent c_0 c_last c_mail c_push nx_done nx_last "
         "nx_jump msg_0 f_contact f_days jump_t jump_b f_phone f_mail c_ok sent play_say nx nick").split()}
    last = [app("guardian_last_check_days").replace("@days", str(n)) for n in (1, 2, 3)]; last[0] = app("guardian_last_check_days_one").replace("@days", "1")
    if code == "ar": last[1] = app("guardian_last_check_days_two").replace("@days", "2")
    P = lambda k: sm.get("push_self_care_" + k); M = lambda k: sm.get("mail_self_care_" + k)
    T.update(v=bin_ver(), code=code, app=app("app_name"), mycode=app("gs_safety_code_title"), settings=q["settings"], create=q["create"], connect=q["connect"],
             newsub=S.get("newsub") or app("add_subject_title"), code_l=S["code_l"], alias=app("connection_alias_label"), act=act,
             lv=[app("guardian_status_normal")] + [plain(sm[f"push_{k}_title"]) for k in ("caution", "warning", "urgent")],
             al_t=[sm[f"push_{k}_title"] for k in ("caution", "warning", "urgent")],
             al_idle=[sm["push_caution_suspicious_body"], sm["push_warning_suspicious_body"], sm["push_urgent_suspicious_body"].replace("{days}", "3")],
             al_miss=[sm["push_caution_missing_body"], sm["push_warning_body"], sm["push_urgent_body"].replace("{days}", "3")],
             last=last, ok_t=sm["push_auto_report_title"], ok_b=f'{S["who_mom"][0]} · {B._server_messages().activity_body(loc, "active")}', confirmed=q_conf(app), clk="6:04" if code in H12 else "18:04",
             months=[d.month_day(loc, datetime.date(2027, m, 28)).replace("28", "{d}") for m in range(1, 13)], opts=S["opts"].split("|"),
             push=dict(first=P("first_title"), first_b=P("first_body_missing"), last=P("last_title"), last_b=P("last_body"), notice=P("notice_title"), notice_b=P("notice_body"),
                       mid1=P("mid1_title"), mid1_two=P("mid1_title_two"), mid1_b=P("mid1_body"), mid2=P("mid2_title"), mid2_b=P("mid2_body")),
             mail=dict(subj=M("contact_subject"), intro=M("contact_intro").split("\n")[-1], ask=M("ask_subject"), days=M("ask_days"), days_one=M("ask_days_one"), by=M("ask_by"), tom=M("ask_tomorrow"), btn=M("ask_button"), nbtn=app("self_care_ok_action"),
                       sp="" if code in ("ja", "zh-CN", "zh-TW") else " "),
             penName=f"'{PEN.get(code, 'Caveat')}'", pen1="".join(sorted(set(re.sub(r"<[^>]+>|\s", "", S["pen"])))),
             penUrl="https://fonts.googleapis.com/css2?family=" + PEN.get(code, "Caveat").replace(" ", "+") + ("" if code in PEN else ":wght@500") + "&display=swap",
             allUrl="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" if code == "ko" else "")
    e = html.escape; bare = lambda s: re.sub(r"</?(?!br)[^>]+>", "", s)
    store = (f'<a href="https://apps.apple.com/{B.APP_STORE_COUNTRY[code]}/app/id6762031850">{APPLE}<span>App Store</span></a>'
             f'<a href="https://play.google.com/store/apps/details?id=kr.co.anbucheck.live">{PLAY}<span>Google Play</span></a>')
    def lang_link(c, menu):
        bcp, _dir, _og, _l, native = B.META[c]; cur = ' aria-current="true"' if menu and c == code else ""
        return f'<a href="/{c}/" lang="{bcp}" data-l="{c}"{cur}><i aria-hidden="true">{B.FLAG[c]}</i>{native}</a>'
    p = f"/{code}/"
    co = S.get("f_co") or f'{tr["footer_name_value"]} · {tr["footer_rep_label"]}: {tr["footer_rep_value"]} · {tr["footer_reg_label"]}: 334-44-01264<br>{re.sub("<br>", " ", tr["footer_addr_value"])}<br>'
    foot = (f'<nav aria-label="{e(S["foot_aria"])}"><a href="{p}guide.html">{tr["nav_guide"]}</a><a href="{p}faq.html">{tr["nav_faq"]}</a><a href="{p}shorts.html">{S["f_shorts"]}</a>'
            f'<a href="{p}privacy-policy.html">{tr["footer_privacy"]}</a><a href="{p}terms-of-service.html">{tr["footer_terms"]}</a></nav>'
            f'<p>{co}<a href="mailto:anbucheck1018@gmail.com" dir="ltr">anbucheck1018@gmail.com</a></p><p>{S.get("f_sos") or app("self_care_not_emergency")}</p><p dir="ltr">© 2027 Averic Lab</p>')
    # 홈 영상 줄 = 영상 페이지(shorts.html)와 같은 목록·같은 순서(최신이 앞). 여기에 편을 적어 고정하지 말 것
    if not B.YOUTUBE: sys.exit("오류: 홈 영상 — publish.json 을 읽지 못해 유튜브 주소가 없다")
    vh = ""
    for i, t in B.SHORTS[code]["all"]:
        yt, base = B.YOUTUBE.get((i, code)), f"/media/shorts/{code}/{B.media_name(code, i)}"
        vh += f'<a href="{f"https://www.youtube.com/shorts/{yt}" if yt else base + ".mp4"}"><img src="{thumb(code, i, base)}" alt="" width="400" height="711" loading="lazy"><span>{e(t)}</span></a>'
    og = B.META[code][2]
    head = "\n".join([f'<title>{e(S["seo_t"])}</title>', f'<meta name="description" content="{e(S["seo_d"])}">', '<meta name="theme-color" content="#ffe3c2">',
                      '<link rel="icon" href="/home/icon.webp">', B.head_links(code), B.og_tags(f"{B.SITE}/{code}/", tr["og_title"], tr["og_desc"], og, tr["brand"], tr["tw_desc"])])
    tok = {k: v for k, v in S.items() if isinstance(v, str)}
    tok.update(ask_h=S.get("ask_h") or bare(tr["contact_title_html"]), ask_p=S.get("ask_p") or tr["contact_sub"], ask_file=S.get("ask_file") or tr["file_help"],
               HTML_LANG=B.META[code][0], DIR_ATTR=' dir="rtl"' if B.META[code][1] == "rtl" else "", HEAD=head, PATH=p, LANG_CURRENT=B.META[code][3],
               HERO_H=bare(tr["hero_h1_html"]), HERO_P=bare(tr["hero_sub_html"]), STORE=store, N_OK_T=T["ok_t"], N_OK_B=T["ok_b"], T604=at(18, 4), T800=at(20, 0),
               N_WARN_T=T["al_t"][0], LV1=T["al_t"][0], LV2=T["al_t"][1], LV3=T["al_t"][2], **{f"N_LV{i + 1}": f'{S["who_mom"][0]} · {b}' for i, b in enumerate(T["al_miss"])}, N_WARN_B=T["al_miss"][0], APP_CONFIRMED=T["confirmed"], APP_SENT=app("nse_delivered_title"), APP_SENT_B=app("nse_delivered_action_hint_android"),
               APP_SHARE=app("nse_delivered_action"), APP_SOS=q["sos"], APP_SOS_D=app("subject_home_emergency_desc"), APP_NICK=q["nick"], OK_BTN=q["ok"], APP_ACT=app("guardian_activity_prefix"),
               APP_ACTIVE=app("guardian_activity_active"), VIDEOS=vh, LANGS="".join(lang_link(c, 0) for c in sorted(B.ORDER, key=lambda c: c != code)), LANG_MENU="".join(lang_link(c, 1) for c in B.ORDER), FOOTER=foot, BIN_VER=T["v"])
    for k in ("nav_aria", "nav_guide", "nav_faq", "nav_privacy", "nav_terms", "brand", "form_subject", "form_from_name", "form_name_label", "form_email_label", "form_msg_label", "submit_sending", "submit_btn", "status_success", "status_error"):
        tok.setdefault(k, tr[k])
    tok["T_JSON"] = json.dumps(T, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return tok, T


def q_conf(app):
    return app("guardian_confirm_safety")


def fill(tok):
    page = _read(HERE, "src", "index.html")
    for _ in range(2):
        page = re.sub(r"\{\{(\w+)\}\}", lambda m: tok.get(m.group(1), m.group(0)), page)
    return page


def render(code, tr, B):
    tok, _ = data(code, tr, B); page = fill(tok); left = set(re.findall(r"\{\{\w+\}\}", page))
    if left: sys.exit(f"오류: 홈 {code} 에 채우지 못한 자리 {left}")
    css = _read(HERE, "dist", f"fonts-{code}.css") + f":root{{--pen:'{PEN.get(code, 'Caveat')}',cursive}}" + _read(HERE, "dist", "style.css").strip()
    page = page.replace("<!--style-->", "<style>" + css + "</style>").replace("<!--inline-->", "<script>" + _read(HERE, "dist", "inline.js").strip() + "</script>")
    # 공용 파일은 내용 해시를 붙여 부른다 — 바꾸면 휴대폰 캐시가 바로 풀린다
    return re.sub(r"(/home/[\w./-]+\.(?:webp|js|woff2))(?![\w?])", lambda m: f"{m.group(1)}?v={_hash(ROOT + m.group(1))}", page)
