/* English & Math Adventure World — app logic (영어 40강 + 수학 정규 5단원 132문항·브릿지 5유형 119문항) */
(function () {
  'use strict';

  var WEEKS = window.EAW_WEEKS || [];
  // data3.js(5~8주차 준비 중)·data4.js(4주차)가 어떤 순서로 실려도 주차·강 번호 순서대로 보이게 한다.
  WEEKS.sort(function (a, b) { return a.id - b.id; });
  var ALL = [];
  var LESSONS = {};
  WEEKS.forEach(function (w) {
    w.lessons.forEach(function (l) { l.weekId = w.id; l.weekTitle = w.title; ALL.push(l); LESSONS[l.id] = l; });
  });
  ALL.sort(function (a, b) { return a.no - b.no; });
  // 강 번호(fromLesson, 1-based)를 '{주차}-{차시}' 표기로 바꾼다 (예: 3 → '1-3', 13 → '3-3').
  function lessonLabel(no) {
    for (var i = 0; i < ALL.length; i++) { if (ALL[i].no === no) return ALL[i].id; }
    return no ? (no + '강') : '';
  }

  var WORD_BANK = {};
  WEEKS.forEach(function (w) { w.lessons.forEach(function (l) { (l.words || []).concat(l.reviewWords || []).forEach(function (wd) { if (wd && wd.en && !WORD_BANK[wd.en]) WORD_BANK[wd.en] = wd; }); }); });
  function wordInfo(en) { return WORD_BANK[en] || null; }

  var P = 'eaw_';
  var XP_PER_LEVEL = 500;
  var XP_PER_LESSON = 100;
  var LESSON_MINUTES = 25;

  /* ---------------- storage ---------------- */
  var store = {
    get: function (k, def) { try { var v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } },
    set: function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} syncTouch(k, false); },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} syncTouch(k, true); },
    keys: function (prefix) {
      var out = [];
      try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(prefix) === 0) out.push(k); } } catch (e) {}
      return out;
    }
  };

  function isDone(id) { return !!store.get(P + 'done_' + id, ''); }
  function doneAt(id) { return store.get(P + 'done_' + id, ''); }
  function getXp() { return parseInt(store.get(P + 'xp', '0'), 10) || 0; }
  function setXp(n) { store.set(P + 'xp', Math.max(0, n)); }
  function levelInfo(xp) {
    xp = (xp === undefined) ? getXp() : xp;
    var level = Math.floor(xp / XP_PER_LEVEL) + 1;
    var cur = xp % XP_PER_LEVEL;
    return { level: level, cur: cur, max: XP_PER_LEVEL, pct: Math.round(cur / XP_PER_LEVEL * 100), total: xp };
  }
  function getQuizRecord(id) {
    try { return JSON.parse(store.get(P + 'quiz_' + id, 'null')); } catch (e) { return null; }
  }
  function wrongKey(lessonId, qIdx) { return P + 'wrong_' + lessonId + '_' + qIdx; }
  function wrongItems() {
    var out = [];
    store.keys(P + 'wrong_').forEach(function (k) {
      try {
        var d = JSON.parse(store.get(k, ''));
        if (d && (d.options || d.type === 'arrange' || d.type === 'sort')) { d.key = k; out.push(d); }
      } catch (e) {}
    });
    out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    return out;
  }
  function wrongCount() { return store.keys(P + 'wrong_').length; }
  // 아직 원고가 없는 강(5~8주차 '준비 중' 자리)은 이전 강을 완료해도 열지 않는다.
  function isUnlocked(l) {
    if (!l) return false;
    if (l.comingSoon) return false;
    if (l.no <= 1) return true;
    var prev = ALL[l.no - 2];
    return !!prev && isDone(prev.id);
  }
  function nextLesson() {
    for (var i = 0; i < ALL.length; i++) if (!ALL[i].comingSoon && !isDone(ALL[i].id)) return ALL[i];
    return null;
  }
  function nextLessonAfter(l) {
    var n = ALL[l.no]; // ALL is in order, l.no is 1-based
    return n && !n.comingSoon ? n : null;
  }
  function hasComingSoon() { return ALL.some(function (l) { return !!l.comingSoon; }); }
  function weekIsSoon(w) { return !!w && w.lessons.length > 0 && w.lessons.every(function (l) { return !!l.comingSoon; }); }
  function doneCount() { return ALL.filter(function (l) { return isDone(l.id); }).length; }
  function getNickname() { return store.get(P + 'nickname', '') || '영어 탐험가'; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  /* ---- 수학 분수: 슬래시 분수(a/b)를 상하 세로 분수(.frac)로 그린다 ----
     수학 화면의 글자는 esc() 대신 mathH()를 거친다. 먼저 HTML을 이스케이프한 뒤
     분수 토큰만 안전한 span 마크업으로 바꾼다.
       (-1/2)²  → .fx [ 괄호(.fpar) · 부호(.fsgn) · .frac · 괄호 · 위첨자(.fexp) ]
       -1/2     → .fx [ 부호(.fsgn) · .frac ]
       (x+1)/2, (1×2)/(2×3), 1/(2×3) → 분자·분모로 쪼갠 .frac
     단위(km/h)와 빈칸 둘레의 빗금(" / ")은 건드리지 않는다. */
  /* ---- 변수 이탤릭(MVMath) · 곱셈 기호 × 구분 (2026-12-25) ----
     mathH()가 esc()한 평문에서 변수 글자(x·y·a·b·c·r·n)만 <span class="mv">로,
     곱셈 기호 ×는 <span class="op-mul">로 감싼다. 단위(cm·km·m…)와 점 이름(A·B·P…)은 그대로.
     "xcm"·"ykm"처럼 변수+단위가 붙은 경우(ykm 등)는 변수 부분만 감싼다. */
  var MH_VAR = { x: 1, y: 1, a: 1, b: 1, c: 1, r: 1, n: 1 };
  var MH_UNIT_TAIL = /^(?:km|cm|mm|m|kg|g|mL|L|h|s)$/;
  function mhVarAt(t, i) {
    var ch = t.charAt(i);
    if (!MH_VAR[ch]) return false;
    var a = i, b = i;
    while (a > 0 && /[A-Za-z]/.test(t.charAt(a - 1))) a--;
    while (b + 1 < t.length && /[A-Za-z]/.test(t.charAt(b + 1))) b++;
    var run = t.slice(a, b + 1);
    if (/^[xyabcrn]+$/.test(run)) return true;
    if (MH_UNIT_TAIL.test(run)) return false;
    var mm = /^([xyabcrn]+?)(km|cm|mm|m|kg|g|mL|L|h|s)$/.exec(run);
    return !!(mm && i < a + mm[1].length);
  }
  function mhVars(str) {
    var out = '', k = 0, len = str.length;
    while (k < len) {
      var c = str.charAt(k);
      if (c === '×') out += '<span class="op-mul">×</span>';
      else if (mhVarAt(str, k)) out += '<span class="mv">' + c + '</span>';
      else out += c;
      k++;
    }
    return out;
  }
  function fracSpan(num, den) {
    return '<span class="frac"><span class="num">' + mhVars(num) + '</span><span class="den">' + mhVars(den) + '</span></span>';
  }
  var MH_P2 = /([-+−]?)\(([^()\n]{1,24})\)\/\(([^()\n]{1,24})\)([²³⁴⁵]?)/y;
  var MH_P1 = /([-+−]?)\(([^()\n]{1,24})\)\/([A-Za-z0-9]+)/y;
  var MH_D2 = /([-+−]?)([A-Za-z0-9]+)\/\(([^()\n]{1,24})\)/y;
  var MH_PF = /([-+−]?)\(([-+−]?)([A-Za-z0-9]+)\/([A-Za-z0-9]+)\)([²³⁴⁵]?)/y;
  var MH_BF = /([-+−]?)([A-Za-z0-9]+)\/([A-Za-z0-9]+)/y;
  var MH_UNIT = /^(?:km|m|cm|mm|kg|g|L|mL)$/;
  function mathH(s) {
    var t = esc(s === null || s === undefined ? '' : s), out = '', i = 0, n = t.length, m;
    function at(re) { re.lastIndex = i; return re.exec(t); }
    function fxOpen(sign) { return '<span class="fx">' + (sign ? '<span class="fsgn">' + sign + '</span>' : ''); }
    function isUnit(a, b) { return MH_UNIT.test(a) && (b === 'h' || b === 's' || MH_UNIT.test(b)); }
    while (i < n) {
      if (!/[A-Za-z0-9/.]/.test(t.charAt(i - 1))) {
        if ((m = at(MH_P2))) {
          out += fxOpen(m[1]) + '<span class="fpar">(</span>' + fracSpan(m[2], m[3]) + '<span class="fpar">)</span>' + (m[4] ? '<span class="fexp">' + m[4] + '</span>' : '') + '</span>';
          i += m[0].length; continue;
        }
        if ((m = at(MH_P1))) {
          var f1 = fracSpan(m[2], m[3]);
          out += m[1] ? fxOpen(m[1]) + f1 + '</span>' : f1;
          i += m[0].length; continue;
        }
        if ((m = at(MH_PF))) {
          out += fxOpen(m[1]) + '<span class="fpar">(</span>' + (m[2] ? '<span class="fsgn">' + m[2] + '</span>' : '') + fracSpan(m[3], m[4]) + '<span class="fpar">)</span>' + (m[5] ? '<span class="fexp">' + m[5] + '</span>' : '') + '</span>';
          i += m[0].length; continue;
        }
        if ((m = at(MH_D2))) {
          var f2 = fracSpan(m[2], m[3]);
          out += m[1] ? fxOpen(m[1]) + f2 + '</span>' : f2;
          i += m[0].length; continue;
        }
        if ((m = at(MH_BF)) && !isUnit(m[2], m[3]) && t.charAt(i + m[0].length) !== '/') {
          var f3 = fracSpan(m[2], m[3]);
          out += m[1] ? fxOpen(m[1]) + f3 + '</span>' : f3;
          i += m[0].length; continue;
        }
      }
      if (t.charAt(i) === '×') { out += '<span class="op-mul">×</span>'; i++; continue; }
      if (mhVarAt(t, i)) { out += '<span class="mv">' + t.charAt(i) + '</span>'; i++; continue; }
      out += t.charAt(i); i++;
    }
    return out;
  }
  function practiceTitle(l) { return l.practiceLabel || '문장 만들기'; }
  function practiceCount(l) { return (l.practice && l.practice.length) || 3; }
  function quizStepIndex(l) { return 3 + practiceCount(l); }
  function quizType(q) { return q.type || 'mc'; }
  function optLetters() { return ['A', 'B', 'C', 'D', 'E']; }
  // 주어·동사·목적어 찾기 문제에서는 정답이 보이지 않도록 예문의 <u> 밑줄을 지운다.
  function quizSentenceHTML(q) {
    var s = q.sentence || '';
    if (/(주어|동사|목적어)/.test(q.q || '') && !/대명사|밑줄 친 말|글자/.test(q.q || '')) {
      s = s.replace(/<\/?u>/gi, '');
    }
    return s;
  }

  /* ---------------- 1주차 확장: 색깔 블록 · 복습 단어 · 중간 확인 · 말하기 · 관련 단어 ---------------- */
  var ROLE_LABEL = { subject: '주어', verb: '동사', object: '목적어', state: '상태·설명' };
  function reviewWordsOf(l) {
    return (l.reviewWords || []).map(function (w) { return Object.assign({}, w, { isReview: true }); });
  }
  function deckWords(l) { return (l.words || []).concat(reviewWordsOf(l)); }
  function rerenderKeepScroll() {
    var sc = document.getElementById('screen');
    var y = sc ? sc.scrollTop : 0;
    render();
    sc = document.getElementById('screen');
    if (sc) sc.scrollTop = y;
  }
  function blocksHTML(blocks) {
    if (!blocks || !blocks.length) return '';
    return '<div class="sblk-row">' + blocks.map(function (b) {
      return '<span class="sblk ' + esc(b.role || '') + '"><i>' + esc(ROLE_LABEL[b.role] || '') + '</i><b>' + esc(b.text) + '</b></span>';
    }).join('<span class="sblk-plus">+</span>') + '</div>';
  }
  function visualBlockHTML(l) {
    var v = l.visual; if (!v) return '';
    var h = '<div class="visual-block"><div class="vb-head">🎨 ' + esc(v.title || '색깔 문장 블록') + '</div>';
    if (v.legend && v.legend.length) {
      h += '<div class="vb-legend">' + v.legend.map(function (g) {
        return '<span class="vlg ' + esc(g.role || '') + '"><b>' + esc(g.label) + '</b>' + esc(g.hint || '') + '</span>';
      }).join('') + '</div>';
    }
    if (v.sample) {
      h += '<div class="vb-sample"><div class="vb-sent">' + esc(v.sample.sentence) + '</div>' + blocksHTML(v.sample.blocks) +
        (v.sample.kr ? '<div class="vb-kr">' + esc(v.sample.kr) + '</div>' : '') + '</div>';
    }
    (v.compare || []).forEach(function (grp) {
      h += '<div class="vc-group"><div class="vc-title">' + esc(grp.title) + '</div>';
      (grp.pairs || []).forEach(function (p) {
        h += '<div class="vc-row"><span class="vc-pill a">' + esc(p.a) + '</span><span class="vc-arrow">' + esc(grp.arrow || '→') + '</span>' +
          '<span class="vc-pill b">' + esc(p.b) + '</span>' + (p.note ? '<span class="vc-note">' + esc(p.note) + '</span>' : '') + '</div>';
      });
      h += '</div>';
    });
    return h + '</div>';
  }
  /* ---------------- 지문(app.passage): 지문 상자 + 문항 연결 ---------------- */
  // 데이터 모양: { title, sentences: [영어 문장...], kr: [한국어 뜻...] }
  //   - 강 전체 지문: lesson.passage (4-5·5-5·6-5·8-5) 또는 lesson.story.passage
  //   - 문항 전용 지문: 문항.passage (8-4처럼 문제마다 짧은 글이 따로 있을 때. 문자열 한 줄도 허용)
  //   - 지문을 가리키는 문항: passageRef: true → 카드에 '지문 보기' 버튼이 붙고, 지문 상자에는 그 문항 링크가 붙는다.
  //   story.analysis(문장 분석)와는 별개이며, story.analysis 변환은 쓰지 않는다.
  function normalizePassage(p) {
    if (!p) return null;
    if (typeof p === 'string') p = { sentences: [p] };
    var sents = p.sentences || p.lines || (p.text ? [p.text] : []);
    if (typeof sents === 'string') sents = [sents];
    if (!sents.length) return null;
    return { title: p.title || '', sentences: sents, kr: p.kr || p.korean || [] };
  }
  function lessonPassage(l) {
    if (!l) return null;
    return normalizePassage(l.passage || (l.story && l.story.passage));
  }
  function passageLinks(l) {
    var out = [];
    if (!l) return out;
    ['practice', 'quiz'].forEach(function (kind) {
      (l[kind] || []).forEach(function (it, i) {
        if (it && it.passageRef) out.push({ kind: kind, i: i });
      });
    });
    return out;
  }
  function passageBoxHTML(p, opts) {
    p = normalizePassage(p); if (!p) return '';
    opts = opts || {};
    var h = '<div class="passage-box' + (opts.inline ? ' inline' : '') + '"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') + '>' +
      '<div class="ps-head"><span class="ps-badge">📖 지문</span>' + (p.title ? '<span class="ps-title">' + esc(p.title) + '</span>' : '') + '</div>' +
      '<ol class="ps-lines">';
    p.sentences.forEach(function (s, i) {
      h += '<li class="ps-line"><div class="ps-en"><span class="ps-no">' + (i + 1) + '</span><span class="ps-text">' + esc(s) + '</span>' +
        '<button class="speaker-btn small" data-act="speak-passage" data-text="' + esc(s) + '" aria-label="지문 문장 듣기">' + I.speaker + '</button></div>' +
        (p.kr[i] ? '<div class="ps-kr">' + esc(p.kr[i]) + '</div>' : '') + '</li>';
    });
    h += '</ol>';
    if (opts.lesson) {
      var links = passageLinks(opts.lesson);
      if (links.length) {
        h += '<div class="ps-links"><span class="ps-links-label">이 지문으로 푸는 문제</span>' + links.map(function (lk) {
          return '<button class="ps-link" data-act="passage-jump" data-kind="' + lk.kind + '" data-i="' + lk.i + '">' +
            (lk.kind === 'quiz' ? '퀴즈' : '연습') + ' Q' + (lk.i + 1) + '</button>';
        }).join('') + '</div>';
      }
    }
    return h + '</div>';
  }
  function passageChipHTML(l, it) {
    if (!it || !it.passageRef || it.passage) return '';
    if (!lessonPassage(l)) return '';
    return '<button class="ps-chip" data-act="passage-open">📖 지문 보기</button>';
  }
  function openPassageSheet() {
    var lec = state.lec; if (!lec) return;
    var l = lec.lesson; var p = lessonPassage(l); if (!p) return;
    openSheet(sheetHead('📖 오늘의 지문', p.title ? (l.no + '강 · ' + p.title) : (l.weekId + '주차 ' + l.no + '강 지문')) +
      passageBoxHTML(p, {}) +
      '<div class="sheet-actions"><button class="btn primary" data-act="sheet-close">문제로 돌아가기</button></div>');
  }
  // 이 강에 붙은 중간 확인 문제들 (파트로 나뉜 강은 파트별 미니 체크를 순서대로 모은다)
  function allMiniChecks(l) {
    var st = (l && l.story) || {};
    if (st.sections && st.sections.length) {
      var out = [];
      st.sections.forEach(function (s) {
        if (s.miniCheck) out.push(s.miniCheck);
        (s.miniChecks || []).forEach(function (m) { out.push(m); });
      });
      return out;
    }
    if (st.miniChecks && st.miniChecks.length) return st.miniChecks;
    if (st.miniCheck) return [st.miniCheck];
    return [];
  }
  function miniCheckHTML(l, lec, mci) {
    var mc = allMiniChecks(l)[mci]; if (!mc) return '';
    var qs = mc.questions || [];
    var answered = 0, right = 0;
    var chosenMap = lec.miniChosen || {};
    var h = '<div class="mini-check" id="miniCheck' + mci + '"><div class="mc-head"><span class="mc-badge">중간 확인</span>' +
      '<span class="mc-title">' + esc(mc.title || '잠깐 확인!') + '</span></div>' +
      '<div class="mc-desc">지금까지 배운 내용을 ' + qs.length + '문제로 확인하고 넘어가요.</div>';
    qs.forEach(function (q, qi) {
      var chosen = chosenMap[mci + ':' + qi];
      var locked = chosen !== undefined;
      var ok = locked && chosen === q.answer;
      if (locked) { answered++; if (ok) right++; }
      h += '<div class="mc-q' + (locked ? (ok ? ' ok' : ' no') : '') + '" data-mc-q="' + qi + '">' +
        '<div class="mc-prompt"><span class="mc-no">Q' + (qi + 1) + '</span>' + esc(q.prompt) + '</div>' +
        '<div class="mc-opts">' + q.options.map(function (opt, oi) {
          var cls = 'mc-opt';
          if (locked) { if (oi === q.answer) cls += ' correct'; else if (oi === chosen) cls += ' wrong'; }
          return '<button class="' + cls + '" data-act="mc-opt" data-mc="' + mci + '" data-q="' + qi + '" data-i="' + oi + '"' + (locked ? ' disabled' : '') + '>' + esc(opt) + '</button>';
        }).join('') + '</div>';
      if (locked) {
        h += '<div class="mc-fb ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✓ 맞았어요! ' : '✗ 정답은 ' + esc(q.options[q.answer]) + '. ') + esc(q.explain || '') + '</div>';
      }
      h += '</div>';
    });
    h += '<div class="mc-foot">' + (answered >= qs.length ? '확인 완료! ' + right + ' / ' + qs.length + ' 정답' : answered + ' / ' + qs.length + ' 문제 확인') + '</div></div>';
    return h;
  }
  function speakingHTML(l, lec) {
    var sp = l.speaking; if (!sp || !sp.sentences || !sp.sentences.length) return '';
    var counts = lec.speakCounts || [];
    var done = 0;
    var h = '<div class="speaking-block"><div class="sp-head"><span class="sp-title">🗣️ 오늘의 말하기</span>' +
      '<span class="sp-pill">음성 듣고 두 번 따라 말하기</span></div>' +
      '<div class="sp-inst">' + esc(sp.instruction || '음성을 듣고 두 번 따라 말해 보자.') + '</div>';
    sp.sentences.forEach(function (s, i) {
      var c = counts[i] || 0; if (c >= 2) done++;
      h += '<div class="sp-row' + (c >= 2 ? ' done' : '') + '">' +
        '<div class="sp-main"><span class="sp-no">' + (i + 1) + '</span><span class="sp-en">' + esc(s) + '</span>' +
        '<button class="speaker-btn small" data-act="speak-speaking" data-i="' + i + '" aria-label="문장 듣기">' + I.speaker + '</button></div>' +
        '<button class="sp-follow' + (c >= 2 ? ' done' : c === 1 ? ' half' : '') + '" data-act="speak-follow" data-i="' + i + '"' + (c >= 2 ? ' disabled' : '') + '>' +
        '<span class="sp-dots"><i class="' + (c >= 1 ? 'on' : '') + '"></i><i class="' + (c >= 2 ? 'on' : '') + '"></i></span>' +
        '<span>' + (c >= 2 ? '따라 말하기 완료 ✓' : '따라 말하기 ' + c + ' / 2') + '</span></button></div>';
    });
    h += '<div class="sp-foot">' + done + ' / ' + sp.sentences.length + ' 문장 완료</div></div>';
    return h;
  }
  function relatedWordsHTML(it) {
    var rw = it.relatedWords || [];
    if (!rw.length) return '';
    return '<div class="rel-words"><span class="rw-label">관련 단어</span>' + rw.map(function (w) {
      var info = wordInfo(w);
      return '<button class="rw-chip" data-act="speak-rel" data-text="' + esc(w) + '">' +
        '<span class="rw-en">' + esc(w) + '</span>' + (info && info.kr ? '<span class="rw-kr">' + esc(info.kr) + '</span>' : '') +
        '<span class="rw-ic">' + I.speaker + '</span></button>';
    }).join('') + '</div>';
  }
  function wrongTagsHTML(it) {
    var out = '<span class="tg-wrap"><span class="tg">' + esc(it.tag || it.reviewTag || l_quizTag(it) || '오답') + '</span>';
    if (it.topic && it.topic !== it.tag) out += '<span class="tg soft">' + esc(it.topic) + '</span>';
    return out + '</span>';
  }
  function l_quizTag(it) { var l = LESSONS[it.lessonId]; return l ? l.quizTag : ''; }

  /* ---------------- icons ---------------- */
  var I = {
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8.5a6 6 0 1 0-12 0c0 6.5-2.7 6.8-2.7 8.5h17.4c0-1.7-2.7-2-2.7-8.5z"/><path d="M9.8 20.5a2.4 2.4 0 0 0 4.4 0"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.3v13.4a.8.8 0 0 0 1.2.7l11-6.7a.8.8 0 0 0 0-1.4l-11-6.7A.8.8 0 0 0 8 5.3z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.4v5.2h3.4l4.3 3.4V6L7.4 9.4H4z" fill="currentColor" stroke="none"/><path d="M15.6 8.6a4.8 4.8 0 0 1 0 6.8"/><path d="M18.2 6.2a8.3 8.3 0 0 1 0 11.6"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h15M13.5 6l6 6-6 6"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.4 5.1 7.8 4.6 4 5.1v13c3.8-.5 6.4 0 8 1.4 1.6-1.4 4.2-1.9 8-1.4v-13c-3.8-.5-6.4 0-8 1.5z"/><path d="M12 6.6v12.9"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3.4"/><path d="M8.4 9h7.2M8.4 12.4h7.2M8.4 15.8h4.4"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3.6"/><path d="M8.6 14.5l5-5 2 2-5 5-2.7.7.7-2.7z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5h16"/><path d="M7 16v-4.5M12 16V7.5M17 16v-6.5"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14.3" r="5"/><path d="M8.6 9.8 6.4 4.5h3.2l2.4 4.2 2.4-4.2h3.2l-2.2 5.3"/><path d="M12 12.3l.8 1.6 1.8.2-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.2z" fill="currentColor" stroke="none"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.6 12 3.5l8.5 7.1"/><path d="M5.5 9.5V20h4.6v-4.8h3.8V20h4.6V9.5"/></svg>',
    homeFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 2.5 10.4a1 1 0 0 0-.35.76V20a1.6 1.6 0 0 0 1.6 1.6h4.9c.55 0 1-.45 1-1v-4.3c0-.55.45-1 1-1h2.7c.55 0 1 .45 1 1v4.3c0 .55.45 1 1 1h4.9a1.6 1.6 0 0 0 1.6-1.6v-8.84a1 1 0 0 0-.35-.76L12 2.5z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3.2"/><path d="M8.6 3.5v17"/></svg>',
    bookFill: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="3.5" width="16" height="17" rx="3.2"/><path d="M8.6 3.5v17" stroke="#fff" stroke-width="1.6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20c.8-3.6 3.8-5.6 7.5-5.6s6.7 2 7.5 5.6"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.3"/><path d="M2.8 19.5c.7-3.1 3.2-4.9 6.2-4.9s5.5 1.8 6.2 4.9"/><path d="M15.6 5.6a3.1 3.1 0 0 1 0 6"/><path d="M17.5 14.9c2 .5 3.4 2.1 3.9 4.6"/></svg>',
    userFill: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 20.4c.8-3.8 3.9-5.9 8-5.9s7.2 2.1 8 5.9c.1.6-.3 1.1-.9 1.1H4.9c-.6 0-1-.5-.9-1.1z"/></svg>',
    noteFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zm1 8.6-.8 3 3-.8 4.8-4.8-2.2-2.2-4.8 4.8zm5.9-6.4 1.2 1.2 1-1a.85.85 0 0 0 0-1.2.85.85 0 0 0-1.2 0l-1 1z" fill-rule="evenodd"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4.2L19.6 8.6a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8V20z"/><path d="M13.6 6.2l4.2 4.2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 5 6v5.4c0 4.2 2.8 7.6 7 9.4 4.2-1.8 7-5.2 7-9.4V6l-7-2.8z"/><path d="M9 12.2l2.2 2.2 4-4.2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15"/><path d="M9.3 7V4.8h5.4V7"/><path d="M6.5 7l.9 12.2h9.2L17.5 7"/><path d="M10.2 11v4.5M13.8 11v4.5"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10"/><path d="M9.5 12h10.5M16 7.8l4.2 4.2L16 16.2"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.4 18.3h9.7a3.8 3.8 0 0 0 .3-7.6 5.6 5.6 0 0 0-10.7-1.1A3.6 3.6 0 0 0 7.4 18.3z"/></svg>',
    compass: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="22"/><path d="M32 7.5v4M32 52.5v4M7.5 32h4M52.5 32h4M14.7 14.7l2.8 2.8M46.5 46.5l2.8 2.8M49.3 14.7l-2.8 2.8M17.5 46.5l-2.8 2.8"/><path d="M22.5 41.5l7.2-16.6 16.6-7.2-7.2 16.6-16.6 7.2z" fill="currentColor" fill-opacity=".14"/><path d="M29.7 24.9l9.4 9.4"/><path d="M22.5 41.5l4.4-4.4M37.3 26.9l4.4-4.4"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="3" width="15" height="18" rx="3.2"/><rect x="7.6" y="6" width="8.8" height="3.6" rx="1"/><path d="M8.2 13.2h.01M12 13.2h.01M15.8 13.2h.01M8.2 16.8h.01M12 16.8h.01M15.8 16.8h.01"/></svg>',
    calcFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 3h9A3.5 3.5 0 0 1 20 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 17.5v-11A3.5 3.5 0 0 1 7.5 3zm.5 3.2a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2H8zm.4 5.3a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm3.6 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm3.6 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM8.4 15.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm3.6 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 1 0 0-2.2zm3.6 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 1 0 0-2.2z"/></svg>'
  };

  /* ---------------- state ---------------- */
  var state = {
    role: null,
    route: 'login',
    tab: 'home',
    weekId: null,
    lectureSeg: 'all',
    lectureWeek: 1,
    lectureSubject: 'eng',   // 강의 탭 안 [ 영어 | 수학 ] 전환 (영어 'eng' · 수학 'math')
    lec: null,
    doneInfo: null,
    review: {},
    editingName: false,
    wrongOpen: {}
  };
  var navStack = [];
  var toastTimer = null;

  /* ================= ☁️ 가족 진도 연동 (Supabase) ================= */
  var SYNC_URL = 'https://bjmysmhlddbykcxntgfa.supabase.co';
  var SYNC_API_KEY = 'sb_publishable_P6lpue29XGT6hrsu2elDsA_OGwzkMLk';
  var SYNC_CFG_KEY = P + 'family_key';        // 기기 로컬: 가족 코드 (저장돼 있는 기기만 연동한다)
  var SYNC_META_KEY = P + 'family_meta';      // 기기 로컬: 키별 수정 시각·마지막 동기화 상태
  var SYNC_OFF_KEY = P + 'family_disabled';   // 기기 로컬: 사용자가 직접 '연동 해제'했는지
  var SYNC_PUSH_DELAY = 1300;
  var SYNC_TIMEOUT = 9000;

  /* ================= 🤖 영어·수학 AI 튜터 ================= */
  var TUTOR_FN_URL = SYNC_URL + '/functions/v1/english-tutor';
  // AI 튜터는 가족 연동(syncState.key)이 있는 기기에서만 호출한다. 가족 코드가 없으면 네트워크 요청을 보내지 않는다.
  var TUTOR_USAGE_KEY = P + 'ai_tutor_usage';   // {"d":"2026-12-17","n":3} — eaw_progress 블롭으로 함께 동기화된다
  var TUTOR_LIMIT = 30;
  var TUTOR_TIMEOUT = 18000;
  var TUTOR_MAX_Q = 300;
  var TUTOR_IMAGE_MAX = 1024;                     // 사진 긴 변 최대 px
  var TUTOR_IMAGE_QUALITY = 0.8;                  // JPEG 압축 품질
  var TUTOR_IMAGE_MAX_BYTES = 2 * 1024 * 1024;    // 서버 한도와 같음 (2MB)
  var TUTOR_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
  // math-data.js 의 실제 단원 id 만 — 서버 diagramKey 화이트리스트와 같은 10개. 이 키로만 SVG 를 조회한다.
  var TUTOR_DIAGRAM_KEYS = ['prime', 'rational', 'expr', 'linear', 'coord', 'pow', 'sign', 'unit', 'ratio', 'circle'];
  var TUTOR_LIMIT_MSG = '오늘은 더 이상 대답할 수 없어! 내일 다시 질문해 줘 😊';
  var TUTOR_LINK_MSG = 'AI 튜터는 가족 연동 후 사용할 수 있어요! 보호자 화면이나 내 정보에서 가족 코드를 입력해 주세요.';
  var TUTOR_OFFLINE_MSG = 'AI 튜터 연결 준비 중이에요! 웹앱에서 곧 사용할 수 있어요.';
  var TUTOR_ERROR_MSG = '지금 튜터가 잠깐 쉬고 있어요. 조금 뒤에 다시 물어봐 줘!';
  var TUTOR_IMAGE_ERR = '사진은 JPEG·PNG·WEBP 파일만 보낼 수 있어! 다른 사진으로 다시 보내 줘.';
  var TUTOR_GREETING = '안녕! 나는 English & Math Adventure World의 영어·수학 튜터야 🤖 영어 단어·문법·발음, 수학 개념과 풀이 힌트가 궁금하면 뭐든 물어봐! 계산 답을 바로 알려 주지는 않고, 푸는 방법을 같이 해 볼게. 문제 사진을 보내도 돼!';
  var TUTOR_CHIPS = ['이 단어 뜻이 뭐야?', '일차방정식 개념 알려 줘', '이 문제 어떻게 시작해?'];
  var tutorState = { msgs: [], busy: false, dirty: false, img: null };

  function tutorToday() {
    var d = new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  }
  function tutorParse(raw) {
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return null;
      var d = String(o.d || ''), n = Number(o.n);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isFinite(n) || n < 0) return null;
      return { d: d, n: Math.floor(n) };
    } catch (e) { return null; }
  }
  function tutorUsage() {
    var u = tutorParse(store.get(TUTOR_USAGE_KEY, ''));
    var today = tutorToday();
    if (!u || u.d !== today) return { d: today, n: 0 };
    return u;
  }
  function tutorSetUsage(n) {
    var v = Math.max(0, Math.min(999, Math.floor(n)));
    tutorState.dirty = true;
    store.set(TUTOR_USAGE_KEY, JSON.stringify({ d: tutorToday(), n: v }));
  }
  function tutorLeft() { return Math.max(0, TUTOR_LIMIT - tutorUsage().n); }
  function tutorCountText() { return '오늘 남은 질문: ' + tutorLeft() + '/' + TUTOR_LIMIT + '회'; }

  var syncState = {
    key: '', idx: {}, at: 0, err: '', disabled: false, fromUrl: false,
    job: null, pushTimer: null, applying: false
  };

  // 진도로 취급해 클라우드에 올릴 키인지 (학생/보호자 모드·가족 코드 설정은 기기 로컬 전용)
  function syncIsSynced(k) {
    if (!k || k.indexOf(P) !== 0) return false;
    if (k === roleKey()) return false;
    if (k.indexOf(P + 'family_') === 0) return false;
    return true;
  }
  function syncCode(raw) {
    return String(raw === null || raw === undefined ? '' : raw).replace(/\s+/g, '').toUpperCase();
  }
  function syncValidCode(code) {
    return !!code && code.length >= 4 && code.length <= 24 && /^[A-Z0-9]+$/.test(code);
  }
  // 주소의 ?family=코드 (대소문자·공백은 syncCode로 정리한다)
  function syncUrlFamily() {
    var search = '';
    try { search = String(window.location.search || ''); } catch (e) { return ''; }
    var m = /[?&]family=([^&#]*)/.exec(search);
    if (!m) return '';
    var raw = m[1].replace(/\+/g, ' ');
    try { raw = decodeURIComponent(raw); } catch (e) {}
    var code = syncCode(raw);
    return syncValidCode(code) ? code : '';
  }
  // 링크로 받은 코드를 주소에서 지운다 (다른 쿼리는 그대로 둔다)
  function syncStripUrlFamily() {
    try {
      if (!window.history || !window.history.replaceState) return;
      var kept = String(window.location.search || '').replace(/^\?/, '').split('&').filter(function (p) {
        return p && !/^family($|=)/i.test(p);
      });
      window.history.replaceState(window.history.state, '', window.location.pathname + (kept.length ? '?' + kept.join('&') : '') + (window.location.hash || ''));
    } catch (e) {}
  }
  function syncLoad() {
    var stored = store.get(SYNC_CFG_KEY, null);
    var off = !!store.get(SYNC_OFF_KEY, '');
    var fromUrl = syncUrlFamily();
    syncState.disabled = off;
    syncState.fromUrl = false;
    // 새 기기는 연동하지 않은 상태(기기 내 저장만)로 시작한다. 가족 코드가 저장된 기기만 연동을 유지한다.
    syncState.key = stored ? syncCode(stored) : '';
    if (fromUrl) {
      if (fromUrl !== syncState.key) {
        syncState.key = fromUrl;
        syncState.disabled = false;
        syncState.fromUrl = true;
        store.set(SYNC_CFG_KEY, fromUrl);
        store.del(SYNC_OFF_KEY);
      }
      syncStripUrlFamily();
    }
    var m = null;
    try { m = JSON.parse(store.get(SYNC_META_KEY, 'null')); } catch (e) { m = null; }
    m = (m && typeof m === 'object') ? m : {};
    syncState.idx = (m.idx && typeof m.idx === 'object') ? m.idx : {};
    syncState.at = Number(m.at) || 0;
    syncState.err = m.err ? String(m.err) : '';
  }
  function syncSaveMeta() {
    store.set(SYNC_META_KEY, JSON.stringify({ idx: syncState.idx, at: syncState.at, err: syncState.err }));
  }
  // 앱이 진도를 바꿀 때마다 그 키의 수정 시각을 남긴다 (병합 기준). 연동을 꺼 둔 동안에도 남겨서
  // 나중에 다시 연동했을 때 그 동안의 학습이 오래된 클라우드 값에 밀리지 않는다.
  function syncTouch(k, deleted) {
    if (syncState.applying || !syncIsSynced(k)) return;
    syncState.idx[k] = { t: Date.now(), d: deleted ? 1 : 0 };
    syncSaveMeta();
    if (syncState.key) syncSchedule();
  }
  function syncEnv() {
    var keys = {};
    store.keys(P).forEach(function (k) {
      if (!syncIsSynced(k)) return;
      var e = syncState.idx[k] || {};
      keys[k] = { v: store.get(k, null), t: Number(e.t) || 0 };
    });
    Object.keys(syncState.idx).forEach(function (k) {
      if (!syncIsSynced(k) || keys[k]) return;
      var e = syncState.idx[k] || {};
      if (!e.d) return;
      keys[k] = { v: null, t: Number(e.t) || 0 };   // 지운 항목이 되살아나지 않게 흔적을 남긴다
    });
    return { app: 'eaw', v: 1, at: Date.now(), keys: keys };
  }
  // 서버 응답 → { key: {v, t} }. jsonb 그대로, [{data:…}], 평평한 맵까지 모두 받아들인다
  function syncEnvFrom(body) {
    var c = body;
    if (Array.isArray(c)) c = c.length ? c[0] : null;
    else if (c && typeof c === 'object' && 'data' in c && c.data !== undefined) c = c.data;
    if (typeof c === 'string') { try { c = JSON.parse(c); } catch (e) { return null; } }
    if (c && typeof c === 'object' && c.p_data !== undefined) c = c.p_data;
    if (typeof c === 'string') { try { c = JSON.parse(c); } catch (e) { return null; } }
    if (!c || typeof c !== 'object') return null;
    var src = (c.keys && typeof c.keys === 'object') ? c.keys : null;
    var out = {}, any = false;
    if (src) {
      Object.keys(src).forEach(function (k) {
        if (!syncIsSynced(k)) return;
        var e = src[k];
        if (e && typeof e === 'object') {
          out[k] = { v: (e.v === null || e.v === undefined) ? null : String(e.v), t: Number(e.t) || 0 };
        } else {
          out[k] = { v: (e === null || e === undefined) ? null : String(e), t: 0 };
        }
        any = true;
      });
    } else {
      Object.keys(c).forEach(function (k) {
        if (!syncIsSynced(k)) return;
        var v = c[k];
        out[k] = { v: (v === null || v === undefined) ? null : String(v), t: 0 };
        any = true;
      });
    }
    if (!any) return null;
    return { app: 'eaw', v: 1, at: Number(c.at) || 0, keys: out };
  }
  function syncEnvSame(a, b) {
    if (!a || !b || !a.keys || !b.keys) return false;
    var ka = Object.keys(a.keys), kb = Object.keys(b.keys);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      var x = a.keys[ka[i]], y = b.keys[ka[i]];
      if (!y) return false;
      if ((x.v === null ? null : String(x.v)) !== (y.v === null ? null : String(y.v))) return false;
      if ((Number(x.t) || 0) !== (Number(y.t) || 0)) return false;
    }
    return true;
  }
  // 클라우드 → 로컬 병합. 키마다 더 최근에 바뀐 쪽을 남긴다. 바뀐 로컬 키 수를 돌려준다
  function syncMerge(cloud) {
    if (!cloud || !cloud.keys) return 0;
    var changed = 0;
    syncState.applying = true;
    try {
      Object.keys(cloud.keys).forEach(function (k) {
        if (!syncIsSynced(k)) return;
        var c = cloud.keys[k];
        if (!c) return;
        var ct = Number(c.t) || 0;
        var entry = syncState.idx[k];
        var lt = entry ? (Number(entry.t) || 0) : 0;
        var lv = store.get(k, null);
        // AI 튜터 사용량은 '더 최근'이 아니라 '더 많이 쓴 쪽'이 맞다 — 같은 날이면 큰 값을 남긴다
        if (k === TUTOR_USAGE_KEY) {
          var lu = tutorParse(lv);
          var cu = tutorParse(c.v === null || c.v === undefined ? '' : String(c.v));
          if (lu && cu && lu.d === cu.d) {
            var keepBig = JSON.stringify(lu.n >= cu.n ? lu : cu);
            if (keepBig !== lv) { store.set(k, keepBig); changed++; }
            syncState.idx[k] = { t: Math.max(ct, lt) };
            return;
          }
          if (lu && cu) {
            var keepNew = JSON.stringify(lu.d > cu.d ? lu : cu);
            if (keepNew !== lv) { store.set(k, keepNew); changed++; }
            syncState.idx[k] = { t: Math.max(ct, lt) };
            return;
          }
          if (cu && !lu) { store.set(k, JSON.stringify(cu)); changed++; syncState.idx[k] = { t: ct }; return; }
          if (lu && !cu) { syncState.idx[k] = { t: lt }; return; }
        }
        if (c.v === null || c.v === undefined) {
          if (lv !== null && ct >= lt) { store.del(k); changed++; }
          if (lv === null || ct >= lt) syncState.idx[k] = { t: Math.max(ct, lt), d: 1 };
          return;
        }
        var sv = String(c.v);
        if (lv === null) {
          if (entry && entry.d && lt > ct) return;   // 이 기기에서 더 최근에 지운 항목
          store.set(k, sv); changed++;
        } else if (ct > lt && lv !== sv) {
          store.set(k, sv); changed++;
        }
        if (ct >= lt) syncState.idx[k] = { t: ct };
      });
    } finally {
      syncState.applying = false;
    }
    syncSaveMeta();
    return changed;
  }
  function syncErrText(e) {
    var s = String((e && e.message) || e || 'error');
    return s.slice(0, 80);
  }
  function syncRpc(name, payload) {
    if (typeof window.fetch !== 'function') return Promise.reject(new Error('no-fetch'));
    var opts = {
      method: 'POST',
      headers: {
        'apikey': SYNC_API_KEY,
        'Authorization': 'Bearer ' + SYNC_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    };
    var timer = null;
    try {
      if (window.AbortController) {
        var ctrl = new AbortController();
        opts.signal = ctrl.signal;
        timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, SYNC_TIMEOUT);
      }
    } catch (e) {}
    var p;
    try {
      p = window.fetch(SYNC_URL + '/rest/v1/rpc/' + name, opts);
    } catch (e) {
      if (timer) clearTimeout(timer);
      return Promise.reject(e);
    }
    return p.then(function (res) {
      return res.text().then(function (txt) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('http ' + res.status + ' ' + String(txt || '').slice(0, 100));
        if (!txt) return null;
        try { return JSON.parse(txt); } catch (e) { return null; }
      });
    }, function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }
  // 한 번의 동기화 = 읽기 → 병합 → (로컬이 더 최신일 때만) 저장. 빈 로컬이 클라우드를 덮어쓰지 않는다
  function syncNow() {
    if (!syncState.key) return Promise.resolve(null);
    if (syncState.job) return syncState.job;
    var key = syncState.key;
    var job = syncRpc('get_eaw_progress', { p_key: key }).then(function (body) {
      var cloud = syncEnvFrom(body);
      var changed = cloud ? syncMerge(cloud) : 0;
      var env = syncEnv();
      var n = Object.keys(env.keys).length;
      var same = syncEnvSame(env, cloud);
      syncState.at = Date.now();
      syncState.err = '';
      syncSaveMeta();
      if ((!n && !cloud) || same) return { changed: changed, pushed: false, error: '' };
      return syncRpc('save_eaw_progress', { p_key: key, p_data: env }).then(function () {
        syncState.at = Date.now(); syncState.err = ''; syncSaveMeta();
        return { changed: changed, pushed: true, error: '' };
      }, function (e) {
        syncState.err = syncErrText(e); syncSaveMeta();
        return { changed: changed, pushed: false, error: syncState.err };
      });
    }, function (e) {
      syncState.err = syncErrText(e); syncSaveMeta();
      return { changed: 0, pushed: false, error: syncState.err };
    });
    syncState.job = job.then(function (r) { syncState.job = null; return r; }, function (e) {
      syncState.job = null;
      return { changed: 0, pushed: false, error: syncErrText(e) };
    });
    return syncState.job;
  }
  function syncSchedule() {
    if (!syncState.key) return;
    if (syncState.pushTimer) clearTimeout(syncState.pushTimer);
    syncState.pushTimer = setTimeout(function () {
      syncState.pushTimer = null;
      syncNow();
    }, SYNC_PUSH_DELAY);
  }
  function syncRender() {
    if (state.route === 'lecture') return;   // 학습 중 화면은 건드리지 않는다
    try { render(); } catch (e) {}
  }
  function syncKick() {
    if (!syncState.key) return Promise.resolve(null);
    return syncNow().then(function (r) {
      if (r && r.changed > 0) syncRender();
      return r;
    });
  }
  function syncConnect(raw) {
    var code = syncCode(raw);
    if (!syncValidCode(code)) {
      toast('가족 코드는 영문·숫자 4자리 이상으로 정해 주세요.');
      return;
    }
    var changed = code !== syncState.key;
    syncState.key = code;
    syncState.disabled = false;
    store.set(SYNC_CFG_KEY, code);
    store.del(SYNC_OFF_KEY);
    closeSheet();
    if (changed) { syncState.at = 0; syncState.err = ''; syncSaveMeta(); }
    toast('☁️ 가족 진도를 확인하는 중…');
    syncNow().then(function (r) {
      if (!r || r.error) toast('지금은 연결이 안 돼요. 기기에 저장해 두고 다시 시도할게요.');
      else if (r.changed > 0) toast('가족 진도를 불러왔어요');
      else if (r.pushed) toast('이 기기의 진도를 가족 코드에 올렸어요');
      else toast('가족 진도와 맞췄어요');
      syncRender();
    });
  }
  function syncDisconnect() {
    syncState.key = '';
    syncState.at = 0;
    syncState.err = '';
    syncState.disabled = true;
    syncState.fromUrl = false;
    if (syncState.pushTimer) { clearTimeout(syncState.pushTimer); syncState.pushTimer = null; }
    store.del(SYNC_CFG_KEY);
    store.set(SYNC_OFF_KEY, '1');
    syncSaveMeta();
    closeSheet();
    syncRender();
    toast('연동을 해제했어요. 기록은 이 기기에 그대로 있어요.');
  }
  function syncNowManual() {
    if (!syncState.key) { openSyncSheet(); return; }
    toast('☁️ 가족 진도를 확인하는 중…');
    syncNow().then(function (r) {
      if (!r || r.error) toast('연결이 안 돼요. 이 기기 기록은 그대로예요.');
      else if (r.changed > 0) toast('최신 진도로 맞췄어요');
      else if (r.pushed) toast('이 기기의 진도를 올렸어요');
      else toast('이미 최신이에요');
      if (document.getElementById('syncCode')) openSyncSheet();
      syncRender();
    });
  }
  function syncLabel() {
    if (!syncState.key) return '연동 안 됨';
    if (syncState.err) return '오프라인';
    if (!syncState.at) return '연결 대기';
    return '연동됨';
  }
  function syncTimeText() {
    if (!syncState.at) return '';
    var d = new Date(syncState.at), n = new Date();
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (d.toDateString() === n.toDateString()) return hm;
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hm;
  }
  function syncChipHTML(compact) {
    var on = !!syncState.key;
    var cls = 'sync-chip' + (on ? ' on' : '') + (syncState.err ? ' warn' : '') + (compact ? ' icon' : '');
    var label = !on ? '가족 연동' : (syncState.err ? '오프라인' : (syncState.at ? '연동됨' : '연결 중'));
    return '<button class="' + cls + '" data-act="sync-open" aria-label="가족 진도 연동">' + I.cloud + (compact ? '' : '<span>' + label + '</span>') + '</button>';
  }
  function syncCardHTML() {
    var on = !!syncState.key;
    var bcls = 'sc-badge' + (on && !syncState.err ? ' on' : '') + (syncState.err ? ' warn' : '');
    var sub = on
      ? '가족 코드 <b>' + esc(syncState.key) + '</b> · ' + (syncState.at ? '마지막 동기화 ' + syncTimeText() : '연결 대기 중')
      : '가족 코드를 넣으면 다른 기기에서도 같은 진도를 볼 수 있어요.';
    return '<div class="sync-card">' +
      '<div class="sc-row"><span class="sc-ic">' + I.cloud + '</span><span class="sc-t">가족 진도 연동</span><span class="' + bcls + '">' + syncLabel() + '</span></div>' +
      '<p class="sc-sub">' + sub + '</p>' +
      '<div class="sc-btns">' +
      (on ? '<button class="sc-btn" data-act="sync-now">새로고침</button>' : '') +
      '<button class="sc-btn" data-act="sync-open">' + (on ? '코드 관리' : '연동하기') + '</button>' +
      '</div></div>';
  }
  function openSyncSheet() {
    var on = !!syncState.key;
    var status = '';
    if (on) {
      status = '<div class="sync-state-card">' +
        '<div class="sl">가족 코드</div><div class="sv" style="letter-spacing:.08em">' + esc(syncState.key) + '</div>' +
        '<div class="sl" style="margin-top:8px">상태</div><div class="sv">' + syncLabel() + (syncState.at ? ' · 마지막 동기화 ' + syncTimeText() : '') + '</div>' +
        '</div>';
    }
    openSheet(
      sheetHead('☁️ 가족 진도 연동', '같은 가족 코드를 넣은 기기끼리 학습 진도·점수·오답이 저절로 맞춰져요.') +
      status +
      '<div class="sync-field"><label for="syncCode">가족 코드</label>' +
      '<input id="syncCode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="예: MYFAM1" value="' + esc(syncState.key) + '"></div>' +
      '<div class="sheet-actions" style="flex-direction:column">' +
      '<button class="btn primary" data-act="sync-connect">' + (on ? '이 코드로 연동하기' : '연동하기') + '</button>' +
      (on ? '<button class="btn outline" data-act="sync-now">지금 새로고침</button>' : '') +
      (on ? '<button class="btn" style="background:var(--red-bg);color:#B33A3A" data-act="sync-off">연동 해제</button>' : '') +
      '<button class="btn outline" data-act="sheet-close">닫기</button>' +
      '</div>' +
      '<p class="sync-help">가족 코드는 우리 가족만 아는 코드로 정해 보세요(예: MYFAM1). 같은 코드를 넣은 기기끼리 진도가 저절로 맞춰져요. 다른 사람과는 코드를 나누지 마세요. 가족 코드는 이 기기에만 저장돼요.<br>인터넷이 막힌 화면(피클 미니앱)에서는 연동이 안 될 수 있고, 브라우저로 연 웹앱에서는 그대로 동작해요.</p>'
    );
  }
  function openSyncOffSheet() {
    openSheet(sheetHead('연동을 해제할까요?', '이 기기의 학습 기록은 그대로 남아요. 다른 기기와 자동으로 맞추는 것만 멈춰요.') +
      '<div class="sheet-actions"><button class="btn outline" data-act="sheet-close">취소</button>' +
      '<button class="btn" style="background:var(--red);color:#fff" data-act="sync-off-confirm">해제</button></div>');
  }
  function syncBoot() {
    if (!syncState.key) return;
    var fromUrl = syncState.fromUrl;
    syncState.fromUrl = false;
    setTimeout(function () {
      if (fromUrl) toast('☁️ 가족 코드로 연결하는 중…');
      syncKick().then(function (r) {
        if (!fromUrl) return;
        if (!r || r.error) toast('지금은 연결이 안 돼요. 기기에 저장해 두고 다시 시도할게요.');
        else if (r.changed > 0) toast('가족 진도를 불러왔어요');
        else if (r.pushed) toast('이 기기의 진도를 가족 코드에 올렸어요');
        else toast('가족 진도와 맞췄어요');
      });
    }, 500);
  }
  document.addEventListener('visibilitychange', function () {
    if (!syncState.key) return;
    if (document.hidden) {
      if (syncState.pushTimer) { clearTimeout(syncState.pushTimer); syncState.pushTimer = null; syncNow(); }
      return;
    }
    syncKick();
  });
  window.addEventListener('online', function () { syncKick(); });

  function roleKey() { return P + 'logged_in_role'; }

  /* ---------------- 🤖 영어·수학 튜터: 창 · 대화 · 사진 · 그림 카드 · 하루 30회 ---------------- */
  function tutorStepName(l, step) {
    var qs = quizStepIndex(l);
    if (step === 0) return '오늘의 이야기';
    if (step === 1) return '오늘의 단어';
    if (step === 2) return '단어시험';
    if (step < qs) return practiceTitle(l) || '연습 문제';
    return '퀴즈로 확인하기';
  }
  // 지금 보고 있는 화면을 서버에 짧게 알려 준다 (학습 맥락만)
  function tutorContext() {
    var parts = [];
    if (state.route === 'lecture' && state.lec) {
      var l = state.lec.lesson;
      parts.push(l.weekId + '주차 ' + l.no + '강 "' + l.title + '" 학습 중');
      parts.push('지금 단계: ' + tutorStepName(l, state.lec.step));
      var ws = deckWords(l).slice(0, 3).map(function (w) { return w.en + '(' + (w.kr || '') + ')'; });
      if (ws.length) parts.push('오늘의 단어: ' + ws.join(', '));
    } else if (state.route && state.route.indexOf('math') === 0) {
      var mu = (state.mathUnitId && typeof mathUnit === 'function') ? mathUnit(state.mathUnitId) : null;
      if (mu) parts.push('수학 ' + (mu.no ? mu.no + '번 단원 ' : '') + (mu.title || '') + ' 학습 중');
      else parts.push('수학 공부 중');
    } else {
      var n = nextLesson();
      if (n) parts.push('다음 학습: ' + n.weekId + '주차 ' + n.no + '강 "' + n.title + '"');
      else parts.push('40강을 모두 마친 상태');
    }
    return parts.join(' · ').slice(0, 300);
  }
  function tutorBubbleHTML(m) {
    if (m.typing) {
      return '<div class="tmsg bot typing"><span class="tdot"></span><span class="tdot"></span><span class="tdot"></span></div>';
    }
    var me = m.who === 'me';
    var img = (me && m.img) ? '<div class="tm-img"><img src="' + esc(m.img) + '" alt="첨부한 사진"></div>' : '';
    var body = m.text ? '<div class="tm-b">' + esc(m.text).replace(/\r?\n/g, '<br>') + '</div>' : '';
    if (me) {
      return '<div class="tmsg me"><div class="tm-col">' + img + body + '</div></div>';
    }
    return '<div class="tmsg bot"><span class="tm-ic">🤖</span>' + body + '</div>';
  }
  // 서버가 준 diagramKey 는 화이트리스트 키 조회에만 쓴다 (AI 가 만든 HTML·SVG 는 절대 넣지 않는다).
  function tutorCleanDiagramKey(k) {
    return (typeof k === 'string' && TUTOR_DIAGRAM_KEYS.indexOf(k) >= 0) ? k : '';
  }
  function tutorDiagram(key) {
    var k = tutorCleanDiagramKey(key);
    if (!k || !window.EAW_MATH) return null;
    var list = (window.EAW_MATH.units || []).concat(window.EAW_MATH.bridgeUnits || []);
    for (var i = 0; i < list.length; i++) {
      var u = list[i];
      if (u && u.id === k && u.concept && typeof u.concept.diagram === 'string' && u.concept.diagram.indexOf('<svg') === 0) {
        return { key: k, title: u.title || '', svg: u.concept.diagram, cap: u.concept.diagramCap || '' };
      }
    }
    return null;
  }
  // 검증된 앱 SVG 그림 카드 (math-data.js 의 단원 한 입 개념 다이어그램)
  function tutorDiagramHTML(m) {
    var d = m && m.who !== 'me' ? tutorDiagram(m.diagramKey) : null;
    if (!d) return '';
    return '<div class="tdiagram" data-diagram="' + esc(d.key) + '">' +
      '<div class="td-head"><span class="td-k">그림으로 보기</span><span class="td-t">한 입 개념 · ' + esc(d.title) + '</span></div>' +
      '<div class="td-svg">' + d.svg + '</div>' +
      (d.cap ? '<div class="td-cap">' + esc(d.cap) + '</div>' : '') +
      '</div>';
  }
  function tutorSheetHTML() {
    var linked = !!syncState.key;
    var chips = TUTOR_CHIPS.map(function (q) {
      return '<button class="tchip" data-act="tutor-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
    }).join('');
    var extra = linked
      ? '<div class="tutor-chips" id="tutorChips">' + chips + '</div>'
      : '<div class="tutor-link-box"><button class="btn primary tutor-link-btn" data-act="sync-open">' + I.cloud + ' 가족 코드 입력하기</button></div>';
    return '<div class="sheet-grip"></div>' +
      '<div class="tutor-head">' +
      '<span class="th-bot">🤖</span>' +
      '<div class="th-txt"><div class="th-t">영어·수학 튜터</div>' +
      '<div class="th-s">영어·수학 개념·힌트만 물어볼 수 있어요! (답은 바로 알려 주지 않아요)</div></div>' +
      '<button class="th-x" data-act="tutor-close" aria-label="튜터 닫기">' + I.x + '</button>' +
      '</div>' +
      '<div class="tutor-quota" id="tutorQuota"></div>' +
      '<div class="tutor-msgs" id="tutorMsgs"></div>' +
      extra +
      '<div class="tutor-attach hidden" id="tutorAttach"></div>' +
      '<div class="tutor-input">' +
      '<input id="tutorPhotoInput" class="tutor-photo-input" type="file" accept="image/jpeg,image/png,image/webp" hidden>' +
      '<button type="button" class="tutor-photo" id="tutorPhotoBtn" data-act="tutor-photo" aria-label="사진 첨부" title="사진 첨부">📷</button>' +
      '<input id="tutorInput" type="text" autocomplete="off" enterkeyhint="send" maxlength="' + TUTOR_MAX_Q + '" placeholder="영어·수학에 대해 궁금한 것을 물어봐!">' +
      '<button class="tutor-send" id="tutorSend" data-act="tutor-send">보내기</button>' +
      '</div>';
  }
  // 첨부 사진 미리보기 (긴 변 1024px·JPEG 0.8 로 줄인 썸네일 + 삭제 버튼)
  function tutorPaintAttach() {
    var box = document.getElementById('tutorAttach');
    if (!box) return;
    var im = tutorState.img;
    if (!im) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    box.classList.remove('hidden');
    box.innerHTML = '<div class="ta-thumb"><img src="' + esc(im.dataUrl) + '" alt="첨부한 사진 미리보기">' +
      '<button type="button" class="ta-x" data-act="tutor-photo-clear" aria-label="첨부한 사진 빼기">✕</button></div>' +
      '<div class="ta-meta"><b>사진 첨부됨</b><span>' + esc(im.w + '×' + im.h + ' · ' + Math.max(1, Math.round(im.bytes / 1024)) + 'KB') + '</span></div>';
  }
  function tutorPaint() {
    var box = document.getElementById('tutorMsgs');
    if (box) box.innerHTML = tutorState.msgs.map(function (m) { return tutorBubbleHTML(m) + tutorDiagramHTML(m); }).join('');
    var linked = !!syncState.key;
    var out = linked && tutorLeft() <= 0;
    var hasImg = !!tutorState.img;
    var q = document.getElementById('tutorQuota');
    if (q) {
      q.textContent = !linked ? '가족 연동 후 사용할 수 있어요' : (out ? '오늘 질문을 모두 썼어요 · 내일 다시 만나요 😊' : tutorCountText());
      q.classList.toggle('out', out);
    }
    var idlePh = hasImg ? '사진 속 문제를 어떻게 도와줄까? (비워도 보내져!)' : '영어·수학에 대해 궁금한 것을 물어봐! (사진 첨부 가능)';
    var inp = document.getElementById('tutorInput');
    if (inp) {
      inp.disabled = !linked || out || tutorState.busy;
      inp.placeholder = !linked ? '가족 연동 후 물어볼 수 있어요' : (out ? '내일 다시 만나요 😊' : (tutorState.busy ? '튜터가 답을 쓰고 있어요…' : idlePh));
    }
    var send = document.getElementById('tutorSend');
    if (send) {
      send.disabled = !linked || out || tutorState.busy;
      send.textContent = tutorState.busy ? '…' : '보내기';
    }
    var photo = document.getElementById('tutorPhotoBtn');
    if (photo) photo.disabled = !linked || out || tutorState.busy;
    tutorPaintAttach();
    tutorRefreshEntry();
  }
  function tutorScrollEnd() {
    setTimeout(function () {
      var box = document.getElementById('tutorMsgs');
      if (box) box.scrollTop = box.scrollHeight;
    }, 20);
  }
  // 시트 뒤의 홈 카드에 남은 횟수를 다시 쓴다 (전체 다시 그리지 않아 스크롤이 튀지 않게)
  function tutorRefreshEntry() {
    var c = document.querySelector('.tutor-card .tc-cnt');
    if (c) c.textContent = !syncState.key ? '연동 후' : (tutorLeft() > 0 ? '오늘 ' + tutorLeft() + '회' : '내일 또');
  }
  function openTutorSheet() {
    if (state.role !== 'student') return;
    var linked = !!syncState.key;
    // 연동 상태가 바뀌었을 수 있으니 안내 말풍선을 정리하고 지금 상태에 맞게 한 번만 넣는다.
    tutorState.msgs = tutorState.msgs.filter(function (m) { return m.text !== TUTOR_LINK_MSG; });
    if (!tutorState.msgs.length) tutorState.msgs.push({ who: 'bot', text: TUTOR_GREETING });
    if (!linked) tutorState.msgs.push({ who: 'bot', text: TUTOR_LINK_MSG });
    var root = document.getElementById('sheet-root');
    if (!root) return;
    root.innerHTML = '<div class="sheet-backdrop"><div class="sheet tutor-sheet" role="dialog" aria-label="영어·수학 튜터">' + tutorSheetHTML() + '</div></div>';
    tutorPaint();
    tutorScrollEnd();
    if (linked && tutorLeft() > 0) {
      var inp = document.getElementById('tutorInput');
      if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 120);
    }
  }
  // 가족 연동 전에 질문을 보내려 하면 네트워크 요청 없이 안내만 보여 준다.
  function tutorNeedLink() {
    tutorState.busy = false;
    tutorState.msgs = tutorState.msgs.filter(function (m) { return !m.typing; });
    var last = tutorState.msgs[tutorState.msgs.length - 1];
    if (!last || last.text !== TUTOR_LINK_MSG) tutorState.msgs.push({ who: 'bot', text: TUTOR_LINK_MSG });
    tutorPaint();
    tutorScrollEnd();
  }
  function closeTutorSheet() {
    closeSheet();
    tutorRefreshEntry();
    tutorState.dirty = false;
    tutorState.img = null;
  }
  // 시트는 살아 있는 채로 대화만 갱신한다
  function tutorLock() {
    tutorState.busy = false;
    tutorState.msgs = tutorState.msgs.filter(function (m) { return !m.typing; });
    if (tutorLeft() > 0) tutorSetUsage(TUTOR_LIMIT);   // 서버가 한도라고 했다면 오늘은 닫는다
    var last = tutorState.msgs[tutorState.msgs.length - 1];
    if (!last || last.text !== TUTOR_LIMIT_MSG) tutorState.msgs.push({ who: 'bot', text: TUTOR_LIMIT_MSG });
    tutorPaint();
    tutorScrollEnd();
  }
  function tutorAsk(q, img) {
    if (typeof window.fetch !== 'function') return Promise.reject(new Error('no-fetch'));
    if (!syncState.key) return Promise.reject(new Error('family-key-required'));
    var payload = {
      question: q,
      lessonContext: tutorContext(),
      familyKey: syncState.key
    };
    if (img && img.base64) {
      payload.imageBase64 = img.base64;
      payload.imageMimeType = img.mime || 'image/jpeg';
    }
    var opts = {
      method: 'POST',
      headers: {
        'apikey': SYNC_API_KEY,
        'Authorization': 'Bearer ' + SYNC_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    };
    var timer = null;
    try {
      if (window.AbortController) {
        var ctrl = new AbortController();
        opts.signal = ctrl.signal;
        timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, TUTOR_TIMEOUT);
      }
    } catch (e) {}
    var p;
    try { p = window.fetch(TUTOR_FN_URL, opts); } catch (e) { if (timer) clearTimeout(timer); return Promise.reject(e); }
    return p.then(function (res) {
      return res.text().then(function (txt) {
        if (timer) clearTimeout(timer);
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        return { status: res.status, ok: res.ok, data: data };
      });
    }, function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }
  function tutorReceive(r) {
    tutorState.busy = false;
    tutorState.msgs = tutorState.msgs.filter(function (m) { return !m.typing; });
    var d = r && r.data;
    // 하루 한도 (서버 429 또는 { error: 'rate_limit' } / { limitReached: true })
    if (r && (r.status === 429 || (d && (d.limitReached || d.error === 'rate_limit')))) { tutorLock(); return; }
    // 아직 배포 전(404)이거나 네트워크가 막힌 화면(미니앱) — 오류가 아니라 준비 중 안내
    var offline = !r || r.status === 0 || r.status === 404 ||
      (d && (d.error === 'not_found' || d.code === 'NOT_FOUND' || d.error === 'server_config'));
    if (offline) {
      tutorState.msgs.push({ who: 'bot', text: TUTOR_OFFLINE_MSG });
    } else if (r.ok && d && typeof d.reply === 'string' && d.reply) {
      // 그림 카드는 화이트리스트 키 + math-data.js 에 실제로 있는 단원일 때만 붙인다
      var dk = tutorDiagram(d && d.diagramKey) ? tutorCleanDiagramKey(d.diagramKey) : '';
      tutorState.msgs.push({ who: 'bot', text: d.reply, diagramKey: dk });
      // 서버가 센 횟수를 그대로 받아 간다 (없으면 이 기기에서 +1)
      var cur = tutorUsage().n;
      var u = d.usage;
      tutorSetUsage(u && typeof u.count === 'number' ? Math.max(cur + 1, u.count) : cur + 1);
      if (tutorLeft() <= 0) { tutorPaint(); tutorScrollEnd(); setTimeout(tutorLock, 260); return; }
    } else if (d && typeof d.reply === 'string' && d.reply) {
      tutorState.msgs.push({ who: 'bot', text: d.reply });
    } else {
      tutorState.msgs.push({ who: 'bot', text: TUTOR_ERROR_MSG });
    }
    tutorPaint();
    tutorScrollEnd();
  }
  function tutorSend(text) {
    if (tutorState.busy) return;
    var inp = document.getElementById('tutorInput');
    var q = String(text === undefined || text === null ? (inp ? inp.value : '') : text).replace(/\s+/g, ' ').trim();
    var img = tutorState.img;
    if (!q && !img) return;
    if (!syncState.key) { tutorNeedLink(); return; }
    if (tutorLeft() <= 0) { tutorLock(); return; }
    if (q.length > TUTOR_MAX_Q) q = q.slice(0, TUTOR_MAX_Q);
    if (inp) inp.value = '';
    var chips = document.getElementById('tutorChips');
    if (chips) chips.style.display = 'none';
    var shown = q || '첨부한 사진 속 문제를 봐 줘';
    tutorState.msgs.push({ who: 'me', text: shown, img: img ? img.dataUrl : '' });
    tutorState.img = null;
    tutorState.busy = true;
    tutorState.msgs.push({ who: 'bot', typing: true });
    tutorPaint();
    tutorScrollEnd();
    tutorAsk(q, img).then(tutorReceive, function () { tutorReceive({ status: 0, ok: false, data: null }); });
  }
  // 사진 고르기: 브라우저 <canvas> 로 긴 변 1024px·JPEG 0.8 로 줄여서 base64 로 들고 있는다 (2MB 넘으면 거절)
  function tutorPhotoError(msg) {
    toast('📷 ' + msg);
  }
  function tutorPickPhoto(file) {
    if (!file || tutorState.busy) return;
    var type = String(file.type || '').toLowerCase();
    if (TUTOR_IMAGE_MIMES.indexOf(type) < 0) { tutorPhotoError(TUTOR_IMAGE_ERR); return; }
    if (file.size > 15 * 1024 * 1024) { tutorPhotoError('사진이 너무 커요! 15MB 이하 사진을 보내 줘.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        try {
          var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
          if (!iw || !ih) { tutorPhotoError('사진을 읽을 수 없어! 다른 사진으로 보내 줘.'); return; }
          var scale = Math.min(1, TUTOR_IMAGE_MAX / Math.max(iw, ih));
          var cw = Math.max(1, Math.round(iw * scale)), ch = Math.max(1, Math.round(ih * scale));
          var cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          var cx = cv.getContext('2d');
          cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, cw, ch);   // 투명 PNG 는 흰 배경으로
          cx.drawImage(im, 0, 0, cw, ch);
          var dataUrl = cv.toDataURL('image/jpeg', TUTOR_IMAGE_QUALITY);
          var b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
          var pad = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0);
          var bytes = Math.floor(b64.length * 3 / 4) - pad;
          if (!b64 || bytes > TUTOR_IMAGE_MAX_BYTES) { tutorPhotoError('사진이 2MB보다 커요! 조금 작게 잘라서 다시 보내 줘.'); return; }
          tutorState.img = { dataUrl: dataUrl, base64: b64, mime: 'image/jpeg', w: cw, h: ch, bytes: bytes };
          tutorPaint();
          tutorScrollEnd();
        } catch (e) { tutorPhotoError('사진을 준비하지 못했어! 다른 사진으로 다시 보내 줘.'); }
      };
      im.onerror = function () { tutorPhotoError('사진을 읽을 수 없어! 다른 사진으로 보내 줘.'); };
      im.src = reader.result;
    };
    reader.onerror = function () { tutorPhotoError('사진을 읽을 수 없어! 다른 사진으로 보내 줘.'); };
    reader.readAsDataURL(file);
  }

  /* ---------------- routing ---------------- */
  // 강의 탭 안 [ 영어 | 수학 ] 세그먼트. 수학 학습 목록은 '강의' 탭의 수학 세그먼트가 맡는다.
  function setLectureSubject(sub) {
    state.lectureSubject = sub === 'math' ? 'math' : 'eng';
    try { sessionStorage.setItem('eaw_lecture_subject', state.lectureSubject); } catch (e) {}
  }
  function setRoute(route, params) {
    // 옛 '수학' 라우트(옛 북마크·링크·알림)는 강의 탭의 수학 세그먼트로 자동 매핑한다.
    if (route === 'math') {
      state.tab = 'lectures';
      setLectureSubject('math');
      try { sessionStorage.setItem('eaw_tab', 'lectures'); } catch (e) {}
      route = 'lectures';
    }
    state.route = route;
    if (params) for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) state[k] = params[k];
  }
  function pushAndRoute(route, params) {
    navStack.push({ route: state.route, weekId: state.weekId, tab: state.tab, mathUnitId: state.mathUnitId });
    setRoute(route, params);
    render();
  }
  function back() {
    var p = navStack.pop();
    if (p) { setRoute(p.route, p); render(); }
    else { setRoute(state.role === 'guardian' ? 'report' : 'home'); render(); }
  }
  function switchTab(tab) {
    navStack = [];
    if (tab === 'math') { setLectureSubject('math'); tab = 'lectures'; }   // 옛 '수학' 탭 → 강의 탭의 수학 세그먼트
    state.tab = tab;
    try { sessionStorage.setItem('eaw_tab', tab); } catch (e) {}
    if (tab === 'home') setRoute('home');
    else if (tab === 'lectures') setRoute('lectures');
    else if (tab === 'record') setRoute('report');
    else if (tab === 'profile') setRoute('profile');
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }

  /* ---------------- toast & sheets ---------------- */
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function openSheet(html) {
    var root = document.getElementById('sheet-root');
    if (root) root.innerHTML = '<div class="sheet-backdrop"><div class="sheet" role="dialog">' + html + '</div></div>';
  }
  function closeSheet() {
    var root = document.getElementById('sheet-root');
    if (root) root.innerHTML = '';
  }
  function sheetHead(title, sub) {
    return '<div class="sheet-grip"></div><h3>' + title + '</h3>' + (sub ? '<p class="sheet-sub">' + sub + '</p>' : '');
  }

  /* ---------------- audio (mp3 story audio, TTS fallback) ---------------- */
  var audioTimer = null;
  var speechSupported = (typeof window !== 'undefined') && ('speechSynthesis' in window);
  var audioEl = null;          // HTMLAudioElement playing the lesson's mp3
  var audioElSrc = null;       // the src currently loaded into audioEl
  var audioFailed = {};        // src -> true when its mp3 could not be loaded or played

  function fmtSpeed(r) {
    if (r === 1 || r === 1.5 || r === 0.8) return r.toFixed(1) + 'x';
    return r + 'x';
  }
  function fmtTime(s) {
    s = Math.max(0, Math.round(s));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function speechCancel() { if (speechSupported) { try { window.speechSynthesis.cancel(); } catch (e) {} } }
  function speechSpeak(text, lang, rate) {
    if (!speechSupported) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang || 'en-US'; u.rate = rate || 1;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var v = null;
      for (var i = 0; i < voices.length; i++) { if ((voices[i].lang || '').toLowerCase().indexOf((lang || 'en').slice(0, 2).toLowerCase()) === 0) { v = voices[i]; break; } }
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function storyAudioSrc(lec) {
    return (lec && lec.lesson && lec.lesson.story && lec.lesson.story.audioSrc) || '';
  }
  // real length: the mp3's duration once known, otherwise the stored seconds
  function storySec(lec) {
    var st = lec && lec.lesson && lec.lesson.story;
    if (!st) return 60;
    if (audioEl && audioElSrc && audioElSrc === st.audioSrc && isFinite(audioEl.duration) && audioEl.duration > 0) return audioEl.duration;
    return st.sec || 60;
  }

  function releaseAudio() {
    if (audioEl) {
      try { audioEl.pause(); } catch (e) {}
      try { audioEl.removeAttribute('src'); audioEl.load(); } catch (e) {}
    }
    audioEl = null; audioElSrc = null;
  }

  function ensureAudioEl(lec) {
    var src = storyAudioSrc(lec);
    if (!src || audioFailed[src]) return null;
    if (audioEl && audioElSrc === src) return audioEl;
    releaseAudio();
    try {
      var el = new Audio();
      el.preload = 'auto';
      el.src = src;
      el.addEventListener('loadedmetadata', function () {
        var l = state.lec;
        if (!l || storyAudioSrc(l) !== src) return;
        if (isFinite(el.duration) && el.duration > 0) l.lesson.story.sec = Math.round(el.duration);
        audioUpdateUI();
      });
      el.addEventListener('timeupdate', function () {
        var l = state.lec;
        if (!l || audioEl !== el || storyAudioSrc(l) !== src) return;
        l.audioPos = el.currentTime;
        audioUpdateUI();
      });
      el.addEventListener('ended', function () {
        var l = state.lec;
        if (!l || audioEl !== el || storyAudioSrc(l) !== src) return;
        l.audioPlaying = false;
        l.audioPos = storySec(l);
        markStoryFinished(l);
        audioUpdateUI();
      });
      el.addEventListener('error', function () {
        audioFailed[src] = true;
        var l = state.lec;
        if (!l || storyAudioSrc(l) !== src) return;
        if (l.audioPlaying) startTtsPlayback(l);  // keep the sound going without the mp3
        audioUpdateUI();
      });
      audioEl = el; audioElSrc = src;
      return el;
    } catch (e) { audioFailed[src] = true; return null; }
  }

  function stopAudio() {
    if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
    speechCancel();
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    if (state.lec) state.lec.audioPlaying = false;
  }
  function audioUpdateUI() {
    var lec = state.lec; if (!lec) return;
    var sec = storySec(lec);
    var pct = Math.max(0, Math.min(1, lec.audioPos / sec));
    var fill = document.getElementById('audioFill'); if (fill) fill.style.width = (pct * 100) + '%';
    var knob = document.getElementById('audioKnob'); if (knob) knob.style.left = (pct * 100) + '%';
    var tm = document.getElementById('audioTime'); if (tm) tm.textContent = fmtTime(lec.audioPos) + ' / ' + fmtTime(sec);
    var btn = document.getElementById('audioPlay'); if (btn) btn.classList.toggle('playing', !!lec.audioPlaying);
    var sp = document.getElementById('audioSpeed'); if (sp) sp.textContent = fmtSpeed(lec.audioRate);
    var dp = document.getElementById('dockPlay');
    if (dp) dp.textContent = lec.audioPlaying ? '일시정지 ⏸' : '강의 재생하기 ▶';
  }
  // 오늘의 이야기를 끝까지 들었을 때: 하단에 '다음 →' 버튼을 더한다
  function markStoryFinished(lec) {
    lec = lec || state.lec;
    if (!lec) return;
    if (store.get(P + 'audio_done_' + lec.lesson.id, '') !== '1') store.set(P + 'audio_done_' + lec.lesson.id, '1');
    if (lec.storyFinished) return;
    lec.storyFinished = true;
    if (state.route === 'lecture' && lec.step === 0) refreshDock();
  }
  // 오늘의 단어에 한 번이라도 들어온 강은 다음에 이야기로 돌아와도 재청취 없이 다음 단계로 간다
  function markWordsEntered(lec) {
    lec = lec || state.lec;
    if (!lec) return;
    if (!lec.wordsEntered) {
      lec.wordsEntered = true;
      if (store.get(P + 'visited_words_' + lec.lesson.id, '') !== '1') store.set(P + 'visited_words_' + lec.lesson.id, '1');
    }
    if (!lec.storyFinished) lec.storyFinished = true;
  }
  function refreshDock() {
    var lec = state.lec; if (!lec) return;
    var dock = document.querySelector('.cta-dock');
    if (!dock || !dock.parentNode) return;
    var box = document.createElement('div');
    box.innerHTML = lectureDockHTML(lec.lesson, lec);
    var fresh = box.firstChild;
    dock.parentNode.replaceChild(fresh, dock);
    audioUpdateUI();
  }
  // timer-driven progress bar for the speech-synthesis fallback (2~8주차)
  function audioTick() {
    var lec = state.lec; if (!lec || !lec.audioPlaying) return;
    if (audioEl && audioElSrc === storyAudioSrc(lec)) return;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var dt = (now - (lec._lastT || now)) / 1000;
    lec._lastT = now;
    lec.audioPos += dt * lec.audioRate;
    var sec = storySec(lec);
    if (lec.audioPos >= sec) {
      lec.audioPos = sec; lec.audioPlaying = false;
      clearInterval(audioTimer); audioTimer = null;
      markStoryFinished(lec);
      audioUpdateUI();
      return;
    }
    audioUpdateUI();
  }
  function startTtsPlayback(lec) {
    if (!lec) return;
    speechSpeak(lec.lesson.story.script, 'ko-KR', lec.audioRate);
    lec._lastT = (window.performance && performance.now) ? performance.now() : Date.now();
    if (audioTimer) clearInterval(audioTimer);
    audioTimer = setInterval(audioTick, 200);
  }
  function toggleAudio() {
    var lec = state.lec; if (!lec) return;
    var src = storyAudioSrc(lec);
    var sec = storySec(lec);
    if (src && !audioFailed[src]) {
      var el = ensureAudioEl(lec);
      if (el) {
        if (lec.audioPlaying) {
          try { el.pause(); } catch (e) {}
          lec.audioPos = el.currentTime;
          lec.audioPlaying = false;
          audioUpdateUI();
          return;
        }
        if (lec.audioPos >= sec - 0.15) lec.audioPos = 0;
        try { el.playbackRate = lec.audioRate; } catch (e) {}
        try { el.currentTime = Math.max(0, Math.min(lec.audioPos, (isFinite(el.duration) && el.duration > 0) ? el.duration : lec.audioPos)); } catch (e) {}
        lec.audioPlaying = true;
        var p = el.play();
        if (p && p.then) p.then(function () {}, function () {
          if (state.lec !== lec) return;
          audioFailed[src] = true;   // e.g. the file could not be decoded here
          if (lec.audioPlaying) startTtsPlayback(lec);
          audioUpdateUI();
        });
        audioUpdateUI();
        return;
      }
    }
    // fallback: browser speech synthesis with a timer-driven progress bar
    if (lec.audioPlaying) {
      lec.audioPlaying = false;
      if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
      speechCancel();
      audioUpdateUI();
      return;
    }
    if (lec.audioPos >= sec - 0.05) lec.audioPos = 0;
    lec.audioPlaying = true;
    startTtsPlayback(lec);
    audioUpdateUI();
  }
  function cycleAudioSpeed() {
    var lec = state.lec; if (!lec) return;
    var speeds = [1, 1.25, 1.5, 0.8];
    var idx = speeds.indexOf(lec.audioRate);
    lec.audioRate = speeds[(idx + 1) % speeds.length];
    if (audioEl && audioElSrc && audioElSrc === storyAudioSrc(lec)) {
      try { audioEl.playbackRate = lec.audioRate; } catch (e) {}
    } else if (lec.audioPlaying) {
      speechSpeak(lec.lesson.story.script, 'ko-KR', lec.audioRate);
    }
    audioUpdateUI();
  }
  function seekAudio(clientX) {
    var lec = state.lec; if (!lec) return;
    var track = document.getElementById('audioTrack'); if (!track) return;
    var r = track.getBoundingClientRect();
    if (!r.width) return;
    var pct = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    if (audioEl && audioElSrc && audioElSrc === storyAudioSrc(lec)) {
      var dur = (isFinite(audioEl.duration) && audioEl.duration > 0) ? audioEl.duration : storySec(lec);
      var pos = pct * dur;
      var atEnd = (dur - pos) <= 2;   // 끝에서 2초 안이면 '끝까지 들은 것'으로 본다
      if (atEnd) pos = dur;
      try { audioEl.currentTime = pos; } catch (e) {}
      lec.audioPos = pos;
      if (atEnd) { try { audioEl.pause(); } catch (e) {} lec.audioPlaying = false; markStoryFinished(lec); }
      audioUpdateUI();
      return;
    }
    var sec = storySec(lec);
    var fpos = pct * sec;
    var fEnd = (sec - fpos) <= 2;
    if (fEnd) fpos = sec;
    lec.audioPos = fpos;
    if (fEnd) {
      lec.audioPlaying = false;
      if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
      speechCancel();
      markStoryFinished(lec);
    } else if (lec.audioPlaying) {
      speechSpeak(lec.lesson.story.script, 'ko-KR', lec.audioRate);
    }
    audioUpdateUI();
  }
  /* 단어·예문 발음: 1주차는 미리 만든 mp3, 그 외 주차는 speechSynthesis */
  var speechAudioEl = null;            // hidden <audio> for word/example mp3 playback
  function speechAudio() {
    if (!speechAudioEl) {
      var a = document.createElement('audio');
      a.id = 'speechAudio';
      a.preload = 'auto';
      a.style.display = 'none';
      (document.body || document.documentElement).appendChild(a);
      speechAudioEl = a;
    }
    return speechAudioEl;
  }
  function stopSpeechAudio() {
    if (!speechAudioEl) return;
    try { speechAudioEl.pause(); speechAudioEl.currentTime = 0; } catch (e) {}
  }
  function enAudioSrc(text) {
    var map = window.EAW_EN_AUDIO || {};
    if (!text) return '';
    return map[String(text).trim()] || '';
  }
  // story mp3/TTS를 멈춘다(단어·예문을 읽어 줄 때 겹치지 않게)
  function stopStorySound() {
    var lec = state.lec;
    if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
    speechCancel();
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    if (lec && lec.audioPlaying) { lec.audioPlaying = false; audioUpdateUI(); }
  }
  function speakText(text, el) {
    var src = enAudioSrc(text);
    if (src) {
      stopStorySound();
      stopSpeechAudio();
      var a = speechAudio();
      try { a.pause(); a.src = src; a.currentTime = 0; } catch (e) {}
      var p = a.play();
      if (p && p.then) p.then(function () {}, function () { speechSpeak(text, 'en-US', 0.85); });
    } else {
      speechSpeak(text, 'en-US', 0.85);
    }
    if (el && el.classList) {
      el.classList.add('speaking');
      setTimeout(function () { el.classList.remove('speaking'); }, 850);
    }
  }

  /* ---------------- level / badges ---------------- */
  function computeBadges() {
    var dc = doneCount();
    var wrong = wrongCount();
    var anyQuiz = false, perfect = false;
    ALL.forEach(function (l) {
      var r = getQuizRecord(l.id);
      if (r) { anyQuiz = true; if ((r.best || r.score) === 5) perfect = true; }
    });
    var w1 = WEEKS[0] && WEEKS[0].lessons.every(function (l) { return isDone(l.id); });
    return [
      { id: 'first', emoji: '🥾', name: '첫 발걸음', cond: '1강 완료하기', earned: dc >= 1 },
      { id: 'five', emoji: '⭐', name: '5강 달성', cond: '5강 완료하기', earned: dc >= 5 },
      { id: 'w1', emoji: '🏔️', name: '1주차 정복', cond: '1주차 5강 모두 완료', earned: !!w1 },
      { id: 'perfect', emoji: '💯', name: '만점 탐험가', cond: '퀴즈에서 5 / 5 받기', earned: perfect },
      { id: 'ten', emoji: '🧭', name: '10강 탐험가', cond: '10강 완료하기', earned: dc >= 10 },
      { id: 'clean', emoji: '✏️', name: '오답 정리왕', cond: '퀴즈를 풀고 오답 0개 만들기', earned: anyQuiz && wrong === 0 },
      { id: 'twenty', emoji: '📚', name: '20강 달성', cond: '20강 완료하기', earned: dc >= 20 },
      { id: 'thirty', emoji: '🔥', name: '30강 돌파', cond: '30강 완료하기', earned: dc >= 30 },
      { id: 'master', emoji: '👑', name: '40강 마스터', cond: '40강 모두 완료', earned: dc >= 40 }
    ];
  }

  /* ---------------- login actions ---------------- */
  function loginAs(role) {
    closeSheet();
    store.set(roleKey(), role);
    state.role = role;
    navStack = [];
    stopAudio();
    if (role === 'guardian') { setRoute('report'); }
    else { state.tab = 'home'; setLectureSubject('eng'); setRoute('home'); }
    render();
    syncKick();
  }
  /* ---------------- 🔒 보호자 모드 비밀번호 잠금 ---------------- */
  // 4자리 비밀번호는 화면·데이터에 적지 않고 여기서만 비교한다.
  var GUARDIAN_PIN = (function (k) {
    var s = '';
    for (var i = 0; i < k.length; i++) s += String.fromCharCode(k[i] - 7);
    return s;
  })([56, 57, 55, 63]);
  var pinFrom = 'login';

  function openGuardianPinSheet(from) {
    pinFrom = from || 'login';
    openSheet(
      sheetHead('🔒 보호자 비밀번호', '보호자 모드로 들어가려면 4자리 비밀번호를 넣어 주세요.') +
      '<div class="pin-field" id="guardianPinWrap">' +
      '<input id="guardianPin" type="password" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="4" placeholder="••••" aria-label="보호자 비밀번호 4자리">' +
      '</div>' +
      '<p class="pin-error" id="guardianPinError" role="alert"></p>' +
      '<div class="sheet-actions">' +
      '<button class="btn outline" data-act="guardian-pin-cancel">취소</button>' +
      '<button class="btn primary" data-act="guardian-pin-submit">들어가기</button>' +
      '</div>'
    );
    var inp = document.getElementById('guardianPin');
    if (inp) { try { inp.focus(); } catch (e) {} }
  }
  function pinShowError(msg) {
    var err = document.getElementById('guardianPinError');
    var wrap = document.getElementById('guardianPinWrap');
    if (err) {
      err.textContent = msg || '';
      if (msg) err.classList.add('show'); else err.classList.remove('show');
    }
    if (wrap) {
      if (msg) { wrap.classList.add('bad'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      else { wrap.classList.remove('bad'); wrap.classList.remove('shake'); }
    }
  }
  function submitGuardianPin() {
    var inp = document.getElementById('guardianPin');
    if (!inp) return;
    var v = (inp.value || '').replace(/[^0-9]/g, '');
    if (v === GUARDIAN_PIN) {
      pinShowError('');
      loginAs('guardian');
      return;
    }
    pinShowError('비밀번호가 맞지 않아요');
    inp.value = '';
    try { inp.focus(); } catch (e) {}
  }

  function openSignupSheet() {
    openSheet(
      sheetHead('처음 오셨나요?', '역할을 고르면 바로 시작할 수 있어요. 보호자 화면만 4자리 비밀번호로 잠겨 있어요.') +
      '<div class="sheet-options">' +
      '<button class="sheet-option" data-act="signup-student"><span class="so-ic">' + I.user + '</span><span><span class="t">학생으로 시작하기</span><span class="d">영어·수학 첫걸음</span></span></button>' +
      '<button class="sheet-option" data-act="signup-guardian"><span class="so-ic">' + I.users + '</span><span><span class="t">보호자로 둘러보기</span><span class="d">학습 리포트와 오답 노트 확인</span></span></button>' +
      '</div>' +
      '<div class="sheet-actions"><button class="btn outline" data-act="sheet-close">닫기</button></div>'
    );
  }

  /* ---------------- lecture session ---------------- */
  function startLecture(id, replace) {
    var lesson = LESSONS[id];
    if (!lesson) return;
    if (lesson.comingSoon) { toast('이 강의는 다음 업데이트에서 열려요!'); return; }
    if (!isUnlocked(lesson)) { toast('이전 강의를 완료하면 열려요.'); return; }
    closeSheet();
    stopAudio();
    var seenWords = store.get(P + 'visited_words_' + id, '') === '1';
    var doneAudio = store.get(P + 'audio_done_' + id, '') === '1';
    state.lec = {
      lesson: lesson,
      step: 0,
      wordIdx: 0,
      wordAnim: '',
      pracAns: null,
      bankOrderAll: null,
      pracResults: [],
      pracScore: 0,
      pracGraded: false,
      wordTestList: null,
      wordTestAns: null,
      wordTestResults: [],
      wordTestScore: 0,
      wordTestGraded: false,
      quizIdx: 0,
      quizChosen: null,
      quizLocked: false,
      quizResults: [],
      quizList: null,
      quizPos: 0,
      quizPlaced: [],
      quizChosenText: '',
      quizBankOrder: null,
      quizRetry: false,
      quizCorrect: 0,
      miniChosen: {},
      speakCounts: loadSpeakCounts(id),
      audioPos: 0,
      audioRate: 1,
      audioPlaying: false,
      wordsEntered: seenWords || isDone(id),
      storyFinished: isDone(id) || seenWords || doneAudio,
      prevDone: isDone(id)
    };
    if (!replace) navStack.push({ route: state.route, weekId: state.weekId, tab: state.tab });
    setRoute('lecture');
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }

  function shuffleTokens(tokens, seed) {
    var arr = tokens.map(function (_, i) { return i; });
    var s = seed || 7;
    for (var i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      var j = Math.floor((s / 233280) * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    var same = arr.every(function (v, k) { return v === k; });
    if (same && arr.length > 1) arr.reverse();
    return arr;
  }
  function enterPractice() {
    var lec = state.lec; if (!lec) return;
    var l = lec.lesson;
    var n = practiceCount(l);
    if (!lec.pracAns || lec.pracAns.length !== n) {
      lec.pracAns = [];
      lec.bankOrderAll = [];
      for (var i = 0; i < n; i++) {
        var p = l.practice[i] || {};
        var t = p.type || 'order';
        if (t === 'order') {
          lec.pracAns.push({ placed: [] });
          lec.bankOrderAll.push(shuffleTokens(p.tokens || [], l.no * 97 + i * 13 + 5));
        } else if (t === 'sort') {
          lec.pracAns.push({ assign: (p.items || []).map(function () { return null; }) });
          lec.bankOrderAll.push(null);
        } else {
          lec.pracAns.push({ chosen: null });
          lec.bankOrderAll.push(null);
        }
      }
      lec.pracResults = [];
      lec.pracScore = 0;
      lec.pracGraded = false;
    }
    lec.step = 3;
  }
  function pracAnswered(p, a) {
    var t = (p && p.type) || 'order';
    if (!a) return false;
    if (t === 'order') return !!a.placed && a.placed.length === (p.tokens || []).length;
    if (t === 'sort') {
      var items = p.items || [];
      if (!a.assign || a.assign.length !== items.length) return false;
      for (var i = 0; i < items.length; i++) if (a.assign[i] === null || a.assign[i] === undefined) return false;
      return true;
    }
    return a.chosen !== null && a.chosen !== undefined;
  }
  function pracCorrect(p, a) {
    var t = (p && p.type) || 'order';
    if (!pracAnswered(p, a)) return false;
    if (t === 'order') {
      if (a.placed.length !== (p.tokens || []).length) return false;
      for (var i = 0; i < a.placed.length; i++) if (a.placed[i] !== i) return false;
      return true;
    }
    if (t === 'sort') {
      var items = p.items || [];
      for (var j = 0; j < items.length; j++) if (items[j].g !== a.assign[j]) return false;
      return true;
    }
    return a.chosen === p.answer;
  }
  // 말하기 따라하기 체크(강의별 localStorage)
  function speakKey(id) { return P + 'speak_' + id; }
  function loadSpeakCounts(id) {
    try { var v = JSON.parse(store.get(speakKey(id), '[]')); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function followSpeaking(i) {
    var lec = state.lec; if (!lec) return;
    var sp = lec.lesson.speaking; var n = (sp && sp.sentences) ? sp.sentences.length : 0;
    if (i < 0 || i >= n) return;
    var c = lec.speakCounts[i] || 0;
    if (c >= 2) return;
    lec.speakCounts[i] = c + 1;
    store.set(speakKey(lec.lesson.id), JSON.stringify(lec.speakCounts));
    var all = 0; for (var k = 0; k < n; k++) if ((lec.speakCounts[k] || 0) >= 2) all++;
    rerenderKeepScroll();
    if (all === n) toast('따라 말하기 ' + n + '문장을 모두 마쳤어요! 👏');
  }
  // 중간 미니 체크: 한 번 고르면 정답/오답을 바로 보여 주고 오답 노트와 연동한다
  function answerMiniCheck(mci, qi, optIdx) {
    var lec = state.lec; if (!lec) return;
    var l = lec.lesson; var mc = allMiniChecks(l)[mci]; if (!mc) return;
    var q = mc.questions[qi]; if (!q) return;
    if (!lec.miniChosen) lec.miniChosen = {};
    var slot = mci + ':' + qi;
    if (lec.miniChosen[slot] !== undefined) return;
    lec.miniChosen[slot] = optIdx;
    var key = wrongKey(l.id, 'mc' + mci + '-' + qi);
    if (optIdx === q.answer) {
      store.del(key);
    } else {
      store.set(key, JSON.stringify({ lessonId: l.id, qIndex: 'mc' + mci + '-' + qi, source: 'miniCheck', tag: q.reviewTag || l.quizTag, reviewTag: q.reviewTag || '', topic: l.quizTag, relatedWords: q.relatedWords || [], q: q.prompt, sentence: '', type: 'choice', options: q.options, answer: q.answer, chosen: optIdx, explain: q.explain, at: Date.now() }));
    }
    rerenderKeepScroll();
  }
  // 연습 문제 오답도 오답 노트와 연동한다
  function recordPracticeResult(pIdx, correct, extra) {
    var lec = state.lec, l = lec.lesson, p = l.practice[pIdx];
    if (!p) return;
    var key = wrongKey(l.id, 'p' + pIdx);
    if (correct) { store.del(key); return; }
    var type = p.type || 'order';
    var item = { lessonId: l.id, qIndex: 'p' + pIdx, source: 'practice', tag: p.reviewTag || l.quizTag, reviewTag: p.reviewTag || '', topic: l.quizTag, relatedWords: p.relatedWords || [], q: p.q, type: type, explain: p.explain || '', at: Date.now() };
    if (type === 'order') {
      item.type = 'arrange'; item.tokens = p.tokens; item.kr = p.kr; item.answerText = p.tokens.join(' '); item.chosenText = (extra && extra.chosenText) || '';
    } else if (type === 'sort') {
      item.items = p.items; item.groups = p.groups; item.sortAssign = (extra && extra.sortAssign) || [];
    } else {
      item.sentence = p.sentence || ''; item.options = p.options; item.answer = p.answer; item.chosen = extra ? extra.chosen : -1;
    }
    store.set(key, JSON.stringify(item));
  }
  function lectureNext() {
    var lec = state.lec; if (!lec) return;
    var l = lec.lesson;
    var qs = quizStepIndex(l);
    if (lec.step === 0) { stopAudio(); lec.step = 1; markWordsEntered(lec); }
    else if (lec.step === 1) {
      if (lec.wordIdx < deckWords(l).length - 1) return;
      enterWordTest();
    }
    else if (lec.step === 2) {
      if (!lec.wordTestGraded) return;
      enterPractice();
    }
    else if (lec.step >= 3 && lec.step < qs) {
      if (!lec.pracGraded) return;
      state.quizInfo = null;
      enterQuiz(null, false);
    }
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }
  function pickPracticeOpt(qi, oi) {
    var lec = state.lec; if (!lec || lec.pracGraded) return;
    if (lec.step < 3 || lec.step >= quizStepIndex(lec.lesson)) return;
    var p = lec.lesson.practice[qi]; if (!p) return;
    var a = lec.pracAns && lec.pracAns[qi]; if (!a) return;
    a.chosen = oi;
    rerenderKeepScroll();
  }
  function placeToken(qi, bankIdx) {
    var lec = state.lec; if (!lec || lec.pracGraded) return;
    if (lec.step < 3 || lec.step >= quizStepIndex(lec.lesson)) return;
    var p = lec.lesson.practice[qi]; if (!p) return;
    var a = lec.pracAns && lec.pracAns[qi]; if (!a || !a.placed) return;
    var tokens = p.tokens || [];
    if (a.placed.indexOf(bankIdx) !== -1 || a.placed.length >= tokens.length) return;
    a.placed.push(bankIdx);
    rerenderKeepScroll();
  }
  function removePlaced(qi, pos) {
    var lec = state.lec; if (!lec || lec.pracGraded) return;
    var a = lec.pracAns && lec.pracAns[qi]; if (!a || !a.placed) return;
    a.placed.splice(pos, 1);
    rerenderKeepScroll();
  }
  function pickSort(qi, itemIdx, groupIdx) {
    var lec = state.lec; if (!lec || lec.pracGraded) return;
    if (lec.step < 3 || lec.step >= quizStepIndex(lec.lesson)) return;
    var p = lec.lesson.practice[qi]; if (!p || (p.type || 'order') !== 'sort') return;
    var items = p.items || [];
    if (itemIdx < 0 || itemIdx >= items.length) return;
    if (groupIdx < 0 || groupIdx >= (p.groups || []).length) return;
    var a = lec.pracAns && lec.pracAns[qi]; if (!a) return;
    if (!a.assign || a.assign.length !== items.length) a.assign = items.map(function () { return null; });
    a.assign[itemIdx] = groupIdx;
    rerenderKeepScroll();
  }
  function gradePractice() {
    var lec = state.lec; if (!lec || lec.pracGraded) return;
    var l = lec.lesson; var n = practiceCount(l);
    if (!lec.pracAns || lec.pracAns.length !== n) return;
    for (var i = 0; i < n; i++) {
      if (!pracAnswered(l.practice[i], lec.pracAns[i])) { toast('아직 다 고르지 않은 문제가 있어요.'); return; }
    }
    var score = 0;
    lec.pracResults = [];
    for (i = 0; i < n; i++) {
      var p = l.practice[i]; var a = lec.pracAns[i]; var t = p.type || 'order';
      var ok = pracCorrect(p, a);
      lec.pracResults[i] = ok;
      if (ok) score++;
      if (t === 'order') recordPracticeResult(i, ok, { chosenText: a.placed.map(function (k) { return p.tokens[k]; }).join(' ') });
      else if (t === 'sort') recordPracticeResult(i, ok, { sortAssign: a.assign.slice() });
      else recordPracticeResult(i, ok, { chosen: a.chosen });
    }
    lec.pracScore = score;
    lec.pracGraded = true;
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }
  function retryPractice() {
    var lec = state.lec; if (!lec) return;
    lec.pracAns = null; lec.bankOrderAll = null;
    lec.pracResults = []; lec.pracScore = 0; lec.pracGraded = false;
    enterPractice();
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }

  /* ---------------- word test (단어시험) ---------------- */
  function buildWordTest(l) {
    var deck = deckWords(l);
    var newW = l.words || [];
    var revW = reviewWordsOf(l);
    var picks = newW.slice(0, 4);
    if (revW.length) picks = picks.concat(revW.slice(0, 2));
    else newW.slice(0, 5).forEach(function (w) { if (picks.indexOf(w) === -1) picks.push(w); });
    var out = [];
    picks.forEach(function (w, i) {
      var opts = [w.kr];
      for (var j = 0; j < deck.length && opts.length < 3; j++) {
        if (deck[j].en !== w.en && opts.indexOf(deck[j].kr) === -1) opts.push(deck[j].kr);
      }
      var order = shuffleTokens(opts, l.no * 53 + i * 19 + 11);
      var shuffled = order.map(function (k) { return opts[k]; });
      out.push({ en: w.en, ipa: w.ipa, options: shuffled, answer: shuffled.indexOf(w.kr), kr: w.kr, isReview: !!w.isReview, fromLesson: w.fromLesson });
    });
    return out;
  }
  function enterWordTest() {
    var lec = state.lec; if (!lec) return;
    markWordsEntered(lec);
    if (!lec.wordTestList) lec.wordTestList = buildWordTest(lec.lesson);
    if (!lec.wordTestAns || lec.wordTestAns.length !== lec.wordTestList.length) {
      lec.wordTestAns = lec.wordTestList.map(function () { return null; });
      lec.wordTestResults = [];
      lec.wordTestScore = 0;
      lec.wordTestGraded = false;
    }
    lec.step = 2;
  }
  function pickWordTest(qi, oi) {
    var lec = state.lec; if (!lec || lec.step !== 2 || lec.wordTestGraded) return;
    if (!lec.wordTestList || !lec.wordTestList[qi]) return;
    lec.wordTestAns[qi] = oi;
    rerenderKeepScroll();
  }
  function gradeWordTest() {
    var lec = state.lec; if (!lec || lec.wordTestGraded) return;
    var l = lec.lesson; var list = lec.wordTestList || []; var n = list.length;
    if (!lec.wordTestAns || lec.wordTestAns.length !== n) return;
    for (var i = 0; i < n; i++) if (lec.wordTestAns[i] === null || lec.wordTestAns[i] === undefined) { toast('아직 답을 고르지 않은 문제가 있어요.'); return; }
    var score = 0;
    lec.wordTestResults = [];
    for (i = 0; i < n; i++) {
      var q = list[i]; var chosen = lec.wordTestAns[i]; var ok = chosen === q.answer;
      lec.wordTestResults[i] = ok;
      if (ok) score++;
      var key = wrongKey(l.id, 'wt' + i);
      if (ok) { store.del(key); }
      else {
        store.set(key, JSON.stringify({ lessonId: l.id, qIndex: 'wt' + i, source: 'wordTest', tag: '단어', reviewTag: '단어', topic: l.quizTag, relatedWords: [q.en], q: "'" + q.en + "'의 뜻은 무엇일까요?", sentence: '', type: 'choice', options: q.options, answer: q.answer, chosen: chosen, explain: "'" + q.en + "'의 뜻은 '" + q.kr + "'예요.", at: Date.now() }));
      }
    }
    lec.wordTestScore = score;
    lec.wordTestGraded = true;
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }
  function retryWordTest() {
    var lec = state.lec; if (!lec) return;
    lec.wordTestAns = lec.wordTestList ? lec.wordTestList.map(function () { return null; }) : null;
    lec.wordTestResults = []; lec.wordTestScore = 0; lec.wordTestGraded = false;
    lec.step = 2;
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }

  /* ---------------- quiz ---------------- */
  function recordQuizResult(qi, correct, extra) {
    var lec = state.lec; var l = lec.lesson; var q = l.quiz[qi];
    var res = { correct: correct };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) res[k] = extra[k];
    lec.quizResults[qi] = res;
    if (correct) {
      store.del(wrongKey(l.id, qi));
    } else {
      var item = { lessonId: l.id, qIndex: qi, tag: q.reviewTag || l.quizTag, reviewTag: q.reviewTag || '', topic: l.quizTag, relatedWords: q.relatedWords || [], q: q.q, sentence: q.sentence, type: quizType(q), answer: q.answer, explain: q.explain, at: Date.now() };
      if (quizType(q) === 'arrange') {
        item.tokens = q.tokens; item.kr = q.kr; item.answerText = q.tokens.join(' '); item.chosenText = (extra && extra.chosenText) || '';
        delete item.answer;
      } else {
        item.options = q.options; item.chosen = extra ? extra.chosen : -1;
      }
      store.set(wrongKey(l.id, qi), JSON.stringify(item));
    }
  }
  function answerQuiz(optIdx) {
    var lec = state.lec; if (!lec || lec.quizLocked) return;
    var q = lec.lesson.quiz[lec.quizIdx];
    if (quizType(q) === 'arrange') return;
    var correct = optIdx === q.answer;
    lec.quizChosen = optIdx; lec.quizLocked = true;
    recordQuizResult(lec.quizIdx, correct, { chosen: optIdx });
    render();
  }
  function placeQuizToken(bankIdx) {
    var lec = state.lec; if (!lec || lec.quizLocked) return;
    var q = lec.lesson.quiz[lec.quizIdx];
    if (quizType(q) !== 'arrange') return;
    if (lec.quizPlaced.indexOf(bankIdx) !== -1) return;
    lec.quizPlaced.push(bankIdx);
    if (lec.quizPlaced.length === q.tokens.length) {
      var ok = lec.quizPlaced.every(function (v, i) { return v === i; });
      var text = lec.quizPlaced.map(function (i) { return q.tokens[i]; }).join(' ');
      lec.quizChosenText = text;
      lec.quizLocked = true;
      recordQuizResult(lec.quizIdx, ok, { chosenText: text });
    }
    render();
  }
  function removeQuizPlaced(pos) {
    var lec = state.lec; if (!lec || lec.quizLocked) return;
    lec.quizPlaced.splice(pos, 1);
    render();
  }
  function quizAllIdx(l) { var a = []; for (var i = 0; i < l.quiz.length; i++) a.push(i); return a; }
  function loadQuizQuestion() {
    var lec = state.lec; var l = lec.lesson;
    var qi = lec.quizList[lec.quizPos];
    lec.quizIdx = qi;
    lec.quizChosen = null;
    lec.quizLocked = false;
    lec.quizPlaced = [];
    lec.quizChosenText = '';
    var q = l.quiz[qi];
    if (quizType(q) === 'arrange') lec.quizBankOrder = shuffleTokens(q.tokens, l.no * 131 + qi * 17 + 3);
    else lec.quizBankOrder = null;
  }
  function enterQuiz(list, retry) {
    var lec = state.lec; if (!lec) return;
    lec.step = quizStepIndex(lec.lesson);
    lec.quizList = (list && list.length) ? list.slice() : quizAllIdx(lec.lesson);
    lec.quizPos = 0;
    lec.quizRetry = !!retry;
    loadQuizQuestion();
  }
  function quizNext() {
    var lec = state.lec; if (!lec || !lec.quizLocked) return;
    if (lec.quizList && lec.quizPos < lec.quizList.length - 1) {
      lec.quizPos++;
      loadQuizQuestion();
      render();
      var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
    } else {
      evaluateQuiz();
    }
  }
  function evaluateQuiz() {
    var lec = state.lec; var l = lec.lesson;
    var total = l.quiz.length;
    var score = 0;
    for (var i = 0; i < total; i++) { var r = lec.quizResults[i]; if (r && r.correct) score++; }
    var pct = Math.round(score / total * 100);
    var prev = getQuizRecord(l.id);
    var best = prev ? Math.max(prev.best || 0, score) : score;
    var passed = score / total >= 0.8;
    store.set(P + 'quiz_' + l.id, JSON.stringify({ score: score, total: total, best: best, passed: passed, at: Date.now() }));
    stopAudio();
    if (passed) { finishLesson(score); return; }
    var wrong = [];
    for (var j = 0; j < total; j++) { var rr = lec.quizResults[j]; if (!rr || !rr.correct) wrong.push(j); }
    state.quizInfo = { lessonId: l.id, score: score, total: total, pct: pct, band: score / total >= 0.6 ? 'mid' : 'low', wrong: wrong };
    setRoute('result');
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }
  function finishLesson(score) {
    var lec = state.lec; var l = lec.lesson;
    var total = l.quiz.length;
    var prev = getQuizRecord(l.id);
    var best = prev ? Math.max(prev.best || 0, score) : score;
    store.set(P + 'quiz_' + l.id, JSON.stringify({ score: score, total: total, best: best, passed: true, at: Date.now() }));
    store.set(P + 'practice_' + l.id, String(practiceCount(l)));
    var firstTime = !isDone(l.id);
    var gained = 0;
    if (firstTime) {
      store.set(P + 'done_' + l.id, new Date().toISOString());
      gained = XP_PER_LESSON;
      setXp(getXp() + gained);
    }
    stopAudio();
    state.doneInfo = { lessonId: l.id, score: score, total: total, gained: gained, firstTime: firstTime, best: best,
      wordScore: lec.wordTestScore || 0, wordTotal: (lec.wordTestList ? lec.wordTestList.length : 0) };
    state.quizInfo = null;
    setRoute('done');
    render();
    var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0;
  }

  /* ================= VIEWS ================= */

  function tabbarHTML() {
    if (!state.role || state.role === 'guardian') return '';
    if (['home', 'lectures', 'report', 'profile'].indexOf(state.route) === -1) return '';
    var t = state.tab;
    function item(id, label, icon, fill) {
      var on = t === id;
      return '<button class="tab' + (on ? ' active' : '') + '" data-act="tab" data-tab="' + id + '">' + (on ? fill : icon) + '<span>' + label + '</span></button>';
    }
    return item('home', '홈', I.home, I.homeFill) +
      item('lectures', '강의', I.book, I.bookFill) +
      item('record', '학습기록', I.noteFill, I.noteFill) +
      item('profile', '내 정보', I.user, I.userFill);
  }

  function viewLogin() {
    return '<div class="login-screen">' +
      '<div class="login-top">' +
      '<div class="login-compass">' + I.compass + '</div>' +
      '<h1 class="login-title">English &amp; Math<br>Adventure World</h1>' +
      '<p class="login-sub">중학교 영어·수학, 지금부터 차근차근</p>' +
      '</div>' +
      '<div class="login-hero"><img src="assets/img/login-hero.jpg" alt=""></div>' +
      '<div class="login-bottom">' +
      '<button class="btn pill student" data-act="login-student">' + I.user + '<span>학생 로그인</span><span class="arrow">→</span></button>' +
      '<button class="btn pill guardian" data-act="login-guardian">' + I.users + '<span>보호자 로그인</span></button>' +
      '<button class="link-btn sync-link" data-act="sync-open">' + I.cloud + ' 가족 진도 연동' + (syncState.key ? ' · ' + esc(syncState.key) : '') + '</button>' +
      '</div>' +
      '</div>';
  }

  function viewHome() {
    var xp = getXp(), li = levelInfo(xp);
    var next = nextLesson();
    var wc = wrongCount();
    var h = '<div class="screen home-screen anim-in">' +
      '<div class="home-header"><div class="brand brand-lm">English &amp; Math<br>Adventure World</div>' +
      '<div class="hh-actions">' + syncChipHTML() +
      '<button class="icon-btn" data-act="open-notices" aria-label="알림">' + I.bell + '</button></div></div>' +
      '<div class="home-greeting"><h1>영어·수학,<br>오늘도 레벨업! <span class="wave">👋</span></h1></div>' +
      '<div class="level-card">' +
      '<div class="hex-thumb"><img src="assets/img/login-hero.jpg" alt=""></div>' +
      '<div class="level-info">' +
      '<div class="lbl">나의 레벨</div>' +
      '<div class="level-line"><span class="lv">Lv. ' + li.level + '</span><span class="xp">' + li.cur + ' / ' + li.max + ' XP</span></div>' +
      '<div class="bar"><i style="width:' + li.pct + '%"></i></div>' +
      '</div></div>';

    h += '<div class="today-card today-eng"><h3>오늘의 영어 학습</h3>';
    if (next) {
      h += '<button class="today-inner" data-act="open-lesson" data-id="' + next.id + '">' +
        '<span class="today-icon">' + I.bookOpen + '</span>' +
        '<span class="today-text"><span class="week" style="display:block">' + next.weekId + '주차 ' + next.no + '강</span>' +
        '<span class="ttl" style="display:block">' + next.title + '</span>' +
        '<span class="sub" style="display:block">' + next.sub + '</span></span>' +
        '<span class="play-dot">' + I.play + '</span>' +
        '<span class="today-time">' + I.clock + ' 약 ' + LESSON_MINUTES + '분</span>' +
        '</button>';
    } else if (hasComingSoon()) {
      h += '<div class="today-inner" style="cursor:default"><span class="today-icon">🧭</span>' +
        '<span class="today-text"><span class="week" style="display:block">다음 주차 준비 중</span>' +
        '<span class="ttl" style="display:block">4주차까지 모두 마쳤어요!</span>' +
        '<span class="sub" style="display:block">5주차부터는 다음 업데이트에서 열려요.</span></span></div>';
    } else {
      h += '<div class="today-inner" style="cursor:default"><span class="today-icon">🏆</span>' +
        '<span class="today-text"><span class="ttl" style="display:block">40강을 모두 완료했어요!</span>' +
        '<span class="sub" style="display:block">멋진 탐험가예요. 오답 노트를 복습해 보세요.</span></span></div>';
    }
    h += '</div>';

    // 🧮 오늘의 수학 학습 — 바로 위 '오늘의 영어 학습'과 1:1 같은 구조(.today-card > h3 + .today-inner)
    // 아이콘·재생 버튼·패널 톤만 오렌지 포인트(#EA580C 계열). 지금 차례 단원 1개만 보여 주고 누르면 개념/문제로 바로.
    var msAll = mathAllStats();
    var mCurIdx = mathCurrentIdx();
    var mCur = mCurIdx >= 0 ? mathCoreUnits()[mCurIdx] : null;
    var mCurStats = mCur ? mathStats(mCur) : null;
    var mCurSaved = mCur ? mathSavedRound(mCur.id) : null;
    var mWeekLabel, mTitle, mSub, mMeta;
    if (mCur) {
      mWeekLabel = mCur.no + '번 단원' + (mCurSaved ? ' · 이어서 풀기 ' + mCurSaved.pos + '/' + mCurSaved.ids.length : (mCurStats.retry ? ' · 다시 도전' : (mCurStats.seen ? ' · 개념 봄' : '')));
      mTitle = mCur.title;
      mSub = '(' + mCur.sub + ')';
      mMeta = '세트 ' + mCurStats.setsPassed + ' / ' + mCurStats.setCount + ' 통과';
    } else {
      mWeekLabel = '완료 · 복습하기';
      mTitle = '정규 5단원을 모두 통과했어요!';
      mSub = '(원하는 단원을 골라 복습해요)';
      mMeta = '세트 ' + msAll.setsPassed + ' / ' + msAll.setsTotal + ' 통과';
    }
    h += '<div class="today-card today-card-math"><h3>오늘의 수학 학습</h3>' +
      '<button class="today-inner today-inner-math' + (mCur ? '' : ' is-all-done') + '" data-act="math-home-go">' +
      '<span class="today-icon">' + I.calc + '</span>' +
      '<span class="today-text"><span class="week" style="display:block">' + mWeekLabel + '</span>' +
      '<span class="ttl" style="display:block">' + esc(mTitle) + '</span>' +
      '<span class="sub" style="display:block">' + esc(mSub) + '</span></span>' +
      '<span class="play-dot">' + I.play + '</span>' +
      '<span class="today-time">' + I.clock + ' ' + mMeta + '</span>' +
      '</button></div>';

    if (state.role !== 'guardian') {
      h += '<button class="tutor-card" data-act="tutor-open">' +
        '<span class="tc-ic">🤖</span>' +
        '<span class="tc-tx"><span class="tc-t" style="display:block">영어·수학 질문하기</span>' +
        '<span class="tc-s" style="display:block">' + (syncState.key ? '단어·문법·수학 개념·풀이 힌트, 사진 질문도!' : '가족 연동 후 사용할 수 있어요') + '</span></span>' +
        '<span class="tc-cnt">' + (!syncState.key ? '연동 후' : (tutorLeft() > 0 ? '오늘 ' + tutorLeft() + '회' : '내일 또')) + '</span></button>';
    }

    h += '<div class="quick-grid">' +
      '<button class="quick-card" data-act="quick" data-q="lectures"><span class="q-icon">' + I.list + '</span><span class="q-text"><span class="t" style="display:block">강의 목록</span><span class="s" style="display:block">전체 40강</span></span></button>' +
      '<button class="quick-card" data-act="quick" data-q="wrong"><span class="q-icon">' + I.note + '</span><span class="q-text"><span class="t" style="display:block">오답 노트</span><span class="s" style="display:block">복습하기</span></span>' + (wc > 0 ? '<span class="q-badge">' + wc + '</span>' : '') + '</button>' +
      '<button class="quick-card" data-act="quick" data-q="report"><span class="q-icon">' + I.chart + '</span><span class="q-text"><span class="t" style="display:block">학습 리포트</span><span class="s" style="display:block">나의 성장</span></span></button>' +
      '<button class="quick-card" data-act="quick" data-q="badges"><span class="q-icon">' + I.medal + '</span><span class="q-text"><span class="t" style="display:block">보상 &amp; 배지</span><span class="s" style="display:block">획득한 보상</span></span></button>' +
      '</div>';
    h += '</div>';
    return h;
  }

  function weekDoneCount(w) { return w.lessons.filter(function (l) { return isDone(l.id); }).length; }

  function viewLectures() {
    var subj = state.lectureSubject === 'math' ? 'math' : 'eng';
    var seg = state.lectureSeg;
    var h = '<div class="screen list-screen' + (subj === 'math' ? ' list-math' : '') + ' anim-in">' +
      '<div class="top-bar"><button class="icon-btn" data-act="tab" data-tab="home" aria-label="뒤로">' + I.chevL + '</button><h2>강의 목록</h2></div>' +
      '<div class="segment subject-seg" role="tablist" aria-label="과목 선택">' +
      '<button role="tab" aria-selected="' + (subj === 'eng') + '" class="seg-eng' + (subj === 'eng' ? ' on' : '') + '" data-act="subject" data-subject="eng">영어</button>' +
      '<button role="tab" aria-selected="' + (subj === 'math') + '" class="seg-math' + (subj === 'math' ? ' on' : '') + '" data-act="subject" data-subject="math">수학</button>' +
      '</div>';

    if (subj === 'math') return h + mathListHTML() + '</div>';

    h += '<div class="segment">' +
      '<button class="' + (seg === 'all' ? 'on' : '') + '" data-act="seg" data-seg="all">전체 (40강)</button>' +
      '<button class="' + (seg === 'week' ? 'on' : '') + '" data-act="seg" data-seg="week">주차별</button>' +
      '</div>';

    if (seg === 'all') {
      h += '<div class="week-list">';
      WEEKS.forEach(function (w) {
        var dc = weekDoneCount(w);
        h += '<button class="week-card' + (weekIsSoon(w) ? ' soon' : '') + '" data-act="open-week" data-week="' + w.id + '">' +
          '<img class="week-thumb" src="' + w.img + '" alt="">' +
          '<span class="week-meta"><span class="r1"><span class="w">' + w.id + '주차</span><span class="t">' + w.title + '</span>' +
          (weekIsSoon(w) ? '<span class="week-soon">준비 중</span>' : '') + '</span>' +
          '<span class="r2" style="display:block">(' + w.lessons[0].no + '강 ~ ' + w.lessons[w.lessons.length - 1].no + '강)</span>' +
          (dc > 0 ? '<span class="mini-bar" style="display:block"><i style="width:' + (dc / w.lessons.length * 100) + '%"></i></span>' : '') +
          '</span>' +
          '<span class="chev">' + I.chevR + '</span></button>';
      });
      h += '</div>';
    } else {
      h += '<div class="chip-row">';
      WEEKS.forEach(function (w) {
        h += '<button class="week-chip' + (state.lectureWeek === w.id ? ' on' : '') + '" data-act="chip-week" data-week="' + w.id + '">' + w.id + '주차</button>';
      });
      h += '</div>';
      var w = WEEKS.filter(function (x) { return x.id === state.lectureWeek; })[0] || WEEKS[0];
      var dc = weekDoneCount(w);
      h += '<div style="padding:14px 18px 0"><div class="week-progress" style="padding:0 4px 12px"><div class="line1">' + w.id + '주차 · ' + w.title + ' <span class="cnt">' + dc + ' / ' + w.lessons.length + '강</span></div>' +
        '<div class="bar"><i style="width:' + (dc / w.lessons.length * 100) + '%"></i></div></div>' +
        lessonRowsHTML(w) +
        '<div style="padding:14px 0 0"><button class="btn outline" data-act="open-week" data-week="' + w.id + '">주차 상세 화면 보기 ' + '<span class="arrow">›</span></button></div>' +
        '</div>';
    }
    h += '</div>';
    return h;
  }

  // 강의 탭 > [수학] 세그먼트 — 정규 5단원(1→5 순서형 · 5문항 세트 4/5=80% 게이트) + 브릿지·약점 보강 5유형(언제든 열림)
  function mathUnitCardHTML(u) {
    var s = mathStats(u);
    var st = mathUnitState(u.id);
    if (st === 'locked') {
      return '<div class="math-unit-card is-locked" data-unit="' + u.id + '" data-state="locked">' +
        '<button class="mu-main" data-act="math-unit" data-unit="' + u.id + '" disabled aria-disabled="true">' +
        '<span class="mu-no">' + u.no + '</span>' +
        '<span class="mu-meta">' +
        '<span class="mu-r1"><span class="mu-t">' + esc(u.title) + '</span><span class="mu-badge lock">🔒 잠김</span></span>' +
        '<span class="mu-s">(' + esc(u.sub) + ') · ' + s.total + '문항</span>' +
        '<span class="mu-stat mu-lock-note">🔒 이전 단원을 통과하면 열려요</span>' +
        '</span>' +
        '<span class="mu-chev mu-lock-ic">' + I.lock + '</span>' +
        '</button>' +
        '</div>';
    }
    var primary = mathPrimaryAction(u);
    var badge = st === 'done' ? '<span class="mu-badge done">완료</span>'
      : (st === 'current' ? '<span class="mu-badge cur">지금 차례</span>' : '<span class="mu-badge bridge">보강</span>');
    var setPct = s.setCount ? Math.round(s.setsPassed / s.setCount * 100) : 0;
    return '<div class="math-unit-card is-' + st + '" data-unit="' + u.id + '" data-state="' + st + '">' +
      '<button class="mu-main" data-act="math-unit" data-unit="' + u.id + '">' +
      '<span class="mu-no">' + (st === 'done' ? I.check : u.no) + '</span>' +
      '<span class="mu-meta">' +
      '<span class="mu-r1"><span class="mu-t">' + esc(u.title) + '</span>' + badge + '</span>' +
      '<span class="mu-s">(' + esc(u.sub) + ') · ' + s.total + '문항</span>' +
      '<span class="mu-stat">' + (s.seen ? '개념 봄' : '개념 전') + ' · <b>세트 ' + s.setsPassed + '/' + s.setCount + ' 통과</b> · ' + s.ok + '/' + s.total + ' 마스터' + (s.wrong ? ' · <em>오답 ' + s.wrong + '</em>' : '') + '</span>' +
      '<span class="mu-bar"><i style="width:' + setPct + '%"></i></span>' +
      '</span>' +
      '<span class="mu-chev">' + I.chevR + '</span>' +
      '</button>' +
      '<div class="mu-btns">' +
      '<button class="btn small math-primary mu-p" data-act="' + primary.act + '" data-unit="' + u.id + '">' + esc(primary.label) + '</button>' +
      (s.seen ? '<button class="btn small outline mu-s2" data-act="math-unit" data-unit="' + u.id + '">개념 다시 보기</button>' : '') +
      (s.wrong ? '<button class="btn small mu-wrong" data-act="math-wrong-start" data-unit="' + u.id + '">오답 재도전 ' + s.wrong + '</button>' : '') +
      '</div>' +
      '</div>';
  }
  function mathListHTML() {
    var all = mathAllStats();
    var curIdx = mathCurrentIdx();
    var curU = curIdx >= 0 ? mathCoreUnits()[curIdx] : null;
    var coreTotal = 0, coreOk = 0;
    mathCoreUnits().forEach(function (u) { var s = mathStats(u); coreTotal += s.total; coreOk += s.ok; });
    var h = '<div class="math-list">' +
      '<div class="math-summary">' +
      '<div class="ms-r1"><span class="ms-title">수학 정규 5단원</span><span class="ms-cnt">' + coreOk + ' / ' + coreTotal + ' 문제 마스터</span></div>' +
      '<div class="bar"><i style="width:' + Math.round(all.setsTotal ? all.setsPassed / all.setsTotal * 100 : 0) + '%"></i></div>' +
      '<div class="ms-meta">' + (curU ? '지금 차례 · ' + curU.no + '번 ' + esc(curU.title) : '정규 5단원 모두 통과! 원하는 단원을 골라 복습해요') +
      ' · 세트 ' + all.setsPassed + '/' + all.setsTotal + ' 통과 · 오답 ' + all.wrong + '개</div>' +
      '</div>' +
      '<div class="track-head" data-testid="track-core"><span class="track-kicker">정규 5단원</span><span class="track-sub">한 세트 5문항 · 4개 이상 맞히면 통과</span></div>';
    mathCoreUnits().forEach(function (u) { h += mathUnitCardHTML(u); });
    h += '<div class="track-head" data-testid="track-bridge"><span class="track-kicker">브릿지·약점 보강</span><span class="track-sub">기존 기초 5유형 ' + (all.total - coreTotal) + '문항 · 언제든 열려 있어요</span></div>' +
      '<p class="track-note" data-testid="bridge-order-note">정규 1단원(소인수분해) 전에 <b>보강 1번 정수 부호 → 보강 2번 거듭제곱</b>을 먼저 보면 좋아요</p>';
    mathBridgeUnits().forEach(function (u) { h += mathUnitCardHTML(u); });
    h += '<p class="math-foot">수학 문제는 영어 진도(eaw_done_)·XP(eaw_xp)·4주차 잠금과 섞이지 않게 <b>eaw_math_*</b>에 따로 저장돼요. 한 세트는 ' + MATH_SET_SIZE + '문제이고, <b>4개 이상 맞히면 통과</b>해요. 통과하면 다음 세트·다음 단원이 열리고, 미달하면 약점 보강 카드를 보고 다른 문제로 다시 도전해요.</p>';
    return h + '</div>';
  }

  function lessonRowsHTML(w) {
    var h = '<div class="lesson-list">';
    w.lessons.forEach(function (l) {
      var unlocked = isUnlocked(l), done = isDone(l.id);
      var cls = 'lesson-row' + (!unlocked ? ' locked' : '') + (done ? ' done' : '') + (l.comingSoon ? ' soon' : '');
      var stateHtml;
      if (!unlocked) stateHtml = '<span class="l-state lock">' + I.lock + '</span>';
      else if (done) stateHtml = '<span class="l-state"><span class="check-dot">' + I.check + '</span></span>';
      else stateHtml = '<span class="l-state"><span class="play-dot small">' + I.play + '</span></span>';
      h += '<button class="' + cls + '" data-act="open-lesson" data-id="' + l.id + '">' +
        '<span class="no-pill">' + l.no + '강</span>' +
        '<span class="l-meta"><span class="l-title" style="display:block">' + l.title + '</span><span class="l-sub" style="display:block">' + l.sub + '</span></span>' +
        stateHtml + '</button>';
    });
    return h + '</div>';
  }

  function viewWeek() {
    var w = WEEKS.filter(function (x) { return x.id === state.weekId; })[0] || WEEKS[0];
    var dc = weekDoneCount(w);
    return '<div class="screen anim-in">' +
      '<div class="week-hero">' +
      '<img src="' + w.img + '" alt="">' +
      '<button class="icon-btn back-float" data-act="back" aria-label="뒤로">' + I.chevL + '</button>' +
      '<div class="week-hero-text"><div class="w">' + w.id + '주차</div><div class="t">' + w.title + '</div></div>' +
      '</div>' +
      '<div class="week-body">' +
      '<div class="week-progress"><div class="line1">진도율 ' + Math.round(dc / w.lessons.length * 100) + '% <span class="cnt">(' + dc + ' / ' + w.lessons.length + '강)</span></div>' +
      '<div class="bar"><i style="width:' + (dc / w.lessons.length * 100) + '%"></i></div></div>' +
      lessonRowsHTML(w) +
      '<p style="text-align:center;font-size:12.5px;color:var(--muted);margin-top:16px;font-weight:600">' + w.tagline + '</p>' +
      '</div></div>';
  }

  function stepsBarHTML(step, nPractice) {
    var qs = 3 + (nPractice || 3);
    var cur = step >= qs ? 4 : (step >= 3 ? 3 : step);
    var total = 5;
    var h = '<div class="steps-bar">';
    for (var i = 0; i < total; i++) {
      var cls = i < 2 ? 'wide' : '';
      if (i < cur) cls += ' done';
      else if (i === cur) cls += ' cur';
      h += '<span class="' + cls + '"></span>';
    }
    return h + '</div>';
  }

  function highlightExample(ex, word) {
    var safe = esc(ex);
    var w = esc(word);
    var re;
    try {
      re = w.length <= 3 ? new RegExp('\\b' + escRe(w) + '\\b', 'i') : new RegExp('\\b' + escRe(w), 'i');
    } catch (e) { return safe; }
    return safe.replace(re, function (m) { return '<b>' + m + '</b>'; });
  }

  function examplesHTML(l) {
    if (!l.examples || !l.examples.length) return '';
    var h = '<div class="examples-block"><div class="eb-head">오늘의 예문</div>';
    l.examples.forEach(function (ex, i) {
      var enHtml = ex.blocks && ex.blocks.length ? blocksHTML(ex.blocks) : esc(ex.en);
      h += '<div class="ex-row"><div class="ex-en"><span class="ex-text" data-ex="' + i + '">' + enHtml + '</span>' +
        '<button class="speaker-btn small" data-act="speak-story-ex" data-i="' + i + '" aria-label="예문 듣기">' + I.speaker + '</button></div>' +
        '<div class="ex-kr">' + esc(ex.kr) + '</div></div>';
    });
    return h + '</div>';
  }
  function storyLinesHTML(lines, l, lec, checks, baseIdx) {
    var n = (lines || []).length;
    var h = '<div class="story-lines">';
    (lines || []).forEach(function (p, i) {
      h += '<p>' + p + '</p>';
      (checks || []).forEach(function (mc, k) {
        var at = (typeof mc.afterLine === 'number') ? mc.afterLine : n - 1;   // afterLine이 없으면 파트 마지막에 붙인다
        if (at === i) h += miniCheckHTML(l, lec, baseIdx + k);
      });
    });
    (checks || []).forEach(function (mc, k) {
      if (typeof mc.afterLine === 'number' && mc.afterLine >= n) h += miniCheckHTML(l, lec, baseIdx + k);
    });
    return h + '</div>';
  }
  // 상단 일러스트: 웹앱에는 주차별 story-X-Y.png가 있고, 미니앱처럼 파일이 없으면 주차 썸네일로 대체한다.
  function lessonImgHTML(l) {
    var fb = 'assets/img/w' + (l.weekId || l.week || 1) + '.jpg';
    return '<div class="story-img"><img src="' + l.img + '" alt="" onerror="this.onerror=null;this.src=&quot;' + fb + '&quot;"></div>';
  }
  function storyStepHTML(l, lec) {
    var checks = allMiniChecks(l);
    var hasAudio = !!storyAudioSrc(lec);
    var h = '<h3 class="h-step">1. 오늘의 이야기</h3>' + lessonImgHTML(l);
    if (l.story.sections && l.story.sections.length) {
      var base = 0;
      l.story.sections.forEach(function (sec) {
        var secChecks = sec.miniCheck ? [sec.miniCheck].concat(sec.miniChecks || []) : (sec.miniChecks || []);
        h += '<div class="story-part"><div class="sp-head">' +
          '<span class="sp-badge">파트 ' + esc(sec.part || '') + '</span>' +
          '<span class="sp-title">' + esc(sec.title || '') + '</span></div>' +
          storyLinesHTML(sec.lines, l, lec, secChecks, base) + '</div>';
        base += secChecks.length;
      });
    } else {
      h += storyLinesHTML(l.story.lines, l, lec, checks, 0);
    }
    var psg = lessonPassage(l);
    if (psg) h += passageBoxHTML(psg, { lesson: l, id: 'lessonPassage' });
    h += (l.story.tip ? '<div class="story-tip"><span class="tip-ic">💡</span><span>' + l.story.tip + '</span></div>' : '') +
      visualBlockHTML(l);
    if (l.story.analysis && l.story.analysis.length) {
      h += '<div class="analysis-block"><div class="ab-head">문장 분석</div>';
      l.story.analysis.forEach(function (a) {
        h += '<div class="analysis-row"><div class="ab-en"><span>' + esc(a.en) + '</span>' +
          '<button class="speaker-btn small" data-act="speak-analysis" data-text="' + esc(a.en) + '" aria-label="문장 듣기">' + I.speaker + '</button></div>' +
          '<div class="ab-parts">' + a.parts.map(function (p) { return '<span class="part-chip' + (p.role ? ' ' + esc(p.role) : '') + '"><b>' + esc(p.label) + '</b> ' + esc(p.val) + '</span>'; }).join('') + '</div></div>';
      });
      h += '</div>';
    }
    h += examplesHTML(l);
    h += speakingHTML(l, lec);
    if (hasAudio) {
      h += '<div class="audio-card">' +
        '<button class="audio-play' + (lec.audioPlaying ? ' playing' : '') + '" id="audioPlay" data-act="audio-toggle" aria-label="재생">' +
        '<span class="i-play">' + I.play + '</span><span class="i-pause">' + I.pause + '</span></button>' +
        '<div class="audio-track" id="audioTrack" data-act="audio-seek"><span class="rail"></span><span class="fill" id="audioFill"></span><span class="knob" id="audioKnob"></span></div>' +
        '<span class="audio-time" id="audioTime">0:00 / ' + fmtTime(l.story.sec) + '</span>' +
        '<button class="audio-speed" id="audioSpeed" data-act="audio-speed">' + fmtSpeed(lec.audioRate) + '</button>' +
        '</div>';
    } else {
      // 음성 파일이 아직 없는 강: 재생 버튼 대신 '준비 중' 안내만 보여 준다
      h += '<div class="audio-card prep"><span class="ac-prep-ic">🎧</span>' +
        '<span class="ac-prep-t">강의 음성 <b>준비 중</b></span>' +
        '<span class="ac-prep-d">이 강의 음성은 아직 없어요. 아래 글을 읽고 다음으로 넘어가면 돼요.</span></div>';
    }
    return h;
  }

  function wordsStepHTML(l, lec) {
    var deck = deckWords(l);
    var idx = lec.wordIdx;
    if (idx >= deck.length) idx = 0;
    var w = deck[idx];
    var nNew = (l.words || []).length, nRev = (l.reviewWords || []).length;
    var sub = nRev ? ('새 단어 ' + nNew + '개 + 복습 단어 ' + nRev + '개 = ' + deck.length + '개를 익혀요.') : ('오늘 배울 주요 단어 ' + nNew + '개를 익혀요.');
    return '<div class="words-head"><h3 class="h-step">2. 오늘의 단어</h3>' +
      '<p class="h-sub">' + sub + '</p></div>' +
      '<div class="words-back-row"><button class="btn outline small story-back-btn" data-act="story-back">← 오늘의 이야기로 돌아가기</button></div>' +
      '<div class="flash-wrap">' +
      '<button class="flash-nav prev" data-act="word-prev" aria-label="이전 단어"' + (idx === 0 ? ' disabled' : '') + '>' + I.chevL + '</button>' +
      '<div class="flashcard ' + (lec.wordAnim === 'l' ? 'slide-l' : lec.wordAnim === 'r' ? 'slide-r' : '') + (w.isReview ? ' is-review' : '') + '">' +
      (w.isReview ? '<span class="fc-badge">🔁 복습' + (w.fromLesson ? ' · ' + lessonLabel(w.fromLesson) : '') + '</span>' : '') +
      '<div class="fc-word-row"><span class="fc-word">' + esc(w.en) + '</span><button class="speaker-btn" data-act="speak-word" aria-label="발음 듣기">' + I.speaker + '</button></div>' +
      '<div class="fc-ipa">' + esc(w.ipa) + '</div>' +
      '<div class="fc-kr">' + esc(w.kr) + '</div>' +
      (w.emoji ? '<div class="fc-emoji">' + esc(w.emoji) + '</div>' : (w.img ? '<img class="fc-img" src="' + w.img + '" alt="">' : '')) +
      '</div>' +
      '<button class="flash-nav next" data-act="word-next" aria-label="다음 단어"' + (idx === deck.length - 1 ? ' disabled' : '') + '>' + I.chevR + '</button>' +
      '</div>' +
      '<div class="card-counter">' + (idx + 1) + ' / ' + deck.length + '</div>' +
      '<div class="dot-row">' + deck.map(function (_, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="example-card"><div class="lbl-row"><div class="lbl">예문 보기</div>' +
      '<button class="speaker-btn small" data-act="speak-example" aria-label="예문 듣기">' + I.speaker + '</button></div>' +
      '<div class="en">' + highlightExample(w.ex, w.en) + '</div>' +
      '<div class="kr">' + esc(w.exKr) + '</div></div>';
  }

  function batchResultHeroHTML(title, score, total, desc) {
    var pct = total ? Math.round(score / total * 100) : 0;
    var allOk = total > 0 && score === total;
    var cls = allOk ? ' good' : (pct < 60 ? ' low' : '');
    return '<div class="result-hero batch-hero">' +
      '<div class="score-ring' + cls + '"><span class="pct">' + pct + '%</span><span class="raw">' + score + ' / ' + total + '</span></div>' +
      '<h1 class="result-title">' + esc(title) + '</h1>' +
      '<p class="result-desc">' + desc + '</p>' +
      '<div class="batch-stat-row"><span class="bs ok">✓ 정답 ' + score + '</span><span class="bs no">✗ 오답 ' + (total - score) + '</span></div>' +
      '</div>';
  }

  function wordTestStepHTML(l, lec) {
    if (!lec.wordTestList) lec.wordTestList = buildWordTest(l);
    if (!lec.wordTestAns || lec.wordTestAns.length !== lec.wordTestList.length) {
      lec.wordTestAns = lec.wordTestList.map(function () { return null; });
      lec.wordTestResults = []; lec.wordTestScore = 0; lec.wordTestGraded = false;
    }
    var list = lec.wordTestList, total = list.length;
    var letters = optLetters();
    var ans = lec.wordTestAns;
    var graded = !!lec.wordTestGraded;
    var res = lec.wordTestResults || [];
    var h;

    if (graded) {
      h = '<h3 class="h-step">2. 오늘의 단어</h3>' +
        '<div class="tag-chip">단어시험 채점 결과 &nbsp;|&nbsp; ' + total + '문제</div>' +
        batchResultHeroHTML('단어시험 결과', lec.wordTestScore, total, "틀린 단어는 오답 노트와 단어 카드에서 한 번 더 확인해 봐요.");
      h += '<div class="batch-list" id="wordTestResultList">';
      list.forEach(function (q, qi) {
        var ok = !!res[qi];
        var chosen = ans[qi];
        h += '<div class="q-card ' + (ok ? 'is-correct' : 'is-wrong') + '" data-q="' + qi + '" id="wtQ' + qi + '">' +
          '<div class="q-card-head"><span class="q-no">Q' + (qi + 1) + '</span>' +
          (q.isReview ? '<span class="q-badge review">🔁 ' + (q.fromLesson ? lessonLabel(q.fromLesson) : '이전 강') + ' 복습</span>' : '') +
          '<span class="q-tag">단어</span>' +
          '<span class="q-mark ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ 정답' : '✗ 오답') + '</span></div>' +
          '<div class="wt-word-line"><span class="wt-en">' + esc(q.en) + '</span>' +
          '<button class="speaker-btn small" data-act="wt-speak" data-q="' + qi + '" aria-label="발음 듣기">' + I.speaker + '</button>' +
          (q.ipa ? '<span class="wt-ipa">' + esc(q.ipa) + '</span>' : '') + '</div>' +
          '<div class="quiz-options">';
        q.options.forEach(function (opt, oi) {
          var cls = 'opt';
          if (oi === q.answer) cls += ' correct';
          else if (oi === chosen) cls += ' wrong';
          h += '<button class="' + cls + '" disabled><span class="letter">' + letters[oi] + '</span><span class="txt">' + esc(opt) + '</span><span class="radio"><i></i></span></button>';
        });
        h += '</div>' +
          '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><span class="fb-icon">' + (ok ? I.check : I.x) + '</span><div>' +
          '<div class="fb-t">' + (ok ? '정답이에요!' : '아쉬워요!') + '</div>' +
          '<div class="fb-d">' + (ok
            ? "'" + esc(q.en) + "'는 '" + esc(q.kr) + "'라는 뜻이에요."
            : "정답은 " + letters[q.answer] + " '" + esc(q.kr) + "'예요. '" + esc(q.en) + "'는 '" + esc(q.kr) + "'라는 뜻이에요.") + '</div></div></div>' +
          '</div>';
      });
      h += '</div>';
      return h;
    }

    h = '<h3 class="h-step">2. 오늘의 단어</h3>' +
      '<div class="tag-chip">단어시험 &nbsp;|&nbsp; ' + total + '문제</div>' +
      '<p class="batch-intro">모든 문제의 답을 고른 뒤 아래 <b>채점하기</b>를 눌러요. 고른 답은 다시 바꿀 수 있어요.</p>' +
      '<div class="batch-list" id="wordTestList">';
    list.forEach(function (q, qi) {
      var sel = ans[qi];
      var picked = sel !== null && sel !== undefined;
      h += '<div class="q-card" data-q="' + qi + '" id="wtQ' + qi + '">' +
        '<div class="q-card-head"><span class="q-no">Q' + (qi + 1) + '</span>' +
        (q.isReview ? '<span class="q-badge review">🔁 ' + (q.fromLesson ? lessonLabel(q.fromLesson) : '이전 강') + ' 복습</span>' : '') +
        '<span class="q-pick ' + (picked ? 'on' : '') + '">' + (picked ? '✓ 선택 완료' : '답을 골라요') + '</span></div>' +
        '<div class="wt-word-line"><span class="wt-en">' + esc(q.en) + '</span>' +
        '<button class="speaker-btn small" data-act="wt-speak" data-q="' + qi + '" aria-label="발음 듣기">' + I.speaker + '</button>' +
        (q.ipa ? '<span class="wt-ipa">' + esc(q.ipa) + '</span>' : '') + '</div>' +
        '<div class="quiz-options">';
      q.options.forEach(function (opt, oi) {
        var on = sel === oi;
        h += '<button class="opt' + (on ? ' selected' : '') + '" data-act="wt-opt" data-q="' + qi + '" data-i="' + oi + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="letter">' + letters[oi] + '</span><span class="txt">' + esc(opt) + '</span><span class="radio"><i></i></span></button>';
      });
      h += '</div></div>';
    });
    h += '</div>';
    return h;
  }

  function practiceCardHTML(l, lec, i) {
    var p = l.practice[i];
    var type = p.type || 'order';
    var a = lec.pracAns && lec.pracAns[i];
    var graded = !!lec.pracGraded;
    var ok = graded && !!(lec.pracResults && lec.pracResults[i]);
    var letters = optLetters();
    var h = '<div class="q-card' + (graded ? (ok ? ' is-correct' : ' is-wrong') : '') + '" data-q="' + i + '" id="pQ' + i + '">' +
      '<div class="q-card-head"><span class="q-no">Q' + (i + 1) + '</span>' +
      (type === 'reviewPrev' ? '<span class="q-badge review">🔁 ' + (p.fromLesson ? lessonLabel(p.fromLesson) : '이전 강') + ' 복습</span>' : '') +
      (type === 'replaceNoun' ? '<span class="q-badge review">✏️ 밑줄 친 명사 → 대명사</span>' : '') +
      (graded
        ? '<span class="q-tag">' + esc(p.reviewTag || l.quizTag || '연습') + '</span><span class="q-mark ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ 정답' : '✗ 오답') + '</span>'
        : '<span class="q-pick ' + (pracAnswered(p, a) ? 'on' : '') + '">' + (pracAnswered(p, a) ? '✓ 답 완료' : '답을 골라요') + '</span>') +
      '</div>';

    h += passageChipHTML(l, p);
    if (p.passage) h += passageBoxHTML(p.passage, { inline: true });

    if (type === 'order') {
      var placed = (a && a.placed) || [];
      var built = placed.map(function (k) { return p.tokens[k]; }).join(' ');
      h += '<p class="prompt">' + esc(p.q) + '<span class="kr-hint">뜻: ' + esc(p.kr) + '</span></p>' +
        '<div class="sentence-box' + (placed.length ? '' : ' empty') + '">' + (placed.length ? esc(built) : '아래 단어를 순서대로 눌러 보세요') + '</div>';
      if (placed.length) {
        h += '<div class="slots">' + placed.map(function (bi, pos) {
          return '<button class="slot-chip' + (graded ? (ok ? ' ok' : ' no') : '') + '" data-act="p-built" data-q="' + i + '" data-pos="' + pos + '"' + (graded ? ' disabled' : '') + '>' + esc(p.tokens[bi]) + '</button>';
        }).join('') + '</div>';
      } else {
        h += '<div class="slots"><span class="placeholder-line">— 탭해서 단어를 고르세요 —</span></div>';
      }
      if (!graded) {
        var bank = (lec.bankOrderAll && lec.bankOrderAll[i]) || [];
        h += '<div class="bank">' + bank.map(function (bi) {
          var used = placed.indexOf(bi) !== -1;
          return '<button class="bank-chip' + (used ? ' used' : '') + '" data-act="p-token" data-q="' + i + '" data-i="' + bi + '">' + esc(p.tokens[bi]) + '</button>';
        }).join('') + '</div>';
      }
      if (graded) {
        h += '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><span class="fb-icon">' + (ok ? I.check : I.x) + '</span><div>' +
          '<div class="fb-t">' + (ok ? '정답이에요!' : '아쉬워요!') + '</div>' +
          '<div class="fb-d">' + (ok ? '' : "정답은 '" + esc(p.tokens.join(' ')) + "'이에요. ") + esc(p.explain || '') + '</div></div></div>';
      }
      return h + '</div>';
    }

    if (type === 'sort') {
      var items = p.items || [], groups = p.groups || [];
      var assign = (a && a.assign) || [];
      h += '<p class="prompt">' + esc(p.q) + '</p><div class="sort-list">';
      items.forEach(function (it, j) {
        var sel = (assign[j] !== null && assign[j] !== undefined) ? assign[j] : null;
        var itemOk = sel === it.g;
        h += '<div class="sort-row' + (graded ? (itemOk ? ' ok' : ' no') : '') + '">' +
          '<div class="sort-item-text">' + esc(it.t) + (graded ? (itemOk ? ' <span class="sr-mark ok">✓</span>' : ' <span class="sr-mark no">✗</span>') : '') + '</div>' +
          '<div class="sort-picks">';
        groups.forEach(function (g, gi) {
          var cls = 'sort-pick';
          if (graded) {
            if (gi === it.g) cls += ' correct';
            else if (gi === sel) cls += ' wrong';
          } else if (sel === gi) cls += ' selected';
          h += '<button class="' + cls + '" data-act="p-sort-pick" data-q="' + i + '" data-item="' + j + '" data-g="' + gi + '"' + (graded ? ' disabled' : '') + ' aria-pressed="' + (sel === gi ? 'true' : 'false') + '">' + esc(g) + '</button>';
        });
        h += '</div></div>';
      });
      h += '</div>';
      if (graded) {
        h += '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><span class="fb-icon">' + (ok ? I.check : I.x) + '</span><div>' +
          '<div class="fb-t">' + (ok ? '정답이에요!' : '아쉬워요!') + '</div>' +
          '<div class="fb-d">' + esc(p.explain || '') + '</div></div></div>';
      }
      return h + '</div>';
    }

    var chosen = a ? a.chosen : null;
    var sentenceHtml = esc(p.sentence || '');
    if (type === 'replaceNoun' && p.noun) {
      var nounEsc = esc(p.noun);
      try { sentenceHtml = sentenceHtml.replace(new RegExp(escRe(nounEsc) + '(?![A-Za-z])'), '<u>' + nounEsc + '</u>'); } catch (e) {}
    }
    if (type === 'blank' || type === 'replaceNoun' || type === 'reviewPrev') {
      if (sentenceHtml.indexOf('___') !== -1) {
        var fill = (chosen !== null && chosen !== undefined) ? esc(p.options[chosen]) : '___';
        var bcls = 'blank-slot' + (graded ? (ok ? ' good' : ' bad') : '');
        sentenceHtml = sentenceHtml.replace('___', '<span class="' + bcls + '">' + fill + '</span>');
      }
    }
    h += '<p class="prompt">' + esc(p.q) + '</p>' +
      (sentenceHtml ? '<div class="sentence-box"><span>' + sentenceHtml + '</span></div>' : '') +
      '<div class="quiz-options">';
    p.options.forEach(function (opt, oi) {
      var cls = 'opt';
      if (graded) {
        if (oi === p.answer) cls += ' correct';
        else if (oi === chosen) cls += ' wrong';
      } else if (chosen === oi) cls += ' selected';
      h += '<button class="' + cls + '" data-act="p-opt" data-q="' + i + '" data-i="' + oi + '"' + (graded ? ' disabled' : '') + ' aria-pressed="' + (chosen === oi ? 'true' : 'false') + '">' +
        '<span class="letter">' + letters[oi] + '</span><span class="txt">' + esc(opt) + '</span><span class="radio"><i></i></span></button>';
    });
    h += '</div>';
    if (graded) {
      h += '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><span class="fb-icon">' + (ok ? I.check : I.x) + '</span><div>' +
        '<div class="fb-t">' + (ok ? '정답이에요!' : '아쉬워요!') + '</div>' +
        '<div class="fb-d">' + (ok ? '' : '정답은 ' + letters[p.answer] + " '" + esc(p.options[p.answer]) + "'이에요. ") + esc(p.explain || '') + '</div></div></div>';
    }
    return h + '</div>';
  }

  function practiceBatchHTML(l, lec) {
    var n = practiceCount(l);
    if (!lec.pracAns || lec.pracAns.length !== n) enterPractice();
    var graded = !!lec.pracGraded;
    var pTitle = practiceTitle(l);
    var h = '<h3 class="h-step">3. ' + esc(pTitle) + '</h3>' +
      '<div class="tag-chip">' + esc(pTitle) + ' &nbsp;|&nbsp; ' + n + '문제</div>';
    if (graded) {
      h += batchResultHeroHTML('연습 문제 결과', lec.pracScore, n, "틀린 문제는 오답 노트에서 다시 풀어 볼 수 있어요.");
    } else {
      h += '<p class="batch-intro">모든 문제의 답을 고른 뒤 아래 <b>채점하기</b>를 눌러요. 고른 답과 배열은 다시 바꿀 수 있어요.</p>';
    }
    h += '<div class="batch-list" id="practiceList">';
    for (var i = 0; i < n; i++) h += practiceCardHTML(l, lec, i);
    h += '</div>';
    return h;
  }

  function lectureDockHTML(l, lec) {
    var btn;
    var qs = quizStepIndex(l);
    if (lec.step === 0) {
      // 오늘의 이야기: 재생 버튼만 보이고, 끝까지 들으면 '다음'이 더해진다 (음성이 없는 강은 '다음'만)
      if (!storyAudioSrc(lec)) {
        return '<div class="cta-dock"><button class="btn primary" data-act="lecture-next">다음 <span class="arrow">→</span></button></div>';
      }
      var playBtn = '<button class="btn ' + (lec.storyFinished ? 'outline' : 'primary') + '" id="dockPlay" data-act="audio-toggle">' +
        (lec.audioPlaying ? '일시정지 ⏸' : '강의 재생하기 ▶') + '</button>';
      if (lec.storyFinished) {
        btn = '<div class="cta-row">' + playBtn +
          '<button class="btn primary" data-act="lecture-next">다음 <span class="arrow">→</span></button></div>';
      } else {
        btn = playBtn;
      }
    } else if (lec.step === 1) {
      var deckN = deckWords(l).length;
      if (lec.wordIdx >= deckN - 1) btn = '<button class="btn primary" data-act="lecture-next">단어 시험 보기 <span class="arrow">›</span></button>';
      else btn = '<button class="btn primary" data-act="word-next">다음 단어 <span class="arrow">›</span></button>';
    } else if (lec.step === 2) {
      if (lec.wordTestGraded) {
        return '<div class="cta-dock"><div class="cta-row">' +
          '<button class="btn outline" data-act="wt-retry">다시 풀기</button>' +
          '<button class="btn primary" data-act="lecture-next">연습 문제로 <span class="arrow">›</span></button></div></div>';
      }
      var nWt = (lec.wordTestList || []).length;
      var doneWt = 0;
      (lec.wordTestAns || []).forEach(function (a) { if (a !== null && a !== undefined) doneWt++; });
      if (nWt > 0 && doneWt >= nWt) btn = '<button class="btn primary" data-act="wt-grade">채점하기 <span class="arrow">›</span></button>';
      else btn = '<div class="cta-hint">' + doneWt + ' / ' + nWt + ' 문제 선택 · 아직 ' + (nWt - doneWt) + '문제 남았어요</div><button class="btn primary" disabled>채점하기</button>';
    } else if (lec.step >= 3 && lec.step < qs) {
      if (lec.pracGraded) {
        return '<div class="cta-dock"><div class="cta-row">' +
          '<button class="btn outline" data-act="p-retry">다시 풀기</button>' +
          '<button class="btn primary" data-act="lecture-next">오늘의 퀴즈로 <span class="arrow">›</span></button></div></div>';
      }
      var nP = practiceCount(l), doneP = 0;
      for (var i = 0; i < nP; i++) if (pracAnswered(l.practice[i], lec.pracAns && lec.pracAns[i])) doneP++;
      if (nP > 0 && doneP >= nP) btn = '<button class="btn primary" data-act="p-grade">채점하기 <span class="arrow">›</span></button>';
      else btn = '<div class="cta-hint">' + doneP + ' / ' + nP + ' 문제 완료 · 아직 ' + (nP - doneP) + '문제 남았어요</div><button class="btn primary" disabled>채점하기</button>';
    } else {
      var q = l.quiz[lec.quizIdx]; var qt = quizType(q);
      if (!lec.quizLocked) btn = '<button class="btn primary" disabled>' + (qt === 'arrange' ? '단어를 순서대로 눌러 주세요' : '보기를 선택해 주세요') + '</button>';
      else if (lec.quizList && lec.quizPos < lec.quizList.length - 1) btn = '<button class="btn primary" data-act="q-next">다음 문제 <span class="arrow">›</span></button>';
      else btn = '<button class="btn primary" data-act="q-next">결과 보기 <span class="arrow">›</span></button>';
    }
    return '<div class="cta-dock">' + btn + '</div>';
  }

  function quizStepHTML(l, lec) {
    var qi = lec.quizIdx;
    var q = l.quiz[qi];
    var type = quizType(q);
    var letters = optLetters();
    var locked = lec.quizLocked;
    var chosen = lec.quizChosen;
    var correct;
    if (type === 'arrange') {
      correct = locked && lec.quizPlaced.length === q.tokens.length && lec.quizPlaced.every(function (v, i) { return v === i; });
    } else {
      correct = locked && chosen === q.answer;
    }
    var totalRun = (lec.quizList && lec.quizList.length) ? lec.quizList.length : l.quiz.length;
    var posRun = (lec.quizList && lec.quizList.length) ? lec.quizPos + 1 : qi + 1;
    var tagLabel = lec.quizRetry ? '틀린 문제 다시 풀기' : esc(l.quizTag);

    var h = '<h3 class="h-step">4. 퀴즈로 확인하기</h3>' +
      '<div class="tag-chip">' + tagLabel + ' &nbsp;|&nbsp; ' + posRun + ' / ' + totalRun + '</div>' +
      '<div class="quiz-progress-dots">' + l.quiz.map(function (_, i) {
        var r = lec.quizResults[i];
        var cls = r ? (r.correct ? 'on' : 'miss') : (i === qi ? 'on' : '');
        return '<i class="' + cls + '"></i>';
      }).join('') + '</div>' +
      '<p class="prompt">' + esc(q.q) + '</p>';

    h += passageChipHTML(l, q);
    if (q.passage) h += passageBoxHTML(q.passage, { inline: true });

    if (type === 'arrange') {
      var built = lec.quizPlaced.map(function (bi) { return q.tokens[bi]; }).join(' ');
      h += '<div class="sentence-box' + (lec.quizPlaced.length ? '' : ' empty') + '">' + (lec.quizPlaced.length ? esc(built) : '아래 단어를 순서대로 눌러 보세요') + '</div>';
      if (lec.quizPlaced.length) {
        h += '<div class="slots">' + lec.quizPlaced.map(function (bi, pos) {
          return '<button class="slot-chip" data-act="q-placed" data-pos="' + pos + '"' + (locked ? ' disabled' : '') + '>' + esc(q.tokens[bi]) + '</button>';
        }).join('') + '</div>';
      } else {
        h += '<div class="slots"><span class="placeholder-line">— 탭해서 단어를 고르세요 —</span></div>';
      }
      if (!locked) {
        h += '<div class="bank">' + (lec.quizBankOrder || []).map(function (bi) {
          var used = lec.quizPlaced.indexOf(bi) !== -1;
          return '<button class="bank-chip' + (used ? ' used' : '') + '" data-act="q-token" data-i="' + bi + '">' + esc(q.tokens[bi]) + '</button>';
        }).join('') + '</div>';
      }
      if (q.kr) h += '<p class="prompt" style="font-size:14px;font-weight:600;color:var(--muted);margin-top:12px">뜻: ' + esc(q.kr) + '</p>';
    } else if (type === 'blank') {
      var fill = (chosen !== null && chosen !== undefined) ? esc(q.options[chosen]) : '___';
      var bcls = locked ? (correct ? 'blank-slot good' : 'blank-slot bad') : 'blank-slot';
      var sent = esc(q.sentence).replace('___', '<span class="' + bcls + '">' + fill + '</span>');
      h += '<div class="sentence-box"><span>' + sent + '</span></div>' +
        '<div class="quiz-options">';
      q.options.forEach(function (opt, i) {
        var cls = 'opt';
        if (locked) {
          if (i === q.answer) cls += ' correct';
          else if (i === chosen) cls += ' wrong';
        }
        h += '<button class="' + cls + '" data-act="q-opt" data-i="' + i + '"' + (locked ? ' disabled' : '') + '>' +
          '<span class="letter">' + letters[i] + '</span><span class="txt">' + esc(opt) + '</span><span class="radio"><i></i></span></button>';
      });
      h += '</div>';
    } else {
      var mcSent = quizSentenceHTML(q);
      h += (mcSent ? '<div class="sentence-box"><span>' + mcSent + '</span></div>' : '') +
        '<div class="quiz-options">';
      q.options.forEach(function (opt, i) {
        var cls = 'opt';
        if (locked) {
          if (i === q.answer) cls += ' correct';
          else if (i === chosen) cls += ' wrong';
        }
        h += '<button class="' + cls + '" data-act="q-opt" data-i="' + i + '"' + (locked ? ' disabled' : '') + '>' +
          '<span class="letter">' + letters[i] + '</span><span class="txt">' + esc(opt) + '</span><span class="radio"><i></i></span></button>';
      });
      h += '</div>';
    }

    if (locked) {
      if (correct) {
        h += '<div class="feedback good"><span class="fb-icon">' + I.check + '</span><div><div class="fb-t">정답이에요!</div><div class="fb-d">' + esc(q.explain) + '</div></div></div>';
      } else if (type === 'arrange') {
        h += '<div class="feedback bad"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아쉬워요!</div><div class="fb-d">정답은 \'' + esc(q.tokens.join(' ')) + '\'이에요. ' + esc(q.explain) + '</div></div></div>';
      } else {
        h += '<div class="feedback bad"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아쉬워요!</div><div class="fb-d">정답은 ' + letters[q.answer] + ' \'' + esc(q.options[q.answer]) + '\'이에요. ' + esc(q.explain) + '</div></div></div>';
      }
    }
    return h;
  }

  function viewLecture() {
    var lec = state.lec;
    if (!lec) { setRoute('home'); return viewHome(); }
    var l = lec.lesson;
    var qs = quizStepIndex(l);
    var body;
    if (lec.step === 0) body = storyStepHTML(l, lec);
    else if (lec.step === 1) body = wordsStepHTML(l, lec);
    else if (lec.step === 2) body = wordTestStepHTML(l, lec);
    else if (lec.step < qs) body = practiceBatchHTML(l, lec);
    else body = quizStepHTML(l, lec);

    return '<div class="screen lecture-screen anim-in">' +
      '<div class="lec-header">' +
      '<div class="lec-head-left">' +
      '<button class="icon-btn" data-act="lecture-close" aria-label="닫기">' + I.x + '</button>' +
      (lec.step === 1 ? '<button class="btn outline small story-back-btn header-story-back" data-act="story-back" aria-label="오늘의 이야기로 돌아가기"><span class="hsb-full">← 오늘의 이야기로 돌아가기</span><span class="hsb-short">← 이야기로</span></button>' : '') +
      '</div>' +
      '<div class="lec-title"><div class="w">' + l.weekId + '주차 ' + l.no + '강</div><div class="t">' + l.title + '</div></div>' +
      '<div class="lec-head-right">' +
      '<button class="icon-btn tutor-btn" data-act="tutor-open" aria-label="영어·수학 질문">🤖</button>' +
      '<button class="icon-btn" data-act="lecture-menu" aria-label="메뉴">' + I.menu + '</button>' +
      '</div>' +
      '</div>' +
      stepsBarHTML(lec.step, practiceCount(l)) +
      '<div class="lec-body">' + body + '</div>' +
      lectureDockHTML(l, lec) +
      '</div>';
  }

  function viewDone() {
    var d = state.doneInfo;
    if (!d) { setRoute('home'); return viewHome(); }
    var l = LESSONS[d.lessonId];
    var pct = Math.round(d.score / d.total * 100);
    var nextL = nextLessonAfter(l);
    var pTitle = practiceTitle(l);
    var colors = ['#F5B93F', '#7FB3F0', '#E88C8C', '#8CD9A8', '#C5A8F0', '#FFD86B', '#59B6E8'];
    var conf = '';
    for (var i = 0; i < 22; i++) {
      var left = 4 + ((i * 37) % 92);
      var w = 6 + (i % 3) * 2, hh = 8 + (i % 4) * 2;
      var delay = ((i * 13) % 20) / 10;
      var dur = 2.4 + ((i * 7) % 10) / 10;
      var dx = ((i % 5) - 2) * 18;
      var rot = 180 + (i % 4) * 120;
      conf += '<i style="left:' + left + '%;width:' + w + 'px;height:' + hh + 'px;background:' + colors[i % colors.length] + ';--dx:' + dx + 'px;--rot:' + rot + 'deg;animation-delay:' + delay + 's;animation-duration:' + dur + 's"></i>';
    }
    return '<div class="screen done-screen anim-in">' +
      '<div class="confetti">' + conf + '</div>' +
      '<div class="done-hero">' +
      '<div class="trophy-ring"><span class="emoji">🏆</span></div>' +
      '<h1 class="done-title">' + l.no + '강 완료!</h1>' +
      '<p class="done-sub">수고했어요! 🎉</p>' +
      '</div>' +
      '<div class="checklist">' +
      '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">강의 학습 완료</span></div>' +
      (d.wordTotal ? '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">단어시험</span><span class="v">' + d.wordScore + ' / ' + d.wordTotal + '</span></div>' : '') +
      '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">퀴즈 정답률</span><span class="v">' + pct + '% (' + d.score + ' / ' + d.total + ')</span></div>' +
      '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">' + esc(pTitle) + ' 완료</span></div>' +
      '</div>' +
      (l.weekMission ? '<div class="week-mission-card"><div class="wm-head">' + l.weekId + '주차 완료 미션</div>' +
        l.weekMission.map(function (m) { return '<div class="wm-row"><span class="check-dot">' + I.check + '</span><span>' + esc(m) + '</span></div>'; }).join('') +
        (l.nextTeaser ? '<div class="wm-next">' + esc(l.nextTeaser) + '</div>' : '') + '</div>' : '') +
      '<div class="reward-row"><div class="xp-hex">XP</div><div class="reward-txt">' +
      '<div class="l">획득한 보상</div><div class="v">+ ' + d.gained + ' XP</div>' +
      (d.firstTime ? '' : '<div class="note">이미 완료한 강의라 보상은 처음 한 번만 받아요</div>') +
      '</div></div>' +
      '<div class="done-actions">' +
      (nextL ? '<button class="btn primary" data-act="next-lesson" data-id="' + nextL.id + '">다음 강의로 진행하기 <span class="arrow">→</span></button>'
        : '<button class="btn primary" data-act="go-home">홈으로 가기 <span class="arrow">→</span></button>') +
      '<button class="btn outline" data-act="to-lectures">강의 목록으로 이동</button>' +
      '</div>' +
      '</div>';
  }

  function wrongExplainHTML(it) {
    if (it.type === 'arrange') {
      return '<div class="wrong-card">' +
        '<div class="tagline">' + wrongTagsHTML(it) + '</div>' +
        '<div class="q">' + esc(it.q) + '</div>' +
        '<div class="sent">' + esc(it.answerText || '') + '</div>' +
        '<div class="ans"><span class="bad">내가 만든 문장: ' + esc(it.chosenText || '끝까지 만들지 못했어요') + '</span>' +
        '<span class="good">정답: ' + esc(it.answerText || '') + '</span></div>' +
        '<div class="exp">' + esc(it.explain) + '</div>' + relatedWordsHTML(it) + '</div>';
    }
    var letters = optLetters();
    var sent = it.sentence || '';
    if (/(주어|동사|목적어)/.test(it.q || '') && !/대명사|밑줄 친 말|글자/.test(it.q || '')) sent = sent.replace(/<\/?u>/gi, '');
    var chosenTxt = (it.chosen !== undefined && it.chosen >= 0 && it.options) ? (letters[it.chosen] + ' ' + it.options[it.chosen]) : '고르지 못했어요';
    var ansTxt = (it.options && it.answer !== undefined) ? (letters[it.answer] + ' ' + it.options[it.answer]) : '';
    return '<div class="wrong-card">' +
      '<div class="tagline">' + wrongTagsHTML(it) + '</div>' +
      '<div class="q">' + esc(it.q) + '</div>' +
      (sent ? '<div class="sent">' + sent + '</div>' : '') +
      '<div class="ans"><span class="bad">내가 고른 답: ' + esc(chosenTxt) + '</span>' +
      '<span class="good">정답: ' + esc(ansTxt) + '</span></div>' +
      '<div class="exp">' + esc(it.explain) + '</div>' + relatedWordsHTML(it) + '</div>';
  }

  function viewResult() {
    var info = state.quizInfo;
    if (!info) { setRoute('home'); return viewHome(); }
    var l = LESSONS[info.lessonId];
    var lec = state.lec;
    var mid = info.band === 'mid';
    var h = '<div class="screen result-screen anim-in">' +
      '<div class="sub-header"><button class="icon-btn" data-act="result-close" aria-label="닫기">' + I.x + '</button><h2 style="flex:1">퀴즈 결과</h2></div>' +
      '<div class="page-pad" style="padding-top:4px">' +
      '<div class="result-hero">' +
      '<div class="score-ring ' + (mid ? 'mid' : 'low') + '"><span class="pct">' + info.pct + '%</span><span class="raw">' + info.score + ' / ' + info.total + '</span></div>' +
      '<h1 class="result-title">' + (mid ? '조금만 더! 80% 이상이면 통과예요' : '핵심 개념을 한 번 더 보고 와요') + '</h1>' +
      '<p class="result-desc">' + (mid
        ? '5문제 중 ' + info.score + '개를 맞혔어요. 80% 이상(4~5개)이어야 강의가 완료되고 다음 강의가 열려요. 틀린 문제만 다시 풀어 봐요!'
        : '5문제 중 ' + info.score + '개를 맞혔어요. 60% 미만이면 선생님 설명과 핵심 요약을 다시 본 뒤 도전해요!') + '</p>' +
      '</div>' +
      '<div class="rule-card"><b>통과 기준</b> · 80% 이상(4~5개) 통과 · +100 XP / 60~79%(3개) 틀린 문제 다시 풀기 / 60% 미만(0~2개) 핵심 개념 다시 보기</div>' +
      '<div class="section-title"><span>틀린 문제와 해설</span><span class="more">' + info.wrong.length + '문제</span></div>';
    info.wrong.forEach(function (qi) {
      var q = l.quiz[qi];
      var it = { q: q.q, sentence: q.sentence, type: quizType(q), explain: q.explain, tag: (q.reviewTag || l.quizTag) + ' · ' + (qi + 1) + '번 문제', topic: l.quizTag, reviewTag: q.reviewTag || '', relatedWords: q.relatedWords || [] };
      if (it.type === 'arrange') {
        it.tokens = q.tokens; it.answerText = q.tokens.join(' ');
        it.chosenText = (lec && lec.quizResults[qi] && lec.quizResults[qi].chosenText) || '';
      } else {
        it.options = q.options; it.answer = q.answer;
        it.chosen = (lec && lec.quizResults[qi] && lec.quizResults[qi].chosen !== undefined) ? lec.quizResults[qi].chosen : -1;
      }
      h += wrongExplainHTML(it);
    });
    h += '</div>' +
      '<div class="cta-dock" style="display:flex;flex-direction:column;gap:10px">' +
      (mid ? '<button class="btn primary" data-act="retry-wrong">틀린 문제 다시 풀기</button>'
        : '<button class="btn primary" data-act="review-concept">핵심 개념 다시 보기</button>') +
      '<button class="btn outline" data-act="to-lectures">강의 목록으로 이동</button>' +
      '</div></div>';
    return h;
  }

  function reviewLinesOf(l) {
    var st = (l && l.story) || {};
    if (st.lines && st.lines.length) return st.lines;
    var out = [];
    (st.sections || []).forEach(function (s) { out = out.concat(s.lines || []); });
    return out;
  }

  function viewReview() {
    var lec = state.lec;
    if (!lec) { setRoute('home'); return viewHome(); }
    var l = lec.lesson;
    return '<div class="screen anim-in" style="background:linear-gradient(180deg,#EEF3FB 0%,var(--bg) 16%)">' +
      '<div class="lec-header">' +
      '<button class="icon-btn" data-act="review-back" aria-label="뒤로">' + I.chevL + '</button>' +
      '<div class="lec-title"><div class="w">' + l.weekId + '주차 ' + l.no + '강</div><div class="t">핵심 개념 다시 보기</div></div>' +
      '<span style="width:42px"></span></div>' +
      '<div class="lec-body" style="padding-bottom:130px">' +
      '<h3 class="h-step">' + esc(l.title) + '</h3>' +
      '<p class="h-sub">선생님 설명을 다시 듣고, 핵심 요약을 확인한 뒤 도전해요.</p>' +
      lessonImgHTML(l) +
      '<div class="review-lines">' + reviewLinesOf(l).map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
      (l.story.tip ? '<div class="story-tip"><span class="tip-ic">💡</span><span>' + l.story.tip + '</span></div>' : '') +
      (lessonPassage(l) ? passageBoxHTML(lessonPassage(l), { lesson: l }) : '') +
      '<div class="audio-card" style="margin-top:16px"><button class="audio-play" data-act="review-audio" aria-label="선생님 설명 듣기"><span class="i-play">' + I.play + '</span></button>' +
      '<div style="flex:1;min-width:0;font-size:13.5px;font-weight:700;color:#223247">선생님 설명 다시 듣기</div></div>' +
      '<div class="section-title"><span>핵심 요약</span></div>' +
      '<div class="card summary-card">' + (l.summary || []).map(function (s) { return '<div class="summary-row"><span class="dot">✓</span><span>' + esc(s) + '</span></div>'; }).join('') + '</div>' +
      examplesHTML(l) +
      '</div>' +
      '<div class="cta-dock"><button class="btn primary" data-act="retry-all">다시 도전하기 <span class="arrow">→</span></button></div>' +
      '</div>';
  }

  function viewWrong() {
    var items = wrongItems();
    var h = '<div class="screen anim-in" style="background:linear-gradient(180deg,#EEF3FB 0%,var(--bg) 18%)">' +
      '<div class="sub-header" style="padding-left:8px;padding-right:18px">' +
      '<button class="icon-btn" data-act="back" aria-label="뒤로">' + I.chevL + '</button>' +
      '<h2 style="flex:1">오답 노트</h2>' +
      (items.length ? '<span class="tag-chip" style="margin-top:0">' + items.length + '문제</span>' : '') +
      '</div><div class="page-pad" style="padding-top:6px">';
    if (!items.length) {
      h += '<div class="empty"><div class="art"><img src="assets/img/books.jpg" alt=""></div>' +
        '<div class="t">아직 틀린 문제가 없어요!</div>' +
        '<div class="d">퀴즈를 풀다 틀린 문제는<br>여기에 모여서 다시 복습할 수 있어요.</div>' +
        '<div style="margin-top:18px"><button class="btn primary" data-act="quick" data-q="lectures">강의 보러 가기</button></div>' +
        '</div>';
    } else {
      h += '<p style="font-size:13.5px;color:var(--muted);font-weight:600;margin:2px 4px 14px;line-height:1.5">틀린 문제를 다시 풀고 맞히면 오답 노트에서 사라져요.</p>';
      items.forEach(function (it) {
        var l = LESSONS[it.lessonId] || { no: '', weekId: '' };
        var letters = optLetters();
        var open = !!state.wrongOpen[it.key];
        var rv = state.review[it.key];
        var isArr = it.type === 'arrange';
        var isSort = it.type === 'sort';
        var sent = it.sentence || '';
        if (/(주어|동사|목적어)/.test(it.q || '') && !/대명사|밑줄 친 말|글자/.test(it.q || '')) sent = sent.replace(/<\/?u>/gi, '');
        h += '<div class="wrong-card">' +
          '<div class="tagline"><span class="tg-wrap"><span class="tg">' + l.weekId + '주차 ' + l.no + '강 · ' + esc(it.tag || it.reviewTag || '') + '</span>' +
          (it.topic && it.topic !== it.tag ? '<span class="tg soft">' + esc(it.topic) + '</span>' : '') + '</span>' +
          '<button class="btn ghost small" data-act="wrong-review" data-key="' + it.key + '">' + (open ? '닫기' : '다시 풀기') + '</button></div>' +
          '<div class="q">' + esc(it.q) + '</div>';
        if (isSort) {
          var sGroups = it.groups || [], sItems = it.items || [], sChosen = it.sortAssign || [];
          var mySort = sItems.map(function (x, i) { return x.t + '→' + (sGroups[sChosen[i]] || '?'); }).join(', ');
          var okSort = sItems.map(function (x) { return x.t + '→' + (sGroups[x.g] || '?'); }).join(', ');
          h += '<div class="ans"><span class="bad">내 분류: ' + esc(mySort) + '</span>' +
            '<span class="good">정답: ' + esc(okSort) + '</span></div>' +
            '<div class="exp">' + esc(it.explain) + '</div>' + relatedWordsHTML(it);
          if (open) {
            var srv = state.review[it.key] || { sIdx: 0, sAssign: [], ok: false, bad: false };
            state.review[it.key] = srv;
            if (srv.ok) {
              h += '<div class="feedback good" style="margin-top:10px"><span class="fb-icon">' + I.check + '</span><div><div class="fb-t">정답이에요!</div><div class="fb-d">오답 노트에서 지웠어요.</div></div></div>';
            } else {
              if (srv.bad) h += '<div class="feedback bad" style="margin-top:10px"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아직 아니에요</div><div class="fb-d">처음부터 다시 분류해 보세요.</div></div></div>';
              if (srv.sIdx < sItems.length) {
                h += '<div class="sort-card small"><div class="sort-item">' + esc(sItems[srv.sIdx].t) + '</div></div>' +
                  '<div class="sort-groups">' + sGroups.map(function (g, gi) {
                    return '<button class="sort-group" data-act="wrong-sort-pick" data-key="' + it.key + '" data-g="' + gi + '">' + esc(g) + '</button>';
                  }).join('') + '</div>';
              }
            }
          }
        } else if (isArr) {
          h += '<div class="sent">' + esc(it.answerText || '') + '</div>' +
            '<div class="ans"><span class="bad">내가 만든 문장: ' + esc(it.chosenText || '끝까지 만들지 못했어요') + '</span>' +
            '<span class="good">정답: ' + esc(it.answerText || '') + '</span></div>' +
            '<div class="exp">' + esc(it.explain) + '</div>' + relatedWordsHTML(it);
          if (open) {
            var placed = (rv && rv.placed) ? rv.placed : [];
            var order = shuffleTokens(it.tokens, (it.qIndex + 3) * 31 + 7);
            var built = placed.map(function (bi) { return it.tokens[bi]; }).join(' ');
            var doneOk = rv && rv.ok;
            h += '<div class="sentence-box' + (placed.length ? '' : ' empty') + '" style="margin-top:10px">' + (placed.length ? esc(built) : '단어를 순서대로 눌러 다시 만들어 보세요') + '</div>';
            if (placed.length) {
              h += '<div class="slots">' + placed.map(function (bi, pos) {
                return '<button class="slot-chip" data-act="wrong-arr-placed" data-key="' + it.key + '" data-pos="' + pos + '"' + (doneOk ? ' disabled' : '') + '>' + esc(it.tokens[bi]) + '</button>';
              }).join('') + '</div>';
            }
            if (!doneOk) {
              h += '<div class="bank">' + order.map(function (bi) {
                var used = placed.indexOf(bi) !== -1;
                return '<button class="bank-chip' + (used ? ' used' : '') + '" data-act="wrong-arr-token" data-key="' + it.key + '" data-i="' + bi + '">' + esc(it.tokens[bi]) + '</button>';
              }).join('') + '</div>';
            }
            if (rv && rv.ok) h += '<div class="feedback good" style="margin-top:10px"><span class="fb-icon">' + I.check + '</span><div><div class="fb-t">정답이에요!</div><div class="fb-d">오답 노트에서 지웠어요.</div></div></div>';
            if (rv && rv.bad) h += '<div class="feedback bad" style="margin-top:10px"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아직 아니에요</div><div class="fb-d">단어를 다시 순서대로 놓아 보세요.</div></div></div>';
          }
        } else {
          var chosenTxt = (it.chosen !== undefined && it.chosen >= 0 && it.options) ? (letters[it.chosen] + ' ' + it.options[it.chosen]) : '고르지 못했어요';
          h += (sent ? '<div class="sent">' + sent + '</div>' : '') +
            '<div class="ans"><span class="bad">내가 고른 답: ' + esc(chosenTxt) + '</span>' +
            '<span class="good">정답: ' + letters[it.answer] + ' ' + esc(it.options[it.answer]) + '</span></div>' +
            '<div class="exp">' + esc(it.explain) + '</div>' + relatedWordsHTML(it);
          if (open) {
            h += '<div class="review-opts">';
            it.options.forEach(function (opt, i) {
              var cls = 'opt';
              if (rv) { if (i === it.answer) cls += ' correct'; else if (i === rv.chosen) cls += ' wrong'; }
              h += '<button class="' + cls + '" data-act="wrong-opt" data-key="' + it.key + '" data-i="' + i + '"' + (rv && rv.ok ? ' disabled' : '') + '>' +
                '<span class="letter">' + letters[i] + '</span><span class="txt">' + esc(opt) + '</span></button>';
            });
            h += '</div>';
            if (rv && rv.ok) h += '<div class="feedback good" style="margin-top:10px"><span class="fb-icon">' + I.check + '</span><div><div class="fb-t">정답이에요!</div><div class="fb-d">오답 노트에서 지웠어요.</div></div></div>';
            if (rv && !rv.ok) h += '<div class="feedback bad" style="margin-top:10px"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아직 아니에요</div><div class="fb-d">정답을 다시 생각해 보고 골라 보세요.</div></div></div>';
          }
        }
        h += '</div>';
      });
    }
    h += '</div></div>';
    return h;
  }

  function statsHTML() {
    var xp = getXp(), li = levelInfo(xp);
    var dc = doneCount();
    var scores = [];
    ALL.forEach(function (l) { var r = getQuizRecord(l.id); if (r) scores.push(r.best !== undefined ? r.best : r.score); });
    var avg = scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length / 5 * 100) : 0;
    var badges = computeBadges();
    var earned = badges.filter(function (b) { return b.earned; }).length;
    var wc = wrongCount();

    var h = '<div class="stat-grid">' +
      '<div class="stat hero-stat"><div class="hex-thumb" style="width:52px;height:58px"><img src="assets/img/login-hero.jpg" alt=""></div>' +
      '<div style="flex:1;min-width:0"><div class="k">' + esc(getNickname()) + ' · 나의 레벨</div><div class="v">Lv. ' + li.level + ' <small>' + li.cur + ' / ' + li.max + ' XP</small></div>' +
      '<div class="bar" style="background:rgba(255,255,255,.25)"><i style="width:' + li.pct + '%;background:#fff"></i></div></div></div>' +
      '<div class="stat"><div class="k">완료 강의</div><div class="v">' + dc + ' <small>/ 40강</small></div></div>' +
      '<div class="stat"><div class="k">평균 퀴즈 정답률</div><div class="v">' + avg + '<small>%</small></div></div>' +
      '<div class="stat"><div class="k">오답 노트</div><div class="v">' + wc + ' <small>문제</small></div></div>' +
      '<div class="stat"><div class="k">획득 배지</div><div class="v">' + earned + ' <small>/ ' + badges.length + '개</small></div></div>' +
      '</div>';

    h += '<div class="section-title"><span>주차별 학습 현황</span></div><div class="card" style="padding:8px 16px">';
    WEEKS.forEach(function (w) {
      var c = weekDoneCount(w);
      h += '<div class="week-report-row"><div class="top"><div class="nm"><span>' + w.id + '주차</span>' + w.title + '</div><div class="ct">' + c + ' / ' + w.lessons.length + '강</div></div>' +
        '<div class="bar"><i style="width:' + (c / w.lessons.length * 100) + '%"></i></div></div>';
    });
    h += '</div>';

    var doneLessons = ALL.filter(function (l) { return isDone(l.id); }).sort(function (a, b) { return doneAt(b.id) > doneAt(a.id) ? 1 : -1; });
    h += '<div class="section-title"><span>최근 학습한 강의</span>' + (doneLessons.length ? '' : '') + '</div>';
    if (!doneLessons.length) {
      h += '<div class="card"><div class="empty" style="padding:18px 8px"><div class="t" style="font-size:15px">아직 학습 기록이 없어요</div><div class="d">첫 강의를 시작하면 성장 기록이 여기에 쌓여요.</div></div></div>';
    } else {
      h += '<div class="card" style="padding:6px 16px">';
      doneLessons.slice(0, 6).forEach(function (l) {
        var r = getQuizRecord(l.id);
        h += '<div class="recent-row"><span class="check-dot" style="width:26px;height:26px">' + I.check + '</span>' +
          '<div class="t">' + l.no + '강 ' + l.title + '<small>' + l.weekId + '주차 · ' + l.sub + '</small></div>' +
          (r ? '<span class="score">' + Math.round(r.score / r.total * 100) + '%</span>' : '') + '</div>';
      });
      h += '</div>';
    }
    return h;
  }

  function viewReport() {
    var guardian = state.role === 'guardian';
    if (guardian) {
      return '<div class="screen anim-in" style="background:linear-gradient(180deg,#E9F0FB 0%,var(--bg) 26%)">' +
        '<div class="home-header" style="padding-left:20px"><div class="brand brand-lm">English &amp; Math<br>Adventure World</div>' +
        '<div class="hh-actions">' + syncChipHTML(true) +
        '<button class="icon-btn" data-act="logout" aria-label="로그아웃">' + I.logout + '</button></div></div>' +
        '<div class="pad" style="padding-top:8px"><span class="guardian-chip">' + I.shield + ' 보호자 모드</span>' +
        '<h1 class="page-title" style="font-size:25px;margin-top:10px">학습 리포트</h1>' +
        '<p style="font-size:13.5px;color:var(--muted);font-weight:600;margin-top:6px">' + esc(getNickname()) + ' · 영어·수학 첫걸음</p></div>' +
        '<div class="page-pad" style="padding-top:14px">' + statsHTML() +
        '<div class="guardian-note">' + I.shield + '&nbsp; ' + (syncState.key ? '같은 가족 코드를 넣은 기기끼리 학습 기록이 저절로 맞춰져요. 아이 기기에서 학습한 내용이 이 화면에도 나타나요.' : '학습 기록은 이 기기의 미니앱에 저장돼요. 아이가 같은 기기에서 학습하면 이 화면에 바로 반영돼요.') + '</div>' +
        syncCardHTML() +
        '<div style="margin-top:16px;display:flex;flex-direction:column;gap:10px">' +
        '<button class="btn outline" data-act="switch-student">학생 화면으로 전환</button>' +
        '<button class="btn outline" data-act="logout">로그아웃</button>' +
        '</div></div></div>';
    }
    return '<div class="screen anim-in" style="background:linear-gradient(180deg,#EEF3FB 0%,var(--bg) 16%)">' +
      '<div class="home-header" style="padding-left:20px"><div class="brand">학습 기록</div>' +
      '<button class="icon-btn" data-act="open-notices" aria-label="알림">' + I.bell + '</button></div>' +
      '<div class="pad" style="padding-top:8px"><h1 class="page-title" style="font-size:25px">학습 리포트</h1>' +
      '<p style="font-size:13.5px;color:var(--muted);font-weight:600;margin-top:6px">나의 성장을 한눈에 확인해요</p></div>' +
      '<div class="page-pad" style="padding-top:14px">' + statsHTML() +
      '<div class="section-title"><span>더 알아보기</span></div>' +
      '<div class="quick-grid" style="margin:0">' +
      '<button class="quick-card" data-act="quick" data-q="wrong"><span class="q-icon">' + I.note + '</span><span class="q-text"><span class="t" style="display:block">오답 노트</span><span class="s" style="display:block">틀린 문제 복습</span></span>' + (wrongCount() ? '<span class="q-badge">' + wrongCount() + '</span>' : '') + '</button>' +
      '<button class="quick-card" data-act="quick" data-q="badges"><span class="q-icon">' + I.medal + '</span><span class="q-text"><span class="t" style="display:block">보상 &amp; 배지</span><span class="s" style="display:block">획득한 보상</span></span></button>' +
      '</div></div></div>';
  }

  function viewBadges() {
    var badges = computeBadges();
    var earned = badges.filter(function (b) { return b.earned; }).length;
    var li = levelInfo();
    var h = '<div class="screen anim-in" style="background:linear-gradient(180deg,#EEF3FB 0%,var(--bg) 18%)">' +
      '<div class="sub-header"><button class="icon-btn" data-act="back" aria-label="뒤로">' + I.chevL + '</button><h2 style="flex:1">보상 &amp; 배지</h2></div>' +
      '<div class="page-pad" style="padding-top:4px">' +
      '<div class="card" style="display:flex;align-items:center;gap:14px">' +
      '<div class="hex-thumb"><img src="assets/img/login-hero.jpg" alt=""></div>' +
      '<div style="flex:1;min-width:0"><div style="font-size:12.5px;color:var(--muted);font-weight:700">나의 레벨</div>' +
      '<div class="level-line"><span class="lv">Lv. ' + li.level + '</span><span class="xp">' + li.cur + ' / ' + li.max + ' XP</span></div>' +
      '<div class="bar"><i style="width:' + li.pct + '%"></i></div></div></div>' +
      '<div class="section-title"><span>배지</span><span class="more">' + earned + ' / ' + badges.length + ' 획득</span></div>' +
      '<div class="badge-grid">';
    badges.forEach(function (b) {
      h += '<div class="badge ' + (b.earned ? 'earned' : 'locked') + '">' +
        (b.earned ? '<span class="got">' + I.check + '</span>' : '') +
        '<div class="ic">' + b.emoji + '</div><div class="nm">' + b.name + '</div><div class="cd">' + (b.earned ? '획득 완료!' : b.cond) + '</div></div>';
    });
    h += '</div>' +
      '<div class="section-title"><span>보상 안내</span></div>' +
      '<div class="card" style="padding:6px 16px">' +
      '<div class="check-row"><span class="xp-hex" style="width:38px;height:42px;font-size:12px">XP</span><span class="t">강의를 완료하면 <b>+ 100 XP</b></span></div>' +
      '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">퀴즈를 만점 받으면 <b>만점 탐험가</b> 배지</span></div>' +
      '<div class="check-row"><span class="check-dot">' + I.check + '</span><span class="t">500 XP마다 레벨 업!</span></div>' +
      '</div></div></div>';
    return h;
  }

  function viewProfile() {
    var nick = getNickname();
    var li = levelInfo();
    var h = '<div class="screen anim-in" style="background:linear-gradient(180deg,#EEF3FB 0%,var(--bg) 16%)">' +
      '<div class="home-header" style="padding-left:20px"><div class="brand">내 정보</div>' +
      '<button class="icon-btn" data-act="open-notices" aria-label="알림">' + I.bell + '</button></div>' +
      '<div class="page-pad" style="padding-top:10px">' +
      '<div class="card"><div class="profile-card">' +
      '<div class="avatar">' + (nick ? esc(nick.slice(0, 1)) : '🧭') + '</div>' +
      '<div style="flex:1;min-width:0"><div class="nm">' + esc(nick) + '</div><div class="ds">영어·수학 첫걸음</div>' +
      '<div class="ds" style="margin-top:4px">Lv. ' + li.level + ' · ' + li.total + ' XP · 완료 ' + doneCount() + ' / 40강</div></div>' +
      '</div>';
    if (state.editingName) {
      h += '<div class="nickname-edit"><input id="nickInput" type="text" maxlength="12" value="' + esc(nick) + '" placeholder="이름 (최대 12자)" autocomplete="off">' +
        '<button class="btn primary" style="width:auto;height:44px;padding:0 16px;font-size:14px;border-radius:12px" data-act="save-name">저장</button></div>';
    }
    h += '</div>' +
      '<div class="menu-list">' +
      '<button class="menu-row" data-act="edit-name"><span class="mi">' + I.edit + '</span><span class="mt">내 이름 바꾸기<small>공부 기록에 표시되는 이름</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row" data-act="sync-open"><span class="mi">' + I.cloud + '</span><span class="mt">가족 진도 연동<small>' + (syncState.key ? esc(syncState.key) + ' · ' + syncLabel() : '다른 기기와 진도 맞추기') + '</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row" data-act="quick" data-q="report"><span class="mi">' + I.chart + '</span><span class="mt">학습 리포트<small>나의 성장 확인</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row" data-act="quick" data-q="wrong"><span class="mi">' + I.note + '</span><span class="mt">오답 노트<small>' + wrongCount() + '문제 복습하기</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row" data-act="quick" data-q="badges"><span class="mi">' + I.medal + '</span><span class="mt">보상 &amp; 배지<small>획득한 보상</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row" data-act="switch-guardian"><span class="mi">' + I.users + '</span><span class="mt">보호자 화면 보기<small>학습 리포트를 보호자 모드로</small></span><span class="chev">' + I.chevR + '</span></button>' +
      '<button class="menu-row danger" data-act="reset-data"><span class="mi">' + I.trash + '</span><span class="mt">학습 데이터 초기화<small>XP · 완료 강의 · 오답 노트 모두 지우기</small></span></button>' +
      '<button class="menu-row" data-act="logout"><span class="mi">' + I.logout + '</span><span class="mt">로그아웃</span></button>' +
      '</div>' +
      '<div class="app-foot">English &amp; Math Adventure World<br>영어 8주 40강 + 수학 정규 5단원·브릿지 251문항 · 강의당 +100 XP · 500 XP마다 레벨 업<br>학습 기록은 ' + (syncState.key ? '가족 코드(' + esc(syncState.key) + ')로 연동된 클라우드와 이 기기에 저장돼요' : '이 미니앱(기기)에 저장돼요') + '</div>' +
      '</div></div>';
    return h;
  }

  /* ================= 🧮 수학 챌린지 (영어 40강 진도·XP와 분리) ================= */
  // 저장 키는 모두 eaw_math_* (영어의 eaw_done_·eaw_quiz_·eaw_wrong_·eaw_xp 와 섞지 않는다. 가족 연동(eaw_progress)에는 같이 실린다)
  //   eaw_math_ok_<unit>    : JSON { 문항id: 마스터 시각 }  — 한 번이라도 맞힌 문항 (기존 키 그대로)
  //   eaw_math_wrong_<unit> : JSON { 문항id: { chosen, at } } — 지금 다시 풀어야 할 오답 (기존 키 그대로)
  //   eaw_math_seen_<unit>  : 한 입 개념을 읽은 시각 (기존 키 그대로)
  //   eaw_math_round_<unit> : JSON 진행 중인 세트(5문항) — 중간에 나가도 이어서 풀기
  //   eaw_math_sets_<unit>  : JSON { passed, attempts, retry, weakTags, failStreak, lastIds, lastScore, lastTotal, lastAt } — 80% 게이트 진행
  //   eaw_math_migrate_v1   : 옛 sign 유형에서 2단원(rational)으로 옮긴 유리수 곱셈 12문항 기록 이관 완료 표시
  var MP = 'eaw_math_';
  var MATH_SET_SIZE = 5;
  var MATH_PASS_NUM = 4;   // 5문항 중 4개 이상 = 80% (정수 비교: score * 5 >= total * 4)
  var MATH_LEVELS = { 1: 'Lv.1 개념', 2: 'Lv.2 기본', 3: 'Lv.3 응용', 4: 'Lv.4 심화' };

  function mathMeta() { return (window.EAW_MATH && window.EAW_MATH.meta) || {}; }
  function mathCoreUnits() { return (window.EAW_MATH && window.EAW_MATH.units) || []; }
  function mathBridgeUnits() { return (window.EAW_MATH && window.EAW_MATH.bridgeUnits) || []; }
  function mathUnits() { return mathCoreUnits().concat(mathBridgeUnits()); }
  function mathUnit(uid) {
    var us = mathUnits();
    for (var i = 0; i < us.length; i++) if (us[i].id === uid) return us[i];
    return null;
  }
  function mathTotalQ() { var n = 0; mathUnits().forEach(function (u) { n += u.questions.length; }); return n; }
  function mathKey(name, uid) { return MP + name + '_' + uid; }
  function mathGetMap(name, uid) {
    try { var o = JSON.parse(store.get(mathKey(name, uid), 'null')); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function mathSetMap(name, uid, o) { store.set(mathKey(name, uid), JSON.stringify(o)); }
  function mathOkMap(uid) { return mathGetMap('ok', uid); }
  function mathWrongMap(uid) { return mathGetMap('wrong', uid); }
  function mathSeenAt(uid) { return store.get(mathKey('seen', uid), ''); }
  function mathNow() { return new Date().toISOString(); }
  function mathQById(u, qid) { for (var i = 0; i < u.questions.length; i++) if (u.questions[i].id === qid) return u.questions[i]; return null; }
  function mathSkillTag(q) { return q ? (q.skillTag || q.subtopic || '') : ''; }
  function mathSubtopic(u, tag) {
    if (!u.subtopics) return null;
    for (var i = 0; i < u.subtopics.length; i++) if (u.subtopics[i].id === tag) return u.subtopics[i];
    return null;
  }
  function mathSetCount(u) { return Math.max(1, Math.ceil(u.questions.length / MATH_SET_SIZE)); }
  function mathSetState(uid) {
    var o = mathGetMap('sets', uid);
    if (typeof o.passed !== 'number') o.passed = 0;
    if (typeof o.attempts !== 'number') o.attempts = 0;
    if (typeof o.failStreak !== 'number') o.failStreak = 0;
    if (!Array.isArray(o.weakTags)) o.weakTags = [];
    if (!Array.isArray(o.lastIds)) o.lastIds = [];
    return o;
  }
  // 세트 통과 수(0~세트 총수). 기존 기록 호환: 문항을 전부 마스터했으면 모든 세트를 통과한 것으로 본다.
  function mathSetsPassed(u) {
    var total = mathSetCount(u), st = mathSetState(u.id);
    var bySets = Math.min(st.passed || 0, total);
    if (bySets >= total) return total;
    var ok = mathOkMap(u.id), okN = 0;
    u.questions.forEach(function (q) { if (ok[q.id]) okN++; });
    if (okN >= u.questions.length) return total;
    return bySets;
  }
  function mathUnitPassed(u) { return mathSetsPassed(u) >= mathSetCount(u); }
  function mathStats(u) {
    var ok = mathOkMap(u.id), wr = mathWrongMap(u.id), total = u.questions.length;
    var okN = 0, wrN = 0;
    u.questions.forEach(function (q) { if (ok[q.id]) okN++; if (wr[q.id]) wrN++; });
    var st = mathSetState(u.id);
    return { total: total, ok: okN, wrong: wrN, seen: !!mathSeenAt(u.id), pct: total ? Math.round(okN / total * 100) : 0,
      setCount: mathSetCount(u), setsPassed: mathSetsPassed(u), passed: mathUnitPassed(u),
      retry: !!st.retry, weakTags: st.weakTags || [], failStreak: st.failStreak || 0, attempts: st.attempts || 0 };
  }
  function mathAllStats() {
    var t = 0, ok = 0, wr = 0, seen = 0;
    mathUnits().forEach(function (u) { var s = mathStats(u); t += s.total; ok += s.ok; wr += s.wrong; if (s.seen) seen++; });
    var coreDone = 0, setsPassed = 0, setsTotal = 0;
    mathCoreUnits().forEach(function (u) {
      var s = mathStats(u);
      if (s.passed) coreDone++;
      setsPassed += s.setsPassed; setsTotal += s.setCount;
    });
    return { total: t, ok: ok, wrong: wr, seen: seen, units: mathUnits().length, coreUnits: mathCoreUnits().length,
      coreDone: coreDone, setsPassed: setsPassed, setsTotal: setsTotal, pct: t ? Math.round(ok / t * 100) : 0 };
  }
  /* ---- 순서형 진행(정규 5단원): 1번부터 차례대로, 앞 단원을 세트까지 모두 통과하면 다음 단원이 열린다 ----
     - 정규 단원 상태: done(통과 완료) · current(지금 차례) · locked(아직 잠김)
     - 브릿지·약점 보강 유형: open(언제든 열려 있음) · done(모두 통과)
     - 기존 기록 호환: 뒤 단원을 이미 통과(문항 전부 마스터)했던 기기는 그 단원을 done으로 두고 복습할 수 있다. */
  function mathCurrentIdx() {
    var us = mathCoreUnits();
    for (var i = 0; i < us.length; i++) { if (!mathUnitPassed(us[i])) return i; }
    return -1;
  }
  function mathUnitIdx(uid) {
    var us = mathUnits();
    for (var i = 0; i < us.length; i++) if (us[i].id === uid) return i;
    return -1;
  }
  function mathUnitState(uid) {
    var u = mathUnit(uid);
    if (!u) return 'locked';
    if (mathUnitPassed(u)) return 'done';
    if (u.track === 'bridge') return 'open';
    return mathCoreUnits().indexOf(u) === mathCurrentIdx() ? 'current' : 'locked';
  }
  function mathIsLocked(uid) { return mathUnitState(uid) === 'locked'; }
  function mathLockGuard(uid) {
    if (!mathIsLocked(uid)) return false;
    toast('🔒 이전 단원을 통과하면 열려요');
    return true;
  }
  // 옛 sign 유형(jm-sgn-21~32, 유리수 곱셈)을 2단원 rational 로 옮긴 기록을 한 번만 이관한다(id는 그대로).
  function mathMigrateMoved() {
    if (store.get(MP + 'migrate_v1', '') === '1') return;
    var rt = mathUnit('rational'); if (!rt) return;
    var moved = {};
    rt.questions.forEach(function (q) { if (q.id.indexOf('jm-sgn-') === 0) moved[q.id] = 1; });
    ['ok', 'wrong'].forEach(function (nm) {
      var src = mathGetMap(nm, 'sign'), dst = mathGetMap(nm, 'rational'), ch = false;
      Object.keys(src).forEach(function (id) {
        if (moved[id]) { if (!dst[id]) dst[id] = src[id]; delete src[id]; ch = true; }
      });
      if (ch) { mathSetMap(nm, 'sign', src); mathSetMap(nm, 'rational', dst); }
    });
    store.set(MP + 'migrate_v1', '1');
  }
  function mathSavedRound(uid) {
    var u = mathUnit(uid); if (!u) return null;
    try {
      var r = JSON.parse(store.get(mathKey('round', uid), 'null'));
      if (r && r.ids && r.ids.length && r.pos < r.ids.length && r.results
          && r.ids.every(function (id) { return !!mathQById(u, id); })) return r;
    } catch (e) {}
    return null;
  }
  function mathSaveRound(r) { store.set(mathKey('round', r.unitId), JSON.stringify(r)); }
  function mathClearRound(uid) { store.del(mathKey('round', uid)); }

  // 5문항 세트 구성:
  //  - 처음 시도(retry=false): 아직 맞히지 못한 문항을 순서대로 5개 (부족하면 맞힌 문항으로 채움)
  //  - 다시 도전(retry=true): 방금 푼 세트의 문항을 빼고, 미풀이(약점 소주제 우선) → 오답 → 맞힌 문항 순으로 5개.
  //    2회 연속 미달이면 Lv.1~2 문항을 먼저 고른다.
  function mathComposeSet(u, retry) {
    var st = mathSetState(u.id), size = MATH_SET_SIZE;
    var ok = mathOkMap(u.id), wr = mathWrongMap(u.id);
    var last = {}; (st.lastIds || []).forEach(function (id) { last[id] = 1; });
    var weak = {}; (st.weakTags || []).forEach(function (t) { weak[t] = 1; });
    var easyFirst = (st.failStreak || 0) >= 2;
    var all = u.questions.slice(), out = [];
    if (retry) {
      var scored = all.filter(function (q) { return !last[q.id]; }).map(function (q, i) {
        var tried = !!(ok[q.id] || wr[q.id]);
        var tag = mathSkillTag(q);
        var rank;
        if (!tried && weak[tag]) rank = 0;
        else if (!tried) rank = 1;
        else if (wr[q.id] && weak[tag]) rank = 2;
        else if (wr[q.id]) rank = 3;
        else if (ok[q.id] && weak[tag]) rank = 4;
        else rank = 5;
        return { q: q, rank: rank * 10 + (easyFirst ? (q.level <= 2 ? 0 : 5) : 0), i: i };
      });
      scored.sort(function (a, b) { return a.rank - b.rank || a.i - b.i; });
      scored.forEach(function (x) { if (out.length < size) out.push(x.q.id); });
      if (out.length < size) {
        all.filter(function (q) { return last[q.id]; }).forEach(function (q) { if (out.length < size) out.push(q.id); });
      }
    } else {
      all.forEach(function (q) { if (!ok[q.id] && out.length < size) out.push(q.id); });
      if (out.length < size) {
        all.forEach(function (q) { if (out.length < size && out.indexOf(q.id) === -1) out.push(q.id); });
      }
    }
    return out;
  }
  function mathStartRound(uid, mode) {
    var u = mathUnit(uid); if (!u) return;
    if (mathLockGuard(uid)) return;
    var st = mathSetState(uid);
    var ok = mathOkMap(uid), wr = mathWrongMap(uid);
    var ids = [], roundMode = mode || 'set';
    if (mode === 'wrong') {
      u.questions.forEach(function (q) { if (wr[q.id]) ids.push(q.id); });
      if (!ids.length) { toast('다시 풀 오답이 없어요'); return; }
      ids = ids.slice(0, MATH_SET_SIZE);
    } else if (mode === 'review') {
      u.questions.forEach(function (q) { ids.push(q.id); });
      ids = ids.slice(0, MATH_SET_SIZE);
      roundMode = 'review';
    } else if (mode === 'retry' || (st.retry && !mathUnitPassed(u))) {
      ids = mathComposeSet(u, true);
      roundMode = 'retry';
    } else if (mathUnitPassed(u)) {
      u.questions.forEach(function (q) { ids.push(q.id); });
      ids = ids.slice(0, MATH_SET_SIZE);
      roundMode = 'review';
    } else {
      ids = mathComposeSet(u, false);
      roundMode = 'set';
    }
    mathStartRoundIds(uid, ids, roundMode);
  }
  function mathStartRoundIds(uid, ids, mode) {
    var u = mathUnit(uid); if (!u) return;
    if (mathLockGuard(uid)) return;
    ids = (ids || []).filter(function (id) { return !!mathQById(u, id); });
    if (!ids.length) { toast('다시 풀 문제가 없어요'); return; }
    var st = mathSetState(uid);
    var gated = mode !== 'wrong' && mode !== 'review';
    var r = { unitId: uid, mode: mode || 'wrong', ids: ids.slice(0, MATH_SET_SIZE), pos: 0, results: [], graded: false, chosen: -1,
              setNo: gated ? (Math.min(st.passed || 0, mathSetCount(u)) + 1) : 0 };
    mathSaveRound(r);
    state.mathRound = r;
    pushAndRoute('math-quiz', { mathUnitId: uid });
  }
  // 단원 카드의 '문제 풀기' — 저장된 세트가 있으면 이어서, 없으면 다음 세트(또는 다시 도전/복습)
  function mathOpenQuiz(uid) {
    var u = mathUnit(uid); if (!u) return;
    if (mathLockGuard(uid)) return;
    var r = mathSavedRound(uid);
    if (r) { state.mathRound = r; pushAndRoute('math-quiz', { mathUnitId: uid }); return; }
    mathStartRound(uid, 'set');
  }
  function mathOpenConcept(uid) {
    var u = mathUnit(uid); if (!u) return;
    if (mathLockGuard(uid)) return;
    if (!mathSeenAt(uid)) store.set(mathKey('seen', uid), mathNow());
    pushAndRoute('math-concept', { mathUnitId: uid });
  }
  // 단원 카드·홈 카드가 가리킬 기본 동선: 개념 먼저 → 이어서 풀기 → 다시 도전 → 문제 풀기(세트 n/m) → 복습
  function mathPrimaryAction(u) {
    var s = mathStats(u), saved = mathSavedRound(u.id);
    if (!s.seen) return { act: 'math-unit', label: '한 입 개념 먼저 보기' };
    if (saved) return { act: 'math-quiz-resume', label: '이어서 문제 풀기 (' + saved.pos + '/' + saved.ids.length + ')' };
    if (s.retry && !s.passed) return { act: 'math-quiz-retry', label: '다른 문제로 다시 도전' };
    if (!s.passed) return { act: 'math-quiz-new', label: '문제 풀기 (세트 ' + (s.setsPassed + 1) + '/' + s.setCount + ')' };
    if (s.wrong) return { act: 'math-wrong-start', label: '오답 문제 풀기 (' + s.wrong + '문제)' };
    return { act: 'math-quiz-new', label: '복습 문제 풀기' };
  }
  function mathPick(i) {
    var r = state.mathRound; if (!r || r.graded) return;
    var u = mathUnit(r.unitId); if (!u) return;
    var q = mathQById(u, r.ids[r.pos]); if (!q) return;
    if (isNaN(i) || i < 0 || i >= q.choices.length) return;
    var ok = i === q.answer;
    r.chosen = i; r.graded = true;
    r.results.push({ id: q.id, chosen: i, ok: ok });
    var oks = mathOkMap(u.id), wr = mathWrongMap(u.id);
    if (ok) {
      if (!oks[q.id]) oks[q.id] = mathNow();     // 처음 맞힌 순간이 마스터 시각
      if (wr[q.id]) delete wr[q.id];             // 오답에서 지움 (오답 재도전 성공 포함)
    } else {
      wr[q.id] = { chosen: i, at: mathNow() };
    }
    mathSetMap('ok', u.id, oks);
    mathSetMap('wrong', u.id, wr);
    mathSaveRound(r);
    render();
    // 긴 문제·보기에서도 채점 결과(정답/오답 해설)가 화면 안에 보이도록 부드럽게 내려 준다
    var fbEl = document.querySelector('.math-quiz-screen .feedback');
    if (fbEl && fbEl.scrollIntoView) { try { fbEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fbEl.scrollIntoView(); } }
  }
  // 세트 채점: score*5 >= total*4 (4/5 = 80%, 정수 비교)이면 통과. 통과하면 다음 세트/다음 단원이 열리고,
  // 미달이면 다음 단원은 잠긴 채로 남고 틀린 skillTag 의 약점 보강 카드를 보여 준다.
  function mathGradeRound(r) {
    var u = mathUnit(r.unitId);
    var total = r.results.length, score = 0, wtCount = {};
    r.results.forEach(function (x) {
      if (x.ok) score++;
      else {
        var q = mathQById(u, x.id); var sid = mathSkillTag(q);
        if (sid) wtCount[sid] = (wtCount[sid] || 0) + 1;
      }
    });
    var weakTags = Object.keys(wtCount).sort(function (a, b) { return (wtCount[b] - wtCount[a]) || (a < b ? -1 : 1); });
    var pass = score * 5 >= total * 4;
    var gated = r.mode !== 'wrong' && r.mode !== 'review';
    var st = mathSetState(r.unitId);
    var info = { unitId: r.unitId, mode: r.mode, results: r.results.slice(), total: total, score: score,
      pass: pass, gated: gated, weakTags: weakTags, setNo: r.setNo || ((st.passed || 0) + 1), unitDone: false };
    if (gated) {
      st.attempts = (st.attempts || 0) + 1;
      st.lastAt = mathNow();
      st.lastScore = score; st.lastTotal = total; st.lastIds = r.ids.slice();
      if (pass) {
        st.passed = Math.min(mathSetCount(u), (st.passed || 0) + 1);
        st.retry = false; st.weakTags = []; st.failStreak = 0;
        info.unitDone = (st.passed >= mathSetCount(u));
      } else {
        st.retry = true; st.weakTags = weakTags.slice(0, 2); st.failStreak = (st.failStreak || 0) + 1;
      }
      mathSetMap('sets', r.unitId, st);
    }
    return info;
  }
  function mathNext() {
    var r = state.mathRound; if (!r || !r.graded) return;
    if (r.pos + 1 < r.ids.length) {
      r.pos += 1; r.graded = false; r.chosen = -1;
      mathSaveRound(r); render();
      return;
    }
    var uid = r.unitId;
    var info = mathGradeRound(r);
    state.mathResult = info;
    mathClearRound(uid);
    state.mathRound = null;
    navStack = [];
    setRoute('math-result');
    render();
  }
  function openMathConceptSheet() {
    var r = state.mathRound;
    var uid = (r && r.unitId) || state.mathUnitId;
    var u = mathUnit(uid); if (!u) return;
    openSheet(sheetHead('한 입 개념 · ' + esc(u.title), esc(u.sub) + ' · 문제를 풀다 막히면 언제든 다시 열어 봐요') +
      '<div class="math-sheet-concept" data-testid="math-concept-sheet">' + mathConceptHTML(u) + '</div>' +
      '<div class="sheet-actions"><button class="btn math-primary" data-act="sheet-close">문제로 돌아가기</button></div>');
  }

  function mathConceptHTML(u) {
    var c = u.concept;
    var h = '<div class="mc-diagram">' + c.diagram + '</div>';
    h += '<p class="mc-cap">' + mathH(c.diagramCap) + '</p>';
    h += '<div class="mc-goal"><b>이걸 배우면</b> ' + mathH(c.goal) + '</div>';
    h += '<div class="mc-intro">' + mathH(c.intro) + '</div>';
    if (c.keys && c.keys.length) { h += '<div class="mc-box mc-keys" data-testid="math-concept-keys"><h3>먼저 콕! 핵심 ' + c.keys.length + '줄</h3>' + c.keys.map(function (kt) { return '<div class="mc-key"><span>✓</span><span class="mtext">' + mathH(kt) + '</span></div>'; }).join('') + '</div>'; }
    h += '<div class="mc-sections">';
    c.sections.forEach(function (s, i) {
      h += '<section class="mc-sec"><h3><span class="mc-num">' + (i + 1) + '</span>' + mathH(s.h) + '</h3>' +
        s.p.map(function (p) { return '<p>' + mathH(p) + '</p>'; }).join('') + '</section>';
    });
    h += '</div>';
    h += '<div class="mc-box mc-steps"><h3>🧭 풀이 순서</h3><ol>' + c.steps.map(function (s) { return '<li>' + mathH(s) + '</li>'; }).join('') + '</ol></div>';
    h += '<div class="mc-box mc-traps"><h3>⚠️ 자주 틀리는 함정</h3>' + c.traps.map(function (t) {
      return '<div class="mc-trap"><b>' + mathH(t.t) + '</b><p>' + mathH(t.d) + '</p></div>';
    }).join('') + '</div>';
    h += '<div class="mc-box mc-examples"><h3>✏️ 예제로 확인하기</h3>' + c.examples.map(function (ex, i) {
      return '<div class="mc-ex"><div class="mc-ex-q"><span>예제 ' + (i + 1) + '</span>' + mathH(ex.q) + '</div>' +
        '<ol class="mc-ex-steps">' + ex.steps.map(function (st) { return '<li>' + mathH(st) + '</li>'; }).join('') + '</ol>' +
        '<div class="mc-ex-a">답: <b>' + mathH(ex.a) + '</b></div></div>';
    }).join('') + '</div>';
    h += '<div class="mc-box mc-summary"><h3>📌 한눈에 정리</h3>' + c.summary.map(function (s) { return '<div class="mc-sum"><span>✓</span><span class="mtext">' + mathH(s) + '</span></div>'; }).join('') + '</div>';
    return h;
  }

  function viewMathConcept() {
    var u = mathUnit(state.mathUnitId);
    if (!u) { setRoute('math'); return viewLectures(); }
    if (mathIsLocked(u.id)) { setRoute('math'); return viewLectures(); }
    var s = mathStats(u);
    var saved = mathSavedRound(u.id);
    var cta = saved ? '이해했어요! 이어서 문제 풀기'
      : (s.retry && !s.passed ? '이해했어요! 다시 도전'
        : (s.passed ? '이해했어요! 복습 문제 풀기' : '이해했어요! 문제 풀기'));
    var noLabel = u.track === 'bridge' ? ('보강 ' + u.no + '번') : (u.no + '번 단원');
    return '<div class="screen math-screen math-concept-screen anim-in">' +
      '<div class="lec-header">' +
      '<button class="icon-btn" data-act="math-concept-back" aria-label="뒤로">' + I.chevL + '</button>' +
      '<div class="lec-title"><div class="w">수학 · ' + noLabel + '</div><div class="t">한 입 개념 · ' + esc(u.title) + '</div></div>' +
      '<button class="icon-btn" data-act="math-go-list" aria-label="수학 목록">' + I.list + '</button>' +
      '</div>' +
      '<div class="lec-body math-concept-body">' +
      '<div class="mc-kicker">한 입 개념 · ' + esc(u.tag) + '</div>' +
      '<h1 class="mc-title">' + esc(u.title) + '</h1>' +
      '<p class="mc-sub">' + esc(u.sub) + ' · ' + u.questions.length + '문항 · 세트 ' + s.setsPassed + '/' + s.setCount + ' 통과</p>' +
      mathConceptHTML(u) +
      '</div>' +
      '<div class="cta-dock math-dock">' +
      '<button class="btn math-primary" data-act="math-start-quiz" data-unit="' + u.id + '">' + cta + ' <span class="arrow">→</span></button>' +
      (s.wrong ? '<button class="btn outline" style="margin-top:8px" data-act="math-wrong-start" data-unit="' + u.id + '">오답 재도전 (' + s.wrong + '문제)</button>' : '') +
      '</div></div>';
  }

  function viewMathQuiz() {
    var r = state.mathRound;
    if (!r) { setRoute('math'); return viewLectures(); }
    var u = mathUnit(r.unitId);
    if (!u) { setRoute('math'); return viewLectures(); }
    if (mathIsLocked(u.id)) { state.mathRound = null; setRoute('math'); return viewLectures(); }
    var q = mathQById(u, r.ids[r.pos]);
    if (!q) { setRoute('math'); return viewLectures(); }
    var letters = optLetters();
    var total = r.ids.length, idx = r.pos;
    var gated = r.mode !== 'wrong' && r.mode !== 'review';
    var modeLabel = r.mode === 'wrong' ? '오답 재도전' : (r.mode === 'review' ? '복습' : (r.mode === 'retry' ? '다시 도전' : '세트 ' + (r.setNo || 1)));
    var h = '<div class="screen math-screen math-quiz-screen anim-in">' +
      '<div class="lec-header math-quiz-head">' +
      '<button class="icon-btn" data-act="math-quiz-close" aria-label="닫기">' + I.x + '</button>' +
      '<div class="lec-title"><div class="w">수학 · ' + esc(u.title) + ' · ' + modeLabel + '</div><div class="t">' + (idx + 1) + ' / ' + total + ' 문제</div></div>' +
      '<button class="math-recon-btn" data-act="math-concept-sheet">📖 개념 다시 보기</button>' +
      '</div>' +
      '<div class="mq-progress">' + r.ids.map(function (id, k) {
        var cls = k < idx ? ((r.results[k] && r.results[k].ok) ? 'ok' : 'miss') : (k === idx ? 'cur' : '');
        return '<i class="' + cls + '"></i>';
      }).join('') + '</div>' +
      (gated ? '<div class="mq-gate-note">5문제 중 <b>4개 이상</b> 맞히면 통과예요 (80%)</div>' : '') +
      '<div class="lec-body math-quiz-body">' +
      '<div class="mq-tags"><span class="mq-tag">' + esc(MATH_LEVELS[q.level] || '') + '</span><span class="mq-tag soft">' + esc(q.subType) + '</span><span class="mq-tag soft">' + u.no + '. ' + esc(u.title) + '</span></div>' +
      '<div class="mq-q">' + mathH(q.q) + '</div>' +
      (q.figure ? '<div class="mq-figure" data-testid="mq-figure">' + q.figure + '</div>' : '') +
      '<div class="quiz-options">';
    q.choices.forEach(function (opt, i) {
      var cls = 'opt';
      if (r.graded) {
        if (i === q.answer) cls += ' correct';
        else if (i === r.chosen) cls += ' wrong';
      }
      h += '<button class="' + cls + '" data-act="math-pick" data-i="' + i + '"' + (r.graded ? ' disabled' : '') + '>' +
        '<span class="letter">' + letters[i] + '</span><span class="txt">' + mathH(opt) + '</span>' +
        '<span class="radio"><i></i></span></button>';
    });
    h += '</div>';
    if (r.graded) {
      var ok = r.chosen === q.answer;
      if (ok) {
        h += '<div class="feedback good"><span class="fb-icon">' + I.check + '</span><div><div class="fb-t">정답이에요!</div><div class="fb-d">' + mathH(q.explain) + '</div></div></div>';
      } else {
        h += '<div class="feedback bad"><span class="fb-icon">' + I.x + '</span><div><div class="fb-t">아쉬워요! 정답은 ' + letters[q.answer] + ' \'' + mathH(q.choices[q.answer]) + '\'이에요</div>' +
          '<div class="fb-d"><b>내가 고른 답:</b> ' + letters[r.chosen] + ' ' + mathH(q.choices[r.chosen]) + '<br>' + mathH(q.explain) + '</div></div></div>';
      }
      if (q.explainFigure) {
        h += '<div class="mq-figure mq-figure-explain" data-testid="mq-explain-figure">' + q.explainFigure + '</div>';
      }
    }
    h += '</div>';
    if (r.graded) {
      h += '<div class="cta-dock math-dock"><button class="btn math-primary" data-act="math-next">' + (idx + 1 >= total ? '결과 보기' : '다음 문제') + ' <span class="arrow">→</span></button></div>';
    }
    h += '</div>';
    return h;
  }

  // 80% 미달 세트의 약점 소주제 3줄 보강 카드 + 인라인 SVG (최대 2장)
  function mathWeakCardsHTML(u, tags) {
    var list = (tags || []).slice(0, 2), h = '';
    list.forEach(function (tag, i) {
      var sub = mathSubtopic(u, tag); if (!sub) return;
      h += '<article class="weak-card" data-testid="weak-card-' + i + '" data-tag="' + esc(tag) + '">' +
        '<div class="weak-card-head"><span class="weak-card-num">' + (i + 1) + '</span><strong class="weak-card-name">' + esc(sub.name) + '</strong></div>' +
        (sub.svg ? '<div class="weak-card-diagram">' + sub.svg + '</div>' : '') +
        (sub.cap ? '<p class="weak-card-cap">' + mathH(sub.cap) + '</p>' : '') +
        '<ol class="weak-card-lines">' + (sub.card || []).map(function (ln) { return '<li>' + mathH(ln) + '</li>'; }).join('') + '</ol></article>';
    });
    if (!h) return '';
    return '<section class="weak-boost" data-testid="weak-boost">' +
      '<div class="weak-boost-head"><span class="weak-boost-kicker">약점 콕!</span><h2>3줄 보강 카드</h2><p>틀린 부분만 짧게 다시 보고 도전해요.</p></div>' +
      '<div class="weak-cards" data-testid="weak-cards">' + h + '</div></section>';
  }

  function viewMathResult() {
    var info = state.mathResult;
    if (!info) { setRoute('math'); return viewLectures(); }
    var u = mathUnit(info.unitId);
    if (!u) { setRoute('math'); return viewLectures(); }
    if (mathIsLocked(u.id)) { state.mathResult = null; setRoute('math'); return viewLectures(); }
    var total = info.results.length, score = 0;
    info.results.forEach(function (x) { if (x.ok) score++; });
    var pct = total ? Math.round(score / total * 100) : 0;
    var wrongIds = info.results.filter(function (x) { return !x.ok; }).map(function (x) { return x.id; });
    var s = mathStats(u);
    var letters = optLetters();
    var gated = !!info.gated, passed = !!info.pass;
    var shortBy = total * 4 - score * 5;   // 정수 비교: score*5 >= total*4 이면 통과
    var coreIdx = mathCoreUnits().indexOf(u);
    var nextUnit = (u.track === 'core' && info.unitDone) ? mathCoreUnits()[coreIdx + 1] : null;
    var h = '<div class="screen math-screen math-result-screen anim-in">' +
      '<div class="sub-header"><button class="icon-btn" data-act="math-to-list" aria-label="단원 목록">' + I.x + '</button><h2 style="flex:1">수학 결과</h2><span class="tag-chip" style="margin-top:0">' + esc(u.title) + '</span></div>' +
      '<div class="page-pad" style="padding-top:4px">' +
      '<div class="result-hero">' +
      '<div class="score-ring ' + (pct >= 80 ? 'good' : pct >= 60 ? 'mid' : 'low') + '"><span class="pct">' + pct + '%</span><span class="raw">' + score + ' / ' + total + '</span></div>' +
      '<h1 class="result-title">' + total + '문제 중 ' + score + '문제를 맞혔어요!</h1>' +
      (gated
        ? (passed
            ? '<div class="gate-verdict pass" data-testid="gate-verdict"><strong>' + (info.unitDone ? '단원 통과!' : '세트 통과!') + '</strong><span>' + (nextUnit ? '다음 단원이 열렸어요!' : (info.unitDone ? '이 단원을 모두 통과했어요!' : '다음 세트가 열렸어요!')) + '</span></div>'
            : '<div class="gate-verdict retry" data-testid="gate-verdict"><strong>' + (shortBy <= 5 ? '딱 1문제만 더!' : '한 번 더 도전!') + '</strong><span>개념 한 번 더 보고 도전해요</span></div>')
        : '<p class="result-desc">연습 결과예요. 틀린 문제는 아래 해설을 읽고 다시 풀어 봐요.</p>') +
      '</div>' +
      '<div class="rule-card"><b>단원 진행</b> · ' + esc(u.title) + ' <b>세트 ' + s.setsPassed + ' / ' + s.setCount + ' 통과</b> · ' + s.ok + ' / ' + s.total + ' 마스터' + (s.wrong ? ' · 오답 ' + s.wrong + '개' : ' · 남은 오답 없음') + '</div>' +
      (gated && !passed ? mathWeakCardsHTML(u, info.weakTags) : '') +
      '<div class="section-title"><span>문제별 정답·오답 해설</span><span class="more">' + total + '문제</span></div>';
    info.results.forEach(function (res, k) {
      var q = mathQById(u, res.id); if (!q) return;
      h += '<div class="wrong-card math-review-card ' + (res.ok ? 'is-ok' : 'is-bad') + '">' +
        '<div class="tagline"><span class="tg-wrap"><span class="tg">' + (k + 1) + '번 문제 · ' + esc(MATH_LEVELS[q.level] || '') + '</span><span class="tg soft">' + esc(q.subType) + '</span></span>' +
        '<span class="res-badge ' + (res.ok ? 'ok' : 'bad') + '">' + (res.ok ? '맞힘' : '틀림') + '</span></div>' +
        '<div class="q">' + mathH(q.q) + '</div>' +
        '<div class="ans"><span class="' + (res.ok ? 'good' : 'bad') + '">내가 고른 답: ' + letters[res.chosen] + ' ' + mathH(q.choices[res.chosen]) + '</span>' +
        '<span class="good">정답: ' + letters[q.answer] + ' ' + mathH(q.choices[q.answer]) + '</span></div>' +
        '<div class="exp">' + mathH(q.explain) + '</div>' +
        '</div>';
    });
    h += '</div>' +
      '<div class="cta-dock math-dock" style="flex-direction:column;gap:9px">' +
      (gated && !passed
        ? '<button class="btn math-primary" data-act="math-retry-set">다른 문제로 다시 도전</button>' +
          '<button class="btn outline" data-act="math-unit">개념 한 번 더 보기</button>'
        : gated && passed
          ? ((info.unitDone && nextUnit ? '<button class="btn math-primary" data-act="math-next-unit">다음 단원 도전</button>'
                                        : '<button class="btn math-primary" data-act="math-next-set">' + (info.unitDone ? '복습 문제 풀기' : '다음 세트 도전') + '</button>') +
             (wrongIds.length ? '<button class="btn outline" data-act="math-retry-wrong-result">틀린 문제 다시 풀기 (' + wrongIds.length + '문제)</button>' : ''))
          : (wrongIds.length ? '<button class="btn math-primary" data-act="math-retry-wrong-result">틀린 문제 다시 풀기 (' + wrongIds.length + '문제)</button>' : '')) +
      '<button class="btn outline" data-act="math-to-list">단원 목록으로</button>' +
      '</div></div>';
    return h;
  }

  /* ================= RENDER ================= */
  function render() {
    if (state.route !== 'lecture') { stopAudio(); releaseAudio(); }
    var screen = document.getElementById('screen');
    var tabbar = document.getElementById('tabbar');
    if (!screen) return;

    var html;
    switch (state.route) {
      case 'login': html = viewLogin(); break;
      case 'home': html = viewHome(); break;
      case 'lectures': html = viewLectures(); break;
      case 'week': html = viewWeek(); break;
      case 'lecture': html = viewLecture(); break;
      case 'done': html = viewDone(); break;
      case 'result': html = viewResult(); break;
      case 'review': html = viewReview(); break;
      case 'wrong': html = viewWrong(); break;
      case 'report': html = viewReport(); break;
      case 'badges': html = viewBadges(); break;
      case 'profile': html = viewProfile(); break;
      case 'math': setRoute('math'); html = viewLectures(); break;
      case 'math-concept': html = viewMathConcept(); break;
      case 'math-quiz': html = viewMathQuiz(); break;
      case 'math-result': html = viewMathResult(); break;
      default: html = viewHome();
    }
    screen.innerHTML = html;
    screen.scrollTop = 0;
    if (tabbar) {
      var tb = tabbarHTML();
      tabbar.innerHTML = tb;
      tabbar.classList.toggle('hidden', !tb);
    }
    if (state.route === 'lecture') {
      // sync audio UI after re-render
      audioUpdateUI();
      if (state.lec && state.lec.step !== 0) stopAudio();
    }
    if (state.route === 'profile' && state.editingName) {
      var inp = document.getElementById('nickInput');
      if (inp) setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 30);
    }
  }

  /* ================= notices & sheets ================= */
  function openNoticesSheet() {
    var items = [];
    var next = nextLesson();
    if (next) items.push({ ic: '📘', t: '오늘의 학습: ' + next.weekId + '주차 ' + next.no + '강 ' + next.title, d: '약 ' + LESSON_MINUTES + '분 · 이어서 시작해 보세요', target: 'next' });
    var wc = wrongCount();
    if (wc > 0) items.push({ ic: '✏️', t: '복습할 오답이 ' + wc + '개 있어요', d: '오답 노트에서 다시 풀어 보면 기억에 오래 남아요', target: 'wrong' });
    var badges = computeBadges();
    var nextB = badges.filter(function (b) { return !b.earned; })[0];
    if (nextB) items.push({ ic: nextB.emoji, t: '다음 배지: ' + nextB.name, d: nextB.cond, target: 'badges' });
    var ms = mathAllStats();
    var mci = mathCurrentIdx();
    var nextMU = mci >= 0 ? mathCoreUnits()[mci] : null;
    if (ms.total && nextMU) items.push({ ic: '🧮', t: '수학: ' + nextMU.no + '. ' + nextMU.title, d: '한 입 개념 → 5문항 세트 (' + ms.setsPassed + ' / ' + ms.setsTotal + ' 세트 통과' + (ms.wrong ? ', 오답 ' + ms.wrong + '개' : '') + ')', target: 'math' });
    if (!next) items.push(hasComingSoon()
      ? { ic: '🧭', t: '4주차까지 모두 마쳤어요!', d: '5주차부터는 다음 업데이트에서 열려요', target: 'home' }
      : { ic: '🏆', t: '40강을 모두 완료했어요!', d: '정말 멋진 탐험가예요', target: 'report' });
    if (!items.length) items.push({ ic: '🧭', t: '새로운 소식이 없어요', d: '오늘도 천천히 영어 탐험을 시작해 봐요', target: 'home' });
    var html = sheetHead('알림', '나의 학습 소식') + '<div>';
    items.forEach(function (it) {
      html += '<button class="notice-item" data-act="notice-go" data-target="' + it.target + '"><span class="ni">' + it.ic + '</span>' +
        '<span><span class="nt" style="display:block">' + esc(it.t) + '</span><span class="nd" style="display:block">' + esc(it.d) + '</span></span></button>';
    });
    html += '</div><div class="sheet-actions"><button class="btn outline" data-act="sheet-close">닫기</button></div>';
    openSheet(html);
  }

  function openTocSheet() {
    var lec = state.lec; if (!lec) return;
    var l = lec.lesson;
    var steps = [
      { n: '1', t: '오늘의 이야기', step: 0 },
      { n: '2', t: '오늘의 단어', step: 1 },
      { n: '시', t: '단어시험', step: 2 },
      { n: '3', t: practiceTitle(l), step: 3 },
      { n: '4', t: '퀴즈로 확인하기', step: quizStepIndex(l) }
    ];
    var html = sheetHead('강의 목차', l.weekId + '주차 ' + l.no + '강 · ' + l.title) + '<div style="margin-top:8px">';
    steps.forEach(function (s) {
      var qs = quizStepIndex(l);
      var cur = (s.step === qs && lec.step === qs) || (s.step === 0 && lec.step === 0) || (s.step === 1 && lec.step === 1) || (s.step === 2 && lec.step === 2) || (s.step === 3 && lec.step >= 3 && lec.step < qs);
      html += '<button class="toc-item' + (cur ? ' cur' : '') + '" style="width:100%;text-align:left" data-act="toc-jump" data-step="' + s.step + '">' +
        '<span class="n">' + s.n + '</span><span style="flex:1">' + s.t + '</span>' + (cur ? '<span style="font-size:11.5px;font-weight:800">지금 여기</span>' : '') + '</button>';
    });
    html += '</div><div class="sheet-actions" style="flex-direction:column">' +
      '<button class="btn primary" data-act="sheet-close">계속 학습하기</button>' +
      '<button class="btn outline" data-act="toc-to-list">강의 목록으로 이동</button>' +
      '<button class="btn danger" style="background:var(--red-bg);color:#B33A3A" data-act="lecture-close">학습 그만하기</button>' +
      '</div>';
    openSheet(html);
  }

  function openLeaveSheet() {
    openSheet(sheetHead('학습을 그만할까요?', '지금 나가면 이번 시간에 푼 내용은 저장되지 않아요. 완료한 강의는 기록에 남아요.') +
      '<div class="sheet-actions"><button class="btn outline" data-act="sheet-close">계속 학습</button>' +
      '<button class="btn primary" data-act="confirm-leave">나가기</button></div>');
  }
  function openLogoutSheet() {
    openSheet(sheetHead('로그아웃할까요?', '학습 기록은 그대로 남아 있어요.') +
      '<div class="sheet-actions"><button class="btn outline" data-act="sheet-close">취소</button>' +
      '<button class="btn primary" data-act="confirm-logout">로그아웃</button></div>');
  }
  function openResetSheet() {
    openSheet(sheetHead('학습 데이터를 초기화할까요?', 'XP, 완료한 강의, 퀴즈 기록, 오답 노트가 모두 지워지고 되돌릴 수 없어요.') +
      '<div class="sheet-actions"><button class="btn outline" data-act="sheet-close">취소</button>' +
      '<button class="btn danger" style="background:var(--red);color:#fff" data-act="confirm-reset">초기화</button></div>');
  }

  /* ================= events ================= */
  document.addEventListener('click', function (e) {
    // close sheet when tapping the backdrop only
    if (e.target && e.target.classList && e.target.classList.contains('sheet-backdrop')) {
      if (document.getElementById('tutorMsgs')) closeTutorSheet(); else closeSheet();
      return;
    }
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    var lec = state.lec;

    switch (act) {
      case 'login-student': loginAs('student'); break;
      case 'login-guardian': openGuardianPinSheet('login'); break;
      case 'tutor-open': openTutorSheet(); break;
      case 'tutor-send': tutorSend(); break;
      case 'tutor-chip': tutorSend(el.getAttribute('data-q')); break;
      case 'tutor-photo': {
        var pinput = document.getElementById('tutorPhotoInput');
        if (pinput && !tutorState.busy) { try { pinput.click(); } catch (e) {} }
        break;
      }
      case 'tutor-photo-clear': {
        tutorState.img = null;
        var pinput2 = document.getElementById('tutorPhotoInput');
        if (pinput2) pinput2.value = '';
        tutorPaint();
        break;
      }
      case 'tutor-close': closeTutorSheet(); break;
      case 'sync-open': openSyncSheet(); break;
      case 'sync-connect': {
        var syncInp = document.getElementById('syncCode');
        syncConnect(syncInp ? syncInp.value : '');
        break;
      }
      case 'sync-now': syncNowManual(); break;
      case 'sync-off': openSyncOffSheet(); break;
      case 'sync-off-confirm': closeSheet(); syncDisconnect(); break;
      case 'open-signup': openSignupSheet(); break;
      case 'signup-student': loginAs('student'); break;
      case 'signup-guardian': openGuardianPinSheet('signup'); break;
      case 'guardian-pin-submit': submitGuardianPin(); break;
      case 'guardian-pin-cancel':
        if (pinFrom === 'signup') openSignupSheet(); else closeSheet();
        break;
      case 'sheet-close': closeSheet(); break;
      case 'tab': closeSheet(); switchTab(el.getAttribute('data-tab')); break;
      case 'quick': {
        closeSheet();
        var q = el.getAttribute('data-q');
        if (q === 'lectures') { setLectureSubject('eng'); switchTab('lectures'); }
        else if (q === 'report') switchTab('record');
        else if (q === 'wrong') pushAndRoute('wrong');
        else if (q === 'badges') pushAndRoute('badges');
        break;
      }
      case 'open-week': pushAndRoute('week', { weekId: parseInt(el.getAttribute('data-week'), 10) }); break;
      case 'back': closeSheet(); back(); break;
      case 'seg': state.lectureSeg = el.getAttribute('data-seg'); render(); break;
      case 'subject': setLectureSubject(el.getAttribute('data-subject')); render();
        { var scSub = document.getElementById('screen'); if (scSub) scSub.scrollTop = 0; }
        break;
      case 'chip-week': state.lectureWeek = parseInt(el.getAttribute('data-week'), 10); render(); break;
      case 'open-lesson': startLecture(el.getAttribute('data-id')); break;
      case 'lecture-close': openLeaveSheet(); break;
      case 'confirm-leave': closeSheet(); stopAudio(); back(); break;
      case 'lecture-menu': openTocSheet(); break;
      case 'toc-jump': {
        closeSheet();
        var st = parseInt(el.getAttribute('data-step'), 10);
        if (!lec) break;
        stopAudio();
        var qsToc = quizStepIndex(lec.lesson);
        if (st >= 1) markWordsEntered(lec);
        if (st === 0) lec.step = 0;
        else if (st === 1) lec.step = 1;
        else if (st === 2) enterWordTest();
        else if (st === 3) enterPractice();
        else if (st === qsToc) { state.quizInfo = null; lec.quizResults = []; enterQuiz(null, false); }
        render();
        break;
      }
      case 'toc-to-list': closeSheet(); stopAudio(); setLectureSubject('eng'); switchTab('lectures'); break;
      case 'lecture-next': lectureNext(); break;
      case 'story-back':
        if (lec && lec.step === 1) {
          stopAudio();
          markWordsEntered(lec);
          lec.step = 0;
          render();
          var scSb = document.getElementById('screen'); if (scSb) scSb.scrollTop = 0;
        }
        break;
      case 'audio-toggle': toggleAudio(); break;
      case 'audio-speed': cycleAudioSpeed(); break;
      case 'audio-seek': seekAudio(e.clientX); break;
      case 'word-prev':
        if (lec && lec.wordIdx > 0) { lec.wordIdx--; lec.wordAnim = 'r'; render(); }
        break;
      case 'word-next':
        if (lec && lec.step === 1 && lec.wordIdx < deckWords(lec.lesson).length - 1) { lec.wordIdx++; lec.wordAnim = 'l'; render(); }
        break;
      case 'speak-word':
        if (lec) { var ww = deckWords(lec.lesson)[lec.wordIdx]; if (ww) speakText(ww.en, el); }
        break;
      case 'speak-example':
        if (lec) { var we = deckWords(lec.lesson)[lec.wordIdx]; if (we) speakText(we.ex, el); }
        break;
      case 'speak-story-ex': {
        var ei = parseInt(el.getAttribute('data-i'), 10);
        if (lec && lec.lesson.examples && lec.lesson.examples[ei]) speakText(lec.lesson.examples[ei].en, el);
        break;
      }
      case 'speak-analysis':
        speakText(el.getAttribute('data-text') || '', el);
        break;
      case 'speak-passage':
        speakText(el.getAttribute('data-text') || '', el);
        break;
      case 'passage-open': openPassageSheet(); break;
      case 'passage-jump': {
        if (!lec) break;
        closeSheet(); stopAudio();
        var pjKind = el.getAttribute('data-kind');
        var pjIdx = parseInt(el.getAttribute('data-i'), 10) || 0;
        markWordsEntered(lec);
        if (pjKind === 'quiz') {
          enterQuiz(null, false);
          if (lec.quizList && pjIdx >= 0 && pjIdx < lec.quizList.length) { lec.quizPos = pjIdx; loadQuizQuestion(); }
        } else {
          enterPractice();
        }
        render();
        var scPj = document.getElementById('screen'); if (scPj) scPj.scrollTop = 0;
        if (pjKind !== 'quiz') { var pjCard = document.getElementById('pQ' + pjIdx); if (pjCard && pjCard.scrollIntoView) pjCard.scrollIntoView({ block: 'start' }); }
        break;
      }
      case 'speak-speaking': {
        var spi = parseInt(el.getAttribute('data-i'), 10);
        if (lec && lec.lesson.speaking && lec.lesson.speaking.sentences && lec.lesson.speaking.sentences[spi]) speakText(lec.lesson.speaking.sentences[spi], el);
        break;
      }
      case 'speak-follow':
        followSpeaking(parseInt(el.getAttribute('data-i'), 10));
        break;
      case 'speak-rel':
        speakText(el.getAttribute('data-text') || '', el.querySelector ? (el.querySelector('.rw-ic') || el) : el);
        break;
      case 'mc-opt':
        answerMiniCheck(parseInt(el.getAttribute('data-mc'), 10) || 0,
                        parseInt(el.getAttribute('data-q'), 10),
                        parseInt(el.getAttribute('data-i'), 10));
        break;
      case 'wt-speak':
        if (lec && lec.wordTestList) {
          var wqi = parseInt(el.getAttribute('data-q'), 10) || 0;
          if (lec.wordTestList[wqi]) speakText(lec.wordTestList[wqi].en, el);
        }
        break;
      case 'wt-opt': pickWordTest(parseInt(el.getAttribute('data-q'), 10) || 0, parseInt(el.getAttribute('data-i'), 10)); break;
      case 'wt-grade': gradeWordTest(); break;
      case 'wt-retry': retryWordTest(); break;
      case 'p-token': if (lec) placeToken(parseInt(el.getAttribute('data-q'), 10) || 0, parseInt(el.getAttribute('data-i'), 10)); break;
      case 'p-built': if (lec) removePlaced(parseInt(el.getAttribute('data-q'), 10) || 0, parseInt(el.getAttribute('data-pos'), 10)); break;
      case 'p-grade': gradePractice(); break;
      case 'p-retry': retryPractice(); break;
      case 'p-opt': pickPracticeOpt(parseInt(el.getAttribute('data-q'), 10) || 0, parseInt(el.getAttribute('data-i'), 10)); break;
      case 'p-sort-pick': if (lec) pickSort(parseInt(el.getAttribute('data-q'), 10) || 0, parseInt(el.getAttribute('data-item'), 10), parseInt(el.getAttribute('data-g'), 10)); break;
      case 'q-opt': answerQuiz(parseInt(el.getAttribute('data-i'), 10)); break;
      case 'q-token': placeQuizToken(parseInt(el.getAttribute('data-i'), 10)); break;
      case 'q-placed': removeQuizPlaced(parseInt(el.getAttribute('data-pos'), 10)); break;
      case 'q-next': quizNext(); break;
      case 'result-close': setLectureSubject('eng'); switchTab('lectures'); break;
      case 'retry-wrong': {
        if (!lec || !state.quizInfo) break;
        var wrongIdx = state.quizInfo.wrong.slice();
        wrongIdx.forEach(function (qi) { delete lec.quizResults[qi]; });
        state.quizInfo = null;
        enterQuiz(wrongIdx, true);
        setRoute('lecture');
        render();
        var sc1 = document.getElementById('screen'); if (sc1) sc1.scrollTop = 0;
        break;
      }
      case 'review-concept':
        setRoute('review');
        render();
        var sc2 = document.getElementById('screen'); if (sc2) sc2.scrollTop = 0;
        break;
      case 'review-back':
        if (state.quizInfo) setRoute('result'); else setRoute('lecture');
        render();
        break;
      case 'retry-all':
        if (!lec) break;
        lec.quizResults = [];
        state.quizInfo = null;
        enterQuiz(null, false);
        setRoute('lecture');
        render();
        var sc3 = document.getElementById('screen'); if (sc3) sc3.scrollTop = 0;
        break;
      case 'review-audio': {
        if (!lec) break;
        speechSpeak(lec.lesson.story.script, 'ko-KR', 1);
        toast('선생님 설명을 들려드려요');
        break;
      }
      case 'next-lesson':
        startLecture(el.getAttribute('data-id'), true);
        break;
      case 'go-home': switchTab('home'); break;
      case 'to-lectures': setLectureSubject('eng'); switchTab('lectures'); break;
      case 'wrong-review': {
        var key = el.getAttribute('data-key');
        state.wrongOpen[key] = !state.wrongOpen[key];
        if (!state.wrongOpen[key]) delete state.review[key];
        render();
        break;
      }
      case 'wrong-opt': {
        var wk = el.getAttribute('data-key'), wi = parseInt(el.getAttribute('data-i'), 10);
        var items = wrongItems();
        var it = items.filter(function (x) { return x.key === wk; })[0];
        if (!it) break;
        if (state.review[wk] && state.review[wk].ok) break;
        var ok = wi === it.answer;
        state.review[wk] = { chosen: wi, ok: ok };
        render();
        if (ok) {
          setTimeout(function () {
            store.del(wk);
            delete state.review[wk]; delete state.wrongOpen[wk];
            render();
            toast('오답 노트에서 지웠어요!');
          }, 900);
        }
        break;
      }
      case 'wrong-arr-token': {
        var wak = el.getAttribute('data-key'), wai = parseInt(el.getAttribute('data-i'), 10);
        var wit = wrongItems().filter(function (x) { return x.key === wak; })[0];
        if (!wit) break;
        var wrv = state.review[wak] || { placed: [], ok: false, bad: false };
        if (wrv.ok) break;
        if (wrv.placed.indexOf(wai) !== -1) break;
        wrv.bad = false;
        wrv.placed.push(wai);
        state.review[wak] = wrv;
        if (wrv.placed.length === wit.tokens.length) {
          var aok = wrv.placed.every(function (v, i) { return v === i; });
          if (aok) {
            wrv.ok = true;
            render();
            setTimeout(function () {
              store.del(wak);
              delete state.review[wak]; delete state.wrongOpen[wak];
              render();
              toast('오답 노트에서 지웠어요!');
            }, 900);
          } else {
            wrv.bad = true; wrv.placed = [];
            render();
          }
        } else {
          render();
        }
        break;
      }
      case 'wrong-arr-placed': {
        var wpk = el.getAttribute('data-key'), wpp = parseInt(el.getAttribute('data-pos'), 10);
        var wprv = state.review[wpk];
        if (!wprv || wprv.ok) break;
        wprv.placed.splice(wpp, 1);
        render();
        break;
      }
      case 'wrong-sort-pick': {
        var wsk = el.getAttribute('data-key'), wsg = parseInt(el.getAttribute('data-g'), 10);
        var sit = wrongItems().filter(function (x) { return x.key === wsk; })[0];
        if (!sit) break;
        var srv = state.review[wsk] || { sIdx: 0, sAssign: [], ok: false, bad: false };
        if (srv.ok) break;
        srv.bad = false;
        srv.sAssign.push(wsg); srv.sIdx = srv.sAssign.length;
        state.review[wsk] = srv;
        if (srv.sIdx >= sit.items.length) {
          var sok = sit.items.every(function (x, i) { return x.g === srv.sAssign[i]; });
          if (sok) {
            srv.ok = true;
            render();
            setTimeout(function () {
              store.del(wsk);
              delete state.review[wsk]; delete state.wrongOpen[wsk];
              render();
              toast('오답 노트에서 지웠어요!');
            }, 900);
          } else {
            srv.bad = true; srv.sAssign = []; srv.sIdx = 0;
            render();
          }
        } else {
          render();
        }
        break;
      }
      case 'edit-name': state.editingName = !state.editingName; render(); break;
      case 'save-name': {
        var inp = document.getElementById('nickInput');
        var v = inp ? inp.value.trim() : '';
        if (v.length > 12) v = v.slice(0, 12);
        if (v) { store.set(P + 'nickname', v); toast('이름을 저장했어요'); }
        state.editingName = false; render();
        break;
      }
      case 'switch-guardian': openGuardianPinSheet('profile'); break;
      case 'switch-student':
        state.role = 'student'; store.set(roleKey(), 'student'); navStack = []; closeSheet();
        switchTab('home'); syncKick(); break;
      case 'logout': openLogoutSheet(); break;
      case 'confirm-logout':
        closeSheet(); stopAudio(); store.del(roleKey()); state.role = null; navStack = []; state.lec = null; state.quizInfo = null; state.doneInfo = null;
        setRoute('login'); render(); break;
      case 'reset-data': openResetSheet(); break;
      case 'confirm-reset':
        closeSheet();
        ['xp', 'nickname'].concat(store.keys(P + 'done_'), store.keys(P + 'quiz_'), store.keys(P + 'wrong_'), store.keys(P + 'practice_'), store.keys(P + 'speak_'), store.keys(P + 'visited_words_'), store.keys(P + 'audio_done_'), store.keys(MP)).forEach(function (k) {
          store.del(k.indexOf(P) === 0 ? k : P + k);
        });
        toast('학습 데이터를 초기화했어요');
        state.quizInfo = null; state.review = {}; state.wrongOpen = {};
        switchTab('home');
        break;
      case 'open-notices': openNoticesSheet(); break;
      case 'notice-go': {
        var tg = el.getAttribute('data-target');
        closeSheet();
        if (tg === 'next') { var nl = nextLesson(); if (nl) startLecture(nl.id); }
        else if (tg === 'wrong') pushAndRoute('wrong');
        else if (tg === 'badges') pushAndRoute('badges');
        else if (tg === 'report') switchTab('record');
        else if (tg === 'math') switchTab('math');
        else switchTab('home');
        break;
      }
      /* ---- 🧮 수학 ---- */
      case 'math-open': closeSheet(); switchTab('math'); break;
      case 'math-home-go': {
        // 홈 수학 카드 → 지금 차례인 정규 단원 1개만 바로: 한 입 개념 전이면 개념, 아니면 이어서/새 세트/다시 도전
        var hi = mathCurrentIdx();
        if (hi < 0) { closeSheet(); switchTab('math'); break; }
        var hu = mathCoreUnits()[hi];
        if (!mathStats(hu).seen) mathOpenConcept(hu.id); else mathOpenQuiz(hu.id);
        break;
      }
      case 'math-unit': mathOpenConcept(el.getAttribute('data-unit')); break;
      case 'math-concept-back': back(); break;
      case 'math-go-list': switchTab('math'); break;
      case 'math-start-quiz': mathOpenQuiz(el.getAttribute('data-unit') || state.mathUnitId); break;
      case 'math-quiz-new': mathStartRound(el.getAttribute('data-unit') || state.mathUnitId, 'set'); break;
      case 'math-quiz-resume': mathOpenQuiz(el.getAttribute('data-unit') || state.mathUnitId); break;
      case 'math-quiz-retry': mathStartRound(el.getAttribute('data-unit') || state.mathUnitId, 'retry'); break;
      case 'math-wrong-start': mathStartRound(el.getAttribute('data-unit') || state.mathUnitId, 'wrong'); break;
      case 'math-quiz-close': state.mathRound = null; switchTab('math'); break;
      case 'math-concept-sheet': openMathConceptSheet(); break;
      case 'math-pick': mathPick(parseInt(el.getAttribute('data-i'), 10)); break;
      case 'math-next': mathNext(); break;
      case 'math-to-list': state.mathResult = null; switchTab('math'); break;
      case 'math-retry-set': {
        var mr0 = state.mathResult;
        if (mr0) mathStartRound(mr0.unitId, 'retry');
        break;
      }
      case 'math-next-set': {
        var mr1 = state.mathResult;
        if (mr1) mathStartRound(mr1.unitId, 'set');
        break;
      }
      case 'math-next-unit': {
        var ni = mathCurrentIdx();
        if (ni < 0) { state.mathResult = null; switchTab('math'); break; }
        var nu = mathCoreUnits()[ni];
        if (!mathStats(nu).seen) mathOpenConcept(nu.id); else mathOpenQuiz(nu.id);
        break;
      }
      case 'math-retry-wrong-result': {
        var mr = state.mathResult;
        if (mr) {
          var wids = mr.results.filter(function (x) { return !x.ok; }).map(function (x) { return x.id; });
          mathStartRoundIds(mr.unitId, wids, 'wrong');
        }
        break;
      }
      case 'math-next-round': {
        var mr2 = state.mathResult;
        if (mr2) mathStartRound(mr2.unitId, 'set');
        break;
      }
    }
  });

  // flashcard swipe (left/right) on the words step
  var touchX = null, touchY = null;
  document.addEventListener('touchstart', function (e) {
    if (state.route === 'lecture' && state.lec && state.lec.step === 1 && e.touches.length === 1) {
      touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
    } else { touchX = null; }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    touchX = null; touchY = null;
    if (state.route !== 'lecture' || !state.lec || state.lec.step !== 1) return;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      var swDeck = deckWords(state.lec.lesson);
      if (dx < 0 && state.lec.wordIdx < swDeck.length - 1) { state.lec.wordIdx++; state.lec.wordAnim = 'l'; render(); }
      else if (dx > 0 && state.lec.wordIdx > 0) { state.lec.wordIdx--; state.lec.wordAnim = 'r'; render(); }
    }
  }, { passive: true });

  // keyboard: Enter saves nickname / submits family code / submits guardian PIN
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target || !e.target.id) return;
    if (state.editingName && e.target.id === 'nickInput') {
      var btn = document.querySelector('[data-act="save-name"]');
      if (btn) btn.click();
    } else if (e.target.id === 'guardianPin') {
      e.preventDefault();
      submitGuardianPin();
    } else if (e.target.id === 'syncCode') {
      var sbtn = document.querySelector('[data-act="sync-connect"]');
      if (sbtn) sbtn.click();
    } else if (e.target.id === 'tutorInput') {
      e.preventDefault();
      var tbtn = document.querySelector('[data-act="tutor-send"]');
      if (tbtn) tbtn.click();
    }
  });

  // 보호자 비밀번호 입력칸: 숫자만 남기고, 다시 입력하면 오류 안내를 지운다
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'guardianPin') return;
    var digits = (e.target.value || '').replace(/[^0-9]/g, '');
    if (digits !== e.target.value) e.target.value = digits;
    var err = document.getElementById('guardianPinError');
    if (err && err.classList.contains('show')) pinShowError('');
  });

  // 🤖 튜터 사진 고르기 (input type=file change)
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'tutorPhotoInput') return;
    var f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) tutorPickPhoto(f);
  });

  // speech voice warm-up
  if (speechSupported && window.speechSynthesis.getVoices) { try { window.speechSynthesis.getVoices(); } catch (e) {} }
  if (speechSupported) { try { window.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }

  /* ================= 🧹 옛 4~8주차 스텁 기록 자동 초기화 (A안 · 1회성) ================= */
  // 4주차 배포 전 라이브(89ee527)에는 4-1~8-5가 옛 스텁으로 있었고 새 앱과 같은 저장 키(eaw_done_4-1 등)를 썼다.
  // 배포 후 처음 실행할 때 1회만: 4-1~4-5의 옛 스텁 기록과 잠겨 있는 5-1~8-5의 모든 기록을 지운다.
  //  - 원본은 가족 동기화 대상이 아닌 기기 로컬 키(legacy_w4_backup_v1)에 백업한다.
  //  - 삭제는 store.del()로 해서 클라우드(eaw_progress)에도 삭제 표시(tombstone)가 전파된다.
  //  - 옛 완료 강 수 × 100 XP만큼 eaw_xp에서 차감한다(0 미만 없음). 1~3주차(1-1~3-5) 기록·오답·XP는 건드리지 않는다.
  //  - 새 4주차 기록(practice_4-x === '7' 또는 T0 이후 시각의 done/quiz/오답)만 있는 기기와
  //    이미 마이그레이션한 기기(legacy_w4_migrated_v1)는 건드리지 않는다.
  var LEGACY_MIGRATE_KEY = 'legacy_w4_migrated_v1';  // 기기 로컬 마커 (eaw_ 접두사가 아니어서 동기화 제외)
  var LEGACY_BACKUP_KEY = 'legacy_w4_backup_v1';     // 지운 원본 보관 (동기화 제외)
  var LEGACY_W4_T0 = Date.parse('2026-12-22T00:00:00+09:00');  // 배포 기준 시각 T0 (이 시각 전 4주차 기록 = 옛 스텁)
  var LEGACY_W4_IDS = ['4-1', '4-2', '4-3', '4-4', '4-5', '5-1', '5-2', '5-3', '5-4', '5-5', '6-1', '6-2', '6-3', '6-4', '6-5', '7-1', '7-2', '7-3', '7-4', '7-5', '8-1', '8-2', '8-3', '8-4', '8-5'];
  function legacyWrongKeysOf(lid) { return store.keys(P + 'wrong_' + lid + '_'); }
  function legacyLessonKeysOf(lid) {
    return [P + 'done_' + lid, P + 'quiz_' + lid, P + 'practice_' + lid, P + 'visited_words_' + lid, P + 'audio_done_' + lid, P + 'speak_' + lid];
  }
  // 4-1~4-5 기록이 새 4주차 것인가: 연습 7문항(practice_4-x === '7') 또는 T0 이후 시각의 기록(또는 새 앱에만 있는 말하기 기록)
  function legacyIsNewW4(lid) {
    var pr = store.get(P + 'practice_' + lid, '');
    if (pr === '7') return true;    // 새 4주차 연습 7문항
    if (pr === '3') return false;   // 옛 스텁 연습 3문항 — 시각과 무관하게 옛 기록
    var d = store.get(P + 'done_' + lid, '');
    if (d) { var dt = Date.parse(d); if (isFinite(dt) && dt >= LEGACY_W4_T0) return true; }
    var q = getQuizRecord(lid);
    if (q && Number(q.at) >= LEGACY_W4_T0) return true;
    var wks = legacyWrongKeysOf(lid);
    for (var i = 0; i < wks.length; i++) {
      try { var w = JSON.parse(store.get(wks[i], 'null')); if (w && Number(w.at) >= LEGACY_W4_T0) return true; } catch (e) {}
    }
    if (store.get(P + 'speak_' + lid, null) !== null) return true;
    return false;
  }
  // 4-1~4-5 한 강의 옛 스텁 기록이 남아 있는가 (새 기록은 제외)
  function legacyIsOldW4(lid) {
    if (legacyIsNewW4(lid)) return false;
    if (store.get(P + 'practice_' + lid, '') === '3') return true;   // 옛 스텁 연습 3문항
    var keys = legacyLessonKeysOf(lid).concat(legacyWrongKeysOf(lid));
    for (var i = 0; i < keys.length; i++) if (store.get(keys[i], null) !== null) return true;
    return false;
  }
  function legacyW4Migrate() {
    try {
      if (localStorage.getItem(LEGACY_MIGRATE_KEY)) return false;   // 이미 1회 실행함 (멱등)
      var removed = {}, keys = [], oldDone = 0;
      LEGACY_W4_IDS.forEach(function (lid) {
        if (lid.indexOf('4-') === 0 && !legacyIsOldW4(lid)) return;   // 새 4주차 기록(또는 기록 없음)은 유지
        legacyLessonKeysOf(lid).concat(legacyWrongKeysOf(lid)).forEach(function (k) {
          var v = store.get(k, null);
          if (v === null) return;
          removed[k] = v; keys.push(k);
          if (k === P + 'done_' + lid) oldDone++;
        });
      });
      var xpBefore = getXp();
      var deducted = oldDone * XP_PER_LESSON;
      var xpAfter = Math.max(0, xpBefore - deducted);
      if (keys.length) {
        localStorage.setItem(LEGACY_BACKUP_KEY, JSON.stringify({ v: 1, at: new Date().toISOString(), xpBefore: xpBefore, xpAfter: xpAfter, deducted: deducted, keys: removed }));
      }
      keys.forEach(function (k) { store.del(k); });   // 삭제 표시(tombstone)가 가족 동기화 클라우드에도 전파된다
      if (deducted > 0) store.set(P + 'xp', xpAfter);
      localStorage.setItem(LEGACY_MIGRATE_KEY, JSON.stringify({ v: 1, at: new Date().toISOString(), removed: keys.length, deducted: deducted }));
      return keys.length > 0;
    } catch (e) { return false; }
  }

  /* ================= boot ================= */
  function boot() {
    syncLoad();
    legacyW4Migrate();
    mathMigrateMoved();
    var role = store.get(roleKey(), '');
    if (role === 'student' || role === 'guardian') {
      state.role = role;
      if (role === 'guardian') setRoute('report');
      else {
        var t = 'home', lsSub = 'eng';
        try { t = sessionStorage.getItem('eaw_tab') || 'home'; } catch (e) {}
        try { lsSub = sessionStorage.getItem('eaw_lecture_subject') === 'math' ? 'math' : 'eng'; } catch (e) {}
        // 옛 세션 탭 'math'(5탭 시절) → 강의 탭의 수학 세그먼트로 자동 매핑
        if (t === 'math') { t = 'lectures'; lsSub = 'math'; }
        state.lectureSubject = lsSub;
        state.tab = ['home', 'lectures', 'record', 'profile'].indexOf(t) !== -1 ? t : 'home';
        setRoute(state.tab === 'home' ? 'home' : state.tab === 'lectures' ? 'lectures' : state.tab === 'record' ? 'report' : 'profile');
      }
    } else {
      setRoute('login');
    }
    render();
    syncBoot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
