# PRD — averic.co.kr 사용자 페이지 (FAQ · 사용설명)

2026-12-24에 앱 2.0.0 기준으로 두 페이지를 새로 만들었다. 그 전 판(HTML/CSS로 앱 화면을 재현한 목업, 9단계 애니메이션, 스포트라이트)의 명세는 git 이력에 있다.

| | FAQ | 사용설명 |
| --- | --- | --- |
| 산출물 | `{lang}/faq.html` × 20 | `{lang}/guide.html` × 20 |
| 다루는 것 | 질문 35개, 여덟 주제(안부가 늦을 때 · 주의·경고·긴급 · 걸음수 · 도움 요청과 위치 · 나를 위한 안부 서비스 · 연결과 폰 변경 · 요금과 탈퇴 · 해외여행) | 영상 두 편, 안전 코드로 연결하기, 연결한 뒤, 나를 위한 안부 서비스 |
| 보여주는 법 | 질문을 누르면 답이 열린다. 글이 먼저이고 그림은 꼭 필요한 곳에만 | 실제 앱 화면 그림 + 강조 상자 |
| 문구 | `copy/{lang}.json` | `guide-copy/{lang}.json` |
| 틀 · 빌더 | `template.html` · `build_faq.py` | `guide-template.html` · `build_guide.py` |

## 1. 문구

- 한국어 원문은 `copy/ko.json`·`guide-copy/ko.json`. 다른 19개 언어는 `page-tr/{lang}.txt`(원문 순서대로 한 줄에 하나)를 고치고 `python3 tr_pages.py <언어…>`를 돌린다. 줄 수·태그·`@키` 개수가 원문과 다르면 오류로 멈춘다.
- **사람은 "대상자"와 "보호자"로만 부른다.** 누가, 누구의 폰에서, 누구에게 하는지를 문장마다 밝힌다. 영어 외 언어도 주어를 생략해 뜻이 둘로 읽히면 안 된다(2026-12-24 사용자 지시). FAQ 맨 위의 "두 사람을 이렇게 부릅니다"가 그 정의다. 나를 위한 안부 서비스 항목에서만 "나"와 "연락받을 분"을 쓴다.
- "연락하세요"로 끝내지 않는다. 보호자가 **무사한지 확인한 뒤** [안전확인 완료]를 누른다는 순서를 빠뜨리지 않는다.
- 앱 화면 문구는 `@키`(앱 번역 파일), 푸시 문구는 `@push_*`(서버 `i18n/messages.py`)로 인용하고 번역하지 않는다. 용어는 앱 저장소 `.claude/translation_glossary.md`.
- 정시 도착을 약속하지 않는다("무렵"). 119·구조를 약속하지 않는다. 서비스 이름은 "나를 위한 안부 서비스".

## 2. 사용설명의 그림과 영상

- 그림 원본은 영상 프로젝트 `_shorts-build/3d-guide/shots/<언어>/*.png`(커밋하지 않음)와 `rects.json`(위젯 위치, 커밋함). `build_guide.py`의 `SHOT`이 기준 상자에서 자를 곳과 강조 상자를 계산해 `media/guide/<언어>/*.webp`를 만든다. 강조 상자가 그림 밖으로 나가면 오류로 멈춘다. PNG가 없으면 이미 있는 webp를 쓴다.
- 영상은 `app-howto-3d`(안부 앱 사용법)·`self-care-3d`(나를 위한 안부 서비스). `~/Documents/SNS Uploads/publish.json`에 유튜브 ID가 있고 포스터 `media/shorts/<언어>/<파일명>.jpg`가 있는 언어에만 나온다.

## 3. 문구 추출 계약 (`extract_strings.py`)

### 입력
`../../kr.co.anbucheck/lib/app/core/translations/{lang}.dart` 20개. 경로가 없으면 **즉시 실패**하고 종료한다 — 부분적인 JSON을 절대 쓰지 않는다.

### 파서가 반드시 처리해야 하는 것 (실측으로 확인된 함정)

세 가지 모두 실제로 겪은 것이다. 정규식을 단순화하다가 재발시키지 말 것.

1. **작은따옴표와 큰따옴표 양쪽** — `it_it.dart`만 큰따옴표를 쓴다. 작은따옴표만 처리하면 이 한 줄을 **조용히 놓치고** 해당 언어에 빈 값이 들어간다.
   ```dart
   'location_permission_warning':
       "La posizione non verrà inviata…",   // ← it_it
   ```
2. **키 다음 줄로 이어지는 값** — `ru_ru`, `ko_kr` 등. 한 줄짜리 정규식으로는 못 잡는다.
3. **Dart 이스케이프 해석** — `\n`, `\'`, `\"`, `\\`. 특히 `permission_hibernation_message`는 `\n\n`으로 3개 문단이 나뉘며, HTML에서 문단으로 렌더해야 한다.

### 검증 (실패 시 exit 1)
- **모든 키 × 모든 언어**가 존재하고 비어 있지 않을 것 — 하나라도 없으면 실패. 키 이름이 바뀌었는데 영어 폴백이 19개 언어에 조용히 나가는 것을 막는다.
- `permission_hibernation_highlight`가 `permission_hibernation_title`의 **부분 문자열**일 것. 앱이 `title.indexOf(highlight)`로 강조 범위를 찾고 못 찾으면 강조 없이 표시한다.

### 키 목록
`extract_strings.py`의 `KEYS` 상수가 유일한 권위다. 화면에 문구를 추가하려면 여기에 키를 넣고 재실행한다.

소비자는 셋이다: 홈 목업(`i18n/build.py`, `app-strings.json`), 사용설명과 FAQ(앱 번역 파일을 직접 읽음). 키를 빼기 전에 셋 다 확인한다. `KEYS`에 없는 키를 페이지에서 인용하지 않는다. 앱 저장소가 이 목록을 보고 이름 변경·삭제를 피하기 때문이다.

### 실행
```bash
cd _faq-build && python3 extract_strings.py   # → app-strings.json 갱신
git diff app-strings.json                     # 무엇이 바뀌었는지 확인 후 커밋
```

## 4. 언어 스위처 — 반드시 처리할 것

`i18n/build.py`는 홈(`{code}/index.html`)만 생성하므로 **`faq.html`의 스위처는 갱신해 주지 않는다.** 그대로 두면 조용히 낡는다. 또한 홈 스위처를 그대로 복사하면 `/{code}/`(홈)를 가리켜, 한국어 FAQ에서 언어를 바꾸면 **영어 홈**으로 간다.

**결정: `build_faq.py`가 스위처를 직접 생성하고, 링크는 `/{code}/faq.html`로 한다.**

언어 목록은 복제하지 않는다 — `i18n/build.py`를 임포트해 `META`/`ORDER`를 그대로 쓴다(임포트 부작용 없음을 확인함). 목록이 두 벌이 되어 어긋나는 것을 구조적으로 막는다.

```python
sys.path.insert(0, os.path.join(ROOT, "i18n"))
from build import META, ORDER   # 단일 출처
```

### 홈에서 FAQ로 가는 진입점

각 언어 홈 헤더에 FAQ 링크를 둔다. **이제 한 곳만 고치면 20개 언어가 다 맞는다** — `i18n/template.html`에 링크를 넣고 `i18n/translations.json`에 `nav_faq`/`nav_guide`를 채운 뒤 `python3 i18n/build.py`를 돌린다.

> 예전에는 ko/en이 손으로 쓴 페이지라 세 곳(템플릿·ko·en)을 따로 고쳐야 했고 실제로 어긋났다. 2026-08-07에 ko/en 카피를 `translations.json`으로 이주해 단일 출처로 통합했다. `{lang}/index.html`은 산출물이므로 **직접 수정 금지**.

라벨은 기존 `nav_privacy`가 축약형(`プライバシー`)인 규칙에 맞춰 짧게 잡는다. 유럽어권은 `FAQ`가 실제 관용 표기이고, CJK·태국어·힌디어·아랍어는 자국어 표기를 쓴다.

⚠️ **`i18n/translations.json`은 `indent=1`로 직렬화되어 있다.** 스크립트로 키를 추가할 때 기본값(`indent=2`)으로 다시 쓰면 **2600줄이 바뀌어** 실제 변경을 검토할 수 없다. `json.dumps(t, ensure_ascii=False, indent=1)`로 원본 형식을 유지할 것.

## 5. 빌드·검사

```bash
cd _faq-build
python3 tr_pages.py <언어…>    # 번역 원고를 고쳤을 때
python3 build_faq.py [언어…]   # 인자가 없으면 20개 언어
python3 build_guide.py [언어…]
```

배포 전에 320·390·1280px에서 가로 넘침, 남은 자리표시(`@키`, `{{…}}`), 한국어가 아닌 페이지의 한글, 깨진 링크를 20개 언어 모두 확인한다. 일본어·중국어는 단어 단위 줄바꿈(`keep-all`)을 쓰면 넘치므로 두 틀 끝의 언어별 CSS를 지우지 않는다.
