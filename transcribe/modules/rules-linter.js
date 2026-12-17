/*!
 * rules-linter.js v1.0.0
 * مدقق نص تفريغ عربي على قواعد GoTranscript السبع.
 * بيشتغل في Node وفي المتصفح: مفيش مكتبات خارجية، ومفيش أي تعامل مع DOM.
 *
 *   var res = RulesLinter.lintTranscript(text, { verbatim: 'clean' });
 *   // res => { score: 0..100, issues: [...], summary: {...} }
 *
 * كل issue: { code, severity, message, start, end, snippet, fix }
 *   start / end : إحداثيات في النص الأصلي (0-based، النهاية غير مشمولة)
 *   snippet     : المقطع اللي فيه المشكلة
 *   fix         : نص بديل مقترح للمدى [start, end). سلسلة فاضية = احذف المدى.
 */
(function (root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    root.RulesLinter = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';

  var CODES = {
    WRONG_BRACKETS: 'WRONG_BRACKETS',
    TIMESTAMP_FORMAT: 'TIMESTAMP_FORMAT',
    INAUDIBLE_MISSING: 'INAUDIBLE_MISSING',
    FILLER: 'FILLER',
    FOREIGN_NOT_ITALIC: 'FOREIGN_NOT_ITALIC',
    SPEAKER_FORMAT: 'SPEAKER_FORMAT',
    DIRECTION: 'DIRECTION'
  };
  var CODE_LIST = [
    CODES.WRONG_BRACKETS, CODES.TIMESTAMP_FORMAT, CODES.INAUDIBLE_MISSING,
    CODES.FILLER, CODES.FOREIGN_NOT_ITALIC, CODES.SPEAKER_FORMAT, CODES.DIRECTION
  ];

  var DEFAULT_SEVERITY = {
    WRONG_BRACKETS: 'high',
    TIMESTAMP_FORMAT: 'high',
    INAUDIBLE_MISSING: 'medium',
    FILLER: 'low',
    FOREIGN_NOT_ITALIC: 'medium',
    SPEAKER_FORMAT: 'high',
    DIRECTION: 'low'
  };

  /* أوزان الخصم لكل كود (قبل منحنى التشبّع) */
  var WEIGHTS = {
    WRONG_BRACKETS: 10,
    TIMESTAMP_FORMAT: 10,
    INAUDIBLE_MISSING: 8,
    FILLER: 5,
    FOREIGN_NOT_ITALIC: 6,
    SPEAKER_FORMAT: 9,
    DIRECTION: 4
  };

  /* ختم «غير مسموع» القياسي: بدون توقيت مرفوض */
  var CANONICAL_INAUDIBLE = 'غير مسموع';
  var INAUDIBLE_TAGS = {
    'غير مسموع': CANONICAL_INAUDIBLE,
    'غير مفهوم': 'غير مفهوم',
    'غير واضح': CANONICAL_INAUDIBLE,
    'مش مسموع': CANONICAL_INAUDIBLE,
    'غير مسموعة': CANONICAL_INAUDIBLE,
    'مش مفهوم': 'غير مفهوم',
    'inaudible': 'inaudible',
    'unintelligible': 'unintelligible',
    'unclear': CANONICAL_INAUDIBLE,
    'indiscernible': CANONICAL_INAUDIBLE
  };

  /* ---------------- تطبيع عربي ---------------- */

  var RE_TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  var RE_TATWEEL = /\u0640/g;

  function toAsciiDigits(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  function normalizeArabic(s) {
    var out = toAsciiDigits(String(s == null ? '' : s));
    out = out.replace(RE_TASHKEEL, '').replace(RE_TATWEEL, '');
    out = out
      .replace(/[\u0622\u0623\u0625\u0671\u0621]/g, '\u0627') /* آ أ إ ٱ ء -> ا */
      .replace(/\u0649/g, '\u064A')                            /* ى -> ي */
      .replace(/\u0626/g, '\u064A')                            /* ئ -> ي */
      .replace(/\u0624/g, '\u0648')                            /* ؤ -> و */
      .replace(/\u0629/g, '\u0647')                            /* ة -> ه */
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/[\u2018\u2019\u201B]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return out;
  }

  function collapseWs(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function clip(s, n) {
    s = String(s == null ? '' : s);
    if (s.length <= n) return s;
    return s.slice(0, n - 1) + '\u2026';
  }

  function toList(v) {
    if (!v) return [];
    if (typeof v === 'string') return [v];
    if (Object.prototype.toString.call(v) === '[object Array]') return v.slice();
    return [];
  }

  function capitalize(word) {
    if (!word) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  /* ---------------- توقيت [hh:mm:ss] ---------------- */

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* يرجع { canonical: 'hh:mm:ss', parts: 2|3 } أو null لو مش توقيت مفهوم */
  function parseTimecode(raw) {
    var t = toAsciiDigits(String(raw == null ? '' : raw)).replace(/\s+/g, '');
    var m = /^(\d{1,3})[:.](\d{1,2})(?:[:.](\d{1,2}))?(?:[.,]\d{1,3})?$/.exec(t);
    if (!m) return null;
    var h, mi, se;
    if (m[3] !== undefined) { h = +m[1]; mi = +m[2]; se = +m[3]; }
    else { h = 0; mi = +m[1]; se = +m[2]; }
    if (mi > 59 || se > 59 || h > 99) return null;
    return { canonical: pad2(h) + ':' + pad2(mi) + ':' + pad2(se), parts: m[3] === undefined ? 2 : 3 };
  }

  var RE_TC_ONLY = /^\d{1,3}\s*[:.]\s*\d{1,2}(\s*[:.]\s*\d{1,2})?(\s*[.,]\s*\d{1,3})?$/;
  var RE_TC_RANGE = /^(\d{1,3}[:.]\d{1,2}(?:[:.]\d{1,2})?)\s*[-\u2013\u2014]\s*(\d{1,3}[:.]\d{1,2}(?:[:.]\d{1,2})?)$/;
  var RE_TAG_WITH_TC = /^([\u0600-\u06FF ]{1,30}?|[A-Za-z ]{1,30}?)\s+(\d{1,3}[:.]\d{1,2}(?:[:.]\d{1,2})?)$/;

  function isCanonicalTimecode(raw) { return /^\d{2}:\d{2}:\d{2}$/.test(String(raw == null ? '' : raw)); }

  /* ---------------- أقنعة الحماية (أقواس مربعة ومائل) ---------------- */

  var RE_TAG_SPAN = /\[[^\[\]\n]{0,240}\]/g;
  var RE_ITALIC_SPAN = /\*[^*\n]{1,200}\*|_[^_\n]{1,200}_/g;

  function buildMask(src) {
    var mask = new Uint8Array(src.length);
    var ranges = [];
    function collect(re) {
      var m;
      re.lastIndex = 0;
      while ((m = re.exec(src)) !== null) {
        ranges.push([m.index, m.index + m[0].length]);
        if (m[0].length === 0) re.lastIndex++;
      }
    }
    collect(RE_TAG_SPAN);
    collect(RE_ITALIC_SPAN);
    for (var r = 0; r < ranges.length; r++) {
      for (var i = ranges[r][0]; i < ranges[r][1]; i++) mask[i] = 1;
    }
    return mask;
  }

  /* ---------------- 1) شكل سطر المتحدث ---------------- */

  var LABEL_EN = ['speaker', 'spk', 'spkr', 's', 'participant', 'interviewer', 'interviewee',
    'host', 'caller', 'receiver', 'facilitator', 'narrator', 'moderator', 'guest', 'panelist',
    'presenter', 'anchor', 'reporter', 'operator', 'customer', 'client', 'manager', 'teacher',
    'student', 'doctor', 'announcer', 'voice', 'male', 'female'];
  var LABEL_AR = ['المتحدث', 'المتحدثه', 'متحدث', 'متحدثه', 'المذيع', 'المذيعه', 'الراوي',
    'الراويه', 'الصوت', 'الشخص', 'شخص'];

  var RE_LABEL_CAND = /(\??)(\*\*|<b>)?([A-Za-z\u0600-\u06FF]{1,24})([ \t]*)(\d{0,3})([ \t]*)([:：.\u2013\u2014)\-])/g;

  function checkSpeakerLine(line, base, cfg, out) {
    var found = 0;
    var m;
    RE_LABEL_CAND.lastIndex = 0;
    while ((m = RE_LABEL_CAND.exec(line)) !== null) {
      var idx = m.index;
      var prev = idx > 0 ? line.charAt(idx - 1) : ' ';
      if (/[A-Za-z0-9\u0600-\u06FF]/.test(prev)) continue;
      var word = m[3];
      var wl = word.toLowerCase();
      var isEn = LABEL_EN.indexOf(wl) !== -1;
      var isAr = LABEL_AR.indexOf(normalizeArabic(word)) !== -1;
      if (!isEn && !isAr) continue;
      if (wl === 's' && !m[5]) continue;

      found++;
      var num = m[5] || '';
      var sep = m[7];
      var afterIdx = RE_LABEL_CAND.lastIndex;
      var spaces = 0;
      while (line.charAt(afterIdx + spaces) === ' ') spaces++;
      var eol = afterIdx + spaces >= line.length;

      /* ختم المتحدث محمي: مش تعبير أجنبي ولا حشو ولا مشكلة اتجاه */
      var labelStart = base + idx + m[1].length + (m[2] ? m[2].length : 0);
      var labelEnd = base + afterIdx + spaces;
      out.protect(base + idx, labelEnd);

      var canonWord = isAr ? word : (wl === 'spk' || wl === 'spkr' || wl === 's' ? 'Speaker' : capitalize(wl));
      var canonNum = num ? String(parseInt(num, 10)) : '';
      var canonLabel = canonWord + (canonNum ? ' ' + canonNum : '');
      var problems = [];
      var sev = 'medium';

      if (sep !== ':') {
        problems.push('الختم لازم ينتهي بنقطتين رأسيتين (:) مش «' + sep + '».');
        sev = 'high';
      }
      if (m[6].length) {
        problems.push('ممنوع مسافة قبل النقطتين.');
      }
      if (!eol && spaces !== 1) {
        problems.push('بعد النقطتين لازم مسافة واحدة بس (فيه ' + spaces + ' مسافة).');
      }
      if (!isAr && word !== canonWord) {
        problems.push('شكل الختم مش قياسي؛ اكتبه «' + canonWord + '».');
      }
      if (canonNum !== num) {
        problems.push('رقم المتحدث من غير أصفار زيادة.');
        sev = 'high';
      }
      if (cfg.speakerStyle === 'en' && isAr) {
        problems.push('المطلوب ختم إنجليزي زي «Speaker 1:».');
      }
      if (cfg.speakerStyle === 'ar' && isEn) {
        problems.push('المطلوب ختم عربي زي «المتحدث 1:».');
      }
      if (!problems.length) continue;

      var start = labelStart;
      var end = labelEnd;
      out.push(CODES.SPEAKER_FORMAT, sev,
        'سطر المتحدث مش بالشكل المطلوب. ' + problems.join(' ') + ' الشكل الصح: «' + canonLabel + ':» وبعده مسافة واحدة.',
        start, end, canonLabel + ': ');
    }
    if (!found) {
      /* ختم باسم المتحدث أو دوره: «أحمد:» أو «John:» — القواعد بتسمح بكده */
      var nm = /^[ \t]*(\*\*|<b>)?[ \t]*([\u0600-\u06FF]+(?:[ \t]+[\u0600-\u06FF]+){0,2}|[A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+){0,2})[ \t]*([:\uFF1A])/.exec(line);
      if (nm) {
        var wStart = line.indexOf(nm[2], nm.index);
        var sepEnd = nm.index + nm[0].length;
        var sp2 = 0;
        while (line.charAt(sepEnd + sp2) === ' ') sp2++;
        found++;
        out.protect(base + nm.index, base + sepEnd + sp2);
        var labelTxt = nm[2] + ': ';
        if (nm[3] !== ':') {
          out.push(CODES.SPEAKER_FORMAT, 'high',
            'ختم المتحدث لازم ينتهي بنقطتين رأسيتين (:). الشكل الصح: «' + nm[2] + ':» وبعده مسافة واحدة.',
            base + wStart, base + sepEnd + sp2, labelTxt);
        } else if (sepEnd - (wStart + nm[2].length) > 1) {
          out.push(CODES.SPEAKER_FORMAT, 'medium',
            'ممنوع مسافة قبل نقطتي المتحدث. الشكل الصح: «' + nm[2] + ':» وبعده مسافة واحدة.',
            base + wStart, base + sepEnd + sp2, labelTxt);
        } else if (sp2 !== 1) {
          out.push(CODES.SPEAKER_FORMAT, 'medium',
            'بعد نقطتي المتحدث لازم مسافة واحدة بس. الشكل الصح: «' + nm[2] + ':» وبعده مسافة واحدة.',
            base + wStart, base + sepEnd + sp2, labelTxt);
        }
      }
    }
    return found;
  }

  /* ---------------- 2) الأقواس والتوقيت ---------------- */

  var RE_GROUP = /([\[\(\{])([^\[\]\(\)\{\}\n]{0,180})([\]\)\}])/g;
  var RE_BARE_TC = /\d{1,3}:\d{1,2}:\d{1,2}/g;

  function checkBracketsAndTimestamps(line, base, out) {
    var m;
    RE_GROUP.lastIndex = 0;
    while ((m = RE_GROUP.exec(line)) !== null) {
      var open = m[1];
      var content = m[2];
      var s = base + m.index;
      var e = s + m[0].length;
      out.groups.push([base + m.index, e]);

      var ascii = collapseWs(toAsciiDigits(content));
      if (!ascii) continue;
      var tc, mm, tagName;

      var hadArabicDigits = /[\u0660-\u0669\u06F0-\u06F9]/.test(content);

      if (RE_TC_ONLY.test(ascii)) {
        tc = parseTimecode(ascii);
        if (hadArabicDigits && tc && isCanonicalTimecode(ascii) && open === '[') {
          out.push(CODES.TIMESTAMP_FORMAT, 'medium',
            'التوقيت لازم بأرقام إنجليزية (0-9)؛ الأرقام الهندية/العربية مش مقبولة في الختم.',
            s, e, '[' + tc.canonical + ']');
        } else if (!tc) {
          out.push(CODES.TIMESTAMP_FORMAT, 'high',
            'التوقيت فيه أرقام مستحيلة (الدقايق أو الثواني فوق 59).', s, e,
            '[' + (tc ? tc.canonical : '00:00:00') + ']');
        } else if (!isCanonicalTimecode(ascii) || open !== '[') {
          out.push(CODES.TIMESTAMP_FORMAT, 'high',
            'التوقيت لازم يكون بالشكل [00:00:00] بالظبط: ساعتين ودقيقتين وثانيتين، وبين قوسين مربعين.',
            s, e, '[' + tc.canonical + ']');
        }
        continue;
      }

      if (RE_TC_RANGE.test(ascii)) {
        mm = RE_TC_RANGE.exec(ascii);
        tc = parseTimecode(mm[1]);
        out.push(CODES.TIMESTAMP_FORMAT, 'high',
          'ممنوع مدى زمني جوه قوس واحد؛ كل توقيت في قوس لوحده بالشكل [00:00:00].',
          s, e, '[' + (tc ? tc.canonical : '00:00:00') + ']');
        continue;
      }

      if (RE_TAG_WITH_TC.test(ascii)) {
        mm = RE_TAG_WITH_TC.exec(ascii);
        tagName = collapseWs(mm[1]);
        tc = parseTimecode(mm[2]);
        var tagKey = INAUDIBLE_TAGS[tagName] || INAUDIBLE_TAGS[tagName.toLowerCase()];
        if (tagKey && tagName !== tagKey) {
          out.push(CODES.INAUDIBLE_MISSING, 'medium',
            'ختم عدم الوضوح لازم يكون «[' + tagKey + ' 00:00:00]» مش «' + tagName + '».',
            s, e, '[' + tagKey + ' ' + (tc ? tc.canonical : '00:00:00') + ']');
          continue;
        }
        if (!tc || !isCanonicalTimecode(mm[2])) {
          out.push(CODES.TIMESTAMP_FORMAT, 'high',
            'توقيت الختم لازم يكون [00:00:00] (ساعتين:دقيقتين:ثانيتين) وبين قوسين مربعين.',
            s, e, '[' + tagName + ' ' + (tc ? tc.canonical : '00:00:00') + ']');
        }
        continue;
      }

      if (open !== '[') {
        var wrongTag = INAUDIBLE_TAGS[ascii] || INAUDIBLE_TAGS[ascii.toLowerCase()];
        out.push(CODES.WRONG_BRACKETS, 'high',
          'الأقواس دي مش مسموحة في التفريغ: استخدم القوس المربع [ ] بس، وممنوع ( ) أو { }.' +
          (wrongTag ? ' وختم عدم الوضوح محتاج توقيت كمان: «[' + wrongTag + ' 00:00:00]».' : ''),
          s, e, wrongTag ? '[' + wrongTag + ' 00:00:00]' : '[' + content + ']');
        continue;
      }

      var plainTag = INAUDIBLE_TAGS[ascii] || INAUDIBLE_TAGS[ascii.toLowerCase()];
      if (plainTag) {
        out.push(CODES.INAUDIBLE_MISSING, 'medium',
          'ختم عدم الوضوح لازم معاه توقيت: «[' + plainTag + ' 00:00:00]».',
          s, e, '[' + plainTag + ' 00:00:00]');
      }
    }

    RE_BARE_TC.lastIndex = 0;
    while ((m = RE_BARE_TC.exec(line)) !== null) {
      var bs = base + m.index;
      var be = bs + m[0].length;
      if (out.isProtected(bs) || out.inGroup(bs)) continue;
      var before = bs > 0 ? line.charAt(m.index - 1) : '';
      if (/[0-9:]/.test(before)) continue;
      var btc = parseTimecode(m[0]);
      out.push(CODES.TIMESTAMP_FORMAT, 'high',
        'التوقيت لازم يكون بين قوسين مربعين بالشكل [00:00:00].', bs, be,
        '[' + (btc ? btc.canonical : '00:00:00') + ']');
    }
  }

  /* ---------------- 3) ختم «غير مسموع» ---------------- */

  var RE_PLAIN_INAUDIBLE = /(غير\s+مسموع|غير\s+مفهوم|غير\s+واضح|مش\s+مسموع|inaudible|unintelligible|unclear)/gi;
  var RE_UNCLEAR_MARK = /(\.{3,}|\u2026|؟{2,}|\?{2,})/g;

  function checkInaudible(line, base, out) {
    var m, mm;
    RE_PLAIN_INAUDIBLE.lastIndex = 0;
    while ((m = RE_PLAIN_INAUDIBLE.exec(line)) !== null) {
      var s = base + m.index;
      var e = s + m[0].length;
      if (out.isProtected(s) || out.inGroup(s)) continue;
      var word = collapseWs(m[0]);
      var canon = INAUDIBLE_TAGS[word] || INAUDIBLE_TAGS[word.toLowerCase()] || CANONICAL_INAUDIBLE;
      out.push(CODES.INAUDIBLE_MISSING, 'medium',
        'الكلام غير المفهوم لازم يتختم بين قوسين مربعين بالتوقيت: «[' + canon + ' 00:00:00]»، وممنوع تسيبه نص عادي.',
        s, e, '[' + canon + ' 00:00:00]');
    }

    var marks = [];
    RE_UNCLEAR_MARK.lastIndex = 0;
    while ((mm = RE_UNCLEAR_MARK.exec(line)) !== null) {
      if (out.isProtected(base + mm.index)) continue;
      marks.push({ start: base + mm.index, end: base + mm.index + mm[0].length, raw: mm[0] });
    }
    if (marks.length === 0) return;
    if (marks.length >= 2) {
      var lineStart = base;
      var lineEnd = base + line.length;
      while (lineEnd > lineStart && /\s/.test(out.src.charAt(lineEnd - 1))) lineEnd--;
      out.push(CODES.INAUDIBLE_MISSING, 'medium',
        'فيه ' + marks.length + ' علامات كلام غير مفهوم في السطر (نقاط/علامات استفهام متكررة) من غير ختم. ' +
        'احدد الجزء اللي مش مفهوم واكتبه «[' + CANONICAL_INAUDIBLE + ' 00:00:00]» بدل العلامات.',
        lineStart, lineEnd, null);
    } else {
      out.push(CODES.INAUDIBLE_MISSING, 'low',
        'علامة كلام غير مفهوم من غير ختم. لو الجزء ده مش مفهوم، اكتب مكانه «[' + CANONICAL_INAUDIBLE + ' 00:00:00]».',
        marks[0].start, marks[0].end, '[' + CANONICAL_INAUDIBLE + ' 00:00:00]');
    }
  }

  /* ---------------- 4) الحشو والتلعثم ---------------- */

  var AR_FILLERS = {
    'امم': 2, 'اممم': 2, 'مم': 2, 'ممم': 2, 'همم': 2, 'هم': 1,
    'اه': 1, 'ااه': 2, 'اهه': 2, 'اها': 2, 'يعني': 1, 'اا': 2, 'ااا': 2, 'اااا': 2,
    'اوكي': 1, 'طيب': 1
  };
  var LATIN_FILLERS = {
    'um': 2, 'umm': 2, 'uhm': 2, 'uh': 2, 'uhh': 2, 'erm': 2, 'er': 1,
    'hmm': 2, 'mm': 2, 'mmm': 2, 'ah': 1, 'eh': 1
  };
  var RE_WORD = /[\u0610-\u061A\u0621-\u064A\u064B-\u065F\u0670\u06D6-\u06ED\u0640A-Za-z\u00C0-\u024F0-9]+/g;
  var RE_STRETCH_AR = /([\u0621-\u064A])\1{2,}/;
  var RE_STRETCH_LAT = /([A-Za-z])\1{2,}/;

  function severityFromRank(r) { return r >= 2 ? 'medium' : 'low'; }

  function fillerRank(norm, extra) {
    if (Object.prototype.hasOwnProperty.call(AR_FILLERS, norm)) return AR_FILLERS[norm];
    if (Object.prototype.hasOwnProperty.call(LATIN_FILLERS, norm)) return LATIN_FILLERS[norm];
    if (extra && extra.indexOf(norm) !== -1) return 2;
    return 0;
  }

  function checkFillers(line, base, cfg, out) {
    var m;
    var tokens = [];
    RE_WORD.lastIndex = 0;
    while ((m = RE_WORD.exec(line)) !== null) {
      tokens.push({ raw: m[0], start: base + m.index, end: base + m.index + m[0].length, norm: normalizeArabic(m[0]) });
    }

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (out.isProtected(t.start)) continue;
      var rank = fillerRank(t.norm, cfg.extraFillers);

      if (rank > 0) {
        out.push(CODES.FILLER, severityFromRank(rank),
          'حشو/تلعثم: «' + t.raw + '». في التفريغ النظيف (clean verbatim) بيتشال.',
          t.start, t.end, '');
        continue;
      }

      if (RE_STRETCH_AR.test(t.raw) || RE_STRETCH_LAT.test(t.raw)) {
        var collapsed = t.raw.replace(/([\u0621-\u064A])\1{2,}/g, '$1').replace(/([A-Za-z])\1{2,}/g, '$1');
        out.push(CODES.FILLER, 'medium',
          'حرف ممدود/متكرر جوه الكلمة «' + t.raw + '»؛ ده تلعثم مش نطق عادي.',
          t.start, t.end, collapsed);
        continue;
      }

      if (i > 0) {
        var prev = tokens[i - 1];
        var gap = line.slice(prev.end - base, t.start - base);
        if (prev.norm && prev.norm === t.norm && /^[ \t]*$/.test(gap) && !out.isProtected(prev.start)) {
          out.push(CODES.FILLER, 'low',
            'تكرار كلمة مرتين ورا بعض: «' + t.raw + '». لو التكرار مش للتأكيد، اشيل التانية. ' +
            '(التكرار للتأكيد زي «لا، لا، لا» مسموح.)',
            t.start, t.end, '');
        }
      }
    }
  }

  /* ---------------- 5) التعبير الأجنبي من غير مائل ---------------- */

  var RE_LATIN_RUN = /[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F0-9'\u2019\-]*(?:[ ][A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F0-9'\u2019\-]*)*/g;
  var RE_OTHER_SCRIPT = /[\u0400-\u04FF]+|[\u0370-\u03FF]+|[\u4E00-\u9FFF]+|[\u0590-\u05FF]+/g;

  function findForeignRuns(line, base, out) {
    var runs = [];
    var m;
    RE_LATIN_RUN.lastIndex = 0;
    while ((m = RE_LATIN_RUN.exec(line)) !== null) {
      var s = base + m.index;
      var e = s + m[0].length;
      if (out.isProtected(s)) continue;
      var norm = normalizeArabic(m[0]);
      if (Object.prototype.hasOwnProperty.call(LATIN_FILLERS, norm)) continue;
      runs.push({ raw: m[0], start: s, end: e, kind: 'latin' });
    }
    RE_OTHER_SCRIPT.lastIndex = 0;
    while ((m = RE_OTHER_SCRIPT.exec(line)) !== null) {
      var s2 = base + m.index;
      var e2 = s2 + m[0].length;
      if (out.isProtected(s2)) continue;
      runs.push({ raw: m[0], start: s2, end: e2, kind: 'other' });
    }
    runs.sort(function (a, b) { return a.start - b.start; });

    for (var i = 0; i < runs.length; i++) {
      var r = runs[i];
      out.push(CODES.FOREIGN_NOT_ITALIC, 'medium',
        'تعبير أجنبي من غير تنسيق مائل: «' + clip(r.raw, 60) + '». القواعد بتطلب تنسيقه مائل (*…* أو _…_)' +
        (r.kind === 'latin' ? '، أو ختمه [foreign language] لو الجملة كلها بلغة تانية.' : '.'),
        r.start, r.end, '*' + r.raw + '*');
    }
    return runs;
  }

  /* ---------------- 6) اختلاط اتجاه النص ---------------- */

  function checkDirection(line, base, runs, out) {
    if (!runs.length) return;
    var hasArabic = /[\u0621-\u064A]/.test(line);
    if (!hasArabic) return;

    for (var i = 0; i < runs.length; i++) {
      var r = runs[i];
      if (r.kind !== 'latin') continue;
      var before = r.start > base ? out.src.charAt(r.start - 1) : '';
      var after = out.src.charAt(r.end);
      var touchesArabic = /[\u0621-\u064A]/.test(before) || /[\u0621-\u064A]/.test(after);
      var headIsLatin = false;
      for (var h = 0; h < line.length; h++) {
        if (out.isProtected(base + h)) continue;
        if (/\s/.test(line.charAt(h))) continue;
        headIsLatin = /[A-Za-z]/.test(line.charAt(h));
        break;
      }
      if (!touchesArabic && !headIsLatin) continue;

      var fix = /[\u0621-\u064A]/.test(before) ? ' *' + r.raw + '*' : '*' + r.raw + '* ';
      out.push(CODES.DIRECTION, 'low',
        'اختلاط اتجاه في سطر واحد: نص لاتيني (LTR) ملزوق بنص عربي (RTL) من غير فاصل، ' +
        'والعرض بيتلخبط في محررات RTL. افصل بمسافة وحُط التعبير بين نجمتين.',
        r.start, r.end, fix);
      return;
    }
  }

  /* ---------------- المحرك ---------------- */

  function scoreFor(counts) {
    var penalty = 0;
    for (var i = 0; i < CODE_LIST.length; i++) {
      var code = CODE_LIST[i];
      var n = counts[code] || 0;
      if (!n) continue;
      var p = WEIGHTS[code] * (1 - Math.exp(-n * 0.6)) * 2.2;
      penalty += Math.min(p, 25);
    }
    return Math.max(0, Math.min(100, Math.round(100 - penalty)));
  }

  function emptyCounts() {
    var c = {};
    for (var i = 0; i < CODE_LIST.length; i++) c[CODE_LIST[i]] = 0;
    return c;
  }

  function lintTranscript(text, opts) {
    var src = text == null ? '' : String(text);
    opts = opts || {};
    var ignore = toList(opts.ignoreCodes);
    var cfg = {
      verbatim: opts.verbatim === 'full' ? 'full' : 'clean',
      speakerStyle: (opts.speakerStyle === 'en' || opts.speakerStyle === 'ar') ? opts.speakerStyle : 'any',
      extraFillers: toList(opts.extraFillers).map(normalizeArabic),
      maxIssues: (typeof opts.maxIssues === 'number' && opts.maxIssues > 0) ? Math.floor(opts.maxIssues) : 500,
      maxSnippet: (typeof opts.maxSnippet === 'number' && opts.maxSnippet > 0) ? Math.floor(opts.maxSnippet) : 140
    };
    var notes = [];
    var counts = emptyCounts();
    var bySeverity = { high: 0, medium: 0, low: 0 };
    var issues = [];

    if (!src.trim()) {
      notes.push('النص فاضي، مفيش حاجة تتدقق.');
      return {
        score: 0,
        issues: [],
        summary: { total: 0, words: 0, counts: counts, bySeverity: bySeverity, clean: false, notes: notes }
      };
    }

    var mask = buildMask(src);
    var groups = [];

    function isProtected(pos) { return pos >= 0 && pos < mask.length && mask[pos] === 1; }
    function inGroup(pos) {
      for (var i = 0; i < groups.length; i++) if (pos >= groups[i][0] && pos < groups[i][1]) return true;
      return false;
    }

    var out = {
      src: src,
      groups: groups,
      isProtected: isProtected,
      inGroup: inGroup,
      protect: function (s, e) {
        for (var i = s; i < e; i++) if (i >= 0 && i < mask.length) mask[i] = 1;
      },
      push: function (code, severity, message, start, end, fix) {
        if (ignore.indexOf(code) !== -1) return;
        if (issues.length >= cfg.maxIssues) return;
        if (typeof start !== 'number' || start < 0) start = 0;
        if (typeof end !== 'number' || end < start) end = start;
        end = Math.min(end, src.length);
        var sev = severity || DEFAULT_SEVERITY[code] || 'low';
        var snippet = collapseWs(src.slice(start, end));
        issues.push({
          code: code,
          severity: sev,
          message: message,
          start: start,
          end: end,
          snippet: clip(snippet, cfg.maxSnippet),
          fix: fix === null || fix === undefined ? null : String(fix)
        });
      }
    };

    var lines = src.split('\n');
    var lineStart = 0;
    var labelCount = 0;

    for (var li = 0; li < lines.length; li++) {
      var line = lines[li];
      var base = lineStart;
      lineStart += line.length + 1;
      if (!line.trim()) continue;

      labelCount += checkSpeakerLine(line, base, cfg, out);
      checkBracketsAndTimestamps(line, base, out);
      checkInaudible(line, base, out);
      if (cfg.verbatim === 'full') {
        if (notes.indexOf('FILLER_SKIPPED') === -1) notes.push('FILLER_SKIPPED');
      } else {
        checkFillers(line, base, cfg, out);
      }
      var runs = findForeignRuns(line, base, out);
      checkDirection(line, base, runs, out);
    }

    if (labelCount === 0) {
      out.push(CODES.SPEAKER_FORMAT, 'high',
        'مفيش أي ختم متحدث في النص. كل تفريغ لازم يبدأ بختم متحدث زي «Speaker 1: » أو «المتحدث 1: » ' +
        'وبعده مسافة واحدة، حتى لو فيه متحدث واحد.',
        0, Math.min(src.length, Math.max(0, src.indexOf('\n') === -1 ? src.length : src.indexOf('\n'))), 'Speaker 1: ');
    }

    issues.sort(function (a, b) { return a.start - b.start || a.end - b.end; });

    for (var i = 0; i < issues.length; i++) {
      counts[issues[i].code] = (counts[issues[i].code] || 0) + 1;
      bySeverity[issues[i].severity] = (bySeverity[issues[i].severity] || 0) + 1;
    }

    var words = (src.match(RE_WORD) || []).length;
    var score = scoreFor(counts);

    if (notes.indexOf('FILLER_SKIPPED') !== -1) {
      notes.push('التفريغ الكامل (full verbatim) بيسمح بالحشو والتلعثم، فقاعدة FILLER اتجاهلت في الفحص ده.');
      notes.splice(notes.indexOf('FILLER_SKIPPED'), 1);
    }
    if (issues.length === 0) notes.push('مفيش أي مخالفة من القواعد السبع.');

    return {
      score: score,
      issues: issues,
      summary: {
        total: issues.length,
        words: words,
        counts: counts,
        bySeverity: bySeverity,
        clean: issues.length === 0,
        verbatim: cfg.verbatim,
        speakerLabels: labelCount,
        notes: notes
      }
    };
  }

  return {
    VERSION: VERSION,
    CODES: CODES,
    WEIGHTS: WEIGHTS,
    DEFAULT_SEVERITY: DEFAULT_SEVERITY,
    lintTranscript: lintTranscript,
    normalizeArabic: normalizeArabic,
    toAsciiDigits: toAsciiDigits,
    parseTimecode: parseTimecode
  };
});
