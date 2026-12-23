# 사용설명 영상 두 편 (2.0.0) — 이어서 하기

20개 언어판이 있다(2026-12-24). 유튜브에만 올렸고 영상 ID·공개 상태는 `~/Documents/SNS Uploads/publish.json` 의 `app-howto-3d/<언어>`·`self-care-3d/<언어>` 가 권위다.

| 편 id | 장면 | 길이 | 곡 |
|---|---|---|---|
| `app-howto-3d` 안부 앱 사용법 | `howto` | 63.4초(132박) | Sports Highlights 125 BPM(첫 박 0.11초, 44박에서 원곡 28박으로 한 번 되돌아감 — `assemble.py` loop) |
| `self-care-3d` 나를 위한 안부 서비스 | `careA`(점토 세계, clay/) + `careB`(폰) | 70.7초 | Forever in My Heart 111.98 BPM(첫 박 0.25초) |

- 앱 화면 캡처: 앱 저장소 `.ref/guide-shots/run.sh <언어폴더> <로케일>` → `shots/<언어>/`(PNG + rects.json). 줌·탭·카드 위치는 모두 rects.json 에서 계산한다.
- 문구: `lang/<언어>.json`. 앱 문구는 앱 번역 파일과 같아야 한다.
- 정지 화면 `tools/bt.sh <장면> <박들>`(care 는 앞에 `BEAT=0.53581`), 렌더 `tools/parts.sh howto 63.36` · `careA 45.008` · `careB 25.719`, 조립 `tools/assemble.py howto|care [언어]` → `out/final-*.mp4`(-22 LUFS).
- 여러 언어 렌더: `tools/queue.sh`(howto 전 언어 → care 전 언어, `out/<언어>/done-<편>` 이 있으면 건너뜀, 한 편 약 6분). 한 편만 다시 만들 때는 그 done 파일을 지우고 다시 돌린다. 큐를 둘 띄우지 않는다.
- 페이지: `_faq-build/build_guide.py`·`build_faq.py`(문구·번역 규칙은 `_faq-build/PRD-FAQ.md`). 영상은 `publish.json` 에 ID 가 있고 `media/shorts/<언어>/<편>.jpg` 포스터가 있는 언어만 들어간다 — 올린 뒤 세 빌더(`i18n/build.py` 포함)를 다시 돌린다.
- howto 28–44박은 나중에 끼운 걸음수 공개 장면이다. `style.js` 의 `b(n)` 은 28박부터 16박씩 밀고, 끼운 장면만 밀지 않는 `a(n)` 으로 적는다(`{ a: n }` = 카메라 키).

## 번역
- 자막은 `lang/<언어>.json`. 앱 버튼 이름은 앱 번역 파일과 글자까지 같아야 한다.
- 이탈리아어 "가족은 아무것도 누르지 않아도 된다"는 `non deve toccare nulla`(누르면 안 된다로 읽힘)가 아니라 `non serve toccare nulla`. 힌디어도 `ज़रूरत नहीं`(필요 없다)로 쓴다.
- 원어민 검수는 받지 않았다. 상대적으로 약한 언어: 태국어·힌디어·베트남어·인도네시아어·아랍어.

## 옛 사용법 영상
`how-to-use`(20개 언어)는 `shorts.json` 의 `"hidden": true` 로 홈페이지에서 뺐다. 유튜브에서는 홈페이지 배포 뒤 비공개로 바꾼다(삭제 아님, 사용자 결정 2026-12-24).
