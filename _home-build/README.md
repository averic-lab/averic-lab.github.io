# 홈페이지(`/{언어}/index.html`) 만들기

2027-01-02부터 홈 20개 언어는 이 폴더가 만든다. 3D 마을에서 시작해 장면을 한 장씩 넘기는 이야기형 페이지다.
`{언어}/index.html`, `home/a.js`, `home/fonts/`, `home/v/`는 **산출물**이다 — 직접 고치지 않는다.

## 고칠 때

| 무엇을 | 어디서 | 그다음 |
| --- | --- | --- |
| 문장 | `strings/<언어>.json` (20개를 함께) | `fonts.py` → `i18n/build.py` |
| 모양·간격 | `src/style.css` | `build.sh` → `i18n/build.py` |
| 첫 화면 전에 도는 코드, 글자 크기 맞춤 | `src/inline.js` | `build.sh` → `i18n/build.py` |
| 장면·3D·놀이·체험 | `src/app.js`, `play.js`(장면 차례), `room.js`, `village.js`, `porch.js`, `letter.js` | `build.sh` → `i18n/build.py` |
| 쇼츠 영상 줄 | 영상 페이지와 같은 목록(`_shorts-build/shorts.json`)을 최신순으로 전부 보여 준다 — 홈에 따로 적지 않는다 | 새 편: `fonts.py <그 언어>` → `i18n/build.py`(작은 그림은 자동). 포스터를 바꿨으면 `thumbs.sh` |
| 메뉴·문의·회사 정보·공유 문구 | `i18n/translations.json` | `i18n/build.py` |

```bash
cd _home-build
./build.sh                                   # 스타일·코드
<fonttools 가 있는 python> fonts.py [언어…]   # 문장이 바뀌면 반드시(쓰는 글자만 담은 글꼴이라 새 글자가 빠진다)
cd .. && python3 i18n/build.py [언어…]        # 페이지. 서버 저장소(../anbucheck-server)와 앱 저장소가 옆에 있어야 한다
```

`fonts.py`는 `pip install fonttools brotli`가 된 파이썬이 필요하다. 원본 글꼴은 처음 한 번 `fontcache/`(git 제외)에 받는다.

## 되돌리지 말 것

- **앱 버튼·알림·메일 문구는 번역하지 않는다.** 문장 안에서는 `@create@`처럼 이름으로 쓰고(`home.py`의 `QUOTE`), 앱 번역 파일과 서버 `i18n/messages.py`에서 읽는다.
- **한국어는 승인된 시안 그대로다.** 다른 언어를 위한 규칙은 `html:not(:lang(ko))`와 `inline.js`의 `FIT`(한국어면 바로 끝난다)에만 넣는다.
- `FIT`은 장면마다 정해진 높이에 들어갈 때까지 글자를 줄이고, 놀이 장면의 안내 줄 높이와 알림 카드 자리를 미리 잰다. 봉투 편지는 `PENFIT`이 가장 긴 줄에 맞춘다(손글씨 글꼴이 늦게 오므로 글꼴이 도착할 때마다 다시 잰다).
- 그림 속 글자는 `core.js`의 `A.write`로만 쓴다. 칸보다 길면 줄이거나 나누고, 그래도 안 되면 `A.over`에 남는다(시험할 때 `?test`로 열고 `__over`를 본다).
- **아랍어는 3D를 뒤집지 않는다.** 글만 오른쪽 정렬이고 진행바(원·끌기·방향키)만 오른쪽에서 왼쪽으로 간다.
- 아랍어·힌디어·태국어 글꼴은 둘로 나누지 않는다(글자가 이어 붙어 모양이 깨진다).
- `#contact`와 `#contactForm` 이름을 지우지 말 것 — 자주 묻는 질문 페이지가 `#contactForm`으로 들어온다.
- 3D를 못 쓰는 기기는 `html.flat`으로 글만 보인다(`?flat`으로 확인).
- `core.js`의 `part`에서 배열을 `const [a, b] = …`로 풀지 말 것(iOS 18에서 멈춘다).

## 3D 모양과 그림 다시 굽기

집·방의 모양(`home/bin/*.bin`)과 국수 상(`home/meal/`)은 미리 구워 둔 파일이다. 모양을 고칠 때만 다시 굽는다.

```bash
OUT=<빈 폴더> Q=<lite|full> node <browser.mjs> about:blank --script src/bake.mjs
OUT=<빈 폴더> node <browser.mjs> about:blank --script src/meal.mjs
```

`browser.mjs`는 브라우저를 띄워 스크립트를 돌리는 도구(`~/.claude/skills/browser-automation/`)다. `vendor/three.min.js`는 구울 때만 쓰고 페이지에는 실리지 않는다.

## 시험

주소 뒤에 `?test&lite`(휴대폰) 또는 `?test&full`(컴퓨터)을 붙이면 `__pl.set(번호)`로 장면을 바로 세울 수 있다(0~25).
문장이나 모양을 바꾸면 20개 언어를 360×640, 412×780, 820×1180, 1440×900에서 본다.
