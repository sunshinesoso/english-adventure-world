# English & Math Adventure World

예비중1(초6)을 위한 영어·중1 수학 학습 웹앱입니다.

- 하루 약 25분, 8주 40강 구성 (현재 1~2주차 10강 완성)
- 강의는 `오늘의 학습 → 그림으로 이해하기 → 단어 익히기 → 직접 연습하기 → 오늘의 퀴즈` 순서로 진행
- 퀴즈 80% 이상이면 다음 강의가 열리고, 60~79%는 틀린 문제 해설 후 재도전, 60% 미만은 핵심 개념을 다시 학습합니다
- 단어 카드, 문장 만들기, 오답 노트, 학습 리포트, 배지

## 보기

GitHub Pages: <https://sunshinesoso.github.io/english-adventure-world/>

휴대폰·태블릿 브라우저로 접속하면 바로 사용할 수 있습니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 화면 |
| `styles.css` | 스타일 |
| `app.js` | 화면 전환·학습 진행 로직 |
| `data1.js` ~ `data4.js` | 강의 데이터(주차별) |
| `math-data.js` | 중1 수학 5유형 131문항 + 한 입 개념(인라인 SVG) 데이터 |
| `en-audio.js` | 1주차 단어·예문 음성 데이터 |
| `audio/` | 1주차 강의 음성(mp3) |
| `assets/` | 이야기 삽화·단어 그림 |
| `supabase/functions/english-tutor/` | 🤖 영어 전용 AI 튜터 Edge Function (영어 공부 질문만, 하루 20회, Gemini) — 웹 루트에는 배포하지 않음 |

## 🤖 영어 튜터

학생 홈의 **영어 질문하기** 카드와 강의 화면 오른쪽 위 🤖 버튼으로 엽니다.
영어 단어·문법·발음·이 앱의 강의 내용만 물어볼 수 있고, 하루 20회까지입니다.
답변은 Supabase Edge Function `english-tutor` 가 Gemini 로 만듭니다 — 배포 방법은
`supabase/functions/english-tutor/README.md` 를 보세요. 함수가 아직 배포되지 않았거나
네트워크가 막힌 화면(피클 미니앱)에서는 "AI 튜터 연결 준비 중이에요!" 안내만 나옵니다.
