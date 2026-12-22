# english-tutor — 영어 전용 AI 튜터 Edge Function

`English Adventure World` 학생 홈·강의 화면의 **🤖 영어 질문** 창이 호출하는 서버입니다.
영어 공부 질문에만 답하고, 하루 20회 한도를 지키며, Gemini(`gemini-3.5-flash-lite`)를 부릅니다.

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
  -d '{"question":"present 라는 단어 뜻이 뭐야?","lessonContext":"1주차 2강 학습 중","familyKey":"YOUR_FAMILY_CODE"}'
```

## 동작

| 상황 | 응답 |
| --- | --- |
| 정상 | `200 { reply, usage: { date, count, limit } }` |
| 하루 20회 초과 | `429 { error: "rate_limit", limitReached: true, reply: "오늘은 더 이상 대답할 수 없어! 내일 다시 질문해 줘 😊" }` |
| Gemini 무료 한도(429) | 위와 같은 `429` |
| 영어와 무관한 질문 | `200` + 고정 문구 `지금은 영어 탐험 시간이라…` |
| `GEMINI_API_KEY` 없음 | `503 { error: "server_config", reply: "AI 튜터 연결 준비 중이에요! …" }` |

하루 사용량은 기존 `eaw_progress` 블롭의 `eaw_ai_tutor_usage` 키(`{"d":"YYYY-MM-DD","n":횟수}`)에
저장합니다. 그래서 폰과 태블릿에서 같은 가족 코드를 쓰면 하루 20회가 함께 셉니다.
앱(`app.js`)도 같은 키를 `localStorage` 에 두고, 서버가 돌려준 `usage.count` 를 그대로 받아 갑니다.

## 환경 변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | Google AI Studio API 키 |
| `GEMINI_MODEL` | | 기본 `gemini-3.5-flash-lite` (`gemini-3.5-flash` 등으로 바꿀 수 있음. `gemini-2.5-flash`는 신규 키에서 404) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | | 런타임이 자동 주입 |
