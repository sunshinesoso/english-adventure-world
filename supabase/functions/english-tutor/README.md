# english-tutor — 영어·수학 전용 AI 튜터 Edge Function

`English & Math Adventure World` 학생 홈·강의 화면의 **🤖 영어·수학 질문** 창이 호출하는 서버입니다.
영어·수학 공부 질문에만 답하고, 하루 30회 한도를 지키며, Gemini(`gemini-3.5-flash-lite`)를 부릅니다.

## 배포

```bash
# 1) Supabase CLI 로그인·프로젝트 연결 (최초 1회)
supabase login
supabase link --project-ref bjmysmhlddbykcxntgfa

# 2) Gemini 키 넣기 (Google AI Studio 에서 발급)
supabase secrets set GEMINI_API_KEY=<발급받은 키>

# 3) 배포 (JWT 검증은 켜 둔 채로 둔다 — 앱이 anon(publishable) 키를 apikey 헤더로 보낸다)
supabase functions deploy english-tutor --project-ref bjmysmhlddbykcxntgfa
```

배포 후 확인:

```bash
curl -s -X POST 'https://bjmysmhlddbykcxntgfa.supabase.co/functions/v1/english-tutor' \
  -H 'apikey: sb_publishable_P6lpue29XGT6hrsu2elDsA_OGwzkMLk' \
  -H 'Authorization: Bearer sb_publishable_P6lpue29XGT6hrsu2elDsA_OGwzkMLk' \
  -H 'Content-Type: application/json' \
  -d '{"question":"일차방정식이 뭐야?","lessonContext":"수학 4번 단원 학습 중","familyKey":"YOUR_FAMILY_CODE"}'
```

## 요청

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `question` | 사진이 있으면 선택 | 학생 질문(500자). 사진만 보내면 "첨부한 사진에 있는 문제를 봐 줘"로 바뀝니다 |
| `familyKey` | **✅** | 가족 코드(영문·숫자 4~24자리). 서버 가드가 `get_eaw_progress` 로 등록 여부를 확인합니다 |
| `lessonContext` | | 지금 배우는 강의·단원 맥락(300자) |
| `imageBase64` | | 문제·그림 사진(base64, `data:image/…;base64,` 접두사 허용). **최대 2MB** |
| `imageMimeType` | 사진과 함께 필수 | `image/jpeg` \| `image/png` \| `image/webp` |

## 응답

| 상황 | 응답 |
| --- | --- |
| 정상 | `200 { reply, diagramKey?, usage: { date, count, limit: 30 } }` |
| 하루 30회 초과 | `429 { error: "rate_limit", limitReached: true, reply: "오늘은 더 이상 대답할 수 없어! 내일 다시 질문해 줘 😊", usage }` |
| Gemini 무료 한도(429) | 위와 같은 `429` |
| 영어·수학 외 질문 | `200` + 고정 문구 `OFF_TOPIC_REPLY` (`지금은 영어·수학 탐험 시간이라…`) · `diagramKey` 없음 |
| 단순 계산·정답 대행 | `200` + 풀이 방법·비슷한 작은 예시만(`calcGuideReply`) · Gemini 를 부르지 않음 · 답은 말하지 않음 |
| 가족 코드 없음 | `401 { error: "family_key_required", reply: "AI 튜터는 가족 연동 후 사용할 수 있어요!…" }` |
| 가족 코드 형식 오류 | `401 { error: "family_key_invalid", reply: "가족 코드를 확인해 주세요!…" }` |
| 등록되지 않은 가족 코드 | `403 { error: "family_key_unregistered", reply: "등록되지 않은 가족 코드예요!…" }` |
| 가족 진도 서버 오류 | `503 { error: "progress_unavailable", reply }` (fail-closed — 확인 없이 Gemini 를 부르지 않음) |
| 사진 형식·용량 오류 | `400 { error: "image_invalid", reply: "사진은 JPEG·PNG·WEBP 형식, 2MB 이하만 보낼 수 있어!…" }` |
| `GEMINI_API_KEY` 없음 | `503 { error: "server_config", reply: "AI 튜터 연결 준비 중이에요! …" }` |

### `diagramKey` — 검증된 앱 SVG 그림 연결

AI 가 그림을 직접 그리지 못하게 하고(SVG/HTML 생성 금지), 응답 JSON 의 `diagramKey` 로만 그림을 고릅니다.
허용 키는 `math-data.js` 에 실제로 있는 단원 id 10개뿐입니다:
`prime`(소인수분해) · `rational`(정수와 유리수) · `expr`(문자와 식) · `linear`(일차방정식) · `coord`(좌표평면과 그래프) ·
`pow`(거듭제곱) · `sign`(정수 부호) · `unit`(단위 환산·속력) · `ratio`(할인율·비율) · `circle`(원의 넓이).
모델이 준 값이 화이트리스트에 없으면 버리고, 질문에 수학 용어가 보이면 주제 매칭으로 그 단원을 붙입니다.
앱은 `diagramKey` 를 화이트리스트 키 조회에만 쓰고 `math-data.js` 의 해당 단원 한 입 개념 SVG 를 그립니다.

### 사진(멀티모달)

`imageBase64` + `imageMimeType` 을 보내면 서버가 ① 허용 MIME ② base64 형식 ③ 디코딩 후 2MB 이하
④ 매직바이트(JPEG `FF D8 FF` / PNG `89 50 4E 47…` / WEBP `RIFF…WEBP`)가 MIME 과 맞는지 확인한 뒤
Gemini 요청의 `inlineData` 파트로 넘깁니다. 사진 속 문제도 답을 바로 말하지 않고 풀이 방향·첫 단계만 안내하도록
시스템 프롬프트에 들어 있고, 얼굴·개인정보·공부와 무관한 부분은 읽지도 언급하지도 말라고 되어 있습니다.
앱은 사진을 올리면 브라우저 `<canvas>` 로 긴 변 1024px·JPEG 0.8 로 줄여서 보냅니다.

## 하루 한도

하루 사용량은 기존 `eaw_progress` 블롭의 `eaw_ai_tutor_usage` 키(`{"d":"YYYY-MM-DD","n":횟수}`)에
저장합니다. 그래서 폰과 태블릿에서 같은 가족 코드를 쓰면 **하루 30회(영어·수학 합산)** 가 함께 셉니다.
앱(`app.js`)도 같은 키를 `localStorage` 에 두고, 서버가 돌려준 `usage.count` 를 그대로 받아 갑니다.

### 서버 가족 코드 가드 (P1)

가족 코드가 없거나(401) 형식이 틀리거나(401) `get_eaw_progress` 에 없는 코드(403)면 **Gemini 를 부르기 전에**
돌려보냅니다. 하루 30회 할당량을 우회하지 못하게 하려는 것이고, `get_eaw_progress` 자체가 실패하면 fail-closed(`503`)입니다.

## 환경 변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | Google AI Studio API 키 |
| `GEMINI_MODEL` | | 기본 `gemini-3.5-flash-lite` (`gemini-3.5-flash` 등으로 바꿀 수 있음) |
| `GEMINI_FALLBACK_MODEL` | | 기본 `gemini-3-flash-preview` — 기본 모델이 404·5xx 면 한 번 더 시도 |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | | 런타임이 자동 주입 |

## 로컬 검증 (배포 없이)

```bash
python3 work/emaw_tutor_engmath/verify_tutor_fn.py   # 정적 검사 + Chromium 단위 테스트 (Deno 없이)
python3 work/emaw_tutor_engmath/verify_tutor.py      # Playwright 390×844 UI 검증 (Edge Function 응답은 모킹)
```
