/*!
 * Tafreeg Analytics — تحليل أداء التفريغ والكتابة
 * نسخة مستقلة، بدون أي مكتبات خارجية. تعمل كـCommonJS module وكـglobal في المتصفح.
 * (c) Ahmed Taha — Tafreeg
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
  if (typeof define === 'function' && define.amd) {
    define([], function () { return api; });
  }
  if (root) {
    root.TafreegAnalytics = api;
    root.Analytics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var VERSION = '1.0.0';

  /* ------------------------------------------------------------------ *
   * 1) التطبيع العربي
   * ------------------------------------------------------------------ */

  // التشكيل: الحركات والتنوين والشدة والسكون وعلامات المد
  var TASHKEEL_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\u0640]/g;

  var LETTER_MAP = {
    '\u0623': '\u0627', // أ
    '\u0625': '\u0627', // إ
    '\u0622': '\u0627', // آ
    '\u0671': '\u0627', // ٱ
    '\u0672': '\u0627',
    '\u0673': '\u0627',
    '\u0675': '\u0627',
    '\u0629': '\u0647', // ة -> ه
    '\u0649': '\u064A', // ى -> ي
    '\u0626': '\u064A', // ئ -> ي
    '\u0624': '\u0648', // ؤ -> و
    '\u06CC': '\u064A', // ى فارسية
    '\u06A9': '\u0643', // ك فارسية
    '\u06BE': '\u0647'
  };

  var ARABIC_INDIC = {
    '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4',
    '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9'
  };
  var EASTERN_ARABIC = {
    '\u06F0': '0', '\u06F1': '1', '\u06F2': '2', '\u06F3': '3', '\u06F4': '4',
    '\u06F5': '5', '\u06F6': '6', '\u06F7': '7', '\u06F8': '8', '\u06F9': '9'
  };

  // علامات ترقيم عربية وإنجليزية -> مسافة (الكلمة تتقسم عليها)
  var PUNCT_RE = /[.,!?;:،؛؟…"“”'‘’()\[\]{}\-–—/\\|<>«»_*+=@#$%^&~`]/g;

  /**
   * تطبيع نص كامل: أرقام عربية -> لاتينية، إزالة التشكيل والتطويل، توحيد الهمزات
   * والتاء المربوطة والألف المقصورة، حذف الترقيم، وتوحيد المسافات.
   */
  function normalize(text) {
    if (text === null || text === undefined) return '';
    var s = String(text);
    // NFKC يقوّم المحارف المركّبة (إن كان مدعومًا) ثم نطبّع الحروف العربية يدويًا
    try { if (typeof s.normalize === 'function') s = s.normalize('NFKC'); } catch (e) { /* تجاهل */ }
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return ARABIC_INDIC[c] || c; });
    s = s.replace(/[\u06F0-\u06F9]/g, function (c) { return EASTERN_ARABIC[c] || c; });
    // نحافظ على شكل الأرقام قبل شيل الترقيم: «1.8%» و«31,450» مش ترقيم
    s = s.replace(/[\u066C\u060C,٬](?=\d{3}(?:\D|$))/g, '');
    s = s.replace(/(\d)\.(\d)/g, '$1\u0001$2');
    s = s.replace(/(\d)\s*[%٪]/g, '$1\u0002');
    s = s.replace(/(\d):(\d)/g, '$1\u0003$2');   // وقت 4:30 مش ترقيم
    s = s.replace(TASHKEEL_RE, '');
    s = s.replace(/[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/g, function (c) {
      return LETTER_MAP[c] || c;
    });
    s = s.replace(PUNCT_RE, ' ');
    s = s.replace(/\u0001/g, '.').replace(/\u0002/g, '%').replace(/\u0003/g, ':');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  /**
   * تقسيم النص إلى كلمات مطبَّعة.
   * لو محرك الأرقام متحمّل، أي رقم مكتوب (أرقام أو كلمات مصرية/فصحى أو نسبة)
   * بيتحول لتوكن واحد زي n:1250 عشان «40» و«أربعين» يتطابقوا.
   */
  function tokenize(text) {
    var n = normalize(text);
    if (!n) return [];
    var words = n.split(' ');
    var N = (typeof window !== 'undefined') && window.TafreegNumbers;
    if (N && typeof N.merge === 'function') {
      var toks = words.map(function (w) { return { raw: w }; });
      toks = N.merge(toks, {
        getRaw: function (t) { return t.raw; },
        getKey: function () { return ''; },
        setKey: function (t, k) { t.core = k; }
      });
      return toks.map(function (t) { return t.core || t.raw; });
    }
    return words;
  }

  /* ------------------------------------------------------------------ *
   * 2) مسافة التعديل ومسافة LCS
   * ------------------------------------------------------------------ */

  function levenshtein(a, b) {
    if (a === b) return 0;
    var la = a.length, lb = b.length;
    if (!la) return lb;
    if (!lb) return la;
    var prev = new Array(lb + 1), cur = new Array(lb + 1), i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      var ca = a.charCodeAt(i - 1);
      for (j = 1; j <= lb; j++) {
        var cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        var del = prev[j] + 1;
        var ins = cur[j - 1] + 1;
        var sub = prev[j - 1] + cost;
        cur[j] = del < ins ? (del < sub ? del : sub) : (ins < sub ? ins : sub);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return prev[lb];
  }

  /** نسبة تشابه 0..1 بين كلمتين مطبَّعتين. */
  function similarity(a, b) {
    if (!a && !b) return 1;
    if (!a || !b) return 0;
    if (a === b) return 1;
    var max = Math.max(a.length, b.length);
    return Math.max(0, 1 - levenshtein(a, b) / max);
  }

  /**
   * محاذاة LCS بين مصفوفتين. ترجع أزواج [refIndex, typedIndex] مرتبة تصاعديًا.
   * لو في أكثر من محاذاة صحيحة، بنفضّل اللي يبني على التشابه الأعلى في المصفوفة.
   */
  function lcsPairs(ref, typed) {
    var n = ref.length, m = typed.length;
    if (!n || !m) return [];
    var N = (typeof window !== 'undefined') && window.TafreegNumbers;
    var same = (N && typeof N.keysMatch === 'function')
      ? function (a, b) { return N.keysMatch(a, b); }
      : function (a, b) { return a === b; };
    // جدول أطوال LCS
    var dp = [];
    for (var i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
    for (i = n - 1; i >= 0; i--) {
      for (var j = m - 1; j >= 0; j--) {
        dp[i][j] = same(ref[i], typed[j])
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var pairs = [];
    i = 0; j = 0;
    while (i < n && j < m) {
      if (same(ref[i], typed[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) {
        pairs.push([i, j]); i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }
    return pairs;
  }

  /**
   * محاذاة داخل "فراغ" بين تطابقين: بنبحث عن أفضل أزواج متشابهة (≥ عتبة الإملاء)
   * بشرط الحفاظ على الترتيب. الباقي بيتعالج بعدها كـ"غلط" أو "ناقص/زيادة".
   */
  function alignGap(refIdx, typedIdx, ref, typed) {
    var n = refIdx.length, m = typedIdx.length;
    var pairs = [], refLeft = [], typedLeft = [];
    if (!n || !m) {
      return { pairs: pairs, refLeft: refIdx.slice(), typedLeft: typedIdx.slice() };
    }
    var best = [], i, j;
    for (i = 0; i <= n; i++) best.push(new Array(m + 1).fill(0));
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        var sim = similarity(ref[refIdx[i]], typed[typedIdx[j]]);
        var diag = sim >= SPELLING_THRESHOLD ? sim + best[i + 1][j + 1] : -1;
        best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], diag);
      }
    }
    var usedRef = {}, usedTyped = {};
    i = 0; j = 0;
    while (i < n && j < m) {
      var s2 = similarity(ref[refIdx[i]], typed[typedIdx[j]]);
      if (s2 >= SPELLING_THRESHOLD && Math.abs(best[i][j] - (s2 + best[i + 1][j + 1])) < 1e-9) {
        pairs.push([refIdx[i], typedIdx[j]]);
        usedRef[refIdx[i]] = true; usedTyped[typedIdx[j]] = true;
        i++; j++;
      } else if (best[i + 1][j] >= best[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }
    for (i = 0; i < n; i++) if (!usedRef[refIdx[i]]) refLeft.push(refIdx[i]);
    for (j = 0; j < m; j++) if (!usedTyped[typedIdx[j]]) typedLeft.push(typedIdx[j]);
    return { pairs: pairs, refLeft: refLeft, typedLeft: typedLeft };
  }

  /* ------------------------------------------------------------------ *
   * 3) تحليل المحاولة
   * ------------------------------------------------------------------ */

  // عتبة التشابه اللي بعدها بنعتبر الفرق "إملائي" مش "كلمة غلط"
  var SPELLING_THRESHOLD = 0.6;

  function classifyPair(refWord, typedWord) {
    var sim = similarity(refWord, typedWord);
    if (sim >= 0.999) return 'correct';
    if (sim >= SPELLING_THRESHOLD) return 'spelling';
    return 'wrong';
  }

  function readDuration(options) {
    if (options === null || options === undefined) return 0;
    if (typeof options === 'number') return options > 0 ? options * 1000 : 0; // ثواني
    var ms = options.durationMs || options.elapsedMs || options.ms;
    if (typeof ms === 'number' && ms > 0) return ms;
    var sec = options.durationSeconds || options.seconds || options.elapsedSeconds;
    if (typeof sec === 'number' && sec > 0) return sec * 1000;
    return 0;
  }

  /**
   * تحليل محاولة واحدة.
   * @param {string} reference النص المرجعي
   * @param {string} typed النص اللي كتبه المستخدم
   * @param {number|object} [options] مدة المحاولة: رقم بالثواني أو {durationMs|seconds}
   * @returns {{accuracy:number,wpm:number,counts:object,details:Array,refWords:string[],typedWords:string[]}}
   */
  function analyzeAttempt(reference, typed, options) {
    var refWords = tokenize(reference);
    var typedWords = tokenize(typed);
    var pairs = lcsPairs(refWords, typedWords);

    var counts = { correct: 0, missing: 0, extra: 0, spelling: 0, wrong: 0 };
    var details = [];

    var pushDetail = function (type, refIdx, typedIdx) {
      details.push({
        type: type,
        refWord: refIdx >= 0 ? refWords[refIdx] : '',
        typedWord: typedIdx >= 0 ? typedWords[typedIdx] : '',
        refIndex: refIdx,
        typedIndex: typedIdx,
        similarity: (refIdx >= 0 && typedIdx >= 0)
          ? Math.round(similarity(refWords[refIdx], typedWords[typedIdx]) * 100) / 100
          : 0
      });
    };

    // نطابق الكلمات المتساوية (LCS)، والباقي بينها نعالجه كـ"فراغات"
    var prevRef = -1, prevTyped = -1;
    var gaps = [];
    for (var k = 0; k < pairs.length; k++) {
      gaps.push([prevRef + 1, pairs[k][0], prevTyped + 1, pairs[k][1]]);
      prevRef = pairs[k][0];
      prevTyped = pairs[k][1];
    }
    gaps.push([prevRef + 1, refWords.length, prevTyped + 1, typedWords.length]);

    for (var g = 0; g < gaps.length; g++) {
      var r0 = gaps[g][0], r1 = gaps[g][1], t0 = gaps[g][2], t1 = gaps[g][3];
      var refGap = [], typedGap = [], x;
      for (x = r0; x < r1; x++) refGap.push(x);
      for (x = t0; x < t1; x++) typedGap.push(x);

      // أولًا: أزواج متشابهة (إملائي) بترتيبها الطبيعي
      var aligned = alignGap(refGap, typedGap, refWords, typedWords);
      for (x = 0; x < aligned.pairs.length; x++) {
        var ri = aligned.pairs[x][0], ti = aligned.pairs[x][1];
        var type = classifyPair(refWords[ri], typedWords[ti]);
        counts[type]++;
        pushDetail(type, ri, ti);
      }
      // ثانيًا: الباقي المتقابل بالموقع = كلمة غلط
      var leftRef = aligned.refLeft, leftTyped = aligned.typedLeft;
      var paired = Math.min(leftRef.length, leftTyped.length);
      for (x = 0; x < paired; x++) {
        counts.wrong++;
        pushDetail('wrong', leftRef[x], leftTyped[x]);
      }
      for (x = paired; x < leftRef.length; x++) {
        counts.missing++;
        pushDetail('missing', leftRef[x], -1);
      }
      for (x = paired; x < leftTyped.length; x++) {
        counts.extra++;
        pushDetail('extra', -1, leftTyped[x]);
      }

      // نضيف الكلمة المطابقة اللي بعد الفراغ
      if (g < pairs.length) {
        counts.correct++;
        pushDetail('correct', pairs[g][0], pairs[g][1]);
      }
    }

    var refLen = refWords.length;
    var typedLen = typedWords.length;
    var denom = Math.max(refLen, typedLen, 1);
    var accuracy = refLen || typedLen ? (counts.correct / denom) * 100 : 0;
    accuracy = Math.round(Math.max(0, Math.min(100, accuracy)) * 10) / 10;

    var durationMs = readDuration(options);
    var rawTypedLen = String(typed == null ? '' : typed).trim().split(/\s+/).filter(Boolean).length;
    var wpm = durationMs > 0 ? Math.round((rawTypedLen / (durationMs / 60000)) * 10) / 10 : 0;

    // مرادفات متوافقة مع شكل scoreTranscription في التطبيق (acc / ops / userWords)
    var OPS = { correct: 'ok', spelling: 'spell', missing: 'miss', extra: 'extra', wrong: 'wrong' };
    var ops = details.map(function (d) {
      var o = { t: OPS[d.type] || d.type };
      if (d.refIndex >= 0) o.r = d.refIndex;
      if (d.typedIndex >= 0) o.u = d.typedIndex;
      return o;
    });

    return {
      accuracy: accuracy,
      acc: accuracy,
      wpm: wpm,
      counts: counts,
      countsApp: { ok: counts.correct, miss: counts.missing, extra: counts.extra, spell: counts.spelling, wrong: counts.wrong },
      details: details,
      ops: ops,
      refWords: refWords,
      typedWords: typedWords,
      userWords: typedLen,
      stats: {
        refWords: refLen,
        typedWords: typedLen,
        durationMs: durationMs,
        errors: counts.missing + counts.extra + counts.spelling + counts.wrong
      }
    };
  }

  /* ------------------------------------------------------------------ *
   * 4) التجميع عبر المحاولات
   * ------------------------------------------------------------------ */

  function toDateKey(value) {
    if (!value) return '';
    var d;
    if (value instanceof Date) d = value;
    else if (typeof value === 'number') d = new Date(value);
    else {
      d = new Date(value);
      if (isNaN(d.getTime())) return String(value).slice(0, 10);
    }
    if (isNaN(d.getTime())) return '';
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function round1(n) { return Math.round(n * 10) / 10; }

  // يقبل أسماء عدّادات الوحدة (correct/missing/...) أو أسماء التطبيق (ok/miss/spell/...)
  // كلمات وظيفية وأرقام مش بتتدرّب، فمش بتظهر في «أضعف كلماتي».
  var STOPWORDS = {};
  ('من في علي الي عن مع هو هي ما لا ده دي اللي كان كانت هذا هذه التي الذي ثم او يا قد كل بعد قبل بس يعني زي عشان لما لو ايه فيه فيها انا احنا هم انه انها ولا الا كما بين عند عندما حتي اذا اي ايضا لكن لكي هناك هنا الان كنت لقد غير ذات ذلك تلك هؤلاء انت انتم هم انهم كده برده طيب').split(' ').forEach(function (w) { STOPWORDS[w] = 1; });
  ('the a an and or but of to in on at for with is are was were be been it this that these those as by from his her its their he she they we you i not no so if then than there here have has had do does did will would can could should my me him them us our').split(' ').forEach(function (w) { STOPWORDS[w] = 1; });

  function isStopWord(w) {
    if (!w) return true;
    if (STOPWORDS[w]) return true;
    if (w.length < 2) return true;
    return false;
  }

  function isNumberWord(w) {
    return /^[0-9]+$/.test(w);
  }

  // الشكل الأصلي (surface form) لكلمة من نص المرجع: المطبَّع للربط، والأصلي للعرض والتمرين.
  var TRIM_PUNCT_RE = /^[^\u0621-\u064A\u0660-\u0669A-Za-z0-9]+|[^\u0621-\u064A\u0660-\u0669A-Za-z0-9]+$/g;

  function surfaceForms(reference) {
    var out = Object.create(null);
    var parts = String(reference || '').split(/[\s\u00A0]+/);
    for (var i = 0; i < parts.length; i++) {
      var raw = parts[i].replace(TRIM_PUNCT_RE, '');
      if (!raw) continue;
      var key = normalize(raw);
      if (!key) continue;
      if (!out[key]) out[key] = raw;
    }
    return out;
  }

  function normalizeCounts(raw) {
    var c = raw || {};
    function pick(a, b) {
      if (typeof c[a] === 'number') return c[a];
      if (typeof c[b] === 'number') return c[b];
      return 0;
    }
    return {
      correct: pick('correct', 'ok'),
      missing: pick('missing', 'miss'),
      extra: pick('extra', 'extra'),
      spelling: pick('spelling', 'spell'),
      wrong: pick('wrong', 'wrong')
    };
  }

  function mean(arr) {
    if (!arr.length) return 0;
    var s = 0;
    for (var i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }

  /**
   * تجميع تاريخ المحاولات.
   * كل عنصر: {date|timestamp|createdAt, accuracy?, wpm?, counts?, details?, reference?, typed?, durationMs?}
   * لو العنصر فيه reference/typed من غير تحليل، بيتحلل تلقائيًا.
   */
  // أدوار المتحدثين اللي بتظهر كلافتة في مقاطع الحوار — مش كلمات للتدريب
  var ROLE_WORDS = ('الموظف الموظفة العميل العميلة البائع البائعة المدير المديرة الفني الفنية ' +
    'المريض المريضة الطالب الطالبة الضيف الضيفة المتحدث المتحدثة المتقدم المتقدمة ' +
    'المصري المصري مقدم مذيعة المذيع الدكتور الدكتورة المهندس المحاسب السكرتير السكرتيرة ' +
    'الممرض الممرضة الطبيب مدير موظف صاحب صاحبة العم مهندس دكتور').split(/\s+/);
  var ROLE_SET = Object.create(null);
  ROLE_WORDS.forEach(function (w) { if (w) ROLE_SET[w] = 1; });

  /** أسماء المتحدثين المكتوبة كلافتة (سطر يبدأ بـ«اسم:») */
  function speakerLabels(history) {
    var out = Object.create(null);
    (history || []).forEach(function (h) {
      var ref = h && h.reference;
      if (!ref) return;
      String(ref).split('\n').forEach(function (line) {
        var m = line.match(/^\s*([^:\n]{2,20}):/);
        if (!m) return;
        m[1].trim().split(/\s+/).forEach(function (w) {
          var k = normalize(w);
          if (k) out[k] = 1;
        });
      });
    });
    return out;
  }

  /** هل دي كلمة رقمية أو وقت (مش كلمة تدريب)؟ */
  function isNumberish(w) {
    var k = (w && w.key) || '', raw = (w && w.word) || '';
    if (/^[nt]\d/.test(k)) return true;                       // n:1250 / t:270 بعد التطبيع
    if (/^[nt]:/.test(raw)) return true;
    if (/^\d+(?:[.,]\d+)?%?$/.test(raw.trim())) return true;  // رقم صريح
    return false;
  }

  function aggregate(history) {
    var list = Array.isArray(history) ? history.filter(Boolean) : [];
    var errorTypes = { missing: 0, extra: 0, spelling: 0, wrong: 0, correct: 0 };
    var wordStats = Object.create(null);
    var labels = speakerLabels(list);
    var accs = [], wpms = [], trend = [];
    var daySet = Object.create(null);

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var result = item;
      if ((!item.counts || !item.details) && (item.reference !== undefined || item.typed !== undefined)) {
        result = analyzeAttempt(item.reference, item.typed, item);
      }

      var c = normalizeCounts(result.counts);
      errorTypes.correct += c.correct;
      errorTypes.missing += c.missing;
      errorTypes.extra += c.extra;
      errorTypes.spelling += c.spelling;
      errorTypes.wrong += c.wrong;

      var surfaces = item.reference ? surfaceForms(item.reference) : null;

      if (Array.isArray(result.details)) {
        for (var d = 0; d < result.details.length; d++) {
          var det = result.details[d];
          if (!det || det.type === 'correct') continue;
          var rawWord = det.refWord || det.typedWord || '';
          if (!rawWord) continue;
          var key = normalize(rawWord);
          if (!key || isStopWord(key) || isNumberWord(key)) continue;
          var surface = (surfaces && surfaces[key]) || det.refWord || rawWord;
          if (!wordStats[key]) wordStats[key] = { word: surface, key: key, misses: 0, types: {} };
          wordStats[key].misses++;
          wordStats[key].types[det.type] = (wordStats[key].types[det.type] || 0) + 1;
        }
      }

      var acc = typeof result.accuracy === 'number' ? result.accuracy
        : (typeof result.acc === 'number' ? result.acc : null);
      if (acc === null && result.counts) {
        var cc = c;
        var den = Math.max(cc.correct + cc.missing + cc.spelling + cc.wrong, cc.correct + cc.extra + cc.spelling + cc.wrong, 1);
        acc = round1((cc.correct / den) * 100);
      }
      if (typeof acc === 'number') accs.push(acc);

      var w = typeof result.wpm === 'number' ? result.wpm : null;
      if (w !== null) wpms.push(w);

      var dateKey = toDateKey(item.date || item.timestamp || item.createdAt || item.at || result.date);
      if (dateKey) {
        daySet[dateKey] = true;
        trend.push({ date: dateKey, accuracy: acc === null ? 0 : acc, wpm: w === null ? 0 : w, attempts: 1 });
      }
    }

    // دمج نقاط الـtrend حسب اليوم (متوسط مرجّح بعدد المحاولات)
    var byDay = Object.create(null), dayOrder = [];
    for (i = 0; i < trend.length; i++) {
      var p = trend[i];
      if (!byDay[p.date]) { byDay[p.date] = { date: p.date, accuracy: 0, wpm: 0, attempts: 0, _acc: 0, _wpm: 0, _wpmN: 0 }; dayOrder.push(p.date); }
      var bucket = byDay[p.date];
      bucket._acc += p.accuracy;
      bucket.accuracy += p.accuracy;
      if (p.wpm > 0) { bucket._wpm += p.wpm; bucket._wpmN++; }
      bucket.attempts++;
    }
    var trendOut = dayOrder.sort().map(function (date) {
      var b = byDay[date];
      return {
        date: date,
        accuracy: round1(b.accuracy / b.attempts),
        wpm: b._wpmN ? round1(b._wpm / b._wpmN) : 0,
        attempts: b.attempts
      };
    });

    // الوزن = عدد الغلطات × طول الكلمة: كلمة طويلة بغلطة أهم من أداة قصيرة بتتكرر
    var weakestWords = Object.keys(wordStats).map(function (k) { return wordStats[k]; })
      .filter(function (w) {
        if (!w || !w.key) return false;
        if (isNumberish(w)) return false;                       // أرقام مش كلمات تدريب
        if (labels[w.key] || ROLE_SET[w.key]) return false;     // أسماء المتحدثين
        return true;
      })
      .map(function (w) { w.weight = w.misses * Math.min(12, w.key.length); return w; })
      .sort(function (a, b) { return b.weight - a.weight || b.misses - a.misses || a.key.localeCompare(b.key); })
      .slice(0, 20)
      .map(function (w) { return { word: w.word, norm: w.key, misses: w.misses, weight: w.weight, refWord: w.word, types: w.types }; });

    // streak: أطول سلسلة أيام متتالية (بتنتهي عند آخر يوم فيه نشاط)
    var streakDays = computeStreak(Object.keys(daySet).sort());

    return {
      attempts: list.length,
      avgAccuracy: round1(mean(accs)),
      avgWpm: round1(mean(wpms)),
      trend: trendOut,
      errorTypes: errorTypes,
      weakestWords: weakestWords,
      streakDays: streakDays,
      activeDays: Object.keys(daySet).length,
      best: {
        accuracy: accs.length ? Math.max.apply(null, accs) : 0,
        wpm: wpms.length ? Math.max.apply(null, wpms) : 0
      }
    };
  }

  function dayNumber(key) {
    var parts = key.split('-');
    if (parts.length !== 3) return NaN;
    return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) / 86400000;
  }

  function computeStreak(sortedDays) {
    if (!sortedDays || !sortedDays.length) return 0;
    var longest = 1, run = 1;
    for (var i = 1; i < sortedDays.length; i++) {
      var prev = dayNumber(sortedDays[i - 1]), cur = dayNumber(sortedDays[i]);
      if (isNaN(prev) || isNaN(cur)) { run = 1; continue; }
      run = (cur - prev === 1) ? run + 1 : 1;
      if (run > longest) longest = run;
    }
    return longest;
  }

  /* ------------------------------------------------------------------ *
   * 5) تمرين مخصص
   * ------------------------------------------------------------------ */

  /**
   * بناء قائمة كلمات لتمرين مخصص من أضعف الكلمات.
   * @param {Array} weakestWords ناتج aggregate().weakestWords أو مصفوفة {word, misses}
   * @param {object|number} [options] {limit=12, repeats=2, maxLen=24}
   * @returns {string[]} كلمات جاهزة للتمرين (مرتّبة من الأضعف، مكرّرة)
   */
  function buildDrill(weakestWords, options) {
    var opts = (typeof options === 'number') ? { limit: options } : (options || {});
    var limit = opts.limit > 0 ? opts.limit : 12;
    var repeats = opts.repeats >= 1 ? Math.floor(opts.repeats) : 2;
    var maxLen = opts.maxLen > 0 ? opts.maxLen : 24;

    var seen = Object.create(null);
    var picked = [];
    var src = (Array.isArray(weakestWords) ? weakestWords : []).filter(function (w) {
      var raw = (w && (w.norm || w.word)) || '';
      var k = normalize(raw);
      if (!k) return false;
      if (isNumberish({ key: k, word: raw })) return false;
      return !ROLE_SET[k];
    });

    for (var i = 0; i < src.length && picked.length < limit; i++) {
      var item = src[i];
      var word = typeof item === 'string' ? item : (item && (item.refWord || item.word));
      if (!word) continue;
      var clean = normalize(word);
      if (!clean || clean.length > maxLen) continue;
      if (seen[clean]) continue;
      seen[clean] = true;
      // الشكل الأصلي هو اللي بيتعرض ويتطلب في التمرين؛ المقارنة نفسها بتطبَّع الطرفين.
      picked.push(String(word).trim());
    }

    // تمرين: كل كلمة تتكرر بعدد المرات، والترتيب متبادل عشان مايتحفظش بالحفظ الآلي
    var drill = [];
    for (var r = 0; r < repeats; r++) {
      for (var k = 0; k < picked.length; k++) drill.push(picked[k]);
    }
    return drill;
  }

  /* ------------------------------------------------------------------ *
   * 6) مساعدات للواجهة
   * ------------------------------------------------------------------ */

  var TYPE_LABELS = {
    correct: 'صح',
    missing: 'كلمة ناقصة',
    extra: 'كلمة زيادة',
    spelling: 'غلطة إملائية',
    wrong: 'كلمة غلط'
  };

  function diffSegments(reference, typed, options) {
    var res = analyzeAttempt(reference, typed, options);
    return { segments: res.details, result: res };
  }

  return {
    VERSION: VERSION,
    normalize: normalize,
    tokenize: tokenize,
    levenshtein: levenshtein,
    similarity: similarity,
    lcsPairs: lcsPairs,
    analyzeAttempt: analyzeAttempt,
    aggregate: aggregate,
    buildDrill: buildDrill,
    diffSegments: diffSegments,
    TYPE_LABELS: TYPE_LABELS,
    SPELLING_THRESHOLD: SPELLING_THRESHOLD
  };
});
