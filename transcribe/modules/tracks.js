/* توافق مع WebView قديم: \p{L} مش مدعوم قبل Chrome 64 وبيوقف الملف كله عند التحميل. */
var RX = (function () {
  var CLS = '[^0-9A-Za-z\\u0621-\\u064A\\u0671-\\u06D3\\u0660-\\u0669\\u06F0-\\u06F9]';
  var CLSU = '[^\\p{L}\\p{N}]';
  function mk(src, flags) { try { return new RegExp(src, flags); } catch (e) { return new RegExp(CLS, flags); } }
  return {
    nonWord: mk(CLSU, 'gu'),
    run: mk(CLSU + '+', 'gu'),
    end: mk(CLSU + '+$', 'gu'),
    edge: mk('^' + CLSU + '+|' + CLSU + '+$', 'gu')
  };
})();
/* tracks.js — منطق مسارات الكتابة والترجمة والتلخيص + المستويات والشارات.
   بدون أي مكتبة، ES5، وشغال offline. كل الدوال نقية عشان تتجرّب لوحدها. */
(function () {
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(DIAC, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(RX.run, ' ')
      .replace(/^\s+|\s+$/g, '');
  }
  function words(s) { var n = norm(s); return n ? n.split(/\s+/) : []; }
  function countWords(s) { return words(s).length; }

  /* ---------- الكتابة ---------- */
  var FILLERS = ['يعني', 'بصراحة', 'فعلا', 'في الحقيقة', 'بشكل عام', 'على فكرة'];

  function checkWriting(text, prompt, seconds) {
    var w = words(text);
    var n = w.length;
    var sentences = String(text || '').split(/[.!?؟\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var longOnes = sentences.filter(function (s) { return words(s).length > 25; });
    var freq = {}, repeats = [];
    w.forEach(function (x) { if (x.length > 2) freq[x] = (freq[x] || 0) + 1; });
    Object.keys(freq).forEach(function (k) { if (freq[k] >= 4) repeats.push({ w: k, n: freq[k] }); });
    var paragraphs = String(text || '').split(/\n\s*\n/).filter(function (p) { return p.trim().length; }).length;
    var low = norm(text);
    var fillers = FILLERS.filter(function (f) { return low.indexOf(norm(f)) > -1; });
    var target = (prompt && prompt.targetWords) || 80;
    var ratio = target ? n / target : 1;
    var issues = [];
    if (n < target * 0.7) issues.push('النص أقصر من المطلوب: ' + n + ' من ' + target + ' كلمة');
    if (n > target * 1.6) issues.push('النص أطول بكتير: ' + n + ' كلمة والمطلوب ' + target);
    if (longOnes.length) issues.push(longOnes.length + ' جملة طويلة (أكتر من ٢٥ كلمة) — قسّمها');
    if (repeats.length) issues.push('تكرار: ' + repeats.slice(0, 3).map(function (r) { return '«' + r.w + '» ×' + r.n; }).join(' · '));
    if (fillers.length) issues.push('حشو: ' + fillers.join(' · '));
    if (paragraphs < 2 && n > 60) issues.push('قسّم النص لفقرة أو اتنين على الأقل');
    var score = 100 - issues.length * 12 - Math.round(Math.abs(1 - ratio) * 25);
    return {
      words: n, target: target, sentences: sentences.length, longSentences: longOnes.length,
      repeats: repeats, paragraphs: paragraphs, fillers: fillers,
      issues: issues, score: Math.max(0, Math.min(100, score)),
      cpm: seconds > 5 ? Math.round((n / seconds) * 60) : 0
    };
  }

  /* ---------- الترجمة ---------- */
  function compareToReference(userText, referenceText) {
    var ref = words(referenceText), usr = words(userText);
    var refSet = {}, usrSet = {}, matched = [];
    ref.forEach(function (x) { refSet[x] = (refSet[x] || 0) + 1; });
    usr.forEach(function (x) { usrSet[x] = (usrSet[x] || 0) + 1; });
    ref.forEach(function (x) { if (usrSet[x] && matched.indexOf(x) < 0) matched.push(x); });
    var missing = [], extra = [];
    Object.keys(refSet).forEach(function (k) { if (!usrSet[k]) missing.push(k); });
    Object.keys(usrSet).forEach(function (k) { if (!refSet[k]) extra.push(k); });
    var score = ref.length ? Math.round((matched.length / ref.length) * 100) : 0;
    return { score: score, matched: matched, missing: missing, extra: extra, refWords: ref.length, userWords: usr.length };
  }

  /* ---------- التلخيص ---------- */
  function checkSummary(userText, item) {
    var low = norm(userText);
    var n = countWords(userText);
    var covered = [], missed = [];
    (item.keyPoints || []).forEach(function (p) {
      var hit = (p.keywords || []).some(function (k) { return low.indexOf(norm(k)) > -1; });
      if (hit) covered.push(p.label); else missed.push(p.label);
    });
    var max = item.maxWords || 40;
    var issues = [];
    if (!n) issues.push('اكتب التلخيص الأول');
    if (n > max) issues.push('التلخيص أطول من ' + max + ' كلمة (' + n + ')');
    if (missed.length) issues.push('ناقص: ' + missed.join(' · '));
    var coverScore = item.keyPoints && item.keyPoints.length ? (covered.length / item.keyPoints.length) * 100 : 0;
    var lenPenalty = n > max ? Math.min(25, (n - max) * 2) : 0;
    return {
      words: n, max: max, covered: covered, missed: missed, issues: issues,
      score: Math.max(0, Math.round(coverScore - lenPenalty))
    };
  }

  /* ---------- المستويات والشارات ---------- */
  var LEVELS = [
    { at: 0, name: 'مبتدئ' },
    { at: 120, name: 'متدرّب' },
    { at: 320, name: 'شغّال' },
    { at: 600, name: 'محترف' },
    { at: 1000, name: 'خبير' }
  ];

  function xpOf(s) {
    s = s || {};
    var xp = 0;
    xp += (s.clipsDone || 0) * 20;
    xp += (s.attempts || 0) * 6;
    xp += (s.typingRuns || 0) * 10;
    xp += (s.quizBest || 0) * 4;
    xp += (s.writingDone || 0) * 15;
    xp += (s.translationDone || 0) * 12;
    xp += (s.summaryDone || 0) * 12;
    xp += (s.lessonsWatched || 0) * 15;
    if ((s.bestAcc || 0) >= 90) xp += 40;
    if ((s.bestWpm || 0) >= 40) xp += 40;
    return xp;
  }

  function levelOf(xp) {
    var cur = LEVELS[0], next = null, i;
    for (i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].at) cur = LEVELS[i];
      else { next = LEVELS[i]; break; }
    }
    var from = cur.at;
    var to = next ? next.at : cur.at + 400;
    var pct = next ? Math.round(((xp - from) / (to - from)) * 100) : 100;
    return { level: cur.name, xp: xp, next: next ? next.name : null, nextAt: next ? next.at : null, pct: Math.max(0, Math.min(100, pct)) };
  }

  var BADGES = [
    { id: 'first', label: 'أول خطوة', desc: 'صحّحت أول مقطع', test: function (s) { return (s.clipsDone || 0) >= 1; } },
    { id: 'ten', label: 'عشرة مقاطع', desc: 'صحّحت ١٠ مقاطع', test: function (s) { return (s.clipsDone || 0) >= 10; } },
    { id: 'acc90', label: 'دقة ٩٠٪', desc: 'وصلت لدقة ٩٠٪ في مقطع', test: function (s) { return (s.bestAcc || 0) >= 90; } },
    { id: 'speed40', label: 'سرعة ٤٠', desc: 'كتبت ٤٠ كلمة/دقيقة أو أكتر', test: function (s) { return (s.bestWpm || 0) >= 40; } },
    { id: 'rules', label: 'قواعد صارمة', desc: 'جبت ٦ من ٧ أو أكتر في كويز القواعد', test: function (s) { return (s.quizBest || 0) >= 6; } },
    { id: 'lessons', label: 'متعلّم', desc: 'خلصت الدروس الأربعة', test: function (s) { return (s.lessonsWatched || 0) >= 4; } },
    { id: 'writer', label: 'كاتب', desc: 'خلّصت ٣ تمارين كتابة', test: function (s) { return (s.writingDone || 0) >= 3; } },
    { id: 'translator', label: 'مترجم', desc: 'خلّصت ٥ جمل ترجمة', test: function (s) { return (s.translationDone || 0) >= 5; } },
    { id: 'summarizer', label: 'ملخّص', desc: 'خلّصت ٣ تمارين تلخيص', test: function (s) { return (s.summaryDone || 0) >= 3; } },
    { id: 'streak3', label: '٣ أيام ورا بعض', desc: 'اتدرّبت ٣ أيام متتابعة', test: function (s) { return (s.streak || 0) >= 3; } }
  ];

  function badgesOf(stats) {
    return BADGES.map(function (b) {
      var got = false;
      try { got = !!b.test(stats || {}); } catch (e) { got = false; }
      return { id: b.id, label: b.label, desc: b.desc, got: got };
    });
  }

  window.TafreegTracks = {
    version: '1.0.0',
    norm: norm, words: words, countWords: countWords,
    checkWriting: checkWriting, compareToReference: compareToReference, checkSummary: checkSummary,
    xpOf: xpOf, levelOf: levelOf, badgesOf: badgesOf, LEVELS: LEVELS
  };
})();
