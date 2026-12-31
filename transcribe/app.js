/* تفريغ — offline training PWA. No dependencies. */
'use strict';
(function () {
  /* توافق مع WebView قديم: \p{L} مش مدعوم قبل Chrome 64 وبيوقف الملف كله عند التحميل.
     فبنبني التعبيرات بـ new RegExp جوه try، ولو مش مدعومة بنرجع لمدى الحروف العربي/اللاتيني. */
  var RX = (function () {
    var CLS = '[^0-9A-Za-z\\u0621-\\u064A\\u0671-\\u06D3\\u0660-\\u0669\\u06F0-\\u06F9]';
    var CLSU = '[^\\p{L}\\p{N}]';
    function mk(src, flags) { try { return new RegExp(src, flags); } catch (e) { return new RegExp(CLS, flags); } }
    function mkEdge(flags) { try { return new RegExp('^' + CLSU + '+|' + CLSU + '+$', flags); } catch (e) { return new RegExp('^' + CLS + '+|' + CLS + '+$', flags); } }
    return { nonWord: mk(CLSU, 'gu'), run: mk(CLSU + '+', 'gu'), end: mk(CLSU + '+$', 'gu'), edge: mkEdge('gu') };
  })();
  /* ---------------- tiny helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const round = (n) => Math.round(n);
  const mmss = (t) => {
    t = Math.max(0, Math.floor(t || 0));
    const m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  };
  const icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>';

  /* ---------------- storage ---------------- */
  const LS_KEY = 'tafreeg.v1';
  const defaultState = () => ({
    v: 1, firstRun: true, sessions: 0, lastModule: 'clips', lastClip: null,
    quiz: { best: 0, last: 0, runs: 0 },
    typing: { bestWpm: 0, bestAcc: 0, runs: 0 },
    clips: {},
    lessons: {},
    settings: { rate: 0, cur: 'ج.م' },
    session: null,
    writing: {},
    translation: {},
    summary: {}
  });
  let state = defaultState();
  function load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p && p.v === 1) state = Object.assign(defaultState(), p);
    } catch (e) { /* ignore */ }
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------------- تصدير + جلسة عمل + إحصاء أسبوعي ---------------- */
  // بتنزيل نص كملف .txt على الجهاز نفسه (شغال offline ومن غير أي سيرفر).
  function downloadText(name, text) {
    try {
      const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(url); a.remove(); } catch (e) { } }, 2000);
      return true;
    } catch (e) { return false; }
  }
  // الشكل اللي شركات التفريغ بتقبله: نص عادي، مسافة واحدة، من غير فراغات زيادة.
  function cleanForDelivery(text) {
    return String(text == null ? '' : text)
      .replace(/\r/g, '')
      .split('\n')
      .map((l) => l.replace(/[ \t]+/g, ' ').trim())
      .filter((l) => l.length)
      .join('\n');
  }
  function money(cur, rate, minutes) {
    if (!rate) return null;
    return Math.round(minutes * rate * 100) / 100;
  }
  function sessionAdd(secs, words) {
    if (!state.session) return;
    state.session.secs += Math.max(0, Number(secs) || 0);
    state.session.words += Math.max(0, Number(words) || 0);
    state.session.clips = (state.session.clips || 0) + 1;
    save();
  }
  function wordCount(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean).length;
  }
  // إحصاء آخر ٧ أيام من سجل المحاولات المحفوظ على الجهاز.
  function weeklyStats() {
    const hist = (state.history || []).filter((h) => h && h.at);
    const now = Date.now();
    const DAY = 86400000;
    const A = window.TafreegAnalytics;
    const accOf = (h) => {
      try {
        const r = A && A.analyzeAttempt ? A.analyzeAttempt(h.reference, h.typed, { seconds: h.seconds || 0 }) : null;
        const v = r ? (r.acc != null ? r.acc : r.accuracy) : null;
        return typeof v === 'number' ? Math.round(v) : null;
      } catch (e) { return null; }
    };
    const rows = hist.filter((h) => h.at > now - 7 * DAY);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const to = now - i * DAY;
      const from = to - DAY;
      const dayRows = rows.filter((h) => h.at > from && h.at <= to);
      const accs = dayRows.map(accOf).filter((v) => v != null);
      days.push({
        acc: accs.length ? Math.round(accs.reduce((a, b) => a + b, 0) / accs.length) : null,
        n: dayRows.length,
        secs: dayRows.reduce((a, h) => a + (Number(h.seconds) || 0), 0)
      });
    }
    const accs = rows.map(accOf).filter((v) => v != null);
    const secs = rows.reduce((a, h) => a + (Number(h.seconds) || 0), 0);
    const words = rows.reduce((a, h) => a + wordCount(h.typed), 0);
    return {
      attempts: rows.length,
      acc: accs.length ? Math.round(accs.reduce((a, b) => a + b, 0) / accs.length) : 0,
      secs: secs,
      words: words,
      wpm: secs > 20 ? Math.round((words / secs) * 60) : 0,
      days: days
    };
  }

  /* ---------------- text engine ---------------- */
  const DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function normWord(w) {
    return String(w).toLowerCase()
      .replace(DIAC, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
      .replace(RX.nonWord, '');
  }
  function tokens(text) {
    const out = [];
    String(text).split(/(\s+)/).forEach((p) => {
      if (!p) return;
      if (/^\s+$/.test(p)) { if (out.length && p.indexOf('\n') > -1) out[out.length - 1].nl = true; return; }
      out.push({ raw: p, core: normWord(p), nl: false });
    });
    // الرقم وأي شكل مكتوب ليه (كلمات مصرية أو فصحى أو نسبة) بيتحولوا لتوكن واحد
    if (window.TafreegNumbers) return window.TafreegNumbers.merge(out, {});
    return out;
  }
  function lev(a, b) {
    a = a || ''; b = b || '';
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    if (Math.abs(a.length - b.length) > 3 && a.length > 6) return 99;
    let prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function align(refT, usrT) {
    const n = refT.length, m = usrT.length;
    const N = window.TafreegNumbers;
    const eqKey = (a, b) => (N && N.keysMatch ? N.keysMatch(a, b) : a === b);
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = eqKey(refT[i].core, usrT[j].core)
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      const same = eqKey(refT[i].core, usrT[j].core);
      // لو فيه تطابق وممكن يبقى جزء من أطول سلسلة، خده دايمًا — وإلا المسار بيضيع توكنات متطابقة
      if (same && dp[i][j] === dp[i + 1][j + 1] + 1) { ops.push({ t: 'ok', r: i, u: j }); i++; j++; }
      else if (same) { ops.push({ t: 'miss', r: i }); i++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: 'miss', r: i }); i++; }
      else { ops.push({ t: 'extra', u: j }); j++; }
    }
    while (i < n) { ops.push({ t: 'miss', r: i }); i++; }
    while (j < m) { ops.push({ t: 'extra', u: j }); j++; }
    return ops;
  }
  function classify(refT, usrT, ops) {
    const out = [];
    let k = 0;
    while (k < ops.length) {
      const o = ops[k];
      if (o.t === 'ok') { out.push(o); k++; continue; }
      const run = [];
      while (k < ops.length && ops[k].t !== 'ok') { run.push(ops[k]); k++; }
      const miss = run.filter((x) => x.t === 'miss');
      const extra = run.filter((x) => x.t === 'extra');
      const pairs = Math.min(miss.length, extra.length);
      for (let q = 0; q < pairs; q++) {
        const r = miss[q].r, u = extra[q].u;
        const d = lev(refT[r].core, usrT[u].core);
        out.push({ t: d <= 2 && refT[r].core.length > 2 ? 'spell' : 'wrong', r: r, u: u });
      }
      for (let q = pairs; q < miss.length; q++) out.push({ t: 'miss', r: miss[q].r });
      for (let q = pairs; q < extra.length; q++) out.push({ t: 'extra', u: extra[q].u });
    }
    return out;
  }
  function scoreTranscription(ref, user) {
    const refT = tokens(ref), usrT = tokens(user);
    const ops = classify(refT, usrT, align(refT, usrT));
    const c = { ok: 0, miss: 0, extra: 0, spell: 0, wrong: 0 };
    ops.forEach((o) => { c[o.t] = (c[o.t] || 0) + 1; });
    const denom = Math.max(refT.length, usrT.length) || 1;
    const acc = clamp(Math.round((c.ok / denom) * 100), 0, 100);
    const rawWords = String(user).split(/\s+/).filter(Boolean).length;
    return { ops: ops, refT: refT, usrT: usrT, counts: c, acc: acc, refWords: refT.length, userWords: usrT.length, userRawWords: rawWords };
  }

  // خطاف للاختبارات: مقارنة نصين من برة الواجهة
  try { window.__tafreegScore = scoreTranscription; } catch (e) { /* ignore */ }

  /* ---------------- data ---------------- */
  const DATA = { app: null, rules: null, typing: null, clips: null };
  async function getJSON(p) {
    // أي بيانات نزلت مع تحديث صغير من جوه التطبيق بتاخد الأولوية على المضمّن.
    const ov = window.__TAFREEG_OVERLAY__;
    if (ov && ov.data && ov.data[p]) return ov.data[p];
    // الدروس بتيجي من ملف JS مضمّن (lessons-data.js) عشان مفيش fetch عليها خالص،
    // وباقي البيانات ليها باكدل في نسخة الـAPK.
    if (p === 'data/lessons.json' && window.__TAFREEG_LESSONS__) {
      return window.__TAFREEG_LESSONS__;
    }
    if (location.protocol === 'file:' && window.__TAFREEG_DATA__ && window.__TAFREEG_DATA__[p]) {
      return window.__TAFREEG_DATA__[p];
    }
    const r = await fetch(p, { cache: 'no-cache' });
    if (!r.ok) throw new Error('fetch failed ' + p);
    return r.json();
  }
  async function loadData() {
    const [app, rules, typing, clips, lessons, writing, translation, summarizing] = await Promise.all([
      getJSON('data/app.json'),
      getJSON('data/transcribe/rules.json'),
      getJSON('data/transcribe/typing.json'),
      getJSON('data/transcribe/clips.json'),
      getJSON('data/lessons.json').catch(() => ({ lessons: [] })),
      getJSON('data/writing/prompts.json').catch(() => ({ prompts: [] })),
      getJSON('data/translation/items.json').catch(() => ({ items: [] })),
      getJSON('data/summarizing/items.json').catch(() => ({ items: [] }))
    ]);
    DATA.app = app; DATA.rules = rules; DATA.typing = typing; DATA.clips = clips.clips;
    window.__TAFREEG_VERSION__ = (app && app.app && app.app.version) || '';
    DATA.lessons = (lessons && lessons.lessons) || [];
    DATA.writing = (writing && writing.prompts) || [];
    DATA.translation = (translation && translation.items) || [];
    DATA.summarizing = (summarizing && summarizing.items) || [];
  }

  /* ---------------- toast ---------------- */
  let toastT = 0;
  // نص لاتيني جوه حاوية RTL بيتقلب ترتيبه، فبنحوّله LTR لما أغلب حروفه لاتينية.
  function latinDir(text) {
    const str = String(text || '');
    const lat = (str.match(/[A-Za-z]/g) || []).length;
    const ar = (str.match(/[\u0600-\u06FF]/g) || []).length;
    return lat > ar ? ' dir="ltr" style="text-align:left"' : '';
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------------- audio ---------------- */
  const audio = new Audio();
  audio.preload = 'metadata';
  try { window.__tafreegAudio = audio; } catch (e) { /* debug handle */ }

  /* ---------------- router ---------------- */
  let currentRoute = [];
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function parse() {
    const h = (location.hash || '#/home').replace(/^#\/?/, '');
    return h.split('/').filter(Boolean);
  }
  function setTab(name) {
    $$('.tab').forEach((a) => {
      const on = a.getAttribute('data-tab') === name;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function setTitle(t, back) {
    $('#topTitle').textContent = t;
    $('#backBtn').hidden = !back;
  }

  const VIEWS = {};

  function render() {
    if (!DATA.app) return;
    audio.pause();
    const seg = parse();
    currentRoute = seg;
    const head = seg[0] || 'home';
    let key = head;
    if (head === 'train') key = seg[1] === 'quiz' ? 'quiz' : seg[1] === 'clip' ? 'clip' : seg[1] === 'drill' ? 'drill' : 'train';
    else if (head === 'lesson') key = 'lesson';
    else if (head === 'write') key = seg[1] ? 'writeItem' : 'writeList';
    else if (head === 'trans') key = seg[1] ? 'transItem' : 'transList';
    else if (head === 'sum') key = seg[1] ? 'sumItem' : 'sumList';
    else if (head === 'updates') key = 'updates';
    const fn = VIEWS[key];
    const box = $('#view');
    if (!fn) { go('#/home'); return; }
    box.innerHTML = '';
    fn(seg, box);
    const fab = $('#coachFab');
    if (fab) fab.hidden = key !== 'clip';
    window.scrollTo(0, 0);
  }

  /* ---------------- home ---------------- */
  VIEWS.home = function () {
    setTab('home');
    setTitle('تفريغ', false);
    const clips = DATA.clips || [];
    const doneCount = clips.filter((c) => state.clips[c.id]).length;
    const bestAcc = Math.max.apply(null, [0].concat(clips.map((c) => (state.clips[c.id] ? state.clips[c.id].acc : 0))));
    const next = clips.filter((c) => !state.clips[c.id])[0] || clips[0];
    const tracks = DATA.app.tracks.map((t) => {
      const soon = t.status !== 'open';
      return '<button class="track" type="button" data-track="' + esc(t.id) + '" data-status="' + esc(t.status) + '">' +
        '<span class="track-ic">' + icon(t.icon || 'mic') + '</span>' +
        '<span class="track-body"><h3>' + esc(t.title) + (soon ? ' <span class="chip chip-soon">قريبًا</span>' : ' <span class="chip">مفتوح</span>') + '</h3>' +
        '<p>' + esc(t.desc) + '</p></span>' +
        '<span class="track-go">' + (soon ? icon('lock') : icon('play', 'ic-fill')) + '</span></button>';
    }).join('');
    $('#view').innerHTML =
      '<section class="hero">' +
      '<h1>' + esc(DATA.app.app.name) + '</h1>' +
      '<p>' + esc(DATA.app.app.tagline) + '</p>' +
      '<button class="btn btn-primary btn-lg" id="startTraining" type="button">' + icon('play') + ' ابدأ التدريب</button>' +
      '<div class="hero-meta"><span><b>' + clips.length + '</b> مقطع</span><span><b>' + DATA.rules.rules.length + '</b> قواعد</span><span><b>' + DATA.rules.quiz.length + '</b> سؤال</span></div>' +
      '</section>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + doneCount + '/' + clips.length + '</b><span>مقاطع خلصتها</span></div>' +
      '<div class="stat"><b>' + bestAcc + '%</b><span>أفضل دقة</span></div>' +
      '<div class="stat"><b>' + (state.typing.bestWpm || 0) + '</b><span>أفضل سرعة</span></div>' +
      '</div>' +
      lessonCards() +
      '<div class="sect-head"><h2>المسارات</h2></div>' + tracks +
      '<p class="tiny" style="margin-top:14px">' + esc(DATA.app.app.note) + '</p>';

    $('#startTraining').addEventListener('click', () => go(next ? '#/train/clip/' + next.id : '#/train/clips'));
    const cta = $('#lessonCta');
    if (cta) cta.addEventListener('click', () => go('#/lesson/' + firstLesson().id));
    const all = $('#lessonsAll');
    if (all) all.addEventListener('click', () => go('#/lessons'));
    $$('.track').forEach((b) => b.addEventListener('click', () => {
      const id = b.getAttribute('data-track');
      if (b.getAttribute('data-status') !== 'open') { toast('المسار ده جاي في التحديث اللي بعده'); return; }
      const dest = { writing: '#/write', translation: '#/trans', summary: '#/sum', typing: '#/train/typing', rules: '#/train/rules' };
      go(dest[id] || '#/train/clips');
    }));
  };

  /* ---------------- train (transcribe track) ---------------- */
  VIEWS.train = function (seg) {
    setTab('train');
    const sub = seg[1] || state.lastModule || 'clips';
    state.lastModule = sub; save();
    const titles = { rules: 'القواعد السبع', typing: 'تدريب الكتابة', clips: 'مقاطع التفريغ', quiz: 'اختبر نفسك', lint: 'تدقيق القواعد' };
    setTitle(titles[sub] || 'التفريغ', true);
    const tabs = [['rules', 'القواعد', 'book'], ['typing', 'الكتابة', 'keyboard'], ['clips', 'التفريغ', 'headphones'], ['lint', 'تدقيق', 'check']];
    const nav = '<div class="chips">' + tabs.map((t) =>
      '<a class="chip-btn" href="#/train/' + t[0] + '"' + (sub === t[0] ? ' aria-pressed="true"' : '') + '>' + icon(t[2]) + ' ' + t[1] + '</a>').join('') + '</div>';
    const view = $('#view');
    view.innerHTML = nav + '<div id="sub"></div>';
    const host = $('#sub');
    if (sub === 'rules') renderRules(host);
    else if (sub === 'typing') renderTyping(host);
    else if (sub === 'lint') renderLintTab(host);
    else renderClips(host);
  };

  function renderRules(host) {
    const R = DATA.rules;
    const best = state.quiz.best;
    host.innerHTML =
      '<div class="card"><h2>القواعد السبع</h2><p>' + esc(R.intro) + '</p>' +
      '<div class="row-even"><button class="btn btn-primary" id="quizBtn" type="button">اختبر نفسك</button></div>' +
      '<p class="tiny" style="margin:8px 0 0">' + R.quiz.length + ' سؤال على القواعد السبع</p>' +
      (best ? '<p class="tiny" style="margin:10px 0 0">أفضل نتيجة: <b>' + best + '/' + R.quiz.length + '</b></p>' : '') +
      '</div>' +
      R.rules.map((r) =>
        '<details class="rule"><summary><span class="rule-num">' + r.id + '</span><span>' + esc(r.title) + '</span></summary>' +
        '<div class="rule-body"><p>' + esc(r.body) + '</p>' +
        '<span class="ex ex-bad"><b>غلط</b>' + esc(r.bad) + '</span>' +
        '<span class="ex ex-good"><b>صح</b>' + esc(r.good) + '</span></div></details>').join('');
    $('#quizBtn').addEventListener('click', () => go('#/train/quiz'));
  }

  /* ---------------- quiz ---------------- */
  VIEWS.quiz = function () {
    setTab('train');
    setTitle('اختبر نفسك', true);
    const Q = DATA.rules.quiz;
    let idx = 0, right = 0, answered = false;
    const host = $('#view');

    function draw() {
      const q = Q[idx];
      host.innerHTML =
        '<div class="progress-line"><i style="width:' + round(((idx + 1) / Q.length) * 100) + '%"></i></div>' +
        '<p class="tiny">سؤال ' + (idx + 1) + ' من ' + Q.length + ' · صح ' + right + '</p>' +
        '<div class="quiz-q">' + esc(q.q) + '</div>' +
        '<div id="opts">' + q.options.map((o, i) => '<button class="opt" type="button" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div>' +
        '<div id="after"></div>';
      answered = false;
      $$('#opts .opt').forEach((b) => b.addEventListener('click', () => pick(Number(b.getAttribute('data-i')))));
    }
    function pick(i) {
      if (answered) return;
      answered = true;
      const q = Q[idx];
      const ok = i === q.answer;
      if (ok) right++;
      $$('#opts .opt').forEach((b) => {
        const bi = Number(b.getAttribute('data-i'));
        b.disabled = true;
        if (bi === q.answer) b.setAttribute('data-state', 'right');
        else if (bi === i) b.setAttribute('data-state', 'wrong');
      });
      $('#after').innerHTML =
        '<div class="explain" data-kind="' + (ok ? 'ok' : 'wrong') + '"><b>' + (ok ? 'صح' : 'غلط') + '.</b> ' + esc(q.explain) + '</div>' +
        '<button class="btn btn-primary" id="nextQ" type="button">' + (idx === Q.length - 1 ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button>';
      $('#nextQ').addEventListener('click', () => {
        if (idx === Q.length - 1) finish(); else { idx++; draw(); }
      });
    }
    function finish() {
      state.quiz.runs++;
      state.quiz.last = right;
      if (right > state.quiz.best) state.quiz.best = right;
      state.sessions++;
      save();
      const pct = round((right / Q.length) * 100);
      host.innerHTML =
        '<div class="card center"><div class="acc-ring" style="--p:' + pct + '%"><b>' + right + '/' + Q.length + '</b><span>' + pct + '%</span></div>' +
        '<h2>' + (pct >= 85 ? 'ممتاز' : pct >= 60 ? 'كويس، محتاج مراجعة' : 'راجع القواعد تاني') + '</h2>' +
        '<p class="tiny">أفضل نتيجة ليك: ' + state.quiz.best + '/' + Q.length + '</p></div>' +
        '<div class="row-even"><button class="btn btn-ghost" id="againQ" type="button">أعد الاختبار</button>' +
        '<button class="btn btn-primary" id="toRules" type="button">ارجع للقواعد</button></div>';
      $('#againQ').addEventListener('click', () => go('#/train/quiz'));
      $('#toRules').addEventListener('click', () => go('#/train/rules'));
    }
    draw();
  };

  /* ---------------- typing ---------------- */
  function renderTyping(host) {
    const list = DATA.typing.texts;
    const saved = state.typing.lastTextId;
    let cur = list.filter((t) => t.id === saved)[0] || list[0];
    let lang = cur.lang;
    let startTs = 0, timer = 0, finished = false;

    function draw() {
      startTs = 0; finished = false;
      clearInterval(timer);
      const levels = list.filter((t) => t.lang === lang);
      if (levels.indexOf(cur) === -1) cur = levels[0];
      host.innerHTML =
        '<div class="chips">' + [['ar', 'عربي'], ['en', 'English']].map((l) =>
          '<button class="chip-btn' + (l[0] === 'en' ? ' chip-en' : '') + '" type="button" data-lang="' + l[0] + '"' + (lang === l[0] ? ' aria-pressed="true"' : '') + '>' + l[1] + '</button>').join('') +
        '</div>' +
        '<div class="chips">' + levels.map((t) =>
          '<button class="chip-btn" type="button" data-id="' + t.id + '"' + (t.id === cur.id ? ' aria-pressed="true"' : '') + '>' + esc(t.level) + '</button>').join('') +
        '</div>' +
        '<div class="target" id="target" ' + (cur.lang === 'en' ? 'dir="ltr"' : '') + '></div>' +
        '<textarea class="ta" id="ta" ' + (cur.lang === 'en' ? 'dir="ltr" lang="en"' : 'dir="rtl" lang="ar"') + ' placeholder="اكتب هنا اللي شايفه فوق…" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>' +
        '<div class="meter"><div><b id="mWpm">0</b><span>كلمة/دقيقة</span></div><div><b id="mAcc">100%</b><span>دقة</span></div><div><b id="mTime">0:00</b><span>وقت</span></div></div>' +
        '<div class="row-even"><button class="btn btn-ghost" id="resetT" type="button">' + icon('replay') + ' إعادة</button>' +
        '<button class="btn btn-primary" id="doneT" type="button">' + icon('check') + ' خلّصت</button></div>' +
        '<div id="tResult"></div>';
      paint();
      const ta = $('#ta');
      ta.addEventListener('input', onInput);
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(); } });
      $('#resetT').addEventListener('click', () => { draw(); $('#ta').focus(); });
      $('#doneT').addEventListener('click', finish);
      $$('.chip-btn').forEach((b) => b.addEventListener('click', () => {
        const l = b.getAttribute('data-lang');
        const id = b.getAttribute('data-id');
        if (l) { lang = l; cur = list.filter((t) => t.lang === l)[0]; }
        if (id) cur = list.filter((t) => t.id === id)[0];
        state.typing.lastTextId = cur.id; save(); draw();
      }));
    }
    function stats() {
      const typed = $('#ta').value;
      const slice = cur.text.slice(0, typed.length);
      const wrong = lev(typed, slice);
      const correct = Math.max(0, typed.length - wrong);
      const mins = startTs ? (Date.now() - startTs) / 60000 : 0;
      const wpm = mins > 0.02 ? Math.round((correct / 5) / mins) : 0;
      const acc = typed.length ? Math.round((correct / typed.length) * 100) : 100;
      return { typed: typed, wpm: wpm, acc: clamp(acc, 0, 100), mins: mins };
    }
    function paint() {
      const typed = $('#ta').value;
      const tgt = cur.text;
      let html = '';
      for (let i = 0; i < tgt.length; i++) {
        const ch = tgt[i] === '\n' ? '⏎\n' : esc(tgt[i]);
        if (i < typed.length) html += '<span class="' + (typed[i] === tgt[i] ? 'done' : 'miss') + '">' + ch + '</span>';
        else if (i === typed.length) html += '<span class="now">' + ch + '</span>';
        else html += '<span class="todo">' + ch + '</span>';
      }
      $('#target').innerHTML = html;
    }
    function onInput() {
      if (finished) return;
      if (!startTs) { startTs = Date.now(); timer = setInterval(tick, 500); }
      paint();
      const s = stats();
      $('#mWpm').textContent = s.wpm;
      $('#mAcc').textContent = s.acc + '%';
      if (s.typed.length >= cur.text.length) finish();
    }
    function tick() {
      if (finished) return;
      const s = stats();
      $('#mTime').textContent = mmss(s.mins * 60);
      $('#mWpm').textContent = s.wpm;
      $('#mAcc').textContent = s.acc + '%';
    }
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      const s = stats();
      const secs = Math.max(1, Math.round(s.mins * 60));
      state.typing.runs++;
      state.sessions++;
      state.typing.bestWpm = Math.max(state.typing.bestWpm, s.wpm);
      state.typing.bestAcc = Math.max(state.typing.bestAcc, s.acc);
      save();
      $('#tResult').innerHTML =
        '<div class="card" style="margin-top:16px"><div class="acc-ring" style="--p:' + s.acc + '%"><b>' + s.acc + '%</b><span>دقة</span></div>' +
        '<div class="counts"><div class="count"><b>' + s.wpm + '</b><span>WPM</span></div>' +
        '<div class="count"><b>' + mmss(secs) + '</b><span>الوقت</span></div>' +
        '<div class="count"><b>' + s.typed.length + '</b><span>حرف</span></div>' +
        '<div class="count"><b>' + state.typing.bestWpm + '</b><span>أفضل سرعة</span></div></div>' +
        '<div class="row-even"><button class="btn btn-ghost" id="shareT" type="button">' + icon('share') + ' شارك النتيجة</button>' +
        '<button class="btn btn-primary" id="againT" type="button">أعد النص</button></div></div>';
      $('#againT').addEventListener('click', () => { draw(); $('#ta').focus(); });
      $('#shareT').addEventListener('click', () => shareCard({
        kind: 'typing', acc: s.acc, wpm: s.wpm, secs: secs, title: cur.title
      }));
      $('#tResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    draw();
  }



  /* ---------------- analytics (modules/analytics.js) ---------------- */

  function pushHistory(entry) {
    state.history = (state.history || []).concat([entry]).slice(-80);
    save();
  }
  function aggregateNow() {
    const A = window.TafreegAnalytics;
    if (!A || typeof A.aggregate !== 'function') return null;
    return A.aggregate(state.history || []);
  }

  /* ---------------- rules linter (modules/rules-linter.js) ---------------- */
  function lintRun(text) {
    if (!window.RulesLinter || typeof window.RulesLinter.lintTranscript !== 'function') return null;
    return window.RulesLinter.lintTranscript(text, { verbatim: 'clean' });
  }
  function renderLintResult(container, text, textarea) {
    const res = lintRun(text);
    if (!res) { container.innerHTML = '<p class="tiny">المدقق مش متحمّل.</p>'; return; }
    state.lint = { score: res.score, at: Date.now(), issues: res.issues.length };
    save();
    const issues = res.issues.slice(0, 60);
    container.innerHTML =
      '<div class="card card-flat" style="margin-top:12px">' +
      '<div class="lint-head"><div class="acc-ring" style="--p:' + res.score + '%"><b>' + res.score + '%</b><span>امتثال</span></div>' +
      '<div class="lint-sum"><b>' + res.issues.length + ' ملاحظة</b><p class="tiny">' +
      (res.summary.clean ? 'النص مطابق للقواعد السبع.' : 'دوس على أي ملاحظة يوديك للكلمة في النص، و«طبّق» بيصلّحها لو المدقق عنده تصحيح جاهز.') +
      '</p></div></div>' +
      (issues.length ? '<div class="issues">' + issues.map((it, i) =>
        '<div class="issue" data-i="' + i + '"><span class="sev ' + it.severity + '"></span>' +
        '<div class="issue-body"><b>' + esc(it.message) + '</b><span class="snip">' + esc(it.snippet) + '</span></div>' +
        (it.fix != null ? '<button class="btn btn-sm btn-ghost" data-fix="' + i + '" type="button">طبّق</button>' : '') +
        '</div>').join('') + '</div>' : '') +
      '<p class="tiny" style="margin-top:10px">ختم [غير مسموع] اقتراحه بيحط 00:00:00 كـplaceholder — لازم تكتب التوقيت الحقيقي من الصوت.</p>' +
      '</div>';
    $$('.issue', container).forEach((row) => row.addEventListener('click', (e) => {
      if (e.target && e.target.getAttribute('data-fix') != null) return;
      const it = issues[Number(row.getAttribute('data-i'))];
      if (textarea && it) { textarea.focus(); textarea.setSelectionRange(it.start, it.end); }
    }));
    $$('[data-fix]', container).forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const it = issues[Number(b.getAttribute('data-fix'))];
      if (!textarea || !it || it.fix == null) return;
      const v = textarea.value;
      textarea.value = v.slice(0, it.start) + it.fix + v.slice(it.end);
      textarea.dispatchEvent(new Event('input'));
      renderLintResult(container, textarea.value, textarea);
    }));
  }
  function renderLintTab(host) {
    host.innerHTML =
      '<div class="card card-flat"><p class="tiny">الصق أي نص تفريغ هنا، أو اكتب من الأول، والتطبيق يقولك درجة امتثال للقواعد السبع وكل ملاحظة ومكانها.</p>' +
      '<textarea class="ta" id="lintTa" dir="rtl" lang="ar" placeholder="الصق النص هنا…" spellcheck="false"></textarea>' +
      '<div class="row-even" style="margin-top:10px"><button class="btn btn-primary" id="lintGo" type="button">' + icon('check') + ' دقّق</button>' +
      '<button class="btn btn-ghost" id="lintExport" type="button">حفظ نص للتسليم</button></div>' +
      '<div id="lintOut"></div></div>';
    $('#lintGo').addEventListener('click', () => renderLintResult($('#lintOut'), $('#lintTa').value, $('#lintTa')));
    $('#lintExport').addEventListener('click', () => {
      const txt = cleanForDelivery($('#lintTa').value);
      if (!txt) { toast('اكتب أو الصق نص الأول'); return; }
      const d = new Date();
      const stamp = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      const name = 'tafreeg-' + stamp + '.txt';
      if (downloadText(name, txt)) toast('اتحفظ: ' + name);
      else toast('مش قادر أحفظ الملف على الجهاز ده');
    });
  }

  /* ---------------- clips list ---------------- */
  function renderClips(host) {
    let filter = 'all';
    let limit = 15;
    const clips = DATA.clips;
    const packIds = [];
    const packTitles = {};
    clips.forEach((c) => {
      if (!c.pack) return;
      if (packIds.indexOf(c.pack) < 0) packIds.push(c.pack);
      if (c.packTitle) packTitles[c.pack] = c.packTitle;
    });
    const matches = (c) => {
      if (filter === 'all') return true;
      if (filter === 'ar' || filter === 'en') return c.lang === filter;
      if (filter === 'fast') return (c.tags || []).indexOf('fast') > -1;
      if (filter === 'gt') return !!c.hard;
      if (filter === 'base') return !c.pack;
      if (filter.indexOf('pack:') === 0) return c.pack === filter.slice(5);
      return true;
    };
    const packLabel = (id) => {
      const t = packTitles[id];
      if (!t) return 'حزمة ' + String(id).replace(/\D+/g, '');
      const short = String(t).split('—')[0].trim();
      return short.length > 20 ? short.slice(0, 19) + '…' : short;
    };
    function draw() {
      const all = clips.filter(matches);
      const shown = all.slice(0, limit);
      const doneCount = clips.filter((c) => state.clips[c.id]).length;
      const chips = [['all', 'الكل'], ['ar', 'عربي'], ['en', 'English']];
      if (clips.some((c) => c.hard)) chips.push(['gt', 'صعب GoTranscript']);
      if (clips.some((c) => (c.tags || []).indexOf('fast') > -1)) chips.push(['fast', 'سريع']);
      if (packIds.length) chips.push(['base', 'الأساسية']);
      packIds.forEach((id) => chips.push(['pack:' + id, packLabel(id)]));
      host.innerHTML =
        '<div class="chips">' +
        chips.map((f) =>
          '<button class="chip-btn' + (f[0] === 'en' ? ' chip-en' : '') + '" type="button" data-f="' + esc(f[0]) + '"' + (filter === f[0] ? ' aria-pressed="true"' : '') + '>' + esc(f[1]) + '</button>').join('') +
        '</div>' +
        '<p class="tiny" style="margin-bottom:12px">' + doneCount + ' من ' + clips.length + ' مقطع خلصتهم. الصوت مُصنَّع للتدريب، ومش متسجل من ناس حقيقية.</p>' +
        shown.map((c) => {
          const rec = state.clips[c.id];
          return '<button class="clip" type="button" data-id="' + esc(c.id) + '">' +
            '<span class="clip-ic">' + icon(c.lang === 'en' ? 'keyboard' : 'headphones') + '</span>' +
            '<span class="clip-body"><b>' + esc(c.title) + '</b><span>' + esc(c.voiceLabel) + ' · ' + Math.round(c.dur) + ' ث</span></span>' +
            '<span class="clip-badge' + (rec ? '' : ' none') + '">' + (rec ? rec.acc + '%' : 'جديد') + '</span></button>';
        }).join('') +
        (all.length > shown.length
          ? '<button class="btn btn-ghost" id="moreClips" type="button" style="width:100%;margin-top:8px">عرض المزيد (' + (all.length - shown.length) + ')</button>'
          : '');
      $$('#sub .chip-btn').forEach((b) => b.addEventListener('click', () => { filter = b.getAttribute('data-f'); limit = 15; draw(); }));
      $$('#sub .clip').forEach((b) => b.addEventListener('click', () => go('#/train/clip/' + b.getAttribute('data-id'))));
      const more = $('#moreClips');
      if (more) more.addEventListener('click', () => { limit += 15; draw(); });
    }
    draw();
  }




  /* ---------------- analytics (modules/analytics.js) ---------------- */
  function analyzeCompat(ref, user, seconds) {
    const A = window.TafreegAnalytics;
    const refT = tokens(ref), usrT = tokens(user);
    if (!A || typeof A.analyzeAttempt !== 'function') return scoreTranscription(ref, user);
    const res = A.analyzeAttempt(ref, user, { seconds: seconds || 0 });
    const map = { correct: 'ok', ok: 'ok', miss: 'miss', missing: 'miss', spell: 'spell', spelling: 'spell', extra: 'extra', wrong: 'wrong' };
    const ops = (res.ops || []).map((o) => ({ t: map[o.t] || 'wrong', r: o.r, u: o.u }));
    const counts = { ok: 0, miss: 0, extra: 0, spell: 0, wrong: 0 };
    ops.forEach((o) => { counts[o.t] = (counts[o.t] || 0) + 1; });
    return {
      ops: ops, refT: refT, usrT: usrT, counts: counts,
      acc: clamp(Math.round(res.acc != null ? res.acc : res.accuracy), 0, 100),
      refWords: refT.length, userWords: usrT.length, raw: res
    };
  }
  function pushHistory(entry) {
    state.history = (state.history || []).concat([entry]).slice(-80);
    save();
  }
  function aggregateNow() {
    const A = window.TafreegAnalytics;
    if (!A || typeof A.aggregate !== 'function') return null;
    return A.aggregate(state.history || []);
  }

  /* ---------------- clip practice ---------------- */
  VIEWS.clip = function (seg) {
    setTab('train');
    const id = seg[2];
    const clip = DATA.clips.filter((c) => c.id === id)[0];
    const host = $('#view');
    if (!clip) { go('#/train/clips'); return; }
    state.lastClip = clip.id; save();
    setTitle(clip.title, true);
    const isEn = clip.lang === 'en';
    const speeds = [0.5, 0.75, 1, 1.25, 1.5];
    let speed = state.speed && speeds.indexOf(state.speed) > -1 ? state.speed : 1;
    let loopA = null, loopB = null, segStart = 0, playedSec = 0, playTs = 0;
    const draftKey = 'tafreeg.v1.draft.' + clip.id;

    audio.src = clip.file;
    audio.preload = 'auto';
    audio.preservesPitch = true;
    if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;
    audio.webkitPreservesPitch = true;
    audio.playbackRate = speed;

    host.innerHTML =
      '<div class="player">' +
      '<div class="player-top">' +
      '<button class="play-btn" id="playBtn" type="button" aria-label="تشغيل (Space)">' + icon('play', 'ic-fill') + '</button>' +
      '<div class="player-meta"' + (isEn ? ' dir="ltr" style="text-align:left"' : '') + '><b>' + esc(clip.title) + '</b><span>' + esc(clip.voiceLabel) + ' · ' + Math.round(clip.dur) + (isEn ? ' sec' : ' ث') + '</span></div>' +
      '</div>' +
      '<div class="seek-wrap" id="seekWrap">' +
      '<input class="seek" id="seek" type="range" min="0" max="1000" value="0" aria-label="موضع التشغيل">' +
      '<i class="ab" id="abMark" hidden></i>' +
      '</div>' +
      '<div class="player-ctrls">' +
      '<span class="time" id="time">0:00 / ' + mmss(clip.dur) + '</span>' +
      '<span style="flex:1"></span>' +
      '<button class="icon-btn" id="backBtn5" type="button" aria-label="رجوع ٥ ثواني (Shift+R)" title="رجوع ٥ ثواني">' + icon('replay') + '</button>' +
      '</div>' +
      '<div class="speeds" role="group" aria-label="سرعة التشغيل">' +
      speeds.map((s) => '<button class="speed' + (s === speed ? ' on' : '') + '" type="button" data-s="' + s + '">' + s + '×</button>').join('') +
      '</div>' +
      ((clip.tags || []).indexOf('fast') > -1
        ? '<p class="tiny fast-note" style="margin:6px 0 0">' + (isEn ? 'This clip is faster than average. Try 0.75× if you need to.' : 'المقطع ده أسرع من المتوسط — لو لقيته صعب جرّب 0.75×.') + '</p>'
        : '') +
      '<div class="loopbar">' +
      '<button class="btn btn-ghost btn-sm" id="setA" type="button">تحديد أ</button>' +
      '<button class="btn btn-ghost btn-sm" id="setB" type="button">تحديد ب</button>' +
      '<button class="btn btn-quiet btn-sm" id="clearAB" type="button" hidden>إلغاء التكرار</button>' +
      '<span class="loop-state" id="loopState">مفيش تكرار</span>' +
      '</div></div>' +
      '<textarea class="ta" id="ta" ' + (isEn ? 'dir="ltr" lang="en"' : 'dir="rtl" lang="ar"') +
      ' placeholder="' + (isEn ? 'Type what you hear…' : 'اكتب اللي سمعته…') + '" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>' +
      (clip.hint ? '<p class="tiny"' + (isEn ? ' dir="ltr" style="text-align:left"' : '') + ' style="margin:8px 0 0">' + esc(clip.hint) + '</p>' : '') +
      '<p class="tiny save-line" id="saveLine"></p>' +
      '<div class="row-even"><button class="btn btn-ghost" id="clearBtn" type="button">' + icon('x') + ' مسح</button>' +
      '<button class="btn btn-primary" id="checkBtn" type="button">' + icon('check') + ' صحّح</button></div>' +
      '<div class="keys">' +
      '<span><b>Space</b> تشغيل / إيقاف</span><span><b>R</b> تكرار من آخر نقطة بداية</span>' +
      '<span><b>Shift+R</b> رجوع ٥ ثواني</span><span><b>Enter</b> تصحيح</span>' +
      '<span><b>Ctrl+Enter</b> المقطع اللي بعده</span><span><b>Esc</b> مسح</span>' +
      '</div>' +
      '<div id="cResult"></div>';

    const playBtn = $('#playBtn'), seek = $('#seek'), time = $('#time'), ta = $('#ta');
    const saveLine = $('#saveLine'), abMark = $('#abMark'), loopState = $('#loopState');

    // restore an autosaved draft
    let draft = null;
    try { draft = localStorage.getItem(draftKey); } catch (e) { draft = null; }
    if (draft) {
      ta.value = draft;
      saveLine.textContent = 'رجّعتلك المسودة اللي كنت بتكتبها.';
    }

    let saveT = 0;
    ta.addEventListener('input', () => {
      clearTimeout(saveT);
      saveT = setTimeout(() => {
        try {
          localStorage.setItem(draftKey, ta.value);
          const d = new Date();
          saveLine.textContent = 'مسودة محفوظة تلقائيًا · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        } catch (e) { /* storage blocked */ }
      }, 500);
    });

    function setPlayIcon() {
      playBtn.innerHTML = audio.paused ? icon('play', 'ic-fill') : icon('pause', 'ic-fill');
      playBtn.setAttribute('aria-label', audio.paused ? 'تشغيل (Space)' : 'إيقاف مؤقت (Space)');
    }
    // الوقت اللي اتسمع فعلًا: بنعدّ ثواني التشغيل بس، والإيقاف مش بيتحسب.
    function flushPlay() {
      if (playTs) { playedSec += (Date.now() - playTs) / 1000; playTs = 0; }
    }
    function toggle() {
      if (audio.paused) {
        if (!segStart || Math.abs(audio.currentTime - segStart) > 0.5) segStart = audio.currentTime;
        audio.play().catch(() => toast('مش عارف أشغّل الصوت، جرّب تاني'));
      } else audio.pause();
    }
    function drawAB() {
      const clear = $('#clearAB');
      if (loopA == null) {
        abMark.hidden = true;
        loopState.textContent = 'مفيش تكرار';
        if (clear) clear.hidden = true;
        return;
      }
      if (clear) clear.hidden = false;
      if (loopB == null) {
        abMark.hidden = true;
        loopState.textContent = 'أ عند ' + mmss(loopA) + ' — حدد ب';
        return;
      }
      loopState.textContent = 'تكرار من ' + mmss(loopA) + ' لـ ' + mmss(loopB);
      if (audio.duration) {
        const from = loopA / audio.duration, to = loopB / audio.duration;
        abMark.style.insetInlineStart = (from * 100) + '%';
        abMark.style.insetInlineEnd = 'auto';
        abMark.style.width = Math.max(0.5, (to - from) * 100) + '%';
        abMark.hidden = false;
      } else {
        abMark.hidden = true;
      }
    }
    function setA() {
      loopA = Math.max(0, Math.round(audio.currentTime * 10) / 10);
      if (loopB != null && loopB <= loopA + 0.3) loopB = null;
      drawAB();
      toast('أ عند ' + mmss(loopA));
    }
    function setB() {
      if (loopA == null) { toast('حدد أ الأول'); return; }
      const t = Math.round(audio.currentTime * 10) / 10;
      if (t <= loopA + 0.3) { toast('ب لازم تكون بعد أ'); return; }
      loopB = t; drawAB(); toast('التكرار شغال من ' + mmss(loopA) + ' لـ ' + mmss(loopB));
    }
    function clearAB() { loopA = null; loopB = null; drawAB(); $('#clearAB').hidden = true; toast('اتلغى التكرار'); }

    playBtn.addEventListener('click', toggle);
    audio.addEventListener('play', () => { setPlayIcon(); playTs = Date.now(); if (!segStart) segStart = audio.currentTime; });
    audio.addEventListener('pause', () => { setPlayIcon(); flushPlay(); });
    audio.addEventListener('timeupdate', () => {
      if (loopA != null && loopB != null && audio.currentTime >= loopB) { audio.currentTime = loopA; return; }
      if (!audio.duration) return;
      seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      time.textContent = mmss(audio.currentTime) + ' / ' + mmss(audio.duration);
    });
    audio.addEventListener('ended', () => { seek.value = '0'; segStart = 0; setPlayIcon(); flushPlay(); });
    seek.addEventListener('input', () => {
      if (audio.duration) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
    });
    $$('.speed').forEach((b) => b.addEventListener('click', () => {
      speed = Number(b.getAttribute('data-s'));
      state.speed = speed; save();
      audio.playbackRate = speed;
      $$('.speed').forEach((x) => x.classList.toggle('on', Number(x.getAttribute('data-s')) === speed));
    }));
    $('#setA').addEventListener('click', setA);
    $('#setB').addEventListener('click', setB);
    $('#clearAB').addEventListener('click', clearAB);
    $('#backBtn5').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 5); segStart = audio.currentTime; });
    $('#clearBtn').addEventListener('click', () => {
      ta.value = ''; $('#cResult').innerHTML = ''; saveLine.textContent = '';
      try { localStorage.removeItem(draftKey); } catch (e) { }
      ta.focus();
    });
    $('#checkBtn').addEventListener('click', check);

    function nextClip() {
      const idx = DATA.clips.indexOf(clip);
      const next = DATA.clips[(idx + 1) % DATA.clips.length];
      go('#/train/clip/' + next.id);
    }

    function onKey(e) {
      const typing = e.target === ta || (e.target && e.target.tagName === 'TEXTAREA');
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); nextClip(); return; }
      if (typing) {
        if (e.key === 'Enter') { e.preventDefault(); check(); }
        else if (e.key === 'Escape') { e.preventDefault(); $('#clearBtn').click(); }
        return;
      }
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (e.shiftKey) { audio.currentTime = Math.max(0, audio.currentTime - 5); segStart = audio.currentTime; }
        else { audio.currentTime = segStart || 0; audio.play().catch(() => { }); }
      } else if (e.key === 'Enter') { e.preventDefault(); check(); }
      else if (e.key === 'Escape') { e.preventDefault(); $('#clearBtn').click(); }
    }
    document.addEventListener('keydown', onKey);
    const cleanup = () => document.removeEventListener('keydown', onKey);
    window.addEventListener('hashchange', cleanup, { once: true });

    drawAB();
    setPlayIcon();

    function check() {
      const user = ta.value.trim();
      if (user.length < 3) { toast('اكتب حاجة الأول'); return; }
      audio.pause();
      flushPlay();
      const secs = Math.round(playedSec);
      const sc = analyzeCompat(clip.ref, user, secs);
      const rec = state.clips[clip.id] || { acc: 0, tries: 0, wpm: 0 };
      const wpm = secs > 15 ? Math.round(((sc.userRawWords || sc.userWords) / secs) * 60) : 0;
      rec.tries++;
      if (sc.acc > (rec.acc || 0)) rec.acc = sc.acc;
      if (wpm > (rec.wpm || 0)) rec.wpm = wpm;
      rec.at = Date.now();
      state.clips[clip.id] = rec;
      state.sessions++;
      pushHistory({ reference: clip.ref, typed: user, seconds: secs, at: Date.now(), clip: clip.id });
      sessionAdd(secs, wordCount(user));
      save();
      try { window.__lastScore = sc; window.__lastTyped = user; } catch (e) { /* debug */ }
      renderResult(host, clip, sc, wpm, secs);
    }
  };

  // تقرير التصحيح الذكي: درجات لكل فئة + تفسير مختصر لكل غلطة
  function smartReportHtml(rep) {
    if (!rep) return '';
    const bar = (label, v) => (v == null
      ? '<div class="sm-row"><span>' + label + '</span><div class="bar"><i style="width:0"></i></div><b>—</b></div>'
      : '<div class="sm-row"><span>' + label + '</span><div class="bar"><i style="width:' + clamp(v, 0, 100) + '%"></i></div><b>' + v + '%</b></div>');
    const more = (it) => {
      if (it.kind === 'punctuation') return '';
      const rest = (it.samples || []).slice(1, 4).map((x) => x.expected || x.got).filter(Boolean);
      if (!rest.length) return '';
      const extra = (it.times - 1 - rest.length);
      return '<span class="sm-more">و' + rest.map((w) => '«' + esc(w) + '»').join(' و') + (extra > 0 ? ' وغيرها' : '') + '</span>';
    };
    const issue = (it) => {
      let side;
      if (it.kind === 'punctuation') side = '';
      else if (it.rule === 'missing') side = '<span class="sm-pair">ناقصة: <b>' + esc(it.expected) + '</b></span>';
      else if (it.rule === 'extra') side = '<span class="sm-pair">زيادة: <s>' + esc(it.got) + '</s></span>';
      else if (it.expected && it.got) side = '<span class="sm-pair"><s>' + esc(it.got) + '</s> ← <b>' + esc(it.expected) + '</b></span>';
      else side = '';
      return '<div class="sm-issue">' +
        '<div class="sm-issue-top"><b>' + esc(it.ruleName) + '</b>' + (it.times > 1 ? '<span class="sm-times">×' + it.times + '</span>' : '') + side + '</div>' +
        more(it) +
        '<p class="sm-exp">' + esc(it.explain) + '</p>' +
        '<p class="sm-ex">' + esc(it.example) + '</p>' +
        '<button class="sm-ask" type="button" data-coach-rule="' + esc(it.rule) + '">اشرح لي أكتر</button>' +
        '</div>';
    };
    return '<div class="smart">' +
      '<div class="sm-head"><b>تقرير التصحيح</b><span class="sm-overall">' + rep.scores.overall + '%</span></div>' +
      bar('دقة الكلمات', rep.scores.accuracy) +
      bar('الإملاء', rep.scores.spelling) +
      bar('الترقيم', rep.scores.punctuation) +
      bar('السرعة', rep.scores.speed) +
      (rep.advice.length ? '<ul class="sm-advice">' + rep.advice.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul>' : '') +
      (rep.issues.length ? '<div class="sm-issues">' + rep.issues.slice(0, 6).map(issue).join('') + '</div>' : '') +
      '</div>';
  }

  // سطر صغير تحت النتيجة بيوريك الجلسة الحالية وتقدير الأجر لو حطيت سعر.
  function sessionLineHtml() {
    const s = state.session;
    if (!s) return '';
    const rate = (state.settings && state.settings.rate) || 0;
    const cur = (state.settings && state.settings.cur) || 'ج.م';
    const est = money(cur, rate, s.secs / 60);
    return '<p class="tiny center">جلسة شغالة: ' + mmss(Math.round((Date.now() - s.startedAt) / 1000)) +
      ' · ' + s.words + ' كلمة' + (est != null ? ' · تقدير ' + est + ' ' + esc(cur) : '') + '</p>';
  }

  function renderResult(host, clip, sc, wpm, secs) {
    const refLine = [], usrLine = [];
    const typedText = sc.usrT.map((t) => t.raw).join(' ');
    const byRef = {}, byUsr = {};
    sc.ops.forEach((o) => {
      if (o.r != null) byRef[o.r] = o;
      if (o.u != null) byUsr[o.u] = o;
    });
    const wrap = (txt, cls) => '<span class="w ' + cls + '">' + esc(txt) + '</span>';
    sc.refT.forEach((t, i) => {
      const o = byRef[i] || { t: 'ok' };
      const cls = o.t === 'ok' ? 'ok' : o.t === 'miss' ? 'miss' : o.t === 'spell' ? 'spell' : 'wrong';
      refLine.push(wrap(t.raw, cls));
      if (t.nl) refLine.push('<br>');
    });
    sc.usrT.forEach((t, i) => {
      const o = byUsr[i] || { t: 'ok' };
      const cls = o.t === 'ok' ? 'ok' : o.t === 'extra' ? 'extra' : o.t === 'spell' ? 'spell' : 'wrong';
      usrLine.push(wrap(t.raw, cls));
      if (t.nl) usrLine.push('<br>');
    });
    // فروق شكلية: الكلمة صح بس الرسم مختلف (تشكيل/همزة/تاء مربوطة) — مش غلطة.
    const shapeOnly = [];
    const lettersOf = (x) => String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(RX.nonWord, '');
    sc.ops.forEach((o) => {
      if (o.t !== 'ok' || o.r == null || o.u == null) return;
      const r = sc.refT[o.r], u = sc.usrT[o.u];
      if (!r || !u) return;
      // نفس الكلمة بالحروف، بس الرسم مختلف (همزة/تاء مربوطة/تشكيل) — مش غلطة ومش ترقيم
      const strip = (x) => String(x).replace(RX.end, '');
      if (lettersOf(r.raw) !== lettersOf(u.raw) && normWord(r.raw) === normWord(u.raw) && !shapeOnly.some((x) => x.got === strip(u.raw))) {
        shapeOnly.push({ got: strip(u.raw), right: strip(r.raw) });
      }
    });
    const lintNow = (function () { try { return lintRun(typedText); } catch (e) { return null; } })();
    const box = $('#cResult');
    const report = (window.TafreegReport && window.TafreegReport.build)
      ? window.TafreegReport.build(clip.ref, typedText, {
        seconds: secs,
        analytics: window.TafreegAnalytics,
        targetWpm: clip.lang === 'en' ? 50 : 40
      })
      : null;
    box.innerHTML =
      '<div class="card" id="resCard" style="margin-top:16px">' +
      '<div class="acc-ring" style="--p:' + sc.acc + '%"><b>' + sc.acc + '%</b><span>دقة</span></div>' +
      '<div class="counts">' +
      '<div class="count"><b>' + sc.counts.ok + '</b><span>صح</span></div>' +
      '<div class="count"><b>' + sc.counts.miss + '</b><span>ناقصة</span></div>' +
      '<div class="count"><b>' + sc.counts.extra + '</b><span>زيادة</span></div>' +
      '<div class="count"><b>' + (sc.counts.spell + sc.counts.wrong) + '</b><span>غلط</span></div>' +
      '</div>' +
      (wpm ? '<p class="tiny center">سرعتك في المقطع: <b>' + wpm + '</b> كلمة/دقيقة في ' + mmss(secs) + '</p>' : '') +
      sessionLineHtml() +
      (shapeOnly.length ? '<p class="tiny center">' + shapeOnly.length + ' كلمة اتقبلت رغم اختلاف الرسم (تشكيل/همزة/تاء مربوطة) — مش محسوبة غلط: <b>' +
        esc(shapeOnly.slice(0, 4).map((x) => x.right + ' ← ' + x.got).join(' · ')) + '</b></p>' : '') +
      (lintNow ? '<p class="tiny center">قواعد GoTranscript: <b>' + lintNow.score + '%</b> امتثال' + (lintNow.issues.length ? ' · ' + lintNow.issues.length + ' ملاحظة (دوس «دقّق القواعد السبع» تحت)' : ' · مطابق') + '</p>' : '') +
      smartReportHtml(report) +
      '<div class="diff-block"><h4>النص الصح</h4><div class="diff"' + latinDir(clip.ref) + '>' + refLine.join(' ') + '</div></div>' +
      '<div class="diff-block"><h4>اللي كتبته</h4><div class="diff"' + latinDir(typedText) + '>' + usrLine.join(' ') + '</div></div>' +
      '<div class="legend"><span><i style="background:var(--bad-soft)"></i>ناقصة</span><span><i style="background:var(--warn-soft)"></i>إملاء أو زيادة</span><span><i style="background:var(--ok-soft)"></i>صح</span></div>' +
      '<button class="btn btn-ghost" id="lintBtn" type="button" style="margin-top:12px">' + icon('check') + ' دقّق القواعد السبع</button>' +
      '<div id="lintOut"></div>' +
      '<div class="row-even" style="margin-top:14px"><button class="btn btn-ghost" id="shareC" type="button">' + icon('share') + ' شارك</button>' +
      '<button class="btn btn-ghost" id="exportC" type="button">' + icon('check') + ' حفظ نص للتسليم</button></div>' +
      '<div class="row-even" style="margin-top:6px"><button class="btn btn-primary" id="nextC" type="button">المقطع اللي بعده</button></div>' +
      '<button class="btn btn-quiet" id="retryC" type="button" style="margin-top:6px">' + icon('replay') + ' أعد المقطع</button>' +
      '</div>';
    const idx = DATA.clips.indexOf(clip);
    const next = DATA.clips[(idx + 1) % DATA.clips.length];
    $('#nextC').addEventListener('click', () => go('#/train/clip/' + next.id));
    $('#retryC').addEventListener('click', () => go('#/train/clip/' + clip.id));
    $('#shareC').addEventListener('click', () => shareCard({ kind: 'clip', acc: sc.acc, counts: sc.counts, wpm: wpm, title: clip.title }));
    const exportBtn = $('#exportC');
    if (exportBtn) exportBtn.addEventListener('click', () => {
      const ta2 = $('#ta');
      const txt = cleanForDelivery(ta2 ? ta2.value : typedText);
      if (!txt) { toast('مفيش نص أحفظه'); return; }
      const name = 'tafreeg-' + clip.id + '.txt';
      if (downloadText(name, txt)) toast('اتحفظ: ' + name);
      else toast('مش قادر أحفظ الملف على الجهاز ده');
    });
    const lintBtn = $('#lintBtn');
    if (lintBtn) lintBtn.addEventListener('click', () => {
      const ta = $('#ta');
      renderLintResult($('#lintOut'), ta ? ta.value : '', ta);
    });
    // النتيجة بتتفتح تحت الهيدر والمشغّل الثابت، فبننزّل لكارت النتيجة نفسه لحد تحتهم.
    const card = $('#resCard');
    if (card) {
      const player = document.querySelector('.player');
      const head = document.querySelector('header');
      const offset = (player ? player.getBoundingClientRect().height : 0) + (head ? head.getBoundingClientRect().height : 56) + 14;
      const top = card.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      card.focus && card.setAttribute('tabindex', '-1');
    } else box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- lessons (video) ---------------- */
  // أي درس بيتفتح بيتحفظ في كاش الـSW مرة واحدة، وبعدها بيشتغل offline.
  function lessonCached(file) {
    if (!('caches' in window)) return Promise.resolve(true);
    return caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k.indexOf('tafreeg-') === 0).map((k) => caches.open(k).then((c) => c.match(file)))
    )).then((hits) => hits.some(Boolean)).catch(() => true);
  }

  function lessonList() {
    return (DATA.lessons || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  function firstLesson() { return lessonList()[0] || null; }
  function watchedCount() { return lessonList().filter((l) => state.lessons[l.id] && state.lessons[l.id].watched).length; }

  function lessonCards() {
    const list = lessonList();
    if (!list.length) return '';
    const first = list[0];
    const seen = watchedCount();
    const cta = seen ? '' :
      '<button class="card lesson-cta" id="lessonCta" type="button">' +
      '<span class="lesson-cta-ic">' + icon('play', 'ic-fill') + '</span>' +
      '<span class="lesson-cta-body"><b>ابدأ بالدرس الأول</b><span>' + esc(first.title) + ' · ' + mmss(first.duration) + '</span></span>' +
      '</button>';
    return cta +
      '<button class="card lesson-all" id="lessonsAll" type="button">' +
      '<span class="lesson-cta-ic">' + icon('book') + '</span>' +
      '<span class="lesson-cta-body"><b>الدروس</b><span>' + seen + ' من ' + list.length + ' خلصتهم</span></span>' +
      '<span class="track-go">' + icon('play', 'ic-fill') + '</span></button>';
  }

  VIEWS.lessons = function () {
    setTab('home');
    setTitle('الدروس', true);
    const list = lessonList();
    const total = list.reduce((a, l) => a + (l.duration || 0), 0);
    const host = $('#view');
    if (!list.length) {
      host.innerHTML = '<div class="card"><h2>مفيش دروس لسه</h2></div>';
      return;
    }
    host.innerHTML =
      '<p class="tiny" style="margin-bottom:12px">' + watchedCount() + ' من ' + list.length + ' خلصتهم · إجمالي ' + mmss(total) + '</p>' +
      list.map((l) => {
        const rec = state.lessons[l.id];
        const seen = rec && rec.watched;
        const mid = rec && !seen && rec.pos > 3;
        return '<button class="clip" type="button" data-id="' + esc(l.id) + '">' +
          '<span class="clip-ic">' + icon('play', 'ic-fill') + '</span>' +
          '<span class="clip-body"><b>' + esc(l.title) + '</b><span>' + mmss(l.duration) +
          (mid ? ' · وقفت عند ' + mmss(rec.pos) : '') + '</span></span>' +
          '<span class="clip-badge' + (seen ? '' : ' none') + '">' + (seen ? 'اتفرجت' : (mid ? 'كمّل' : 'جديد')) + '</span></button>';
      }).join('') +
      '<p class="tiny" style="margin-top:14px">الدروس بتتحفظ على تليفونك وتشتغل من غير نت.</p>';
    $$('.clip').forEach((b) => b.addEventListener('click', () => go('#/lesson/' + b.getAttribute('data-id'))));
  };

  VIEWS.lesson = function (seg) {
    setTab('home');
    const list = lessonList();
    const id = seg[1];
    const lesson = list.filter((l) => l.id === id)[0];
    if (!lesson) { go('#/lessons'); return; }
    setTitle(lesson.title, true);
    const idx = list.indexOf(lesson);
    const nextL = list[idx + 1];
    const rec = state.lessons[id] || { pos: 0, watched: false };
    // جوه غلاف الأندرويد الملفات بتتخدم من اعتراض داخلي، ومشغّل الفيديو ما بيكملش
    // لما يعتمد على range على العنوان ده — فبنحمّل الملف blob ونشغّله من object URL.
    const shell = location.hostname === 'appassets.androidplatform.net';
    const host = $('#view');
    host.innerHTML =
      '<div class="video-wrap" id="vWrap">' +
      '<video id="lv"' + (shell ? '' : ' src="' + esc(lesson.file) + '"') + ' controls playsinline preload="metadata"></video>' +
      '<button class="fs-btn" id="fsBtn" type="button" aria-label="ملء الشاشة">' + icon('expand') + '<span>ملء الشاشة</span></button>' +
      '</div>' +
      '<div class="card card-flat" style="margin-top:12px">' +
      '<h2 style="margin:0 0 4px">' + esc(lesson.title) + '</h2>' +
      '<p class="tiny">الدرس ' + (idx + 1) + ' من ' + list.length + ' · ' + mmss(lesson.duration) +
      (rec.pos > 3 && !rec.watched ? ' · هيكمّل من ' + mmss(rec.pos) : '') + '</p>' +
      '<p class="tiny" id="offlineLine">بيتحمّل مرة واحدة وبعدها شغال من غير نت.</p>' +
      '<div class="row-even" style="margin-top:10px">' +
      '<button class="btn btn-ghost" id="restartL" type="button">' + icon('replay') + ' من الأول</button>' +
      (nextL ? '<button class="btn btn-primary" id="nextL" type="button">الدرس اللي بعده</button>'
             : '<button class="btn btn-primary" id="toTrain" type="button">يلا نتدرب</button>') +
      '</div></div>';

    const v = $('#lv');
    let blobUrl = '';
    if (shell) {
      const line = $('#offlineLine');
      if (line) line.textContent = 'بيتجهّز…';
      fetch(lesson.file)
        .then((r) => { if (!r.ok) throw new Error('fetch ' + r.status); return r.blob(); })
        .then((blob) => {
          blobUrl = URL.createObjectURL(blob);
          v.src = blobUrl;
          if (line) line.textContent = 'الدرس متاح من غير نت.';
        })
        .catch(() => {
          v.src = lesson.file;
          if (line) line.textContent = 'الدرس متاح من غير نت.';
        });
    }
    window.addEventListener('hashchange', () => { if (blobUrl) URL.revokeObjectURL(blobUrl); }, { once: true });
    let lastSave = 0;
    // آخر موضع معروف: الفيديو بيتمسح من الصفحة لما نسيب الشاشة، وساعتها currentTime بيرجع صفر،
    // فبنحفظ آخر قيمة حقيقية بدل ما نكتب صفر بالغلط.
    let lastPos = (state.lessons[id] && state.lessons[id].pos) || 0;
    let lastDur = lesson.duration || 0;
    function persist(force) {
      const now = Date.now();
      if (!force && now - lastSave < 2000) return;
      lastSave = now;
      const dur = lastDur || v.duration || lesson.duration || 0;
      const pos = lastPos;
      const prev = state.lessons[id] || {};
      const seen = !!prev.watched || (dur > 0 && pos >= dur - 3);
      state.lessons[id] = { pos: pos, watched: seen, at: now };
      save();
    }
    function track() {
      if (v.currentTime > 0) lastPos = v.currentTime;
      if (v.duration) lastDur = v.duration;
    }
    // كمّل من مكان ما وقف: بنحاول عند أول ما تتحمّل الميتاداتا، ومرة تانية عند canplay
    // (بعض المتصفحات بترفض القفز قبل ما يبقى فيه داتا كفاية).
    let resumed = false;
    function tryResume() {
      if (resumed) return;
      const prev = state.lessons[id];
      const dur = v.duration || 0;
      if (!prev || prev.watched || !(prev.pos > 3) || (dur && prev.pos >= dur - 5)) { resumed = true; return; }
      try { v.currentTime = prev.pos; } catch (e) { return; }
      if (Math.abs(v.currentTime - prev.pos) < 1) resumed = true;
    }
    v.addEventListener('loadedmetadata', tryResume);
    v.addEventListener('loadeddata', tryResume);
    v.addEventListener('canplay', tryResume);
    v.addEventListener('timeupdate', () => { track(); persist(false); });
    v.addEventListener('pause', () => { track(); persist(true); });
    v.addEventListener('ended', () => { state.lessons[id] = { pos: 0, watched: true, at: Date.now() }; save(); });
    window.addEventListener('hashchange', () => { track(); persist(true); }, { once: true });

    $('#fsBtn').addEventListener('click', () => {
      const wrap = $('#vWrap');
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => { }); return; }
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => { });
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      else toast('الشاشة دي مش بتدعم ملء الشاشة، استخدم زرار الفيديو');
    });
    // تحميل الدرس للكاش مرة واحدة (الباقي مش بيتحمّل غير لما يتفتح)
    const offLine = $('#offlineLine');
    if (location.protocol === 'file:') {
      // جوه الـAPK الفيديو ملف محلي أصلاً: مفيش تحميل ولا كاش
      if (offLine) offLine.textContent = 'الدرس متاح من غير نت.';
    } else {
      lessonCached(lesson.file).then((hit) => {
        if (hit) { if (offLine) offLine.textContent = 'الدرس متاح من غير نت.'; return; }
        fetch(lesson.file, { cache: 'reload' }).then(() => {
          if (offLine) offLine.textContent = 'اتحمّل خلاص — شغال من غير نت.';
        }).catch(() => { if (offLine) offLine.textContent = 'التحميل محتاج نت، جرّب تاني لما يكون فيه اتصال.'; });
      });
    }

    $('#restartL').addEventListener('click', () => { v.currentTime = 0; v.play().catch(() => { }); });
    const nx = $('#nextL');
    if (nx) nx.addEventListener('click', () => { persist(true); go('#/lesson/' + nextL.id); });
    const tt = $('#toTrain');
    if (tt) tt.addEventListener('click', () => { persist(true); go('#/train/clips'); });
  };

  /* ---------------- progress ---------------- */
  VIEWS.progress = function () {
    setTab('progress');
    setTitle('تقدّمي', false);
    const clips = DATA.clips;
    const done = clips.filter((c) => state.clips[c.id]);
    const avg = done.length ? Math.round(done.reduce((a, c) => a + state.clips[c.id].acc, 0) / done.length) : 0;
    const best = done.length ? Math.max.apply(null, done.map((c) => state.clips[c.id].acc)) : 0;
    $('#view').innerHTML =
      levelBox() +
      '<div class="row-even" style="margin:0 0 12px"><button class="btn btn-primary" id="planBtn" type="button">خطتي: إيه اللي محتاج أتمرن عليه</button></div>' +
      '<div class="row-even" style="margin:0 0 12px"><button class="btn btn-ghost" id="updBtn" type="button">التحديثات (جديد)</button></div>' +
      '<div class="stats"><div class="stat"><b>' + done.length + '/' + clips.length + '</b><span>مقاطع</span></div>' +
      '<div class="stat"><b>' + best + '%</b><span>أفضل دقة</span></div>' +
      '<div class="stat"><b>' + avg + '%</b><span>متوسط الدقة</span></div></div>' +
      '<div class="card"><h2>الكتابة</h2>' +
      '<div class="bar-row"><span>أفضل سرعة</span><div class="bar"><i style="width:' + clamp(state.typing.bestWpm, 0, 100) + '%"></i></div><b>' + state.typing.bestWpm + '</b></div>' +
      '<div class="bar-row"><span>أفضل دقة</span><div class="bar"><i style="width:' + state.typing.bestAcc + '%"></i></div><b>' + state.typing.bestAcc + '%</b></div>' +
      '<p class="tiny">هدف كويس للبداية: 40 كلمة/دقيقة بدقة 95% في العربي، و50 في الإنجليزي.</p></div>' +
      (function () {
        const agg = aggregateNow();
        if (!agg) return '';
        const trend = (agg.trend || []).slice(-14);
        const pts = trend.map((p, i) => ((trend.length > 1 ? (i / (trend.length - 1)) * 100 : 50).toFixed(1) + ',' + (32 - (Math.min(100, p.accuracy) / 100) * 28).toFixed(1))).join(' ');
        const et = agg.errorTypes || { missing: 0, spelling: 0, extra: 0, wrong: 0 };
        const totalErr = Math.max(1, et.missing + et.spelling + et.extra + et.wrong);
        const bar = (label, n, color) => '<div class="bar-row"><span>' + label + '</span><div class="bar"><i style="width:' + Math.round((n / totalErr) * 100) + '%;background:' + color + '"></i></div><b>' + n + '</b></div>';
        return '<div class="card"><h2>الأداء</h2>' +
          '<div class="stats" style="margin-bottom:10px"><div class="stat"><b>' + (agg.streakDays || 0) + '</b><span>يوم متتابع</span></div>' +
          '<div class="stat"><b>' + (agg.attempts || 0) + '</b><span>محاولة</span></div></div>' +
          (trend.length > 1 ? '<svg class="spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-label="تطور الدقة"><polyline points="' + pts + '" fill="none" stroke="var(--brand)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><p class="tiny">آخر ' + trend.length + ' يوم فيهم تدريب</p>' : '') +
          bar('ناقصة', et.missing, 'var(--bad)') + bar('إملاء', et.spelling, 'var(--warn)') + bar('زيادة', et.extra, '#8a5c12') + bar('غلط', et.wrong, '#7a3d3d') +
          '</div>';
      })() +
      (function () {
        const ses = state.session;
        const rate = (state.settings && state.settings.rate) || 0;
        const cur = (state.settings && state.settings.cur) || 'ج.م';
        const est = money(cur, rate, (ses ? ses.secs : 0) / 60);
        return '<div class="card"><h2>جلسة عمل</h2>' +
          (ses
            ? '<div class="stats" style="margin-bottom:10px">' +
              '<div class="stat"><b id="sesClock">' + mmss(Math.round((Date.now() - ses.startedAt) / 1000)) + '</b><span>وقت الجلسة</span></div>' +
              '<div class="stat"><b>' + ses.words + '</b><span>كلمة كتبتها</span></div>' +
              '<div class="stat"><b>' + mmss(ses.secs) + '</b><span>صوت فرّغته</span></div></div>' +
              (est != null ? '<p class="tiny">تقدير أجر الجلسة: <b>' + est + ' ' + esc(cur) + '</b> — على أساس ' + rate + ' ' + esc(cur) + ' لكل دقيقة صوت.</p>' : '<p class="tiny">حط سعر الدقيقة تحت عشان تشوف تقدير الأجر.</p>') +
              '<button class="btn btn-ghost" id="sesStop" type="button" style="margin-top:10px">اقفل الجلسة</button>'
            : '<p class="tiny">الجلسة بتتتبع وقتك والصوت اللي فرّغته، وتحسبلك تقدير الأجر لو حطيت سعر الدقيقة. الأرقام تقديرية للتدريب بس.</p>' +
              '<button class="btn btn-primary" id="sesStart" type="button" style="margin-top:10px">' + icon('play') + ' ابدأ جلسة</button>') +
          '<div style="margin-top:14px;display:flex;gap:10px;align-items:center">' +
          '<label class="tiny" for="rateIn" style="flex:1">سعر دقيقة الصوت</label>' +
          '<input class="ta" id="rateIn" type="number" min="0" step="0.25" inputmode="decimal" value="' + rate + '" style="max-width:120px;text-align:center;min-height:44px">' +
          '<span class="tiny">' + esc(cur) + '</span></div></div>';
      })() +
      (function () {
        const w = weeklyStats();
        if (!w.attempts) {
          return '<div class="card"><h2>آخر ٧ أيام</h2><p class="tiny">لسه مفيش تدريب في الأسبوع ده. صحّح أول مقطع وهيظهر هنا.</p></div>';
        }
        const rate = (state.settings && state.settings.rate) || 0;
        const cur = (state.settings && state.settings.cur) || 'ج.م';
        const est = money(cur, rate, w.secs / 60);
        const names = ['النهارده', 'امبارح', 'قبل يومين', 'قبل ٣ أيام', 'قبل ٤ أيام', 'قبل ٥ أيام', 'قبل ٦ أيام'];
        const bars = w.days.map((d, i) => {
          const v = d.acc == null ? 0 : d.acc;
          return '<div class="bar-row"><span>' + names[6 - i] + '</span><div class="bar"><i style="width:' + v + '%"></i></div><b>' + (d.acc == null ? '—' : d.acc + '%') + '</b></div>';
        }).join('');
        return '<div class="card"><h2>آخر ٧ أيام</h2>' +
          '<div class="stats" style="margin-bottom:10px">' +
          '<div class="stat"><b>' + w.attempts + '</b><span>محاولة</span></div>' +
          '<div class="stat"><b>' + w.acc + '%</b><span>متوسط الدقة</span></div>' +
          '<div class="stat"><b>' + (w.wpm || '—') + '</b><span>كلمة/دقيقة</span></div></div>' +
          '<p class="tiny">' + (w.wpm ? ('يعني ' + Math.round(w.wpm * 5) + ' حرف/دقيقة تقريبًا') : 'لسه محتاج بيانات أكتر لحساب الحروف/دقيقة') + '</p>' +
          '<p class="tiny">فرّغت ' + mmss(w.secs) + ' صوت وكتبت ' + w.words + ' كلمة في الأسبوع ده.' +
          (est != null ? ' تقدير الأجر: <b>' + est + ' ' + esc(cur) + '</b>.' : '') + '</p>' +
          bars + '</div>';
      })() +
      (function () {
        const agg = aggregateNow();
        if (!agg || !agg.weakestWords || !agg.weakestWords.length) return '';
        return '<div class="card"><h2>أضعف كلماتي</h2><div class="chips">' +
          agg.weakestWords.slice(0, 10).map((w) => '<span class="chip chip-plain">' + esc(w.word) + ' · ' + w.misses + '</span>').join('') +
          '</div><button class="btn btn-primary" id="drillBtn" type="button" style="margin-top:12px">تمرين على أضعف كلماتي</button></div>';
      })() +
      '<div class="card"><h2>تدقيق القواعد</h2>' +
      (state.lint ? '<div class="bar-row"><span>آخر درجة امتثال</span><div class="bar"><i style="width:' + state.lint.score + '%"></i></div><b>' + state.lint.score + '%</b></div><p class="tiny">' + (state.lint.issues || 0) + ' ملاحظة في آخر نص دقّقته.</p>'
        : '<p class="tiny">لسه مادقّقتش نص. افتح أي مقطع، صحّح، وبعدها دوس «دقّق القواعد السبع».</p>') + '</div>' +
      '<div class="card"><h2>القواعد</h2>' +
      '<div class="bar-row"><span>أفضل نتيجة</span><div class="bar"><i style="width:' + round((state.quiz.best / DATA.rules.quiz.length) * 100) + '%"></i></div><b>' + state.quiz.best + '/' + DATA.rules.quiz.length + '</b></div>' +
      '<p class="tiny">' + (state.quiz.runs ? 'اختبرت ' + state.quiz.runs + ' مرة.' : 'لسه ماختبرتش نفسك.') + '</p></div>' +
      '<div class="card"><h2>المقاطع</h2>' +
      clips.map((c) => {
        const r = state.clips[c.id];
        return '<div class="bar-row"><span>' + esc(c.title) + '</span><div class="bar"><i style="width:' + (r ? r.acc : 0) + '%"></i></div><b>' + (r ? r.acc + '%' : '—') + '</b></div>';
      }).join('') + '</div>' +
      '<button class="btn btn-ghost" id="resetAll" type="button" style="margin-top:6px">امسح تقدمي</button>' +
      '<p class="tiny center" style="margin-top:10px">كل حاجة محفوظة على تليفونك بس. مفيش سيرفر ومفيش تتبع.</p>';
    const planBtn = $('#planBtn');
    if (planBtn) planBtn.addEventListener('click', () => go('#/plan'));
    const updBtn = $('#updBtn');
    if (updBtn) updBtn.addEventListener('click', () => go('#/updates'));
    const badgesBtn = $('#badgesBtn');
    if (badgesBtn) badgesBtn.addEventListener('click', () => go('#/badges'));
    const drillBtn = $('#drillBtn');
    if (drillBtn) drillBtn.addEventListener('click', () => go('#/train/drill'));
    const sesStart = $('#sesStart');
    if (sesStart) sesStart.addEventListener('click', () => {
      state.session = { startedAt: Date.now(), words: 0, secs: 0, clips: 0 };
      save();
      toast('الجلسة بدأت');
      render();
    });
    const sesStop = $('#sesStop');
    if (sesStop) sesStop.addEventListener('click', () => {
      const s2 = state.session;
      state.session = null;
      save();
      toast(s2 ? ('قفلت جلسة ' + mmss(Math.round((Date.now() - s2.startedAt) / 1000)) + ' · ' + s2.words + ' كلمة') : 'اتقفلت');
      render();
    });
    const rateIn = $('#rateIn');
    if (rateIn) rateIn.addEventListener('change', () => {
      const v = Math.max(0, Number(rateIn.value) || 0);
      state.settings = state.settings || { rate: 0, cur: 'ج.م' };
      state.settings.rate = v;
      save();
      render();
      toast(v ? 'السعر اتحفظ' : 'السعر اتشال');
    });
    if (state.session) {
      const t = setInterval(() => {
        const el = $('#sesClock');
        if (!el || !state.session) { clearInterval(t); return; }
        el.textContent = mmss(Math.round((Date.now() - state.session.startedAt) / 1000));
      }, 1000);
      window.addEventListener('hashchange', () => clearInterval(t), { once: true });
    }
    $('#resetAll').addEventListener('click', () => {
      if (!confirm('هتمسح كل تقدمك (الدقة والسرعة والاختبارات)؟')) return;
      state = defaultState();
      state.firstRun = false;
      save();
      toast('اتمسح');
      render();
    });
  };

  /* ---------------- مسارات: كتابة / ترجمة / تلخيص ---------------- */
  function T() { return window.TafreegTracks || null; }
  function allStats() {
    const clips = state.clips || {};
    const ids = Object.keys(clips);
    let bestAcc = 0;
    ids.forEach((k) => { if ((clips[k].acc || 0) > bestAcc) bestAcc = clips[k].acc || 0; });
    const agg = aggregateNow() || {};
    return {
      clipsDone: ids.length,
      attempts: (state.history || []).length,
      typingRuns: (state.typing && state.typing.runs) || 0,
      quizBest: (state.quiz && state.quiz.best) || 0,
      writingDone: Object.keys(state.writing || {}).length,
      translationDone: Object.keys(state.translation || {}).length,
      summaryDone: Object.keys(state.summary || {}).length,
      lessonsWatched: Object.keys(state.lessons || {}).filter((k) => state.lessons[k] && state.lessons[k].watched).length,
      bestAcc: bestAcc,
      bestWpm: (state.typing && state.typing.bestWpm) || 0,
      streak: agg.streakDays || 0
    };
  }
  function levelBox() {
    const Tr = T();
    if (!Tr) return '';
    const st = allStats();
    const lv = Tr.levelOf(Tr.xpOf(st));
    return '<div class="card"><div class="bar-row"><span>المستوى: <b>' + esc(lv.level) + '</b></span>' +
      '<div class="bar"><i style="width:' + lv.pct + '%"></i></div><b>' + lv.xp + '</b></div>' +
      '<p class="tiny">' + (lv.next ? ('فاضل ' + (lv.nextAt - lv.xp) + ' نقطة للمستوى اللي بعده (' + esc(lv.next) + ')') : 'وصلت لأعلى مستوى') + '</p>' +
      '<button class="btn btn-ghost" id="badgesBtn" type="button">الشارات</button></div>';
  }

  /* ---------- الكتابة ---------- */
  VIEWS.writeList = function () {
    setTab('train');
    setTitle('كتابة محتوى', true);
    const list = DATA.writing || [];
    const host = $('#view');
    if (!list.length) { host.innerHTML = '<div class="card"><p class="tiny">مفيش برومبتات متحمّلة.</p></div>'; return; }
    host.innerHTML = '<p class="tiny" style="margin-bottom:12px">اكتب من راسك في وقت محدد، والتطبيق يحسب الكلمات والجمل الطويلة والتكرار ويقولك جاهز للتسليم ولا لأ.</p>' +
      list.map((p) => {
        const rec = state.writing[p.id];
        return '<button class="clip" type="button" data-id="' + esc(p.id) + '">' +
          '<span class="clip-ic">' + icon('pen') + '</span>' +
          '<span class="clip-body"><b>' + esc(p.title) + '</b><span>' + p.targetWords + ' كلمة · ' + p.checklist.length + ' نقاط مراجعة</span></span>' +
          '<span class="clip-badge' + (rec ? '' : ' none') + '">' + (rec ? rec.score + '%' : 'جديد') + '</span></button>';
      }).join('');
    $$('#view .clip').forEach((b) => b.addEventListener('click', () => go('#/write/' + b.getAttribute('data-id'))));
  };

  VIEWS.writeItem = function (seg) {
    setTab('train');
    const p = (DATA.writing || []).filter((x) => x.id === seg[1])[0];
    const host = $('#view');
    if (!p) { go('#/write'); return; }
    setTitle(p.title, true);
    const draftKey = 'tafreeg.v1.wdraft.' + p.id;
    let started = Date.now(), timer = null;
    host.innerHTML =
      '<div class="card card-flat"><b>' + esc(p.title) + '</b><p style="margin:8px 0 0">' + esc(p.brief) + '</p>' +
      '<p class="tiny" style="margin-top:8px">الهدف: ' + p.targetWords + ' كلمة · ' + p.tips.join(' · ') + '</p></div>' +
      '<div class="row-even" style="margin:10px 0"><span class="chip chip-plain" id="wCount">0 كلمة</span>' +
      '<span class="chip chip-plain" id="wClock">0:00</span></div>' +
      '<textarea class="ta" id="wTa" dir="rtl" lang="ar" placeholder="اكتب هنا…" spellcheck="false"></textarea>' +
      '<div class="row-even" style="margin-top:10px"><button class="btn btn-primary" id="wCheck" type="button">صحّح النص</button>' +
      '<button class="btn btn-ghost" id="wExport" type="button">حفظ نص للتسليم</button></div>' +
      '<div id="wOut"></div>';
    const ta = $('#wTa');
    try { const d = localStorage.getItem(draftKey); if (d) ta.value = d; } catch (e) { }
    const Tr = T();
    const upd = () => {
      const n = Tr ? Tr.countWords(ta.value) : 0;
      $('#wCount').textContent = n + ' كلمة';
      if (!started && ta.value.trim().length) { started = Date.now(); }
      try { localStorage.setItem(draftKey, ta.value); } catch (e) { }
    };
    ta.addEventListener('input', upd);
    upd();
    timer = setInterval(() => {
      if (!started) return;
      const s = Math.round((Date.now() - started) / 1000);
      $('#wClock').textContent = mmss(s);
    }, 1000);
    window.addEventListener('hashchange', () => clearInterval(timer), { once: true });

    $('#wExport').addEventListener('click', () => {
      const txt = cleanForDelivery(ta.value);
      if (!txt) { toast('اكتب حاجة الأول'); return; }
      const name = 'tafreeg-writing-' + p.id + '.txt';
      if (downloadText(name, txt)) toast('اتحفظ: ' + name); else toast('مش قادر أحفظ الملف');
    });

    $('#wCheck').addEventListener('click', () => {
      const txt = ta.value;
      if (Tr && Tr.countWords(txt) < 10) { toast('اكتب ١٠ كلمات على الأقل'); return; }
      const secs = started ? Math.round((Date.now() - started) / 1000) : 0;
      const res = Tr.checkWriting(txt, p, secs);
      const rec = state.writing[p.id] || { score: 0, tries: 0 };
      rec.tries++; rec.score = Math.max(rec.score || 0, res.score); rec.words = res.words; rec.cpm = res.cpm || rec.cpm || 0; rec.at = Date.now();
      state.writing[p.id] = rec;
      save();
      const checklist = p.checklist.map((c) => '<span class="chip chip-plain">' + esc(c) + '</span>').join('');
      $('#wOut').innerHTML =
        '<div class="card" style="margin-top:14px">' +
        '<div class="acc-ring" style="--p:' + res.score + '%"><b>' + res.score + '%</b><span>جودة</span></div>' +
        '<div class="counts"><div class="count"><b>' + res.words + '</b><span>كلمة</span></div>' +
        '<div class="count"><b>' + res.sentences + '</b><span>جملة</span></div>' +
        '<div class="count"><b>' + res.paragraphs + '</b><span>فقرة</span></div>' +
        '<div class="count"><b>' + (res.cpm || '—') + '</b><span>كلمة/دقيقة</span></div></div>' +
        (res.issues.length
          ? '<ul class="sm-advice">' + res.issues.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>'
          : '<p class="tiny center">مفيش ملاحظات شكلية — راجع النقاط اللي تحت قبل التسليم.</p>') +
        '<p class="tiny" style="margin-top:10px">راجع إن النص فيه:</p><div class="chips">' + checklist + '</div>' +
        '</div>';
      window.scrollTo({ top: $('#wOut').getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
    });
  };

  /* ---------- الترجمة ---------- */
  VIEWS.transList = function () {
    setTab('train');
    setTitle('ترجمة', true);
    const list = DATA.translation || [];
    const host = $('#view');
    if (!list.length) { host.innerHTML = '<div class="card"><p class="tiny">مفيش جمل متحمّلة.</p></div>'; return; }
    host.innerHTML = '<p class="tiny" style="margin-bottom:12px">ترجم الجملة، وبعدها شوف الترجمة المرجعية والفرق بينها وبين كلامك.</p>' +
      list.map((it) => {
        const rec = state.translation[it.id];
        return '<button class="clip" type="button" data-id="' + esc(it.id) + '">' +
          '<span class="clip-ic">' + icon('globe') + '</span>' +
          '<span class="clip-body"><b' + latinDir(it.source) + '>' + esc(it.source.length > 42 ? it.source.slice(0, 42) + '…' : it.source) + '</b>' +
          '<span>' + (it.dir === 'en-ar' ? 'إنجليزي ← عربي' : 'عربي ← إنجليزي') + '</span></span>' +
          '<span class="clip-badge' + (rec ? '' : ' none') + '">' + (rec ? rec.score + '%' : 'جديد') + '</span></button>';
      }).join('');
    $$('#view .clip').forEach((b) => b.addEventListener('click', () => go('#/trans/' + b.getAttribute('data-id'))));
  };

  VIEWS.transItem = function (seg) {
    setTab('train');
    const it = (DATA.translation || []).filter((x) => x.id === seg[1])[0];
    const host = $('#view');
    if (!it) { go('#/trans'); return; }
    setTitle('ترجمة', true);
    const toEn = it.dir === 'ar-en';
    host.innerHTML =
      '<div class="card card-flat"><p class="tiny">الجملة الأصلية</p>' +
      '<p style="font-size:17px;margin:6px 0 0"' + latinDir(it.source) + '>' + esc(it.source) + '</p></div>' +
      '<textarea class="ta" id="tTa" dir="' + (toEn ? 'ltr' : 'rtl') + '" lang="' + (toEn ? 'en' : 'ar') + '" placeholder="' + (toEn ? 'Type your translation…' : 'اكتب ترجمتك…') + '" spellcheck="false"></textarea>' +
      '<div class="row-even" style="margin-top:10px"><button class="btn btn-primary" id="tCheck" type="button">قارن بالمرجع</button>' +
      '<button class="btn btn-ghost" id="tReveal" type="button">ورّيني المرجع</button></div>' +
      '<div id="tOut"></div>';
    const ta = $('#tTa');
    $('#tReveal').addEventListener('click', () => {
      $('#tOut').innerHTML = '<div class="card" style="margin-top:14px"><p class="tiny">الترجمة المرجعية</p>' +
        '<p style="font-size:16px;margin:6px 0 0"' + latinDir(it.reference) + '>' + esc(it.reference) + '</p>' +
        (it.note ? '<p class="tiny" style="margin-top:8px">' + esc(it.note) + '</p>' : '') + '</div>';
    });
    $('#tCheck').addEventListener('click', () => {
      const Tr = T();
      if (!ta.value.trim()) { toast('اكتب ترجمتك الأول'); return; }
      const res = Tr.compareToReference(ta.value, it.reference);
      const rec = state.translation[it.id] || { score: 0, tries: 0 };
      rec.tries++; rec.score = Math.max(rec.score || 0, res.score); rec.at = Date.now();
      state.translation[it.id] = rec; save();
      $('#tOut').innerHTML =
        '<div class="card" style="margin-top:14px">' +
        '<div class="acc-ring" style="--p:' + res.score + '%"><b>' + res.score + '%</b><span>تطابق</span></div>' +
        '<div class="diff-block"><h4>المرجع</h4><div class="diff"' + latinDir(it.reference) + '>' + esc(it.reference) + '</div></div>' +
        '<div class="diff-block"><h4>ترجمتك</h4><div class="diff"' + latinDir(ta.value) + '>' + esc(ta.value) + '</div></div>' +
        (res.missing.length ? '<p class="tiny" style="margin-top:10px">ناقص عندك: <b>' + esc(res.missing.slice(0, 8).join(' · ')) + '</b></p>' : '') +
        (res.extra.length ? '<p class="tiny">زيادة عندك: ' + esc(res.extra.slice(0, 8).join(' · ')) + '</p>' : '') +
        (it.note ? '<p class="tiny" style="margin-top:10px">ملاحظة: ' + esc(it.note) + '</p>' : '') +
        '<p class="tiny" style="margin-top:10px">المرجع مش الترجمة الوحيدة الصح — لو معناك صح، التطبيق بيحسب الكلمات المشتركة بس.</p>' +
        '</div>';
      window.scrollTo({ top: $('#tOut').getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
    });
  };

  /* ---------- التلخيص ---------- */
  VIEWS.sumList = function () {
    setTab('train');
    setTitle('تلخيص', true);
    const list = DATA.summarizing || [];
    const host = $('#view');
    if (!list.length) { host.innerHTML = '<div class="card"><p class="tiny">مفيش نصوص متحمّلة.</p></div>'; return; }
    host.innerHTML = '<p class="tiny" style="margin-bottom:12px">اقرا النص، ولخّصه في حدود عدد الكلمات المكتوب. التطبيق يشوف النقاط الأساسية اللي لازم تكون موجودة.</p>' +
      list.map((it) => {
        const rec = state.summary[it.id];
        return '<button class="clip" type="button" data-id="' + esc(it.id) + '">' +
          '<span class="clip-ic">' + icon('book') + '</span>' +
          '<span class="clip-body"><b>' + esc(it.title) + '</b><span>' + it.keyPoints.length + ' نقاط · حتى ' + it.maxWords + ' كلمة</span></span>' +
          '<span class="clip-badge' + (rec ? '' : ' none') + '">' + (rec ? rec.score + '%' : 'جديد') + '</span></button>';
      }).join('');
    $$('#view .clip').forEach((b) => b.addEventListener('click', () => go('#/sum/' + b.getAttribute('data-id'))));
  };

  VIEWS.sumItem = function (seg) {
    setTab('train');
    const it = (DATA.summarizing || []).filter((x) => x.id === seg[1])[0];
    const host = $('#view');
    if (!it) { go('#/sum'); return; }
    setTitle(it.title, true);
    host.innerHTML =
      '<div class="card card-flat"><b>' + esc(it.title) + '</b><p style="margin:8px 0 0;line-height:1.9">' + esc(it.passage) + '</p></div>' +
      '<p class="tiny" style="margin:12px 0 6px">لخّص في ' + it.maxWords + ' كلمة أو أقل:</p>' +
      '<textarea class="ta" id="sTa" dir="rtl" lang="ar" placeholder="التلخيص…" spellcheck="false"></textarea>' +
      '<div class="row-even" style="margin-top:10px"><button class="btn btn-primary" id="sCheck" type="button">صحّح التلخيص</button></div>' +
      '<div id="sOut"></div>';
    $('#sCheck').addEventListener('click', () => {
      const Tr = T();
      const txt = $('#sTa').value;
      if (!txt.trim()) { toast('اكتب التلخيص الأول'); return; }
      const res = Tr.checkSummary(txt, it);
      const rec = state.summary[it.id] || { score: 0, tries: 0 };
      rec.tries++; rec.score = Math.max(rec.score || 0, res.score); rec.words = res.words; rec.at = Date.now();
      state.summary[it.id] = rec; save();
      $('#sOut').innerHTML =
        '<div class="card" style="margin-top:14px">' +
        '<div class="acc-ring" style="--p:' + res.score + '%"><b>' + res.score + '%</b><span>تغطية</span></div>' +
        '<div class="counts"><div class="count"><b>' + res.words + '</b><span>كلمة</span></div>' +
        '<div class="count"><b>' + res.covered.length + '/' + it.keyPoints.length + '</b><span>نقاط</span></div></div>' +
        (res.covered.length ? '<p class="tiny">غطّيت: <b>' + esc(res.covered.join(' · ')) + '</b></p>' : '') +
        (res.missed.length ? '<p class="tiny">ناقص: <b>' + esc(res.missed.join(' · ')) + '</b></p>' : '') +
        (res.words > it.maxWords ? '<p class="tiny">طوّل شوية — قلّل ' + (res.words - it.maxWords) + ' كلمة.</p>' : '') +
        '</div>';
    });
  };

  /* ---------- خطة التمرين ---------- */
  VIEWS.plan = function () {
    setTab('progress');
    setTitle('إيه اللي محتاج أتمرن عليه', true);
    const agg = aggregateNow() || {};
    const et = agg.errorTypes || { missing: 0, spelling: 0, extra: 0, wrong: 0 };
    const weakest = (agg.weakestWords || []).slice(0, 8);
    const items = [];
    if (weakest.length) {
      items.push({ t: 'كلمات بتغلط فيها كتير', d: weakest.map((w) => '«' + w.word + '» ×' + w.misses).join(' · '), b: 'تمرين على الكلمات دي', go: '#/train/drill' });
    }
    const total = et.missing + et.spelling + et.extra + et.wrong;
    if (total) {
      const worst = Object.keys(et).sort((a, b) => et[b] - et[a])[0];
      const map = { missing: ['كلمات ناقصة', 'بنسيب كلمات من غير ما نكتبها — ركّز في السرعة مش في الاختصار.', '#/train/clip/' + ((DATA.clips[0] || {}).id || '')], spelling: ['إملاء', 'غلطات إملائية — تمرين الكتابة هيظبط ده.', '#/train/typing'], extra: ['كلمات زيادة', 'بتكتب كلمات مش في الصوت — اسمع تاني قبل ما تكتب.', '#/train/clips'], wrong: ['كلمات غلط', 'بتسمع الكلمة غلط — جرّب سرعة ٠٫٧٥× في المقاطع.', '#/train/clips'] };
      const w = map[worst] || map.wrong;
      items.push({ t: w[0] + ' (' + et[worst] + ')', d: w[1], b: 'روح للتمرين', go: w[2] });
    }
    if (state.lint && state.lint.score < 85) {
      items.push({ t: 'قواعد GoTranscript', d: 'آخر درجة امتثال ' + state.lint.score + '% وفيه ' + (state.lint.issues || 0) + ' ملاحظة. القواعد السبع لازم تبقى تلقائية قبل الشغل الحقيقي.', b: 'راجع القواعد', go: '#/train/rules' });
    }
    const wRecs = Object.keys(state.writing || {}).map((k) => state.writing[k].score || 0);
    if (!wRecs.length || Math.max.apply(null, wRecs) < 70) {
      items.push({ t: 'كتابة محتوى', d: 'النص لازم يطلع منظم ومباشر — جرّب برومبت واحد واقرا الملاحظات.', b: 'افتح الكتابة', go: '#/write' });
    }
    const tRecs = Object.keys(state.translation || {}).map((k) => state.translation[k].score || 0);
    if (!tRecs.length || Math.max.apply(null, tRecs) < 70) {
      items.push({ t: 'ترجمة', d: 'الترجمة بتزود سعر الدقيقة في شغل التفريغ — ابدأ بجمل قصيرة.', b: 'افتح الترجمة', go: '#/trans' });
    }
    const sRecs = Object.keys(state.summary || {}).map((k) => state.summary[k].score || 0);
    if (!sRecs.length) {
      items.push({ t: 'تلخيص', d: 'تلخيص سريع بيوري إنك فهمت النص — ده اللي بيفرق في التقييم.', b: 'افتح التلخيص', go: '#/sum' });
    }
    if (!items.length) items.push({ t: 'كله تمام', d: 'مفيش ضعف واضح دلوقتي. كمّل مقاطع جديدة عشان الأرقام تبان.', b: 'مقاطع جديدة', go: '#/train/clips' });

    $('#view').innerHTML = '<p class="tiny" style="margin-bottom:12px">الخطة دي بتتغير لوحدها حسب آخر تدريب. كل بند جواه زرار يوديك للتمرين المناسب.</p>' +
      items.map((it, i) => '<div class="card card-flat"><b>' + esc(it.t) + '</b><p class="tiny" style="margin:6px 0 10px">' + esc(it.d) + '</p>' +
        '<button class="btn btn-primary" type="button" data-go="' + esc(it.go) + '">' + esc(it.b) + '</button></div>').join('');
    $$('#view [data-go]').forEach((b) => b.addEventListener('click', () => go(b.getAttribute('data-go'))));
  };

  /* ---------- الشارات ---------- */
  VIEWS.badges = function () {
    setTab('progress');
    setTitle('الشارات', true);
    const Tr = T();
    const st = allStats();
    const lv = Tr.levelOf(Tr.xpOf(st));
    const badges = Tr.badgesOf(st);
    const got = badges.filter((b) => b.got).length;
    $('#view').innerHTML =
      '<div class="card"><div class="stats"><div class="stat"><b>' + esc(lv.level) + '</b><span>المستوى</span></div>' +
      '<div class="stat"><b>' + lv.xp + '</b><span>نقطة</span></div>' +
      '<div class="stat"><b>' + got + '/' + badges.length + '</b><span>شارة</span></div></div>' +
      '<div class="bar-row"><span>للمستوى اللي بعده</span><div class="bar"><i style="width:' + lv.pct + '%"></i></div><b>' + lv.pct + '%</b></div></div>' +
      '<div class="card"><h2>الشارات</h2>' +
      badges.map((b) => '<div class="bar-row"><span>' + (b.got ? '🏅 ' : '⬜ ') + esc(b.label) + '<br><span class="tiny">' + esc(b.desc) + '</span></span><b>' + (b.got ? '✓' : '—') + '</b></div>').join('') +
      '</div>';
  };

  /* ---------------- التحديثات ---------------- */
  VIEWS.updates = function () {
    setTab('progress');
    setTitle('التحديثات', true);
    const U = window.TafreegUpdate;
    const host = $('#view');
    if (!U) { host.innerHTML = '<div class="card"><p class="tiny">موديول التحديثات مش متحمّل.</p></div>'; return; }
    const cur = U.currentVersion();
    const ov = U.overlayInfo();
    const last = U.lastCheck();
    let found = null;

    function paint(status) {
      host.innerHTML =
        '<div class="card"><h2>نسختك</h2>' +
        '<div class="stats"><div class="stat"><b>' + esc(cur) + '</b><span>النسخة المضمّنة</span></div>' +
        '<div class="stat"><b>' + (ov ? esc(ov.version) : '—') + '</b><span>تحديث مطبّق</span></div></div>' +
        '<p class="tiny">آخر فحص: ' + (last ? new Date(last).toLocaleString('ar-EG') : 'لسه مفيش') + '</p>' +
        '<button class="btn btn-primary" id="updCheck" type="button">افحص التحديثات</button>' +
        (ov ? '<button class="btn btn-ghost" id="updBack" type="button" style="margin-top:8px">رجّع النسخة المضمّنة</button>' : '') +
        '<div id="updOut"></div></div>' +
        '<div class="card"><h2>إزاي بيشتغل</h2><p class="tiny">التحديث الصغير بينزّل الملفات اللي اتغيرت بس (الكود والبيانات)، وحجمه عادةً أقل من ميجا بدل ما تنزّل التطبيق كله. تقدّمك في التمارين مش بيتلمس. لو التحديث ما اشتغلش، التطبيق بيرجع للنسخة المضمّنة لوحده.</p></div>';
      if (status) $('#updOut').innerHTML = status;
      $('#updCheck').addEventListener('click', check);
      const back = $('#updBack');
      if (back) back.addEventListener('click', () => {
        if (!confirm('هترجع للنسخة المضمّنة في التطبيق وتمسح التحديث الصغير؟')) return;
        U.rollback();
        location.reload();
      });
    }

    async function check() {
      const out = $('#updOut');
      out.innerHTML = '<p class="tiny">بيدوّر على تحديث…</p>';
      try {
        found = await U.fetchVersion();
      } catch (e) {
        out.innerHTML = '<p class="tiny">مش قادر أفحص دلوقتي (' + esc(String(e.message || e)) + '). محتاج نت عشان الفحص بس — التطبيق نفسه شغال من غير نت.</p>';
        return;
      }
      const newer = U.cmpVer(found.version, cur) > 0;
      if (!newer) {
        out.innerHTML = '<p class="tiny">إنت على آخر نسخة (' + esc(cur) + ').</p>';
        return;
      }
      const notes = (found.notes || []).map((n) => '<li>' + esc(n) + '</li>').join('');
      if (found.content) {
        out.innerHTML = '<div class="card card-flat" style="margin-top:12px"><b>نسخة ' + esc(found.version) + ' جاهزة</b>' +
          (notes ? '<ul class="sm-advice">' + notes + '</ul>' : '') +
          '<p class="tiny">حجم التحديث: <b>' + U.kb(found.content.size) + ' كيلوبايت</b></p>' +
          '<button class="btn btn-primary" id="updGo" type="button">نزّل وطبّق</button></div>';
        $('#updGo').addEventListener('click', apply);
        const f2 = (found.full && (found.full.android || found.full.windows)) || null;
        if (f2 && f2.url) {
          $('#updOut').innerHTML += '<p class="tiny" style="margin-top:10px">ولو عايز التطبيق كامل: <a href="#" id="updFull2">لينك التحميل</a></p>';
          const a2 = $('#updFull2');
          if (a2) a2.addEventListener('click', (ev) => {
            ev.preventDefault();
            if (window.AndroidBridge && window.AndroidBridge.openExternal) window.AndroidBridge.openExternal(f2.url);
            else window.open(f2.url, '_blank');
          });
        }
      } else {
        const full = (found.full && (found.full.android || found.full.windows)) || {};
        const size = full.size ? (' — ' + Math.round(full.size / 1048576) + ' ميجا') : '';
        out.innerHTML = '<div class="card card-flat" style="margin-top:12px"><b>نسخة ' + esc(found.version) + ' فيها تغييرات في التطبيق نفسه</b>' +
          (notes ? '<ul class="sm-advice">' + notes + '</ul>' : '') +
          '<p class="tiny">دي محتاجة تنزّل التطبيق كامل' + size + '.</p>' +
          (full.url ? '<button class="btn btn-primary" id="updFull" type="button">افتح لينك التحميل</button>' : '<p class="tiny">لينك التحميل لسه مش متاح.</p>') +
          '</div>';
        const btn = $('#updFull');
        if (btn) btn.addEventListener('click', () => {
          const url = full.url;
          if (window.AndroidBridge && window.AndroidBridge.openExternal) window.AndroidBridge.openExternal(url);
          else window.open(url, '_blank');
        });
      }
    }

    async function apply() {
      const out = $('#updOut');
      out.innerHTML = '<p class="tiny">بينزّل الفرق…</p>';
      try {
        const res = await window.TafreegUpdate.downloadAndApply(found);
        out.innerHTML = '<p class="tiny">تم تنزيل ' + res.kb + ' كيلوبايت (' + res.files + ' ملف). بيعيد التشغيل…</p>';
        setTimeout(() => location.reload(), 900);
      } catch (e) {
        out.innerHTML = '<p class="tiny">التحديث ما اشتغلش: ' + esc(String(e.message || e)) + ' — النسخة الحالية زي ما هي.</p>';
      }
    }

    paint('');
  };

  /* ---------------- weakest-words drill ---------------- */
  VIEWS.drill = function () {
    setTab('train');
    setTitle('تمرين أضعف الكلمات', true);
    const A = window.TafreegAnalytics;
    const agg = aggregateNow();
    const words = (A && agg) ? A.buildDrill(agg.weakestWords || [], { limit: 10, repeats: 1 }) : [];
    const host = $('#view');
    if (!words.length) {
      host.innerHTML = '<div class="card"><h2>مفيش كلمات ضعيفة لسه</h2><p class="tiny">صحّح كام مقطع الأول، وبعدها التطبيق يجمعلك الكلمات اللي بتغلط فيها.</p>' +
        '<button class="btn btn-primary" id="toClips" type="button">مقاطع التفريغ</button></div>';
      $('#toClips').addEventListener('click', () => go('#/train/clips'));
      return;
    }
    let i = 0, right = 0;
    function draw() {
      const w = words[i];
      host.innerHTML =
        '<div class="progress-line"><i style="width:' + Math.round((i / words.length) * 100) + '%"></i></div>' +
        '<p class="tiny">كلمة ' + (i + 1) + ' من ' + words.length + ' · صح ' + right + '</p>' +
        '<div class="card"><div class="target" style="text-align:center;font-size:24px">' + esc(w) + '</div>' +
        '<input class="ta" id="dw" style="min-height:56px" dir="auto" placeholder="اكتب الكلمة" autocapitalize="off" autocorrect="off" spellcheck="false">' +
        '<div class="row-even" style="margin-top:10px"><button class="btn btn-ghost" id="skip" type="button">تخطي</button>' +
        '<button class="btn btn-primary" id="okWord" type="button">تحقق</button></div><div id="fb"></div></div>';
      const inp = $('#dw');
      inp.focus();
      const check = () => {
        const norm = (x) => (A ? A.normalize(x) : String(x).trim());
        const ok = norm(inp.value) === norm(w);
        if (ok) right++;
        $('#fb').innerHTML = '<p class="tiny" style="margin-top:10px;color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + (ok ? 'صح' : 'الصح: ' + esc(w)) + '</p>';
        setTimeout(next, 700);
      };
      $('#okWord').addEventListener('click', check);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      $('#skip').addEventListener('click', next);
    }
    function next() { if (i >= words.length - 1) finish(); else { i++; draw(); } }
    function finish() {
      state.drill = { at: Date.now(), right: right, total: words.length };
      save();
      host.innerHTML = '<div class="card center"><h2>خلصت التمرين</h2><p>' + right + ' من ' + words.length + '</p>' +
        '<button class="btn btn-primary" id="backProg" type="button">ارجع لتقدّمي</button></div>';
      $('#backProg').addEventListener('click', () => go('#/progress'));
    }
    draw();
  };

  /* ---------------- share card ---------------- */
  async function shareCard(info) {
    try {
      const W = 1080, H = 1350;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#0e7c6b'); bg.addColorStop(1, '#0a4f45');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.08)';
      g.beginPath(); g.arc(W * 0.85, H * 0.12, 260, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(W * 0.1, H * 0.9, 200, 0, Math.PI * 2); g.fill();
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.font = '700 64px "Segoe UI", Tahoma, sans-serif';
      g.fillText('تفريغ', W / 2, 170);
      g.font = '400 34px "Segoe UI", Tahoma, sans-serif';
      g.fillStyle = 'rgba(255,255,255,.8)';
      g.fillText(info.kind === 'typing' ? 'تدريب كتابة' : 'تدريب تفريغ', W / 2, 225);
      g.fillStyle = '#fff';
      g.font = '800 260px "Segoe UI", Tahoma, sans-serif';
      g.fillText(info.acc + '%', W / 2, 620);
      g.font = '500 40px "Segoe UI", Tahoma, sans-serif';
      g.fillStyle = 'rgba(255,255,255,.85)';
      g.fillText('دقة', W / 2, 690);
      g.font = '600 44px "Segoe UI", Tahoma, sans-serif';
      g.fillStyle = '#fff';
      const lines = [];
      if (info.wpm) lines.push(info.wpm + ' كلمة/دقيقة');
      if (info.counts) lines.push(info.counts.ok + ' كلمة صح من ' + (info.counts.ok + info.counts.miss + info.counts.extra + info.counts.spell + info.counts.wrong));
      if (info.title) lines.push(String(info.title).slice(0, 34));
      lines.forEach((ln, i) => g.fillText(ln, W / 2, 820 + i * 80));
      g.font = '400 30px "Segoe UI", Tahoma, sans-serif';
      g.fillStyle = 'rgba(255,255,255,.7)';
      g.fillText('تدريب على التفريغ والكتابة · GoTranscript', W / 2, H - 90);
      const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
      const file = new File([blob], 'tafreeg-result.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'نتيجتي في تفريغ' });
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'tafreeg-result.png';
      document.body.appendChild(a); a.click(); a.remove();
      toast('نزّلت كارت النتيجة، تقدر تبعته من المعرض');
    } catch (e) {
      toast('المشاركة مش متاحة على الجهاز ده');
    }
  }

  /* ---------------- boot ---------------- */
  function showFirstRun() {
    const sheet = $('#firstRun');
    if (!state.firstRun) return;
    const head = parse()[0] || 'home';
    if (head !== 'home') { return; }
    sheet.hidden = false;
    $('#startBtn').addEventListener('click', () => {
      sheet.hidden = true;
      state.firstRun = false; save();
      go('#/train/clips');
    });
  }

  /* service worker + «في نسخة جديدة» banner */
  function showUpdateBanner(reg) {
    if (document.getElementById('swBanner')) return;
    const b = document.createElement('div');
    b.className = 'sw-banner';
    b.id = 'swBanner';
    b.innerHTML = '<span>في نسخة جديدة من التطبيق.</span><button type="button" id="swReload">حدّث</button>';
    document.body.appendChild(b);
    b.querySelector('#swReload').addEventListener('click', () => {
      try { if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { }
      location.reload();
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    // جوه الـAPK الملفات بتتخدم من الـassets نفسها، مفيش داعي لـservice worker
    if (location.hostname === 'appassets.androidplatform.net') return;
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const check = () => {
        if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner(reg);
      };
      check();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner(reg);
        });
      });
      // a tab left open across a deploy should still hear about the new build
      setInterval(() => { reg.update().catch(() => { }); }, 60 * 60 * 1000);
      setTimeout(() => { reg.update().catch(() => { }); }, 20000);
    }).catch(() => { });
  }

  /* ---------------- المدرّب: قاعدة معرفة محلية ---------------- */
  const Coach = (function () {
    let inited = false;
    const body = () => document.getElementById('coachBody');
    const sheet = () => document.getElementById('coachSheet');
    function ctx() {
      const seg = currentRoute || [];
      let clip = null;
      if (seg[0] === 'train' && seg[1] === 'clip' && seg[2]) {
        clip = (DATA.clips || []).filter((c) => c.id === seg[2])[0] || null;
      }
      const ta = document.getElementById('ta');
      return { reference: clip ? clip.ref : '', typed: ta ? ta.value : '', clip: clip ? clip.title : '' };
    }
    function add(html, who) {
      const b = body();
      if (!b) return;
      const d = document.createElement('div');
      d.className = 'coach-msg ' + who;
      d.innerHTML = html;
      b.appendChild(d);
      b.scrollTop = b.scrollHeight;
    }
    function cardHtml(r, c) {
      return '<div class="coach-rule">' +
        '<b>' + esc(r.title) + '</b>' +
        '<p>' + esc(r.summary) + '</p>' +
        '<p class="coach-detail">' + esc(r.detail) + '</p>' +
        (r.examples && r.examples.length ? '<ul class="coach-ex">' + r.examples.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
        (r.ownExample ? '<p class="coach-own">' + esc(r.ownExample) + '</p>' : '') +
        (r.trap ? '<p class="coach-trap">' + esc(r.trap) + '</p>' : '') +
        '</div>';
    }
    function greet() {
      add('<p>أهلاً. أنا المدرّب — اسألني في أي قاعدة من قواعد التفريغ وأنا هوضّحها بالعربي بأمثلة، ولو في كلمة من تمرينك تخص السؤال هجبها لك. شغّال من غير نت.</p>', 'bot');
    }
    function ask(q, ruleId) {
      const C = window.TafreegCoach;
      if (!C) return;
      q = String(q || '').trim();
      const c = ctx();
      if (ruleId) {
        const one = C.answerRule(ruleId, c);
        if (one) {
          if (q) add(esc(q), 'me');
          add(cardHtml(one, c), 'bot');
          return;
        }
      }
      if (!q) return;
      add(esc(q), 'me');
      const a = C.answer(q, c);
      add('<p class="coach-lead">' + esc(a.text) + '</p>' + a.rules.map((r) => cardHtml(r, c)).join(''), 'bot');
    }
    function open(ruleId) {
      const sh = sheet();
      if (!sh) return;
      if (sh.hidden) {
        sh.hidden = false;
        document.body.classList.add('coach-open');
        if (!body().children.length) greet();
      }
      const C = window.TafreegCoach;
      if (ruleId && C) {
        const mapped = C.forReportRule(ruleId);
        const target = (mapped && mapped.id) || (C.byId(ruleId) ? ruleId : null);
        if (target) ask('', target);
      }
    }
    function close() {
      const sh = sheet();
      if (!sh || sh.hidden) return;
      sh.hidden = true;
      document.body.classList.remove('coach-open');
    }
    function init() {
      if (inited) return;
      inited = true;
      const C = window.TafreegCoach;
      const chips = document.getElementById('coachChips');
      if (chips && C) chips.innerHTML = C.quick.map((q) => '<button type="button" class="coach-chip" data-rule="' + esc(q.rule) + '">' + esc(q.t) + '</button>').join('');
      const fab = document.getElementById('coachFab');
      if (fab) fab.addEventListener('click', () => open());
      const x = document.getElementById('coachClose');
      if (x) x.addEventListener('click', close);
      const sh = sheet();
      if (sh) sh.addEventListener('click', (e) => { if (e.target === sh) close(); });
      const form = document.getElementById('coachForm');
      if (form) form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('coachInput');
        const v = inp ? inp.value : '';
        if (inp) inp.value = '';
        ask(v);
      });
      document.addEventListener('click', (e) => {
        if (!e.target || !e.target.closest) return;
        const chip = e.target.closest('.coach-chip');
        if (chip) { ask(chip.textContent, chip.getAttribute('data-rule')); return; }
        const ask2 = e.target.closest('[data-coach-rule]');
        if (ask2) open(ask2.getAttribute('data-coach-rule'));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !sheet().hidden) { e.stopPropagation(); close(); }
      }, true);
    }
    return { init: init, open: open, close: close, ask: ask };
  })();

  async function boot() {
    if (new URLSearchParams(location.search).get('embed')) document.body.classList.add('embed');
    load();
    registerSW();
    try {
      await loadData();
    } catch (e) {
      $('#view').innerHTML = '<div class="empty"><h2>مش قادر أحمّل المحتوى</h2><p>اتأكد من الاتصال وجرّب تاني.</p><button class="btn btn-primary" onclick="location.reload()">إعادة المحاولة</button></div>';
      return;
    }
    $('#backBtn').addEventListener('click', () => { if (history.length > 1) history.back(); else go('#/home'); });
    Coach.init();
    window.addEventListener('hashchange', render);
    if (!location.hash) location.hash = '#/home';
    render();
    // علامة إن الصفحة فتحت فعلًا — مستقلة عن الشاشة اللي المستخدم واقف عليها
    document.documentElement.setAttribute('data-ready', '1');
    window.__TAFREEG_BOOT_OK = 1;
    window.__TAFREEG_VERSION__ = DATA.app.version;
    window.__TAFREEG_DATA__ = window.__TAFREEG_DATA__ || {};
    showFirstRun();
  }

  // السكربت ممكن يتحمّل بعد ما الصفحة تجهز (تحميل ديناميكي في المحمّل)، فبنتأكد الأول.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
