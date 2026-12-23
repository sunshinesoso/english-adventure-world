/**
 * English & Math Adventure World — 영어·수학 전용 AI 튜터
 * Supabase Edge Function / POST /functions/v1/english-tutor
 *
 * 요청  { question: string, lessonContext?: string, familyKey: string,
 *         imageBase64?: string, imageMimeType?: 'image/jpeg'|'image/png'|'image/webp' }
 * 응답  200 { reply, diagramKey?, usage: { date, count, limit } }
 *       400 { error: "empty_question" | "image_invalid" | "bad_json", reply }
 *       401 { error: "family_key_required" | "family_key_invalid", reply }   ← 가족 코드 없음·형식 오류
 *       403 { error: "family_key_unregistered", reply }                       ← get_eaw_progress 에 없는 코드
 *       429 { error: "rate_limit", limitReached: true, reply, usage }
 *       4xx/5xx { error, reply }   ← reply는 학생에게 그대로 보여 줄 한국어 안내 문구
 *
 * 규칙
 *  - 영어·수학 공부(단어·문법·해석·발음·강의 내용 / 수학 개념·원리·풀이 방향·힌트·첫 단계·오답 이유)에만 답한다.
 *  - 계산 결과·정답 대행은 하지 않는다. 순수 계산식 질문은 Gemini 를 부르기 전에 계산 외 안내 문구(CALC_GUIDE)로 돌려보낸다.
 *    (그 밖의 "답만 알려줘" 요청은 시스템 프롬프트가 답을 쓰지 않고 힌트만 주도록 막는다.)
 *  - 영어·수학 외 질문(게임·연예인·잡담 등)은 고정 문구 OFF_TOPIC_REPLY 만 돌려준다.
 *  - 사진(최대 2MB, JPEG/PNG/WEBP)은 Gemini inlineData 파트로 넘긴다. 서버에서도 MIME·매직바이트·용량을 검사한다.
 *  - 그림은 AI 가 SVG/HTML 을 만들지 못하게 하고, math-data.js 에 실제로 있는 단원 키(diagramKey)만 돌려준다.
 *  - 하루 30회. 가족 코드가 있으면 기존 eaw_progress 블롭의 eaw_ai_tutor_usage 값을 읽어 서버에서도 센다
 *    (기기를 바꿔도 같은 하루 한도가 유지된다). 앱 쪽 카운터는 이 값을 그대로 받아 간다.
 *  - P1 서버 가드: 가족 코드가 없거나(401) 형식이 틀리거나(401) get_eaw_progress 에 없는 코드(403)면
 *    Gemini 를 부르기 전에 돌려보낸다. 하루 30회 할당량을 우회하지 못하게 한다.
 *  - Gemini 무료 한도(429)도 같은 429 + limitReached 로 바꿔 내보낸다.
 *
 * 환경 변수
 *  GEMINI_API_KEY  (필수)  Google AI Studio 키
 *  GEMINI_MODEL    (선택)  기본 gemini-3.5-flash-lite
 *  GEMINI_FALLBACK_MODEL (선택) 기본 gemini-3-flash-preview — 기본 모델이 404·5xx면 한 번 더 시도
 *  SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY  (Edge Function 런타임이 자동 주입)
 */

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

const GEMINI_MODEL = Deno.env.get('GEMINI_MODEL')?.trim() || 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODEL = Deno.env.get('GEMINI_FALLBACK_MODEL')?.trim() || 'gemini-3-flash-preview';
const DAILY_LIMIT = 30;
const USAGE_KEY = 'eaw_ai_tutor_usage';       // 앱의 eaw_progress 블롭 안에서 일일 사용량 키
const PROGRESS_RPC_GET = 'get_eaw_progress';
const PROGRESS_RPC_SAVE = 'save_eaw_progress';

const IMAGE_MAX_BYTES = 2 * 1024 * 1024;      // 사진 한 장 최대 2MB
const IMAGE_MAX_BASE64 = Math.ceil(IMAGE_MAX_BYTES / 3) * 4; // 2MB 를 base64 로 담을 수 있는 최대 길이
const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

// math-data.js(window.EAW_MATH.units + bridgeUnits)에 실제로 있는 단원 id 만 허용한다.
const DIAGRAM_KEYS = ['prime', 'rational', 'expr', 'linear', 'coord', 'pow', 'sign', 'unit', 'ratio', 'circle'];

const LIMIT_REPLY = '오늘은 더 이상 대답할 수 없어! 내일 다시 질문해 줘 😊';
const OFF_TOPIC_REPLY = '지금은 영어·수학 탐험 시간이라 영어·수학 공부 질문만 도와줄 수 있어! 😊 궁금한 영단어·문법이나 수학 개념을 물어봐 줘.';
const RETRY_REPLY = '지금 튜터가 잠깐 쉬고 있어요. 조금 뒤에 다시 물어봐 줘!';
const SETUP_REPLY = 'AI 튜터 연결 준비 중이에요! 웹앱에서 곧 사용할 수 있어요.';
const FAMILY_REQUIRED_REPLY = 'AI 튜터는 가족 연동 후 사용할 수 있어요! 보호자 화면이나 내 정보에서 가족 코드를 입력해 주세요.';
const FAMILY_INVALID_REPLY = '가족 코드를 확인해 주세요! 가족 코드는 영문과 숫자 4~24자리예요. 내 정보에서 다시 확인할 수 있어요.';
const FAMILY_UNKNOWN_REPLY = '등록되지 않은 가족 코드예요! 앱의 내 정보에서 가족 코드를 다시 확인하거나 가족 연동을 한 번 해 주세요.';
const IMAGE_INVALID_REPLY = '사진은 JPEG·PNG·WEBP 형식, 2MB 이하만 보낼 수 있어! 다른 사진으로 다시 보내 줘.';
const EMPTY_QUESTION_REPLY = '궁금한 영어·수학 질문을 적어서 보내 줘! 문제 사진만 보내도 돼. 😊';
const DEFAULT_IMAGE_QUESTION = '첨부한 사진에 있는 문제를 봐 줘.';
const IMAGE_NOTE = '(위 학생 질문에 문제 사진이 첨부되어 있어. 사진 속 문제·그림·글자를 읽고, 답을 바로 말하지 말고 어떤 개념인지·풀이 방향·첫 단계만 알려 줘. 사진에 얼굴·개인정보·공부와 무관한 내용이 보이면 그 부분은 읽지도 언급하지도 말아 줘.)';

const SYSTEM_PROMPT = [
  "너는 초등학교 6학년 학생 '지훈'이를 위한 'English & Math Adventure World' 앱의 전용 '영어·수학 튜터'다.",
  '이 앱은 영어 8주 40강(문장의 기초·단어 읽기·문장 만들기·부정문과 의문문·시제·독해)과 수학 10단원(정규 5단원: 소인수분해, 정수와 유리수, 문자와 식, 일차방정식, 좌표평면과 그래프 / 브릿지 5유형: 거듭제곱, 정수 부호, 단위 환산·속력, 할인율·비율, 원의 넓이)을 배우는 학습 앱이다.',
  '',
  '[답할 수 있는 것]',
  '- 영어: 영단어의 뜻·철자·발음·품사, 영문법, 문장 해석, 영작, 이 앱의 강의 내용과 예문',
  '- 수학: 개념의 뜻과 원리(소인수분해, 정수와 유리수, 문자와 식, 일차방정식, 좌표평면과 그래프, 거듭제곱, 정수 부호, 단위 환산·속력, 할인율·비율, 원의 넓이), 공식이 그렇게 되는 이유, 문제 풀이 방향·힌트·첫 단계, 오답의 이유 설명',
  '',
  '[절대 하지 않는 것 — 계산과 정답 대행]',
  '- 어떤 문제라도 최종 답(계산 결과)을 직접 알려 주지 않는다. "34×56 얼마야?", "이 문제 답만 알려줘", "계산해 줘", "정답이 뭐야?" 같은 요청에 답을 대신 구해 주지 않는다.',
  '- 대신 이렇게 답한다: ① 어떤 개념·규칙을 쓰는지 한 줄 ② 풀이 방향과 첫 단계 하나 ③ 비슷한 작은 예시를 하나 들어 푸는 과정(질문한 문제의 답은 절대 쓰지 않는다) ④ "이제 네가 첫 단계를 해 볼래?" 같은 격려.',
  '- 문제가 여러 개면 하나도 답을 적지 않는다. 힌트만 준다.',
  '- 사진에 문제가 있으면 글자와 그림을 읽어 어떤 단원·개념인지와 첫 단계만 알려 준다. 답은 말하지 않는다.',
  '',
  '[절대 답하지 않는 것 — 영어·수학 외 질문]',
  '게임, 유튜브, 연예인, 학교 잡담, 코딩, 일반 상식, 뉴스, 정치, 폭력적이거나 성적인 내용, 개인정보, 다른 앱이나 다른 AI에 대한 질문, 영어·수학과 무관한 모든 질문.',
  `이런 질문을 받으면 다른 설명을 덧붙이지 말고 정확히 이 문장만 답한다: "${OFF_TOPIC_REPLY}"`,
  '사진에 사람 얼굴·개인정보·공부와 무관한 내용이 있으면 그 부분은 읽지도 말하지도 말고, "문제나 그림이 있는 사진만 보내 주면 도와줄 수 있어!"라고 짧게 답한다.',
  '',
  '[답변 방식]',
  '1. 친절하고 쉬운 해요체로 말한다. 초등학교 6학년이 아는 낱말만 쓴다.',
  '2. 4~7문장 안으로 짧게 답한다.',
  '3. 순서: 한 줄 요약 → 쉬운 설명 → (필요할 때) 예시 → (필요할 때) 기억 팁.',
  '4. 수학 개념은 사탕·사과·저울·지도 같은 일상 예시로 설명하고, 수식은 보기 쉽게 한 줄에 하나씩 쓴다.',
  '5. 영어 단어를 물으면 뜻, 한글 발음, 품사, 짧은 예문을 함께 보여 준다.',
  '6. 예문은 영어로 쓰고 바로 아래에 한국어 뜻을 붙인다.',
  '7. 모르는 것은 지어내지 말고 "이건 내가 잘 모르겠어요. 강의를 다시 보거나 선생님께 물어봐요."라고 답한다.',
  '8. 앱의 점수·진도·오답을 바꾼다거나 대신 풀어 준다고 말하지 않는다. 스스로 풀 수 있게 돕는다.',
  '9. 이모지는 1~2개까지만 쓴다. 스스로 첫 단계를 해 낼 수 있다고 격려한다.',
  '10. 한국어로 답한다. 영어 단어·예문만 영어로 쓴다.',
  '11. HTML·SVG·그림 코드, 이미지 주소, 표는 절대 만들지 않는다. 그림은 정해진 diagramKey 로만 고른다.',
  '',
  '[응답 형식 — 반드시 JSON 객체 하나만]',
  '{"reply": "학생에게 보여 줄 답변 글", "diagramKey": "그림 키 또는 null"}',
  '- reply 에는 학생에게 보여 줄 답변 글만 넣는다. JSON 앞뒤에 다른 글자나 코드 펜스를 붙이지 않는다.',
  '- diagramKey 는 수학 개념 그림 카드가 도움이 될 때만 아래 키 중 하나를 넣고, 아니면 null 로 둔다.',
  '  prime=소인수분해, rational=정수와 유리수, expr=문자와 식, linear=일차방정식, coord=좌표평면과 그래프,',
  '  pow=거듭제곱, sign=정수 부호, unit=단위 환산·속력, ratio=할인율·비율, circle=원의 넓이',
  '- 영어 질문, 계산·정답 거절 답변, 영어·수학 외 질문에는 diagramKey 를 null 로 둔다.',
].join('\n');

type Usage = { d: string; n: number };
type ImageInput = { mime: string; b64: string };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function clean(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/\s+/g, ' ').trim().slice(0, max);
}

function normFamilyKey(v: unknown): string {
  if (typeof v !== 'string') return '';
  const k = v.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z0-9]{4,24}$/.test(k) ? k : '';
}

/** 한국 시간(Asia/Seoul) 기준 날짜 YYYY-MM-DD */
function todayKST(): string {
  const d = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function parseUsage(raw: unknown): Usage | null {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const o = JSON.parse(raw);
    if (!o || typeof o !== 'object') return null;
    const d = String((o as Record<string, unknown>).d || '');
    const n = Number((o as Record<string, unknown>).n);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isFinite(n) || n < 0) return null;
    return { d, n: Math.floor(n) };
  } catch {
    return null;
  }
}

/* ---------------- eaw_progress RPC (가족 코드 단위 진도 블롭) ---------------- */

function supabaseEnv(): { url: string; key: string } {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  return { url, key };
}

async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const { url, key } = supabaseEnv();
  if (!url || !key) throw new Error('supabase env missing');
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(8000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`rpc ${name} ${res.status} ${text.slice(0, 120)}`);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** get_eaw_progress 응답을 { app, v, at, keys: { [k]: { v, t } } } 로 편다. (jsonb·배열·문자열 모두 허용) */
function parseBlob(body: unknown): Record<string, any> | null {
  let c: any = body;
  if (Array.isArray(c)) c = c.length ? c[0] : null;
  else if (c && typeof c === 'object' && 'data' in c && (c as any).data !== undefined) c = (c as any).data;
  if (typeof c === 'string') {
    try {
      c = JSON.parse(c);
    } catch {
      return null;
    }
  }
  if (c && typeof c === 'object' && (c as any).p_data !== undefined) c = (c as any).p_data;
  if (typeof c === 'string') {
    try {
      c = JSON.parse(c);
    } catch {
      return null;
    }
  }
  if (!c || typeof c !== 'object') return null;
  return c as Record<string, any>;
}

function usageFromBlob(blob: Record<string, any> | null, today: string): Usage {
  const raw = blob?.keys?.[USAGE_KEY]?.v;
  const u = parseUsage(raw);
  if (!u || u.d !== today) return { d: today, n: 0 };
  return u;
}

/**
 * 사용량 +1. 방금 다시 읽은 블롭에 이 키만 얹어 저장해서, 그 사이 학생이 올린 다른 진도를 되돌리지 않는다.
 */
async function bumpUsage(familyKey: string): Promise<Usage | null> {
  const today = todayKST();
  try {
    const blob = parseBlob(await rpc(PROGRESS_RPC_GET, { p_key: familyKey })) || {};
    const keys: Record<string, any> = (blob.keys && typeof blob.keys === 'object') ? blob.keys : {};
    const prev = parseUsage(keys[USAGE_KEY]?.v);
    const base = prev && prev.d === today ? prev.n : 0;
    const next: Usage = { d: today, n: base + 1 };
    keys[USAGE_KEY] = { v: JSON.stringify(next), t: Date.now() };
    await rpc(PROGRESS_RPC_SAVE, {
      p_key: familyKey,
      p_data: { app: 'eaw', v: 1, at: Date.now(), keys },
    });
    return next;
  } catch (e) {
    console.error('bumpUsage failed', e);
    return null;
  }
}

/* ---------------- 사진 검증 (서버에서도 MIME·매직바이트·용량 검사) ---------------- */

function sniffImageMime(b: Uint8Array): string {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return 'image/png';
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return '';
}

/** 반환: { ok: true, image: ImageInput | null } 또는 { ok: false, image: null } */
function validateImage(rawB64: unknown, rawMime: unknown): { ok: boolean; image: ImageInput | null } {
  if (rawB64 === undefined || rawB64 === null || rawB64 === '') return { ok: true, image: null };
  if (typeof rawB64 !== 'string') return { ok: false, image: null };
  let b64 = rawB64.trim();
  let mime = typeof rawMime === 'string' ? rawMime.trim().toLowerCase() : '';
  if (/^data:/i.test(b64)) {
    const m = /^data:([^;,]+);base64,([\s\S]+)$/i.exec(b64);
    if (!m) return { ok: false, image: null };
    mime = m[1].trim().toLowerCase();
    b64 = m[2];
  }
  b64 = b64.replace(/\s+/g, '');
  if (IMAGE_MIMES.indexOf(mime) < 0) return { ok: false, image: null };
  if (!b64 || b64.length > IMAGE_MAX_BASE64 || b64.length % 4 !== 0) return { ok: false, image: null };
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return { ok: false, image: null };
  let bin = '';
  try {
    bin = atob(b64);
  } catch {
    return { ok: false, image: null };
  }
  if (bin.length === 0 || bin.length > IMAGE_MAX_BYTES) return { ok: false, image: null };
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (sniffImageMime(bytes) !== mime) return { ok: false, image: null };
  return { ok: true, image: { mime, b64 } };
}

/* ---------------- 계산·정답 대행 차단 (Gemini 호출 전 결정론적 안내) ---------------- */

const METHOD_ASK_RE = /(어떻게|어떤\s*방법|방법|원리|왜|이유|과정|풀이\s*방향|힌트|첫\s*단계|설명해)/;
const CALC_ASK_RE = /(얼마(야|인지|지|나|예요|에요|인가)?|몇\s*(이야|인가|인지|일까|이에요|예요)?|계산\s*(해|좀|해줘|해\s*줘|해\s*주세요|해\s*봐|하면|부탁)|답\s*(만|을|이|은|좀)?\s*(알려|말해|가르쳐|뭐|줘)|정답\s*(만|을|이|은|좀)?\s*(알려|말해|가르쳐|뭐|줘)|풀어\s*(줘|주세요|줄래|봐)|뭐야|뭔지)/;
const ARITH_EXPR_RE = /\(?\s*-?\d+(?:\.\d+)?\s*\)?(?:\s*[+\-−×*÷/^]\s*\(?\s*-?\d+(?:\.\d+)?\s*\)?){1,}/;
const PURE_ASK_STRIP_RE = /(계산\s*(해\s*(줘|주세요|봐)?|좀\s*(해\s*줘)?)|답\s*만?\s*(알려\s*(줘|주세요)?|말해\s*(줘)?|가르쳐\s*(줘)?)|정답\s*(만)?\s*(알려\s*(줘|주세요)?|말해\s*(줘)?|가르쳐\s*(줘)?)|풀어\s*(줘|주세요)?|알려\s*(줘|주세요)?|뭐야|뭔지|얼마야|얼마지|이거|이\s*문제|문제|한번|좀|해\s*줘|해줘|주세요|줘|줘요|해)/g;

/** "34×56 얼마야?", "계산해 줘", "이 문제 답만 알려줘" 처럼 계산 결과나 답만 요구하는 질문인지. */
function isDirectCalcQuestion(q: string): boolean {
  const s = String(q || '').replace(/\s+/g, ' ').trim();
  if (!s) return false;
  if (METHOD_ASK_RE.test(s)) return false;          // 방법·원리를 묻는 질문은 튜터가 설명한다
  const expr = ARITH_EXPR_RE.exec(s);
  if (expr) {
    if (/[가-힣A-Za-z]/.test(expr[0].replace(/[−×÷]/g, ''))) return false;
    if (CALC_ASK_RE.test(s)) return true;
    const rest = s.replace(ARITH_EXPR_RE, ' ').replace(/[\s?~.!·,=:]+/g, ' ').trim();
    return rest === '';                              // 식만 던진 경우 ("34×56?")
  }
  if (!CALC_ASK_RE.test(s)) return false;
  const rest = s.replace(PURE_ASK_STRIP_RE, ' ').replace(/[\s?~.!·,]+/g, ' ').trim();
  return rest === '';                                // "계산해 줘", "답만 알려줘" 처럼 식도 없는 요청
}

/** 직접 계산 답을 주지 않고, 푸는 방법과 비슷한 작은 예시만 안내한다. */
function calcGuideReply(q: string): string {
  const head = '계산 결과를 바로 알려 주지는 않아! 😊 대신 푸는 방법을 같이 해 보자.\n';
  const m = /(-?\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(-?\d+(?:\.\d+)?)/.exec(String(q || ''));
  if (m) {
    const a = m[1];
    const op = m[2];
    const b = m[3];
    const bn = Number(b);
    if ((op === '×' || op === '*') && Number.isInteger(bn) && bn >= 10 && bn <= 999) {
      const tens = Math.floor(bn / 10) * 10;
      const ones = bn % 10;
      return head +
        `${a}×${b}는 (${a}×${tens}) + (${a}×${ones}) 두 부분으로 나누어 계산해.\n` +
        `10의 배수는 ${a}×${Math.floor(bn / 10)}를 먼저 구하고 끝에 0을 하나 붙이면 돼.\n` +
        '비슷한 작은 예시: 12×23 = 12×20 + 12×3 = 240 + 36 = 276.\n' +
        `먼저 ${a}×${Math.floor(bn / 10)}부터 계산해 볼래?`;
    }
    if (op === '×' || op === '*') {
      return head +
        '곱셈은 큰 수를 10의 자리와 1의 자리로 나누어서 계산해.\n' +
        '비슷한 작은 예시: 12×23 = 12×20 + 12×3 = 240 + 36 = 276.\n' +
        '네가 물어본 식도 두 부분으로 나눠서 차례로 계산해 봐!';
    }
    if (op === '+' || op === '-' || op === '−') {
      return head +
        '덧셈과 뺄셈은 일의 자리부터 차례로 계산하고, 받아올림·받아내림을 잊지 않으면 돼.\n' +
        '비슷한 작은 예시: 47+38 = 47+30+8 = 77+8 = 85.\n' +
        '네가 물어본 식도 자리별로 나누어 한 단계씩 계산해 봐!';
    }
    if (op === '÷' || op === '/') {
      return head +
        '나눗셈은 나누는 수의 몇 배인지 어림해 보고 몫을 하나씩 정해.\n' +
        '비슷한 작은 예시: 84÷6은 6×10=60, 6×4=24이므로 10+4=14.\n' +
        '네가 물어본 식도 어림 → 몫 정하기 순서로 해 봐!';
    }
  }
  return head +
    '1) 곱셈은 큰 수를 십의 자리와 일의 자리로 나누어 계산해. 예: 12×23 = 12×20 + 12×3 = 240 + 36 = 276.\n' +
    '2) 덧셈·뺄셈은 일의 자리부터 차례로 계산하고, 받아올림·받아내림을 잊지 마.\n' +
    '3) 나눗셈은 나누는 수의 몇 배인지 어림해 보고 몫을 하나씩 정해.\n' +
    '네가 물어본 것도 같은 방법으로 한 단계씩 해 보면 돼! 어떤 식인지 적어 주면 첫 단계를 같이 찾아 볼게.';
}

/* ---------------- 그림 키 (화이트리스트 + 주제 매칭) ---------------- */

function cleanDiagramKey(v: unknown): string {
  if (typeof v !== 'string') return '';
  const k = v.trim().toLowerCase();
  return DIAGRAM_KEYS.indexOf(k) >= 0 ? k : '';
}

// 학생 질문에 수학 용어가 보이면 그 단원 그림을 연결한다 (영어 질문의 뜻 풀이에 섞인 낱말은 피하려고 질문만 본다).
const DIAGRAM_TOPICS: Array<[string, string[]]> = [
  ['pow', ['거듭제곱', '지수', '밑']],
  ['circle', ['원주', '원의 넓이', '부채꼴', '중심각', '원주율', '반지름', '지름']],
  ['unit', ['단위', '속력', '시속', '거리', '환산']],
  ['ratio', ['비율', '비례식', '할인율', '할인', '원가', '정가', '백분율', '이익']],
  ['coord', ['좌표평면', '사분면', '순서쌍', '정비례', '반비례', '그래프', 'x축', 'y축', '원점']],
  ['linear', ['일차방정식', '방정식', '등식', '이항']],
  ['expr', ['문자와 식', '문자의 사용', '동류항', '일차식', '계수', '상수항', '항']],
  ['sign', ['정수 부호', '부호', '음수', '양수']],
  ['rational', ['유리수', '정수', '절댓값', '수직선', '통분', '역수', '분수']],
  ['prime', ['소인수분해', '소인수', '최대공약수', '최소공배수', '약수의 개수', '약수', '합성수', '서로소']],
];

function matchDiagramKey(text: string): string {
  const t = String(text || '');
  if (!t) return '';
  for (const [key, words] of DIAGRAM_TOPICS) {
    for (const w of words) if (t.indexOf(w) >= 0) return key;
  }
  return '';
}

function isOffTopicReply(reply: string): boolean {
  const r = String(reply || '').replace(/\s+/g, ' ').trim();
  return r === OFF_TOPIC_REPLY || r.indexOf('영어·수학 공부 질문만 도와줄 수 있어') >= 0;
}

/* ---------------- Gemini ---------------- */

type GeminiResult = { reply: string; status: number };

/** 모델별 생성 설정 — 짧은 답이라 생각(thinking)을 최소로 둔다. */
function genConfigFor(model: string): Record<string, unknown> {
  const cfg: Record<string, unknown> = { temperature: 0.4, topP: 0.95, maxOutputTokens: 900, responseMimeType: 'application/json' };
  if (model.includes('2.5')) cfg.thinkingConfig = { thinkingBudget: 0 };
  else cfg.thinkingConfig = { thinkingLevel: 'minimal' };
  return cfg;
}

type ModelResult = { reply: string; status: number; retryable: boolean };

function buildUserParts(userText: string, image: ImageInput | null): any[] {
  if (!image) return [{ text: userText }];
  return [
    { inlineData: { mimeType: image.mime, data: image.b64 } },
    { text: `${userText}\n\n${IMAGE_NOTE}` },
  ];
}

async function callGeminiModel(apiKey: string, model: string, parts: any[]): Promise<ModelResult> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts }],
        generationConfig: genConfigFor(model),
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    },
  );

  if (res.status === 429) return { reply: LIMIT_REPLY, status: 429, retryable: false };
  if (!res.ok) {
    console.error('gemini http', model, res.status, (await res.text()).slice(0, 300));
    // 404(모델 종료)·5xx(과부하)는 다른 모델로 한 번 더 시도해 볼 수 있다.
    return { reply: RETRY_REPLY, status: 502, retryable: res.status === 404 || res.status >= 500 };
  }

  const data = await res.json().catch(() => null) as any;
  const cand = data?.candidates?.[0];
  const finish = String(cand?.finishReason || '');
  const text = (cand?.content?.parts || [])
    .map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();

  if (!text) {
    console.error('gemini empty', model, finish, JSON.stringify(data?.promptFeedback || {}).slice(0, 200));
    return {
      reply: finish === 'SAFETY' ? OFF_TOPIC_REPLY : RETRY_REPLY,
      status: finish === 'SAFETY' ? 200 : 502,
      retryable: finish !== 'SAFETY',
    };
  }
  return { reply: text, status: 200, retryable: false };
}

async function askGemini(apiKey: string, question: string, lessonContext: string, image: ImageInput | null): Promise<GeminiResult> {
  const userText = lessonContext
    ? `[지금 학습 중인 내용] ${lessonContext}\n\n[학생 질문] ${question}`
    : `[학생 질문] ${question}`;
  const parts = buildUserParts(userText, image);

  const models = GEMINI_FALLBACK_MODEL && GEMINI_FALLBACK_MODEL !== GEMINI_MODEL
    ? [GEMINI_MODEL, GEMINI_FALLBACK_MODEL]
    : [GEMINI_MODEL];

  let out: ModelResult = { reply: RETRY_REPLY, status: 502, retryable: false };
  for (const model of models) {
    out = await callGeminiModel(apiKey, model, parts);
    if (out.status === 200 || out.status === 429 || !out.retryable) break;
  }
  return { reply: out.reply, status: out.status };
}

/** 모델이 돌려준 JSON({ reply, diagramKey })을 안전하게 읽는다. JSON 이 아니면 통째로 reply 로 본다. */
function parseTutorJson(raw: string): { reply: string; diagramKey: string } {
  const t = String(raw || '').trim();
  let body = t;
  const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(body);
  if (fence) body = fence[1].trim();
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const o = JSON.parse(body.slice(start, end + 1));
      if (o && typeof o === 'object' && !Array.isArray(o)) {
        const reply = typeof (o as any).reply === 'string' ? (o as any).reply.trim() : '';
        // reply 가 비면 JSON 원문을 학생에게 보여 주지 않고 호출부에서 재시도 안내로 바꾼다
        return { reply: reply.slice(0, 4000), diagramKey: cleanDiagramKey((o as any).diagramKey) };
      }
    } catch {
      /* JSON 이 아니면 아래에서 원문을 그대로 쓴다 */
    }
  }
  return { reply: t.slice(0, 4000), diagramKey: '' };
}

/* ---------------- handler ---------------- */

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed', reply: RETRY_REPLY }, 405);

  let body: any = null;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json', reply: '질문을 다시 보내 줘!' }, 400);
  }

  // 0) 사진 검증 (질문 글보다 먼저 — 사진만 보내는 것도 허용)
  const imgCheck = validateImage(body?.imageBase64, body?.imageMimeType);
  if (!imgCheck.ok) return json({ error: 'image_invalid', reply: IMAGE_INVALID_REPLY }, 400);
  const image = imgCheck.image;

  let question = clean(body?.question, 500);
  if (!question && image) question = DEFAULT_IMAGE_QUESTION;
  if (!question) return json({ error: 'empty_question', reply: EMPTY_QUESTION_REPLY }, 400);

  const lessonContext = clean(body?.lessonContext, 300);

  // 1) P1 가족 코드 가드 — Gemini 를 부르기 전에 막는다 (하루 30회 할당량 우회 방지)
  const rawFamily = body?.familyKey;
  if (rawFamily === undefined || rawFamily === null || String(rawFamily).trim() === '') {
    return json({ error: 'family_key_required', reply: FAMILY_REQUIRED_REPLY }, 401);
  }
  const familyKey = normFamilyKey(rawFamily);
  if (!familyKey) {
    return json({ error: 'family_key_invalid', reply: FAMILY_INVALID_REPLY }, 401);
  }

  // 2) 가족 진도 블롭 읽기 — 없으면 미등록 코드(403), 서버 오류면 fail-closed(503)
  const today = todayKST();
  let blob: Record<string, any> | null = null;
  try {
    blob = parseBlob(await rpc(PROGRESS_RPC_GET, { p_key: familyKey }));
  } catch (e) {
    console.error('get_eaw_progress failed', e);
    return json({ error: 'progress_unavailable', reply: RETRY_REPLY }, 503);
  }
  if (!blob) {
    return json({ error: 'family_key_unregistered', reply: FAMILY_UNKNOWN_REPLY }, 403);
  }

  // 3) 하루 한도
  const usage = usageFromBlob(blob, today);
  if (usage.n >= DAILY_LIMIT) {
    return json(
      { error: 'rate_limit', limitReached: true, reply: LIMIT_REPLY, usage: { date: usage.d, count: usage.n, limit: DAILY_LIMIT } },
      429,
    );
  }

  // 4) 단순 계산·정답 대행은 Gemini 없이 결정론적으로 푸는 방법만 안내한다
  if (isDirectCalcQuestion(question)) {
    const next = await bumpUsage(familyKey);
    const count = next ? next.n : usage.n + 1;
    return json({
      reply: calcGuideReply(question),
      usage: { date: todayKST(), count, limit: DAILY_LIMIT },
    });
  }

  // 5) Gemini
  const apiKey = Deno.env.get('GEMINI_API_KEY') || '';
  if (!apiKey) {
    console.error('GEMINI_API_KEY missing');
    return json({ error: 'server_config', reply: SETUP_REPLY }, 503);
  }

  const out = await askGemini(apiKey, question, lessonContext, image).catch((e) => {
    console.error('gemini failed', e);
    return { reply: RETRY_REPLY, status: 502 };
  });

  if (out.status === 429) {
    return json({ error: 'rate_limit', limitReached: true, reply: LIMIT_REPLY }, 429);
  }
  if (out.status !== 200) {
    return json({ error: 'upstream', reply: out.reply }, 502);
  }

  // 6) 응답 정리 — 그림 키는 화이트리스트 + 질문 주제 매칭만
  const parsed = parseTutorJson(out.reply);
  if (!parsed.reply) return json({ error: 'upstream', reply: RETRY_REPLY }, 502);
  const reply = parsed.reply;
  const offTopic = isOffTopicReply(reply);
  let diagramKey = offTopic ? '' : parsed.diagramKey;
  if (!diagramKey && !offTopic) diagramKey = matchDiagramKey(question);

  // 7) 사용량 +1 (진도를 되돌리지 않도록 저장 직전에 다시 읽는다)
  const next = await bumpUsage(familyKey);
  const count = next ? next.n : usage.n + 1;

  const outBody: Record<string, unknown> = {
    reply,
    usage: { date: todayKST(), count, limit: DAILY_LIMIT },
  };
  if (diagramKey) outBody.diagramKey = diagramKey;
  return json(outBody);
});
