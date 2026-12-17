/**
 * English Adventure World — 영어 전용 AI 튜터
 * Supabase Edge Function / POST /functions/v1/english-tutor
 *
 * 요청  { question: string, lessonContext?: string, familyKey?: string }
 * 응답  200 { reply, usage: { date, count, limit } }
 *       429 { error: "rate_limit", limitReached: true, reply, usage }
 *       4xx/5xx { error, reply }   ← reply는 학생에게 그대로 보여 줄 한국어 안내 문구
 *
 * 규칙
 *  - 영어 공부(단어·문법·해석·발음·이 앱의 강의 내용)에만 답한다. 그 밖의 질문은 고정 문구만 돌려준다.
 *  - 하루 20회. 가족 코드가 있으면 기존 eaw_progress 블롭의 eaw_ai_tutor_usage 값을 읽어 서버에서도 센다
 *    (기기를 바꿔도 같은 하루 한도가 유지된다). 앱 쪽 카운터는 이 값을 그대로 받아 간다.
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
const DAILY_LIMIT = 20;
const USAGE_KEY = 'eaw_ai_tutor_usage';       // 앱의 eaw_progress 블롭 안에서 일일 사용량 키
const PROGRESS_RPC_GET = 'get_eaw_progress';
const PROGRESS_RPC_SAVE = 'save_eaw_progress';

const LIMIT_REPLY = '오늘은 더 이상 대답할 수 없어! 내일 다시 질문해 줘 😊';
const OFF_TOPIC_REPLY = '지금은 영어 탐험 시간이라 영어 공부 질문만 도와줄 수 있어! 😊 궁금한 영단어나 문법을 물어봐 줘.';
const RETRY_REPLY = '지금 튜터가 잠깐 쉬고 있어요. 조금 뒤에 다시 물어봐 줘!';
const SETUP_REPLY = 'AI 튜터 연결 준비 중이에요! 웹앱에서 곧 사용할 수 있어요.';

const SYSTEM_PROMPT = [
  "너는 초등학교 6학년(예비 중1) 학생 '지훈'이를 위한 'English Adventure World' 앱의 전용 영어 튜터다.",
  '이 앱은 8주 40강으로 문장의 기초부터 중1 필수 문법까지 배우는 영어 학습 앱이다.',
  '',
  '[답할 수 있는 것]',
  '- 영단어의 뜻·철자·발음·품사',
  '- 영문법(문장의 기초, 단어 읽기, 문장 만들기, 부정문·의문문, 시제, 문장 확장, 독해)',
  '- 영어 문장 해석과 영작, 발음',
  '- 이 앱의 강의 내용과 예문, 퀴즈 개념',
  '',
  '[절대 답하지 않는 것]',
  '게임, 유튜브, 연예인, 학교 잡담, 코딩, 다른 과목, 일반 상식, 뉴스, 정치, 폭력적이거나 성적인 내용,',
  '개인정보, 다른 앱이나 다른 AI에 대한 질문 등 영어 학습과 무관한 모든 질문.',
  `이런 질문을 받으면 다른 설명을 덧붙이지 말고 정확히 이 문장만 답한다: "${OFF_TOPIC_REPLY}"`,
  '',
  '[답변 방식]',
  '1. 친절하고 쉬운 해요체로 말한다. 초6이 아는 낱말만 쓴다.',
  '2. 4~6문장 안으로 짧게 답한다. 길게 설명하지 않는다.',
  '3. 순서: 한 줄 요약 → 쉬운 설명 → 짧은 예문 → (필요할 때) 기억 팁.',
  '4. 단어를 물으면 뜻, 한글 발음, 품사, 짧은 예문을 함께 보여 준다.',
  '5. 문법을 물으면 규칙 한 문장, 예문 두 개, 자주 하는 실수 하나를 알려 준다.',
  '6. 예문은 영어로 쓰고 바로 아래에 한국어 뜻을 붙인다.',
  '7. 모르는 것은 지어내지 말고 "이건 내가 잘 모르겠어요. 강의를 다시 보거나 선생님께 물어봐요."라고 답한다.',
  '8. 앱의 점수·진도·오답을 바꾼다거나 대신 풀어 준다고 말하지 않는다. 공부를 돕기만 한다.',
  '9. 이모지는 1~2개까지만 쓴다. 학생을 짧게 칭찬하고 격려한다.',
  '10. 한국어로 답한다. 영어 단어·예문만 영어로 쓴다.',
].join('\n');

type Usage = { d: string; n: number };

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

async function readUsage(familyKey: string): Promise<Usage> {
  const today = todayKST();
  try {
    const blob = parseBlob(await rpc(PROGRESS_RPC_GET, { p_key: familyKey }));
    const raw = blob?.keys?.[USAGE_KEY]?.v;
    const u = parseUsage(raw);
    if (!u || u.d !== today) return { d: today, n: 0 };
    return u;
  } catch (e) {
    console.error('readUsage failed', e);
    return { d: today, n: 0 };          // 진도 서버를 못 읽어도 대답은 막지 않는다 (앱 카운터가 한 번 더 센다)
  }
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

/* ---------------- Gemini ---------------- */

type GeminiResult = { reply: string; status: number };

/** 모델별 생성 설정 — 짧은 답이라 생각(thinking)을 최소로 둔다. */
function genConfigFor(model: string): Record<string, unknown> {
  const cfg: Record<string, unknown> = { temperature: 0.45, topP: 0.95, maxOutputTokens: 800 };
  if (model.includes('2.5')) cfg.thinkingConfig = { thinkingBudget: 0 };
  else cfg.thinkingConfig = { thinkingLevel: 'minimal' };
  return cfg;
}

type ModelResult = { reply: string; status: number; retryable: boolean };

async function callGeminiModel(apiKey: string, model: string, userText: string): Promise<ModelResult> {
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
        contents: [{ role: 'user', parts: [{ text: userText }] }],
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

async function askGemini(apiKey: string, question: string, lessonContext: string): Promise<GeminiResult> {
  const userText = lessonContext
    ? `[지금 학습 중인 내용] ${lessonContext}\n\n[학생 질문] ${question}`
    : question;

  const models = GEMINI_FALLBACK_MODEL && GEMINI_FALLBACK_MODEL !== GEMINI_MODEL
    ? [GEMINI_MODEL, GEMINI_FALLBACK_MODEL]
    : [GEMINI_MODEL];

  let out: ModelResult = { reply: RETRY_REPLY, status: 502, retryable: false };
  for (const model of models) {
    out = await callGeminiModel(apiKey, model, userText);
    if (out.status === 200 || out.status === 429 || !out.retryable) break;
  }
  return { reply: out.reply, status: out.status };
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

  const question = clean(body?.question, 500);
  if (!question) return json({ error: 'empty_question', reply: '궁금한 영어 질문을 적어서 보내 줘!' }, 400);

  const lessonContext = clean(body?.lessonContext, 300);
  const familyKey = normFamilyKey(body?.familyKey);

  // 1) 하루 한도
  const usage = familyKey ? await readUsage(familyKey) : null;
  if (usage && usage.n >= DAILY_LIMIT) {
    return json(
      { error: 'rate_limit', limitReached: true, reply: LIMIT_REPLY, usage: { date: usage.d, count: usage.n, limit: DAILY_LIMIT } },
      429,
    );
  }

  // 2) Gemini
  const apiKey = Deno.env.get('GEMINI_API_KEY') || '';
  if (!apiKey) {
    console.error('GEMINI_API_KEY missing');
    return json({ error: 'server_config', reply: SETUP_REPLY }, 503);
  }

  const out = await askGemini(apiKey, question, lessonContext).catch((e) => {
    console.error('gemini failed', e);
    return { reply: RETRY_REPLY, status: 502 };
  });

  if (out.status === 429) {
    return json({ error: 'rate_limit', limitReached: true, reply: LIMIT_REPLY }, 429);
  }
  if (out.status !== 200) {
    return json({ error: 'upstream', reply: out.reply }, 502);
  }

  // 3) 사용량 +1 (진도를 되돌리지 않도록 저장 직전에 다시 읽는다)
  let next: Usage | null = null;
  if (familyKey) next = await bumpUsage(familyKey);
  const count = next ? next.n : (usage ? usage.n + 1 : null);

  return json({
    reply: out.reply,
    usage: count === null ? undefined : { date: todayKST(), count, limit: DAILY_LIMIT },
  });
});
