/* ===== «اختبارات ابني» — محرك أسئلة جوه الهب =====
   مصدر المحتوى: quizzes-data.js (window.G1Q) — نفس محتوى تطبيق اختبارات أولى ابتدائي.
   التقدّم بيتحفظ في نفس مخزن الهب (IndexedDB) بمفاتيح g1q.best.v2 و g1q.last.v1. */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var api = null;
  var S = null;

  function num(v) { return String(v).replace(/\d/g, function (d) { return AR[Number(d)]; }); }
  function esc(v) { return api.esc(String(v == null ? '' : v)); }
  function plural(c, one, few, many) {
    if (c === 1) return one;
    if (c >= 3 && c <= 10) return num(c) + ' ' + few;
    return num(c) + ' ' + many;
  }

  function subs() { return (window.G1Q && Array.isArray(window.G1Q.subjects)) ? window.G1Q.subjects : []; }
  function flat() {
    var out = [];
    subs().forEach(function (s) { s.quizzes.forEach(function (q) { out.push({ subject: s, quiz: q }); }); });
    return out;
  }
  function quizCount() { return flat().length; }
  function questionCount() {
    return flat().reduce(function (n, x) { return n + x.quiz.questions.length; }, 0);
  }
  function findSubject(id) {
    var hit = null;
    subs().forEach(function (s) { if (s.id === id) hit = s; });
    return hit;
  }
  function findQuiz(id) {
    var hit = null;
    flat().forEach(function (x) { if (x.quiz.id === id) hit = x; });
    return hit;
  }

  function bestMap() {
    var o = api.getStore('g1q.best.v2');
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }
  function saveBest(o) { api.setStore('g1q.best.v2', o); }
  function lastId() { var v = api.getStore('g1q.last.v1'); return typeof v === 'string' ? v : ''; }
  function setLast(id) { api.setStore('g1q.last.v1', id); }

  function starsFor(rec) {
    if (!rec) return 0;
    if (rec.c === rec.t) return 3;
    if (rec.c * 10 >= rec.t * 7) return 2;
    if (rec.c * 10 >= rec.t * 5) return 1;
    return 0;
  }
  function starsHtml(v, size) {
    size = size || 18;
    var out = '<span class="g1q-stars" aria-label="' + num(v) + ' من ٣ نجوم">';
    for (var i = 0; i < 3; i += 1) {
      out += '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true" class="g1q-star' + (i < v ? ' is-on' : '') + '">' +
        '<path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
    }
    return out + '</span>';
  }
  function icon(name) {
    var head = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var tail = '</svg>';
    if (name === 'numbers') return head + '<path d="M8 5v14M16 5v14M5 9h14M5 15h14"/>' + tail;
    if (name === 'abc') return head + '<text x="12" y="17.5" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" stroke="none">A</text>' + tail;
    if (name === 'crescent') return head + '<path d="M16.5 4.5a8 8 0 100 15 7 7 0 010-15z"/><path d="M19.5 9.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/>' + tail;
    if (name === 'france') return head + '<path d="M12 3.5L8.5 20.5M12 3.5l3.5 17M9.6 14.5h4.8M10.3 9.5h3.4M7 20.5h10"/>' + tail;
    if (name === 'flask') return head + '<path d="M9 3h6M10 3v5.5L5.6 17a2 2 0 001.8 3h9.2a2 2 0 001.8-3L14 8.5V3"/><path d="M7.5 14.5h9"/>' + tail;
    return head + '<path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 18.5A2.5 2.5 0 016.5 16H19"/>' + tail;
  }

  /* ===== صور SVG مرسومة جوه الهب (مش إيموجي، عشان متعتمدش على خط الجهاز) ===== */
  var PICS = {
    '☀️': '<circle cx="24" cy="24" r="9" fill="#F6B93B"/><g stroke="#F6B93B" stroke-width="3" stroke-linecap="round"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.5 34.5L38 38M38 10l-3.5 3.5M13.5 34.5L10 38"/></g>',
    '🌙': '<path fill-rule="evenodd" d="M24 4a20 20 0 100 40 20 20 0 000-40zM31 6a16 16 0 110 32 16 16 0 010-32z" fill="#F4D35E"/>',
    '⭐': '<path d="M24 5l5.9 12 13.1 1.9-9.5 9.2 2.3 13-11.8-6.2-11.8 6.2 2.3-13L4 19l13.1-1.9z" fill="#F6C445"/>',
    '🐱': '<circle cx="24" cy="28" r="14" fill="#D9A05B"/><path d="M12 18l-2-9 9 4zM36 18l2-9-9 4z" fill="#D9A05B"/><circle cx="19" cy="26" r="2.1" fill="#3B2B20"/><circle cx="29" cy="26" r="2.1" fill="#3B2B20"/><path d="M22 32q2 2 4 0" stroke="#3B2B20" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7 28h6M35 28h6" stroke="#3B2B20" stroke-width="1.6" stroke-linecap="round"/>',
    '🐶': '<circle cx="24" cy="27" r="13" fill="#B9855A"/><ellipse cx="9" cy="24" rx="5" ry="9" fill="#8C613C"/><ellipse cx="39" cy="24" rx="5" ry="9" fill="#8C613C"/><circle cx="19" cy="25" r="2.1" fill="#2E2118"/><circle cx="29" cy="25" r="2.1" fill="#2E2118"/><ellipse cx="24" cy="33" rx="4" ry="3" fill="#2E2118"/>',
    '🐟': '<ellipse cx="22" cy="24" rx="14" ry="9" fill="#4FA3D1"/><path d="M35 24l9-7v14z" fill="#3B87B4"/><circle cx="15" cy="22" r="1.9" fill="#0F2A3A"/>',
    '🍎': '<path d="M24 14c-4-4-14-3-14 8s10 20 14 20 14-9 14-20-10-12-14-8z" fill="#D64545"/><path d="M24 14c0-4 2-7 5-8" stroke="#6B4A2A" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M25 12c4-5 10-4 10-4s-2 6-8 6z" fill="#4C9A4C"/>',
    '🍌': '<path d="M10 14c2 14 12 24 26 24 3 0 4-3 2-5-10-2-18-10-21-20-1-3-7-2-7 1z" fill="#F2C14E"/><path d="M13 16c3 12 11 19 22 21" stroke="#D9A227" stroke-width="2" fill="none" stroke-linecap="round"/>',
    '🍇': '<g fill="#8E44AD"><circle cx="24" cy="16" r="5.2"/><circle cx="17" cy="22" r="5.2"/><circle cx="31" cy="22" r="5.2"/><circle cx="21" cy="29" r="5.2"/><circle cx="27" cy="29" r="5.2"/><circle cx="24" cy="36" r="5.2"/></g><path d="M24 11V5" stroke="#5B7B3A" stroke-width="2.5" stroke-linecap="round"/>',
    '📗': '<path d="M10 8h20a4 4 0 014 4v28H14a4 4 0 01-4-4z" fill="#3E8E5A"/><path d="M14 8v32" stroke="#2F6B44" stroke-width="3"/><path d="M20 16h10M20 22h10" stroke="#CFE9D8" stroke-width="2.5" stroke-linecap="round"/>',
    '✏️': '<path d="M10 38l3-9 20-20 6 6-20 20z" fill="#F2C14E"/><path d="M10 38l3-9 4 4z" fill="#3B2B20"/><path d="M33 9l6 6" stroke="#C9973B" stroke-width="2.5"/><path d="M36 6l6 6-3 3-6-6z" fill="#E27D60"/>',
    '🌳': '<rect x="21" y="26" width="6" height="16" rx="2" fill="#8C613C"/><circle cx="24" cy="19" r="12" fill="#4C9A4C"/><circle cx="14" cy="25" r="8" fill="#3E8E5A"/><circle cx="34" cy="25" r="8" fill="#3E8E5A"/>',
    '✂️': '<g stroke="#8A9995" stroke-width="3" fill="none" stroke-linecap="round"><path d="M14 8l16 24M34 8L18 32"/></g><circle cx="13" cy="37" r="4.5" stroke="#D64545" stroke-width="3" fill="none"/><circle cx="35" cy="37" r="4.5" stroke="#D64545" stroke-width="3" fill="none"/>',
    '🏠': '<path d="M24 8l16 14H8z" fill="#C0504D"/><rect x="12" y="22" width="24" height="18" rx="2" fill="#E8C39E"/><rect x="20" y="29" width="8" height="11" rx="1" fill="#8C613C"/>',
    '🚗': '<path d="M9 29v-5l5-8h20l5 8v5z" fill="#4A7EBB"/><rect x="7" y="26" width="34" height="7" rx="3" fill="#3B6FA8"/><circle cx="15" cy="34" r="4.6" fill="#2E3440"/><circle cx="33" cy="34" r="4.6" fill="#2E3440"/><path d="M17 17h14l3 5H14z" fill="#BFD7EE"/>',
    '🎒': '<rect x="11" y="15" width="26" height="25" rx="6" fill="#7A5C9E"/><path d="M17 16a7 7 0 0114 0" stroke="#5C4477" stroke-width="3" fill="none"/><rect x="16" y="26" width="16" height="9" rx="3" fill="#9B7FBC"/>',
    '🌱': '<path d="M24 40V22" stroke="#4C9A4C" stroke-width="3" stroke-linecap="round"/><path d="M24 25c-8 0-12-4-12-10 8 0 12 4 12 10z" fill="#6BBF59"/><path d="M24 22c8 0 12-4 12-10-8 0-12 4-12 10z" fill="#4C9A4C"/>',
    '💧': '<path d="M24 6c7 9 12 15 12 21a12 12 0 01-24 0c0-6 5-12 12-21z" fill="#4FA3D1"/>',
    '🐦': '<ellipse cx="21" cy="27" rx="13" ry="10" fill="#4A7EBB"/><circle cx="32" cy="18" r="7" fill="#5E96D1"/><path d="M39 17l7 3-7 3z" fill="#F2C14E"/><circle cx="34" cy="16" r="1.6" fill="#12232E"/><path d="M9 26l-6-4 6-1z" fill="#3B87B4"/>',
    '🌸': '<g fill="#E88BB0"><circle cx="24" cy="12" r="6"/><circle cx="35" cy="19" r="6"/><circle cx="31" cy="32" r="6"/><circle cx="17" cy="32" r="6"/><circle cx="13" cy="19" r="6"/></g><circle cx="24" cy="23" r="5" fill="#F6C445"/>',
    '🍃': '<path d="M38 10c0 16-10 26-24 26-2 0-4-1-4-3 0-14 10-23 24-23z" fill="#6BBF59"/><path d="M11 35c6-10 14-16 24-20" stroke="#3E8E5A" stroke-width="2" fill="none"/>',
    '👀': '<ellipse cx="17" cy="24" rx="8" ry="9" fill="#fff" stroke="#2E3440" stroke-width="2"/><ellipse cx="31" cy="24" rx="8" ry="9" fill="#fff" stroke="#2E3440" stroke-width="2"/><circle cx="17" cy="24" r="4" fill="#2E3440"/><circle cx="31" cy="24" r="4" fill="#2E3440"/>',
    '👂': '<path d="M31 9c-9-3-16 4-16 13 0 9 6 17 6 17" stroke="#D9A05B" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M26 16c-4-1-6 2-6 6 0 4 3 7 3 10" stroke="#B9855A" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '👃': '<path d="M24 5v19c0 5-4 8-9 9-4 1-4 6 1 6h16c5 0 5-5 1-6-5-1-9-4-9-9z" fill="#D9A05B"/>'
  };
  try { window.G1QPICS = PICS; } catch (e) {}
  function picSvg(key) {
    var body = PICS[key];
    if (!body) body = '<circle cx="24" cy="24" r="17" fill="none" stroke="#8A9995" stroke-width="2.5"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="700" fill="#8A9995">؟</text>';
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  function shuffledIdx(n, seed) {
    var out = [], i;
    for (i = 0; i < n; i += 1) out.push(i);
    var state = (seed + 7) * 9301 + 49297;
    for (i = out.length - 1; i > 0; i -= 1) {
      state = (state * 9301 + 49297) % 233280;
      var j = Math.floor((state / 233280) * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  function answerLabel(q) {
    if (q.kind === 'match') return (q.pairs || []).map(function (p) { return p.word; }).join(' · ');
    if (q.kind === 'order') return (q.solution || []).join(' ');
    var opts = q.options || [];
    return opts[q.answer == null ? -1 : q.answer] || '';
  }
  function verdict(right, total) {
    if (right === total) return 'ممتاز، كل الإجابات صحيحة.';
    if (right * 10 >= total * 7) return 'نتيجة حبّة. أعد الاختبار لو تحب ترفعها.';
    if (right * 10 >= total * 5) return 'نص الطريق. راجع الدرس وبعدها أعد الاختبار.';
    return 'خلينا نراجع مع بعض، وبعدها أعد الاختبار.';
  }
  function subjectProgress(subject, best) {
    var done = 0, stars = 0;
    subject.quizzes.forEach(function (q) {
      if (best[q.id]) { done += 1; stars += starsFor(best[q.id]); }
    });
    return { done: done, stars: stars, total: subject.quizzes.length };
  }
  function nextQuizOf(subject, quiz) {
    var i = -1, k;
    subject.quizzes.forEach(function (q, ix) { if (q.id === quiz.id) i = ix; });
    if (i >= 0 && i < subject.quizzes.length - 1) return { subject: subject, quiz: subject.quizzes[i + 1] };
    var si = -1;
    subs().forEach(function (s, ix) { if (s.id === subject.id) si = ix; });
    var following = subs()[si + 1];
    return following ? { subject: following, quiz: following.quizzes[0] } : { subject: subs()[0], quiz: subs()[0].quizzes[0] };
  }

  /* ================= الرئيسية ================= */
  function renderHome() {
    var best = bestMap();
    var total = quizCount();
    var done = 0, stars = 0;
    subs().forEach(function (s) {
      var p = subjectProgress(s, best);
      done += p.done; stars += p.stars;
    });
    var pct = total ? Math.round((done / total) * 100) : 0;
    var started = done > 0;
    var lastHit = lastId() ? findQuiz(lastId()) : null;
    var next = (lastHit && starsFor(best[lastHit.quiz.id]) < 3) ? lastHit : null;
    if (!next) {
      flat().forEach(function (x) { if (!next && !best[x.quiz.id]) next = x; });
    }
    if (!next && flat().length) next = flat()[0];

    var html = '<div class="g1q">' +
      '<section class="group">' +
        '<h2 class="group-title">اختبارات ابني</h2>' +
        '<p class="group-note">' + plural(subs().length, 'مادة', 'مواد', 'مواد') + ' · ' +
          plural(total, 'اختبار', 'اختبارات', 'اختبارًا') + ' · ' +
          plural(questionCount(), 'سؤال', 'أسئلة', 'سؤالًا') +
          ' — مستوى أولى ابتدائي، الفصل الأول ٢٠٢٦/٢٠٢٧. كل إجابة تبان صح أو غلط في الحال مع سببها، وفي الآخر نتيجتك ونجومك.</p>' +
        '<div class="g1q-dash">' +
          '<div class="g1q-dash-text">' +
            '<p class="g1q-dash-label">' + (started ? 'تقدّمه حتى الآن' : 'ابدأ أول اختبار') + '</p>' +
            '<p class="g1q-dash-value">' + num(done) + ' من ' + num(total) + ' اختبار</p>' +
            '<div class="g1q-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
            '<p class="g1q-dash-meta">' + num(stars) + ' من ' + num(total * 3) + ' نجمة · التقدّم محفوظ على الجهاز ده</p>' +
          '</div>' +
          (next ? '<a class="g1q-btn is-primary" href="#/quizzes/quiz/' + esc(next.quiz.id) + '">' + (started ? 'أكمل من هنا' : 'ابدأ الآن') + '</a>' : '') +
        '</div>' +
      '</section>' +
      '<section class="group"><h2 class="group-title">المواد</h2><div class="g1q-subjects">';

    subs().forEach(function (s) {
      var p = subjectProgress(s, best);
      var w = p.total ? Math.round((p.done / p.total) * 100) : 0;
      html += '<a class="g1q-subject" href="#/quizzes/' + esc(s.id) + '">' +
        '<span class="g1q-tile is-' + esc(s.tone || 'teal') + '">' + icon(s.icon) + '</span>' +
        '<span class="g1q-subject-body">' +
          '<span class="g1q-subject-name">' + esc(s.name) + '</span>' +
          '<span class="g1q-subject-meta">' + esc(s.book) + ' · ' + plural(p.total, 'اختبار', 'اختبارات', 'اختبارًا') + '</span>' +
          '<span class="g1q-bar is-small" aria-hidden="true"><span style="width:' + w + '%"></span></span>' +
          '<span class="g1q-subject-foot">' +
            '<span class="g1q-subject-progress' + (p.done > 0 ? ' is-done' : '') + '">' +
              (p.done === 0 ? 'لم يبدأ بعد' : 'أنهى ' + num(p.done) + ' من ' + num(p.total)) + '</span>' +
            starsHtml(p.stars, 14) +
          '</span>' +
        '</span></a>';
    });

    html += '</div></section>' +
      '<p class="g1q-foot">الأسئلة كلها من غير نت، والتقدّم بيتحفظ في مخزن الهب على الجهاز ده.</p>' +
      '</div>';
    api.view.innerHTML = html;
  }

  /* ================= مادة ================= */
  function renderSubject(subjectId) {
    var subject = findSubject(subjectId);
    if (!subject) return renderHome();
    var best = bestMap();
    var p = subjectProgress(subject, best);
    var html = '<div class="g1q">' +
      '<section class="group">' +
        '<h2 class="group-title">' + esc(subject.name) + '</h2>' +
        '<p class="group-note">' + esc(subject.book) + ' · ' + plural(p.total, 'اختبار', 'اختبارات', 'اختبارًا') +
          (subject.intro ? ' — ' + esc(subject.intro) : '') + '</p>' +
        '<div class="g1q-quizzes">';
    subject.quizzes.forEach(function (q, ix) {
      var rec = best[q.id];
      html += '<a class="g1q-quiz-link" href="#/quizzes/quiz/' + esc(q.id) + '">' +
        '<span class="g1q-quiz-number">' + num(ix + 1) + '</span>' +
        '<span class="g1q-quiz-body">' +
          '<span class="g1q-quiz-title">' + esc(q.title) + '</span>' +
          '<span class="g1q-quiz-foot">' +
            '<span class="g1q-quiz-meta">' + plural(q.questions.length, 'سؤال واحد', 'أسئلة', 'سؤالًا') +
              (rec ? ' · أفضل نتيجة ' + num(rec.c) + ' من ' + num(rec.t) : ' · لم يبدأ') + '</span>' +
            starsHtml(starsFor(rec), 15) +
          '</span>' +
        '</span></a>';
    });
    html += '</div></section>' +
      '<div class="g1q-top"><a class="g1q-back" href="#/quizzes">كل المواد</a></div></div>';
    api.view.innerHTML = html;
  }

  /* ================= اختبار ================= */
  function startQuiz(quizId) {
    var hit = findQuiz(quizId);
    if (!hit) return renderHome();
    setLast(quizId);
    S = {
      subject: hit.subject, quiz: hit.quiz, index: 0,
      picked: null, solved: false, correct: false,
      right: 0, missed: [], matched: [], pickedWord: null, flash: null, matchWrong: false,
      built: [], used: {}, finished: false, key: null
    };
    paint();
    window.scrollTo(0, 0);
  }

  function currentQ() { return S.quiz.questions[S.index]; }

  function finishAnswer(ok) {
    S.solved = true;
    S.correct = !!ok;
    if (ok) S.right += 1;
    else S.missed.push(S.index);
    paint();
  }

  function nextQuestion() {
    if (!S.solved) return;
    if (S.index < S.quiz.questions.length - 1) {
      S.index += 1;
      S.picked = null; S.solved = false; S.correct = false;
      S.matched = []; S.pickedWord = null; S.flash = null; S.matchWrong = false;
      S.built = []; S.used = {};
      paint();
      window.scrollTo(0, 0);
      return;
    }
    S.finished = true;
    var best = bestMap();
    var rec = best[S.quiz.id];
    if (!rec || S.right > rec.c) {
      best[S.quiz.id] = { c: S.right, t: S.quiz.questions.length };
      saveBest(best);
    }
    paint();
    window.scrollTo(0, 0);
  }

  function paint() {
    if (!S) return renderHome();
    if (S.finished) return paintResult();
    if (S.key) { window.removeEventListener('keydown', S.key); S.key = null; }

    var q = currentQ();
    var kind = q.kind || 'choice';
    var total = S.quiz.questions.length;
    var html = '<div class="g1q">' +
      '<div class="g1q-top"><a class="g1q-back" href="#/quizzes/' + esc(S.subject.id) + '">← ' + esc(S.subject.name) + '</a></div>' +
      '<section class="group">' +
        '<h2 class="group-title">' + esc(S.quiz.title) + '</h2>' +
        '<p class="group-note">سؤال ' + num(S.index + 1) + ' من ' + num(total) + '</p>' +
        '<div class="g1q-progress" aria-hidden="true">';
    S.quiz.questions.forEach(function (item, dot) {
      html += '<span class="' + (dot < S.index ? 'is-done' : (dot === S.index ? 'is-now' : '')) + '"></span>';
    });
    html += '</div><div class="g1q-quiz">';
    html += '<p class="g1q-question' + (kind === 'equation' ? ' is-eq' : '') + '"' + dirAttr(q.ltr || (kind !== 'match' && kind !== 'order' && q.ltrLayout)) + '>' + esc(q.text) + '</p>';

    if (kind === 'match') {
      var order = shuffledIdx((q.pairs || []).length, S.index + 1);
      html += '<div class="g1q-match"' + dirAttr(q.ltrLayout) + '><div class="g1q-match-col">';
      (q.pairs || []).forEach(function (pair, wi) {
        var on = S.matched.indexOf(wi) >= 0;
        html += '<button type="button" class="g1q-word' + (on ? ' is-matched' : '') + (S.pickedWord === wi ? ' is-picked' : '') + '"' +
          ' data-wi="' + wi + '"' + (S.solved || on ? ' disabled' : '') + '>' + esc(pair.word) + '</button>';
      });
      html += '</div><div class="g1q-match-col">';
      order.forEach(function (pi) {
        var pair = (q.pairs || [])[pi];
        var on = S.matched.indexOf(pi) >= 0;
        html += '<button type="button" class="g1q-pic' + (on ? ' is-matched' : '') + (S.flash === pi ? ' is-flash' : '') + '"' +
          ' data-pi="' + pi + '" aria-label="' + esc(pair.alt || pair.word) + '"' + (S.solved || on ? ' disabled' : '') + '>' +
          picSvg(pair.icon) + '</button>';
      });
      html += '</div></div>';
    }

    if (kind === 'order') {
      var tokens = q.tokens || [];
      html += '<div class="g1q-order"><div class="g1q-order-built"' + dirAttr(q.ltrLayout) + '>';
      if (!S.built.length) html += '<p class="g1q-order-hint">اضغط الكلمة من تحت، وهتظهر هنا بالترتيب.</p>';
      S.built.forEach(function (ti, pos) {
        html += '<button type="button" class="g1q-token is-built" data-bi="' + pos + '"' + (S.solved ? ' disabled' : '') + '>' + esc(tokens[ti]) + '</button>';
      });
      html += '</div><div class="g1q-order-bank"' + dirAttr(q.ltrLayout) + '>';
      tokens.forEach(function (token, ti) {
        if (S.used[ti]) return;
        html += '<button type="button" class="g1q-token" data-ti="' + ti + '"' + (S.solved ? ' disabled' : '') + '>' + esc(token) + '</button>';
      });
      html += '</div></div>';
    }

    if (kind === 'choice' || kind === 'equation') {
      var opts = q.options || [];
      var short = opts.length > 0 && opts.every(function (o) { return String(o).length <= 3; });
      var ai = q.answer == null ? -1 : q.answer;
      html += '<div class="g1q-options' + (short ? ' is-short' : '') + '"' + dirAttr(q.ltrLayout) + '>';
      opts.forEach(function (opt, oi) {
        var st = '';
        if (S.picked !== null) {
          if (oi === ai) st = ' is-right';
          else if (oi === S.picked) st = ' is-wrong';
          else st = ' is-dim';
        }
        var key = q.ltrLayout ? ['A', 'B', 'C', 'D'][oi] : (['أ', 'ب', 'ج', 'د'][oi] || num(oi + 1));
        html += '<button type="button" class="g1q-option' + st + '" data-oi="' + oi + '"' + dirAttr(q.ltr) +
          (S.picked !== null ? ' disabled' : '') + '>' +
          '<span class="g1q-option-key" aria-hidden="true">' + key + '</span>' +
          '<span class="g1q-option-text">' + esc(opt) + '</span></button>';
      });
      html += '</div>';
    }

    html += '<div class="g1q-feedback" role="status" aria-live="polite">';
    if (S.solved) {
      if (S.correct) {
        html += '<div class="g1q-note is-right"><p class="g1q-right">إجابة صحيحة</p>' +
          '<p class="g1q-why"' + dirAttr(q.ltrLayout) + '>' + esc(q.explain) + '</p></div>';
      } else {
        html += '<div class="g1q-note is-wrong"><p class="g1q-wrong">الإجابة الصحيحة: <bdi class="g1q-answer">' +
          esc(answerLabel(q)) + '</bdi></p><p class="g1q-why"' + dirAttr(q.ltrLayout) + '>' + esc(q.explain) + '</p></div>';
      }
    }
    html += '</div>';
    if (S.solved) {
      html += '<button type="button" class="g1q-btn is-primary g1q-next" data-next>' +
        (S.index === total - 1 ? 'أظهر النتيجة' : 'السؤال التالي') + '</button>';
    }
    html += '</div></section></div>';
    api.view.innerHTML = html;
    wire();
  }

  function dirAttr(ltr) { return ltr ? ' dir="ltr"' : ''; }

  function wire() {
    var root = api.view.querySelector('.g1q');
    if (!root) return;
    root.addEventListener('click', onQuizClick);
    S.key = function (event) {
      if (S.finished) return;
      if (S.solved) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); nextQuestion(); }
        return;
      }
      var q = currentQ();
      var kind = q.kind || 'choice';
      if (kind !== 'choice' && kind !== 'equation') return;
      var d = Number(event.key);
      if (d >= 1 && d <= (q.options || []).length) choose(d - 1);
    };
    window.addEventListener('keydown', S.key);
  }

  function choose(oi) {
    if (S.solved) return;
    var q = currentQ();
    S.picked = oi;
    finishAnswer(oi === (q.answer == null ? -1 : q.answer));
  }

  function tapWord(wi) {
    if (S.solved || S.matched.indexOf(wi) >= 0) return;
    S.pickedWord = wi;
    paint();
  }

  function tapPicture(pi) {
    if (S.solved || S.matched.indexOf(pi) >= 0 || S.pickedWord === null) return;
    if (pi === S.pickedWord) {
      S.matched.push(pi);
      S.pickedWord = null;
      if (S.matched.length === (currentQ().pairs || []).length) { finishAnswer(!S.matchWrong); return; }
      paint();
      return;
    }
    S.matchWrong = true;
    S.flash = pi;
    S.pickedWord = null;
    paint();
    window.setTimeout(function () {
      if (!S || S.finished) return;
      S.flash = null;
      paint();
    }, 600);
  }

  function tapToken(ti) {
    if (S.solved || S.used[ti]) return;
    var q = currentQ();
    S.built.push(ti);
    S.used[ti] = true;
    if (S.built.length === (q.tokens || []).length) {
      var built = S.built.map(function (i) { return (q.tokens || [])[i]; });
      var sol = q.solution || [];
      var ok = built.length === sol.length && built.every(function (w, i) { return w === sol[i]; });
      finishAnswer(ok);
      return;
    }
    paint();
  }

  function unbuild(pos) {
    if (S.solved) return;
    var ti = S.built[pos];
    S.built.splice(pos, 1);
    delete S.used[ti];
    paint();
  }

  function onQuizClick(event) {
    var el = event.target.closest('[data-oi],[data-wi],[data-pi],[data-ti],[data-bi],[data-next],[data-restart]');
    if (!el) return;
    if (el.hasAttribute('data-oi')) return choose(Number(el.getAttribute('data-oi')));
    if (el.hasAttribute('data-wi')) return tapWord(Number(el.getAttribute('data-wi')));
    if (el.hasAttribute('data-pi')) return tapPicture(Number(el.getAttribute('data-pi')));
    if (el.hasAttribute('data-ti')) return tapToken(Number(el.getAttribute('data-ti')));
    if (el.hasAttribute('data-bi')) return unbuild(Number(el.getAttribute('data-bi')));
    if (el.hasAttribute('data-next')) return nextQuestion();
    if (el.hasAttribute('data-restart')) return restart();
  }

  function restart() {
    var subject = S.subject, quiz = S.quiz;
    startQuiz(quiz.id);
    S.subject = subject;
  }

  /* ================= النتيجة ================= */
  function paintResult() {
    if (S.key) { window.removeEventListener('keydown', S.key); S.key = null; }
    var total = S.quiz.questions.length;
    var right = S.right;
    var pct = total ? Math.round((right / total) * 100) : 0;
    var best = bestMap();
    var rec = best[S.quiz.id];
    var bestNow = (rec && rec.c >= right) ? rec : { c: right, t: total };
    var upcoming = nextQuizOf(S.subject, S.quiz);
    var html = '<div class="g1q">' +
      '<div class="g1q-top"><a class="g1q-back" href="#/quizzes/' + esc(S.subject.id) + '">← ' + esc(S.subject.name) + '</a></div>' +
      '<section class="group">' +
        '<h2 class="group-title">النتيجة</h2>' +
        '<p class="group-note">' + esc(S.quiz.title) + ' · ' + esc(S.subject.name) + '</p>' +
        '<div class="g1q-result">' +
          '<div class="g1q-ring" role="img" aria-label="' + num(right) + ' من ' + num(total) + '">' +
            '<svg viewBox="0 0 120 120" aria-hidden="true">' +
              '<circle cx="60" cy="60" r="52" class="g1q-ring-track"/>' +
              '<circle cx="60" cy="60" r="52" class="g1q-ring-value" stroke-dasharray="' + ((pct / 100) * 327).toFixed(1) + ' 327" transform="rotate(-90 60 60)"/>' +
            '</svg>' +
            '<span class="g1q-ring-text">' +
              '<span class="g1q-ring-score">' + num(right) + '<span class="g1q-ring-of"> من ' + num(total) + '</span></span>' +
              '<span class="g1q-ring-pct">' + num(pct) + '٪</span>' +
            '</span>' +
          '</div>' +
          '<div class="g1q-result-text">' + starsHtml(starsFor({ c: right, t: total }), 26) +
            '<p class="g1q-verdict">' + verdict(right, total) + '</p>' +
            '<p class="g1q-record">أفضل نتيجة في الاختبار ده: ' + num(bestNow.c) + ' من ' + num(bestNow.t) + '</p>' +
          '</div>' +
        '</div>';

    if (S.missed.length) {
      html += '<div class="g1q-review-wrap"><h3 class="g1q-review-title">راجع الأسئلة دي</h3><ul class="g1q-review">';
      S.missed.forEach(function (qi) {
        var item = S.quiz.questions[qi];
        html += '<li>' +
          '<span class="g1q-review-question"' + dirAttr(item.ltrLayout) + '>' + esc(item.text) + '</span>' +
          '<span class="g1q-review-answer"' + dirAttr(item.ltr) + '>' + esc(answerLabel(item)) + '</span>' +
          '<span class="g1q-review-why"' + dirAttr(item.ltrLayout) + '>' + esc(item.explain) + '</span>' +
        '</li>';
      });
      html += '</ul></div>';
    }

    html += '<div class="g1q-actions">' +
        '<button type="button" class="g1q-btn is-primary" data-restart>أعد الاختبار</button>' +
        '<a class="g1q-btn" href="#/quizzes/quiz/' + esc(upcoming.quiz.id) + '">الاختبار التالي</a>' +
        '<a class="g1q-btn is-ghost" href="#/quizzes/' + esc(S.subject.id) + '">اختبار آخر في ' + esc(S.subject.name) + '</a>' +
      '</div>' +
      '<p class="g1q-foot">النتيجة محفوظة على الجهاز ده في مخزن الهب.</p>' +
      '</section></div>';
    api.view.innerHTML = html;
    var root = api.view.querySelector('.g1q');
    if (root) root.addEventListener('click', onQuizClick);
  }

  /* ================= نقطة الدخول ================= */
  window.QuizSection = {
    render: function (ctx, rest) {
      api = ctx;
      var path = rest || [];
      if (path[0] === 'quiz' && path[1]) return startQuiz(path[1]);
      if (path[0]) return renderSubject(path[0]);
      S = null;
      return renderHome();
    }
  };
})();
