# averic.co.kr — Averic Lab 사이트 (GitHub Pages)

안부(Anbu) 앱의 공식 웹사이트. **GitHub Pages**로 호스팅되며 `git push` 시 자동 배포된다.

| 항목 | 값 |
| --- | --- |
| 도메인 | `averic.co.kr` (CNAME) |
| 저장소 | `averic-lab/averic-lab.github.io` (branch `main`) |
| 배포 | `main`에 push → GitHub Pages 자동 게시 |
| 게시 엔진 | Jekyll(기본, `.nojekyll` 없음). **`_` 로 시작하는 폴더는 게시에서 제외됨** |
| 게시 제외 | `_config.yml`의 `exclude` — 현재 `CLAUDE.md` |
## 되돌리지 말 것 (요약 — 근거·상세는 `_docs/site_notes.md`의 같은 이름 절)

**게시·배포**
- 내부 문서는 `_` 폴더에 두거나 `_config.yml` `exclude`에 넣는다(루트 `.md`는 그대로 공개된다). `exclude`는 Jekyll 기본 제외 목록을 **대체**하므로 거기 적힌 기본값을 지우지 말 것. `.nojekyll` 금지(`_` 폴더까지 공개된다). `_config.yml`을 고치면 배포 후 `/ko/` 렌더·`/CLAUDE.md` 404·`/test/`·`/preview/`를 직접 확인
- 배포(`git push`)는 사용자가 요청할 때만. 예외: 유튜브 공개된 쇼츠의 `shorts.html` 반영은 빌드 → 커밋 → 푸시까지 자동(앱 저장소 `aside-publish` 스킬 §6-1)

**산출물 — 직접 수정 금지, 항상 재빌드**
- `{lang}/index.html`·`home/a.js`·`home/fonts/`·`home/v/`(**`_home-build/`** + `i18n/build.py`), `{lang}/shorts.html`(`i18n/build.py`), `{lang}/faq.html`·`guide.html`(`_faq-build/build_faq.py`·`build_guide.py`), `test/`·`preview/`(`_beta-test-build/`), `sitemap.xml`·`robots.txt`(`_seo/gen_sitemap.py`), `_faq-build/app-strings.json`(`extract_strings.py`)
- **홈은 2027-01-02부터 `_home-build/`가 만든다**(3D 이야기형). 고치기 전에 `_home-build/README.md`를 읽는다. 루트 `style.css`·`site.js`와 `i18n/template.html`은 이제 **영상 페이지(`shorts.html`)용**이다 — 홈이 안 쓴다고 지우지 말 것
- CSS·JS를 고치면 `python3 i18n/build.py`를 다시 돌린다(`?v=해시`가 바뀌어야 휴대폰 캐시가 풀린다). 영상을 새로 렌더한 뒤에도 마찬가지
- `i18n/build.py`는 서버 저장소(`../anbucheck-server/i18n/messages.py`)가 옆에 있어야 돈다

**단일 출처**
- 언어 목록·hreflang 코드: `i18n/build.py`의 `ORDER`/`META`/`FLAG`, `LANG_TO_STRINGS`도 `build.py`(반대 방향 import는 순환). 다른 곳에 다시 정의하지 말 것
- 영어 폴백은 `translations.json['en']`이 아니라 `i18n/strings.en.json` — 새 키는 반드시 거기에도. `translations.json`은 `indent=1` 형식 유지(안 그러면 diff 2600줄)
- 앱 화면 문구는 앱 번역 파일에서 추출(`app-strings.json`, 앱 저장소와 120개 키 계약 — `extract_strings.py`의 `KEYS`). 카피에서 앱 문구는 `@키`로 인용하고 번역하지 않는다(사용설명·FAQ는 `app-strings.json`이 아니라 앱 번역 파일을 직접 읽고, `@push_*`는 서버 `i18n/messages.py`에서 읽는다). 조합 규칙(`app_sep()`·`app_num()`)도 앱과 같게 — 템플릿에 `: 1`·`6,240`을 직접 쓰지 말 것
- 쇼츠 목록: `_shorts-build/shorts.json`. 홈의 영상 줄은 영상 페이지와 같은 목록을 최신순으로 전부 보여 준다(홈에 편을 고정하지 말 것, 2027-01-02) — 새 편을 반영하면 `{lang}/index.html`·`home/v/`도 바뀐다. 파일명은 한국어만 `<편id>`, 나머지 `<편id>-<언어코드>`(`media_name()`)

**SEO**
- 사이트맵: **내용 변경을 먼저 커밋하고 사이트맵은 별도 커밋**(`lastmod`가 git 시각이다). noindex 페이지(루트 라우터·`preview/`·`test/`)는 넣지 않는다. 법적 페이지 canonical·hreflang은 `_seo/patch_legal.py`(멱등)
- 루트 `index.html`은 `noindex,follow`(의도 — 언어 분기 라우터)
- 공유 이미지를 바꿀 때는 **파일명을 올린다**(`og-image-3.png` …, `build.py` `OG_IMAGE`) — 카카오·메타가 주소 단위로 캐시한다

**레이아웃·CSS 함정**
- 새 섹션은 마크업을 넣기 전에 클래스명 충돌을 `grep`으로 검사(`.step` 재사용으로 카드가 통째로 안 보였다)
- `word-break: keep-all` + 일본어·중국어 + grid/flex = 가로 넘침 → `minmax(0,1fr)` + `min-width: 0`(`overflow-wrap`은 해결책이 아니다). keep-all 대상 선택자는 자동이 아니다 — 긴 문장을 새 자리에 넣으면 추가
- 폰 목업 좌표는 실측값 — 크기는 감싼 요소의 `scale()`(`--s`)로만 조절, 내부 px을 손대지 말 것. 점선은 `border: dashed`가 아니라 배경 패턴(축소 시 Safari가 안 그린다)
- 섹션 배경은 `var(--warm-paper)`, 순수 흰색은 카드 전용
- 쇼츠 영상은 `preload="none"`, 영상 틀에 스크롤 등장 효과를 걸지 않는다

**언어 분기 (루트 `index.html`)**
- 우선순위 `?lang=`(저장 갱신) → 저장값(90일 만료) → `navigator.languages` → `/en/`. 저장 형식 `{"code":"ko","t":…}`는 `index.html`·`site.js`·FAQ 두 템플릿 인라인 JS, 홈 `_home-build/src/inline.js` **다섯 곳**이 맞춰야 한다

**카피 — 사실과 어긋나지 않게**
- 개인정보: "절대 수집하지 않는다"는 거짓. 쓸 수 있는 표현은 "서버에 이름이나 전화번호 같은 개인정보를 저장하지 않습니다"까지이고, **나를 위한 안부 서비스를 쓰면 이메일·닉네임·전할 글(연락받을 분 이메일, 마지막 위치 1건 포함)을 암호화해 저장한다는 예외를 같이 밝힌다**(2026-12-18 — `made6_p`의 괄호 문장을 빼지 말 것). 「지킨 여섯 가지」 05의 위치 한정 문장을 빼지 말 것
- 요금: "보내는 분은 무료"까지 사실. 유료는 **지켜보기와 나를 위한 안부 서비스**(같은 구독, 3개월 체험 후 연 $9.99) — "지켜보는 가족만 결제" 류로 되돌리지 말 것(`cta_lead_html`)
- iOS는 대상자 모드로 시작할 수 없다(G+S로만) — "동일하게 동작" 주장 금지. 연령 지칭(어르신·독거노인) 금지
- 「지킨 여섯 가지」는 `~하지 않으셔도 됩니다` 부정형 유지, 맥박 애니메이션은 `:nth-child(2)`(그 항목 문장의 시각 대응 — 순서를 바꾸면 같이 옮긴다). 「최대 5명」 목업 카드는 전부 정상 등급
- 번역 전에 앱 저장소 `.claude/translation_glossary.md`를 먼저 읽는다(안부·대상자·보호자 용어의 유일한 기준). 비-한국어 페이지에 한글 예시(`오후 6:00`)를 넣지 말 것

## 참조

| 문서 | 언제 읽나 |
| --- | --- |
| `_home-build/README.md` | 홈을 고치기 전 — 빌드 순서, 되돌리지 말 것 |
| `_docs/site_notes.md` | SEO·언어 분기·목업·비공개 테스트 페이지·FAQ를 고치기 전 — 섹션별 설계 이유와 실제로 밟은 함정 원문 |
| `_faq-build/PRD-FAQ.md` | FAQ·사용설명 명세(그 폴더의 권위) |
| `_shorts-build/README.md` | 쇼츠 제작·유튜브 전달 |

## 빌드

```bash
cd _home-build && ./build.sh && <fonttools 파이썬> fonts.py && cd ..   # 홈의 코드·문장을 바꿨을 때
python3 i18n/build.py                 # 홈·영상 페이지 20개 언어 (CSS·JS·영상·번역 변경 후)
cd _faq-build
python3 extract_strings.py            # 앱 문구가 바뀌었을 때만 (실패 시 exit 1)
python3 build_faq.py && python3 build_guide.py
cd ../_beta-test-build && python3 build_test.py && python3 build_preview.py
cd .. && python3 _seo/gen_sitemap.py  # 내용 커밋 뒤 별도 커밋
```

## 규칙

- 응답·주석·커밋 메시지는 **한글**.
- 배포는 사용자가 요청할 때만 `git push`(위 쇼츠 예외 제외).
