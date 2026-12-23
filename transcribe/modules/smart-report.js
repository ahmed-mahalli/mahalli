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
/*!
 * Tafreeg Smart Report — تقرير تصحيح ذكي بعد كل تمرين تفريغ.
 * بيشتغل بالكامل جوه التطبيق بدون نت: محاذاة كلمات + قواعد إملاء وترقيم + تفسير لكل غلطة.
 * (c) Ahmed Taha — Tafreeg
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.TafreegReport = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var VERSION = '1.0.0';

  /* ------------------------------------------------------------------ *
   * قواعد وشرح
   * ------------------------------------------------------------------ */
  var RULES = {
    hamza: {
      name: 'الهمزة',
      explain: 'الهمزة في أول الكلمة بتتكتب على ألف: «أعلن»، ومبتتكتبش من غير همزة: «اعلن».',
      example: 'أعلن ✓ / اعلن ✗'
    },
    ta_marbuta: {
      name: 'التاء المربوطة',
      explain: 'آخر الاسم المفرد بتتكتب تاء مربوطة (ة): «محافظة»، ومش هاء (ه): «محافظه».',
      example: 'محافظة ✓ / محافظه ✗'
    },
    alif_maqsura: {
      name: 'الألف المقصورة',
      explain: '«على» و«إلى» بيتكتبوا بألف مقصورة (ى)، مش ياء (ي).',
      example: 'على ✓ / علي ✗'
    },
    wrong_number: {
      name: 'رقم غلط',
      explain: 'الرقم اللي كتبته مش اللي اتقال: راجع الرقم بالسمع تاني، خصوصًا الفاصلة والنسبة.',
      example: 'الصوت: «12.4%» — كتابتك: «12.5%»'
    },
    digits: {
      name: 'الأرقام',
      explain: 'التطبيق بيسامح لو كتبت الرقم أرقام أو كلمات: «40» و«أربعين» بيتحسبوا نفس الحاجة، وكمان النسب والكسور والعملات.',
      example: '40 = أربعين ✓ / 12.4% = اتناشر فاصلة أربعة في المية ✓'
    },
    missing: {
      name: 'كلمة ناقصة',
      explain: 'كلمة موجودة في الصوت ومكتبتهاش. جرّب تقلل الإيقاف وتسمع المقطع كامل مرة قبل ما تكتب.',
      example: '«معرض للحرف اليدوية» — لو كتبت «معرض للحرف» تبقى «اليدوية» ناقصة'
    },
    extra: {
      name: 'كلمة زيادة',
      explain: 'كلمة كتبتها ومش موجودة في الصوت. راجع إنك مش بتكمل من عندك.',
      example: 'الصوت: «وصلنا الفجر» — كتابتك: «وصلنا احنا الفجر»'
    },
    wrong_word: {
      name: 'كلمة مختلفة',
      explain: 'الكلمة اللي كتبتها مش اللي اتقالت. أعد سماع الجزء ده بسرعة 0.75×.',
      example: 'الصوت: «المسؤولين» — كتابتك: «المديرين»'
    },
    spelling: {
      name: 'غلطة إملائية',
      explain: 'الكلمة قريبة من الصح بس فيها حرف ناقص أو زيادة.',
      example: '«الكورنيش» ✓ / «الكورنيشش» ✗'
    },
    comma: {
      name: 'الفاصلة',
      explain: 'الفاصلة بتيجي بين الجُمل القصيرة المرتبطة. لو الصوت وقف وقفة قصيرة، فيه فاصلة.',
      example: '«النهاردة الصبح، افتتحت المحافظة معرض…»'
    },
    period: {
      name: 'النقطة',
      explain: 'النقطة في آخر الجملة الكاملة. أي جملة مستقلة تبدأ بعدها بحرف كبير في الإنجليزي.',
      example: '«…جنب الكورنيش. المعرض فيه…»'
    },
    question: {
      name: 'علامة الاستفهام',
      explain: 'أي سؤال في الصوت لازم ينتهي بعلامة استفهام (؟).',
      example: '«عايز حاجة معينة؟»'
    },
    colon: {
      name: 'النقطتين',
      explain: 'بعد اسم المتحدث بنحط نقطتين (:) قبل كلامه.',
      example: 'المتحدث: بصراحة…'
    },
    diacritics: {
      name: 'التشكيل',
      explain: 'التشكيل مش مطلوب في التفريغ العادي، ومش بيتحسب عليك غلطة.',
      example: 'مسؤول / مسؤول ✓'
    }
  };

  var PUNCT = { ',': 'comma', '،': 'comma', '.': 'period', '؟': 'question', '?': 'question', ':': 'colon', '!': 'period', '؛': 'period' };

  /* ------------------------------------------------------------------ *
   * تطبيع مساعد (مستقل عن موديول التحليلات)
   * ------------------------------------------------------------------ */
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function stripDiac(s) { return String(s || '').replace(DIAC, ''); }

  function norm(s) {
    return stripDiac(s)
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[\u0624]/g, '\u0648')
      .replace(/[\u0626]/g, '\u064A')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(RX.nonWord, '')
      .toLowerCase();
  }

  function levenshtein(a, b) {
    a = String(a); b = String(b);
    if (a === b) return 0;
    var la = a.length, lb = b.length;
    if (!la) return lb;
    if (!lb) return la;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      for (j = 1; j <= lb; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[lb];
  }

  function isNumber(w) { return /^[0-9]+([.,][0-9]+)?%?$/.test(String(w || '').trim()); }

  /* ------------------------------------------------------------------ *
   * تحليل الفرق بين كلمتين
   * ------------------------------------------------------------------ */
  var NUMBER_WORDS = ('صفر واحد واحده اثنين اثنتين ثلاثة ثلاثه اربعة اربعه خمسة خمسه ستة سته سبعة سبعه ثمانية ثمانيه تسعة تسعه ' +
    'عشرة عشره عشرين ثلاثين اربعين خمسين ستين سبعين ثمانين تسعين مية مئه مائة ماية ميتين مئتين مئات ' +
    'الف الفين الاف مليون مليونين ملايين مليار').split(' ');

  function isNumberWord(w) {
    var n = norm(w);
    if (!n) return false;
    if (NUMBER_WORDS.indexOf(n) > -1) return true;
    var parts = n.split(/و/);
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] && NUMBER_WORDS.indexOf(parts[i]) > -1) return true;
    }
    return false;
  }

  function classifyPair(refWord, typedWord) {
    var a = String(refWord || ''), b = String(typedWord || '');
    if (!a || !b) return null;
    if (a === b) return { rule: 'diacritics', severity: 'info' };
    var na = norm(a), nb = norm(b);
    var sa = stripDiac(a), sb = stripDiac(b);

    if ((isNumber(a) || isNumber(b)) && (isNumberWord(a) || isNumberWord(b))) {
      return { rule: 'digits', severity: 'major' };
    }
    if (isNumber(a) && isNumber(b)) return { rule: 'digits', severity: 'major' };

    if (na === nb) {
      if (/\u0629/.test(sa) !== /\u0629/.test(sb)) return { rule: 'ta_marbuta', severity: 'minor' };
      if (/\u0649/.test(sa) !== /\u0649/.test(sb)) return { rule: 'alif_maqsura', severity: 'minor' };
      if (/[\u0623\u0625\u0622]/.test(sa) !== /[\u0623\u0625\u0622]/.test(sb)) return { rule: 'hamza', severity: 'minor' };
      if (sa === sb) return { rule: 'diacritics', severity: 'info' };
      return { rule: 'spelling', severity: 'minor' };
    }

    var d = levenshtein(na, nb);
    var ratio = d / Math.max(na.length, nb.length, 1);
    if (ratio <= 0.34) {
      if (/\u0629/.test(sa) !== /\u0629/.test(sb)) return { rule: 'ta_marbuta', severity: 'minor' };
      if (/\u0649/.test(sa) !== /\u0649/.test(sb)) return { rule: 'alif_maqsura', severity: 'minor' };
      return { rule: 'spelling', severity: 'minor' };
    }
    return { rule: 'wrong_word', severity: 'major' };
  }

  /* ------------------------------------------------------------------ *
   * محاذاة الكلمات بالشكل الأصلي (مش المطبَّع) عشان نلقط الهمزة والتاء المربوطة
   * ------------------------------------------------------------------ */
  var TRIM = /^[^\u0621-\u064A\u0660-\u0669A-Za-z0-9]+|[^\u0621-\u064A\u0660-\u0669A-Za-z0-9]+$/g;

  function tokens(text) {
    var out = [], re = /[^\s]+/g, m;
    var src = String(text || '');
    while ((m = re.exec(src))) {
      var raw = m[0];
      var clean = raw.replace(TRIM, '');
      out.push({ raw: raw, clean: clean, key: norm(clean), at: m.index });
    }
    var N = (typeof window !== 'undefined') && window.TafreegNumbers;
    if (N) {
      out = N.merge(out, {
        getRaw: function (t) { return t.raw; },
        getKey: function (t) { return t.key; },
        setKey: function (t, k) { t.key = k; },
        make: function (parts, joined) {
          var first = parts[0], last = parts[parts.length - 1];
          return { raw: joined, clean: joined.replace(TRIM, ''), key: '', at: first.at, nl: !!(last && last.nl) };
        }
      });
    }
    return out;
  }

  function keyEq(a, b) {
    var N = (typeof window !== 'undefined') && window.TafreegNumbers;
    if (N && typeof N.keysMatch === 'function') return N.keysMatch(a, b);
    return a === b;
  }

  function align(refT, typedT) {
    var n = refT.length, m = typedT.length, i, j;
    var dp = [];
    for (i = 0; i <= n; i++) { dp.push(new Array(m + 1)); for (j = 0; j <= m; j++) dp[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        dp[i][j] = (refT[i].key && keyEq(refT[i].key, typedT[j].key))
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var pairs = [], a = 0, b = 0;
    while (a < n && b < m) {
      var same = refT[a].key && keyEq(refT[a].key, typedT[b].key);
      if (same && dp[a][b] === dp[a + 1][b + 1] + 1) { pairs.push([a, b]); a++; b++; }
      else if (same) { a++; }
      else if (dp[a + 1][b] >= dp[a][b + 1]) a++;
      else b++;
    }
    return pairs;
  }

  /* ------------------------------------------------------------------ *
   * الترقيم
   * ------------------------------------------------------------------ */
  function punctList(text) {
    var out = [];
    var src = String(text || '');
    var re = /[،,.؟?:!؛]/g, m;
    while ((m = re.exec(src))) {
      // النقطة جوه رقم (27.25%) والنقطتين جوه وقت (4:30) مش علامات ترقيم
      if (m[0] === '.' || m[0] === ':') {
        var before = src.charAt(m.index - 1), after = src.charAt(m.index + 1);
        if (/[0-9\u0660-\u0669]/.test(before) && /[0-9\u0660-\u0669]/.test(after)) continue;
      }
      out.push({ ch: m[0], at: m.index, kind: PUNCT[m[0]] || 'period' });
    }
    return out;
  }

  function punctIssues(refText, typedText) {
    var ref = punctList(refText), typed = punctList(typedText);
    var issues = [];
    var counts = { ref: ref.length, typed: typed.length, matched: 0 };
    var used = {};
    ref.forEach(function (p, i) {
      var hit = typed.filter(function (q, j) { return !used[j] && q.kind === p.kind; })[0];
      if (hit) {
        counts.matched++;
        var idx = typed.indexOf(hit);
        used[idx] = true;
      } else {
        issues.push({
          kind: 'punctuation',
          rule: p.kind,
          expected: p.ch,
          got: '',
          snippet: snippetAround(refText, p.at),
          severity: 'minor'
        });
      }
    });
    return { counts: counts, issues: issues };
  }

  function snippetAround(text, at) {
    var s = Math.max(0, at - 24), e = Math.min(text.length, at + 24);
    return (s > 0 ? '…' : '') + text.slice(s, e).replace(/\s+/g, ' ') + (e < text.length ? '…' : '');
  }

  /* ------------------------------------------------------------------ *
   * التقرير
   * ------------------------------------------------------------------ */
  function score(part, total) {
    if (!total) return 100;
    return Math.round((part / total) * 100);
  }

  function build(reference, typed, opts) {
    var options = opts || {};
    var seconds = Number(options.seconds || 0);
    var A = options.analytics || (typeof globalThis !== 'undefined' ? globalThis.TafreegAnalytics : null);
    var res = A && A.analyzeAttempt ? A.analyzeAttempt(reference, typed, { seconds: seconds }) : null;
    if (!res) return null;

    var refT = tokens(reference), typedT = tokens(typed);
    var words = refT.length || 1;
    var pairs = align(refT, typedT);
    var usedRef = {}, usedTyped = {};
    var issues = [];
    var seen = {};
    var spellCount = 0, wrongCount = 0, missCount = 0, extraCount = 0, okCount = 0;

    pairs.forEach(function (pr) {
      usedRef[pr[0]] = true; usedTyped[pr[1]] = true;
      var kA = refT[pr[0]].key, kB = typedT[pr[1]].key;
      // نفس الرقم بشكل كتابة مختلف (40 / أربعين / ١٥٪) — مش غلطة
      if (kA && (kA.indexOf('n:') === 0 || kA.indexOf('t:') === 0) && keyEq(kA, kB)) { okCount++; return; }
      var a = stripDiac(refT[pr[0]].clean), b = stripDiac(typedT[pr[1]].clean);
      if (a === b) { okCount++; return; }
      var c = classifyPair(a, b) || { rule: 'wrong_word', severity: 'major' };
      if (c.rule === 'diacritics') { okCount++; return; }
      if (c.rule === 'wrong_word') wrongCount++; else spellCount++;
      issues.push({ kind: 'word', rule: c.rule, expected: refT[pr[0]].clean, got: typedT[pr[1]].clean, severity: c.severity });
    });
    // رقم اتكتب ككلمة أو العكس: غلطة «أرقام» واحدة بدل ناقصة + زيادة
    var leftRef = [], leftTyped = [];
    refT.forEach(function (t, i) { if (!usedRef[i] && t.clean) leftRef.push(i); });
    typedT.forEach(function (t, i) { if (!usedTyped[i] && t.clean) leftTyped.push(i); });
    var isNumKey = function (k) { return !!k && (k.indexOf('n:') === 0 || k.indexOf('t:') === 0); };
    leftRef.forEach(function (ri) {
      var rw = refT[ri].clean, rk = refT[ri].key;
      var match = leftTyped.filter(function (ti) {
        var tw = typedT[ti].clean, tk = typedT[ti].key;
        if (isNumKey(rk) && isNumKey(tk)) return true;                       // رقم مقابل رقم = رقم غلط
        return (isNumber(rw) && isNumberWord(tw)) || (isNumberWord(rw) && isNumber(tw));
      })[0];
      if (match === undefined) return;
      usedRef[ri] = true; usedTyped[match] = true;
      var tk2 = typedT[match].key;
      var sameValue = isNumKey(rk) && isNumKey(tk2) && keyEq(rk, tk2);
      if (sameValue) { okCount++; return; }
      var rule = (isNumKey(rk) && isNumKey(tk2)) ? 'wrong_number' : 'digits';
      if (rule === 'wrong_number') wrongCount++; else spellCount++;
      issues.push({ kind: 'word', rule: rule, expected: rw, got: typedT[match].clean, severity: 'major' });
    });
    refT.forEach(function (t, i) {
      if (usedRef[i] || !t.clean) return;
      missCount++;
      issues.push({ kind: 'word', rule: 'missing', expected: t.clean, got: '', severity: 'major' });
    });
    typedT.forEach(function (t, i) {
      if (usedTyped[i] || !t.clean) return;
      extraCount++;
      issues.push({ kind: 'word', rule: 'extra', expected: '', got: t.clean, severity: 'minor' });
    });

    var p = punctIssues(String(reference || ''), String(typed || ''));
    p.issues.forEach(function (it) { issues.push(it); });

    // تجميع بالقاعدة: صف واحد لكل نوع غلطة، ومعاه أمثلة
    var byRule = {}, order = [];
    issues.forEach(function (it) {
      var g = byRule[it.rule];
      if (!g) {
        g = byRule[it.rule] = { rule: it.rule, kind: it.kind, times: 0, samples: [], severity: it.severity, snippet: it.snippet || '' };
        order.push(g);
      }
      g.times++;
      if ((it.expected || it.got) && g.samples.length < 4) g.samples.push({ expected: it.expected || '', got: it.got || '' });
      var w = { major: 0, minor: 1, info: 2 };
      if (w[it.severity] < w[g.severity]) g.severity = it.severity;
    });
    var grouped = order;
    grouped.sort(function (a, b) {
      var w = { major: 0, minor: 1, info: 2 };
      return (w[a.severity] - w[b.severity]) || (b.times - a.times);
    });

    var counts = { correct: okCount, missing: missCount, spelling: spellCount, extra: extraCount, wrong: wrongCount };
    var typedWords = typedT.length || 0;
    var wpm = seconds > 3 ? Math.round((typedWords / seconds) * 60) : 0;

    var spellingScore = score(Math.max(0, words - spellCount - wrongCount), words);
    var punctScore = p.counts.ref ? score(p.counts.matched, p.counts.ref) : 100;
    var accuracy = typeof res.accuracy === 'number' ? Math.round(res.accuracy) : score(counts.correct, words);

    var target = options.targetWpm || 40;
    var speedScore = wpm ? Math.min(100, Math.round((wpm / target) * 100)) : null;

    var parts = [[accuracy, 0.5], [spellingScore, 0.2], [punctScore, 0.15]];
    if (speedScore !== null) parts.push([speedScore, 0.15]);
    var wsum = 0, wtot = 0;
    parts.forEach(function (pr) { wsum += pr[0] * pr[1]; wtot += pr[1]; });
    var overall = Math.round(wsum / (wtot || 1));

    var top = grouped.slice(0, 6).map(function (it) {
      var rule = RULES[it.rule] || RULES.spelling;
      var first = it.samples[0] || { expected: '', got: '' };
      return {
        rule: it.rule,
        kind: it.kind,
        ruleName: rule.name,
        explain: rule.explain,
        example: rule.example,
        expected: first.expected,
        got: first.got,
        samples: it.samples,
        snippet: it.snippet || '',
        times: it.times,
        severity: it.severity
      };
    });

    var advice = [];
    if (missCount > Math.max(2, words * 0.15)) advice.push('أكبر مشكلة عندك الكلمات الناقصة — اسمع المقطع كامل مرة قبل ما تبدأ تكتب، وبعدها اكتب.');
    if (wpm && wpm < target * 0.6) advice.push('سرعتك ' + wpm + ' كلمة/دقيقة، والهدف ' + target + '. جرّب مقاطع أقصر الأول.');
    if (spellCount >= 2) {
      var firstSpell = grouped.filter(function (g) { return g.kind === 'word' && g.rule !== 'missing' && g.rule !== 'extra'; })[0];
      var spellName = (firstSpell && (RULES[firstSpell.rule] || RULES.spelling).name) || RULES.spelling.name;
      advice.push('فيه ' + spellCount + ' غلطة إملائية — راجع قاعدة «' + spellName + '».');
    }
    if (p.counts.ref && punctScore < 80) advice.push('الترقيم ناقص (' + p.counts.matched + ' من ' + p.counts.ref + ') — الفاصلة والنقطة بيتحسبوا في اختبار GoTranscript.');
    if (!advice.length) advice.push('أداء كويس. كبّر المقطع أو زوّد السرعة لمستوى أصعب.');

    return {
      version: VERSION,
      scores: { accuracy: accuracy, spelling: spellingScore, punctuation: punctScore, speed: speedScore, overall: overall },
      counts: { words: words, typedWords: typedWords, ok: counts.correct, missing: missCount, extra: extraCount, spelling: spellCount, wrong: wrongCount, punctuation: p.counts },
      wpm: wpm,
      seconds: seconds,
      issues: top,
      advice: advice.slice(0, 3),
      rules: RULES
    };
  }

  return { build: build, RULES: RULES, classifyPair: classifyPair, tokens: tokens, align: align, version: VERSION };
});
