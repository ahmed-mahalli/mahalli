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
 * Tafreeg Numbers — معادلة بين الرقم وشكله المكتوب (مصري وفصحى).
 * «1,250 جنيه» = «ألف ومئتين وخمسين جنيه» = «١٢٥٠ جنيه»
 * «12.4%» = «اتناشر فاصلة أربعة في المية» = «اثنا عشر فاصلة أربعة بالمئة»
 * «4:30» = «أربعة وتلاتين» = «أربعة ونص»
 * «27.25%» = «سبعة وعشرين وربع بالمئة»
 * (c) Ahmed Taha — Tafreeg
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.TafreegNumbers = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var VERSION = '1.1.0';
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function keyOf(w) {
    return String(w || '')
      .toLowerCase()
      .replace(DIAC, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(RX.nonWord, '');
  }

  /* ---------------- قاموس الكلمات الرقمية ---------------- */
  var UNITS = {
    'صفر': 0, 'واحد': 1, 'واحده': 1, 'وحده': 1, 'احدي': 1, 'احد': 1, 'اولي': 1,
    'اثنان': 2, 'اثنين': 2, 'اتنين': 2, 'اثنتان': 2, 'تنين': 2,
    'اثنا': 2, 'اثني': 2, 'اثنى': 2, 'اثنتا': 2, 'اثنتي': 2,
    'ثلاثه': 3, 'تلاته': 3, 'ثلاث': 3, 'تلات': 3,
    'اربعه': 4, 'اربع': 4,
    'خمسه': 5, 'خمس': 5,
    'سته': 6, 'ست': 6,
    'سبعه': 7, 'سبع': 7,
    'ثمانيه': 8, 'تمانيه': 8, 'ثمان': 8, 'تمان': 8,
    'تسعه': 9, 'تسع': 9
  };
  var TEENS = {
    'عشره': 10, 'عشر': 10,
    'حداشر': 11, 'احدعشر': 11,
    'اتناشر': 12, 'اطناشر': 12, 'اثناعشر': 12, 'اثنيعشر': 12, 'اتنعشر': 12,
    'تلاتاشر': 13, 'ثلاثهعشر': 13,
    'اربعتاشر': 14, 'اربعطاشر': 14, 'اربعهعشر': 14,
    'خمستاشر': 15, 'خمسطاشر': 15, 'خمسهعشر': 15,
    'ستاشر': 16, 'سطاشر': 16, 'ستهعشر': 16,
    'سبعتاشر': 17, 'سبعهعشر': 17,
    'تمنتاشر': 18, 'تمنتعشر': 18, 'ثمانيهعشر': 18,
    'تسعتاشر': 19, 'تسعهعشر': 19
  };
  var TENS = {
    'عشرين': 20, 'عشرون': 20, 'تلاتين': 30, 'ثلاثين': 30, 'ثلاثون': 30,
    'اربعين': 40, 'اربعون': 40, 'خمسين': 50, 'خمسون': 50,
    'ستين': 60, 'ستون': 60, 'سبعين': 70, 'سبعون': 70, 'تمانين': 80, 'ثمانين': 80,
    'ثمانون': 80, 'تسعين': 90, 'تسعون': 90
  };
  var HUNDREDS = {
    'مئه': 100, 'مائة': 100, 'مايه': 100, 'ميه': 100, 'مئتا': 200, 'مئتي': 200,
    'مئتين': 200, 'ميتين': 200, 'مئتان': 200,
    'تلتميه': 300, 'تلاتميه': 300, 'تلتمائة': 300, 'ثلاثمئه': 300, 'ثلاثمائة': 300,
    'اربعميه': 400, 'اربعمائة': 400, 'اربعمئه': 400,
    'خمسميه': 500, 'خمسمائة': 500, 'خمسمئه': 500,
    'ستميه': 600, 'ستمائة': 600, 'ستمئه': 600,
    'سبعميه': 700, 'سبعمائة': 700, 'سبعمئه': 700,
    'تمنميه': 800, 'تمنمائة': 800, 'تمنماية': 800, 'ثمانمئه': 800, 'ثمانمائة': 800,
    'تسعميه': 900, 'تسعمائة': 900, 'تسعمئه': 900
  };
  var SCALES = {
    'الف': 1000, 'الاف': 1000, 'الفان': 2000, 'الفين': 2000,
    'مليون': 1e6, 'مليونين': 2e6, 'ملايين': 1e6, 'مليوني': 2e6,
    'مليار': 1e9, 'مليارين': 2e9, 'مليارات': 1e9
  };
  var DECIMAL = { 'فاصله': 1, 'فصله': 1, 'نقطه': 1 };
  var PERCENT = { 'بالميه': 1, 'بالمئه': 1, 'بالمائة': 1, 'الميه': 1, 'المئه': 1, 'المائة': 1 };
  var FRACTIONS = { 'نص': 0.5, 'نصف': 0.5, 'ربع': 0.25, 'تلت': 1 / 3, 'ثلث': 1 / 3, 'تلاته ارباع': 0.75 };

  function rekey(obj) {
    var out = {};
    Object.keys(obj).forEach(function (k) { out[keyOf(k)] = obj[k]; });
    return out;
  }
  var U = rekey(UNITS), T = rekey(TEENS), TEN = rekey(TENS), H = rekey(HUNDREDS),
    S = rekey(SCALES), DEC = rekey(DECIMAL), PCT = rekey(PERCENT), FR = rekey(FRACTIONS);

  function isNumberWord(word) {
    var k = keyOf(word);
    if (!k) return false;
    if (k in U || k in T || k in TEN || k in H || k in S || k in DEC || k in PCT || k in FR) return true;
    if (k.charAt(0) === 'و' && k.length > 2) {
      var rest = k.slice(1);
      return rest in U || rest in T || rest in TEN || rest in H || rest in S || rest in FR;
    }
    return false;
  }

  /* ---------------- أدوات ---------------- */
  function trimNum(v) {
    if (!isFinite(v)) return '0';
    return String(Math.round(v * 1e6) / 1e6);
  }
  function tKey(minutes) { return 't:' + Math.round(minutes); }
  function digitsOf(n) { return String(Math.abs(Math.round(n))).length; }

  /* ---------------- قراءة الأرقام المكتوبة ---------------- */
  function parseDigits(raw) {
    var s = String(raw == null ? '' : raw);
    if (!/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(s)) return null;
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.')
      .replace(/[\u066C\u060C,٬]/g, '');
    // وقت H:MM
    var tm = s.match(/^\D*(\d{1,2}):(\d{2})\D*$/);
    if (tm) {
      var h = parseInt(tm[1], 10), m2 = parseInt(tm[2], 10);
      if (m2 < 60) return { time: h * 60 + m2 };
      return null;
    }
    var pct = /[%٪]/.test(s);
    s = s.replace(/[%٪]/g, '');
    var m = s.match(/^[^\d]*(\d+(?:\.\d+)?)[^\d]*$/);
    if (!m) return null;
    var v = parseFloat(m[1]);
    if (!isFinite(v)) return null;
    return { value: v, pct: pct };
  }

  // يقرا كلمات رقمية من keys[start]؛ بيرجع {value, next, used, kinds}
  function readWords(keys, start, noScale) {
    var total = 0, cur = 0, i = start, used = 0;
    var kinds = [];
    var lastWasScale = false;
    while (i < keys.length) {
      var k = keys[i];
      if (!k) { i++; continue; }
      if (k === 'و') { i++; used++; continue; }
      if (k.charAt(0) === 'و' && k.length > 2) {
        var rest = k.slice(1);
        if (rest in U || rest in T || rest in TEN || rest in H || rest in S) k = rest;
      }
      if (k in S) {
        if (noScale) break;
        var mult = S[k];
        if (mult >= 1e6) { total += (cur || 1) * mult; }
        else if (mult === 2000) { total += 2000; }
        else if (cur === 0 && lastWasScale) { total = (total || 1) * 1000; }  // «ألف ألف» = مليون
        else { total += (cur || 1) * 1000; }
        cur = 0; lastWasScale = true; kinds.push('scale');
        i++; used++;
        continue;
      }
      if (k in H) {
        // «سبعة مئة» = 7×100، لكن «مئة» لوحدها = 100
        if (cur >= 1 && cur <= 9) cur = cur * H[k];
        else cur += H[k];
        kinds.push('hundred'); lastWasScale = false;
        i++; used++;
        continue;
      }
      var v = (k in U) ? U[k] : (k in T) ? T[k] : (k in TEN) ? TEN[k] : undefined;
      if (v === undefined) break;
      cur += v;
      lastWasScale = false;
      kinds.push((k in U) ? 'unit' : (k in T) ? 'teen' : 'ten');
      i++; used++;
    }
    if (!used) return null;
    return { value: total + cur, next: i, used: used, kinds: kinds, total: total, cur: cur };
  }

  /**
   * يقرا تعبير رقمي كامل من كلمات ويرجع مصفوفة مفاتيح مقبولة:
   * ['n:12.4%'] أو ['n:34', 't:270'] … إلخ.
   */
  function keysOfWords(rawWords) {
    var keys = rawWords.map(keyOf);
    if (!keys.length) return null;
    var value, i, kinds;
    var bareFrac = false;
    if (keys[0] in FR) {
      // «نص» أو «ربع» لوحدهم
      value = FR[keys[0]];
      bareFrac = true;
      kinds = ['frac'];
      i = 1;
      if (i < keys.length && keys[i] === 'و' && i + 1 < keys.length && keys[i + 1] in FR) {
        value += FR[keys[i + 1]]; i += 2;
      }
    } else {
      var p = readWords(keys, 0);
      if (!p) return null;
      value = p.value;
      i = p.next;
      kinds = p.kinds.slice();
      // كسر بعد فاصلة
      if (i < keys.length && keys[i] in DEC) {
        var fstart = i + 1;
        var f = readWords(keys, fstart, true);
        if (!f) return null;
        var ftoks = [];
        for (var q = fstart; q < f.next; q++) {
          var kk = keys[q];
          if (!kk || kk === 'و') continue;
          if (kk.charAt(0) === 'و' && kk.length > 2) kk = kk.slice(1);
          ftoks.push(kk);
        }
        var allDigits = ftoks.length > 1 && ftoks.every(function (x) { return (x in U) && U[x] >= 0 && U[x] <= 9; });
        var frac = allDigits
          ? parseFloat('0.' + ftoks.map(function (x) { return U[x]; }).join(''))
          : f.value / Math.pow(10, digitsOf(f.value));
        value = value + frac;
        i = f.next;
        kinds = kinds.concat(f.kinds);
        if (i < keys.length && keys[i] in S) { value = value * S[keys[i]]; i++; }
      }
      // «ونص» / «وربع»
      if (i < keys.length) {
        var fk = keys[i];
        if (fk === 'و' && i + 1 < keys.length && keys[i + 1] in FR) { value += FR[keys[i + 1]]; i += 2; }
        else if (fk in FR) { value += FR[fk]; i++; }
        else if (fk.charAt(0) === 'و' && fk.length > 2 && fk.slice(1) in FR) { value += FR[fk.slice(1)]; i++; }
      }
    }

    // نسبة
    var pct = false;
    if (i < keys.length && keys[i] in PCT) { pct = true; i++; }
    else if (i + 1 < keys.length && keys[i] === 'في' && keys[i + 1] in PCT) { pct = true; i += 2; }
    if (i !== keys.length) return null;

    var out = ['n:' + trimNum(value) + (pct ? '%' : '')];

    // كسر لوحده: «ربع» ممكن تكون 0.25 أو 25%
    if (bareFrac && !pct && value > 0 && value < 1) out.push('n:' + trimNum(value * 100) + '%');

    // وقت بالكلمات: «أربعة وتلاتين» = 4:30، «اتناشر وخمسة وأربعين» = 12:45، «أربعة ونص» = 4:30
    if (!pct && !bareFrac) {
      var whole = Math.floor(value);
      var fracPart = Math.round((value - whole) * 100) / 100;
      if (whole >= 1 && whole <= 12 && fracPart === 0.5) out.push(tKey(whole * 60 + 30));
      else if (whole >= 1 && whole <= 12 && fracPart === 0.25) out.push(tKey(whole * 60 + 15));
      else if (whole >= 1 && whole <= 12 && fracPart === 0.75) out.push(tKey(whole * 60 + 45));
      else if (fracPart === 0 && kinds.length >= 2 && (kinds[0] === 'unit' || kinds[0] === 'teen')) {
        var firstTok = keys[0];
        if (firstTok && firstTok.charAt(0) === 'و' && firstTok.length > 2) firstTok = firstTok.slice(1);
        var first = (firstTok in U) ? U[firstTok] : (firstTok in T ? T[firstTok] : null);
        if (first !== null && first >= 1 && first <= 12) {
          var rest = value - first;
          if (rest >= 1 && rest <= 59) out.push(tKey(first * 60 + rest));
        }
      }
    }
    return out;
  }

  function canonToken(raw) {
    var p = parseDigits(raw);
    if (!p) return null;
    if (p.time != null) return tKey(p.time);
    return 'n:' + trimNum(p.value) + (p.pct ? '%' : '');
  }

  function keysOfDigits(raw) {
    var p = parseDigits(raw);
    if (!p) return null;
    if (p.time != null) return [tKey(p.time)];
    return ['n:' + trimNum(p.value) + (p.pct ? '%' : '')];
  }

  /* ---------------- دمج التوكنات ---------------- */
  function merge(list, opts) {
    opts = opts || {};
    var getKey = opts.getKey || function (t) { return t.core; };
    var setKey = opts.setKey || function (t, k) { t.core = k; };
    var getRaw = opts.getRaw || function (x) { return x.raw; };
    var make = opts.make || function (parts, joined) {
      var first = parts[0];
      var m = {};
      Object.keys(first).forEach(function (k) { m[k] = first[k]; });
      m.raw = joined;
      var last = parts[parts.length - 1];
      if (last && last.nl) m.nl = true;
      return m;
    };
    var out = [];
    var i = 0;
    while (i < list.length) {
      var t = list[i];
      var raw = getRaw(t);
      var dk = keysOfDigits(raw);
      if (dk) {
        var value = dk[0];
        var span = 1;
        var nextKey = i + 1 < list.length ? keyOf(getRaw(list[i + 1])) : '';
        var nextKey2 = i + 2 < list.length ? keyOf(getRaw(list[i + 2])) : '';
        var extra = [];
        // كلمة مقياس بعد الرقم: «3.2 مليار»
        if (nextKey && (nextKey in S) && value.indexOf('t:') !== 0) {
          var num = parseFloat(value.slice(2));
          value = 'n:' + trimNum(num * S[nextKey]);
          span = 2;
          nextKey = nextKey2;
          nextKey2 = i + 3 < list.length ? keyOf(getRaw(list[i + 3])) : '';
        }
        // نسبة مكتوبة كلمة: «12.4 بالميه» / «12.4 في الميه»
        if (value.indexOf('%') < 0) {
          if (nextKey && nextKey in PCT) { value += '%'; span += 1; }
          else if (nextKey === 'في' && nextKey2 in PCT) { value += '%'; span += 2; }
        }
        var keysArr = [value].concat(extra);
        var joined = list.slice(i, i + span).map(getRaw).join(' ');
        if (span > 1) {
          var md = make(list.slice(i, i + span), joined);
          setKey(md, keysArr.join('|'));
          out.push(md);
        } else {
          setKey(t, keysArr.join('|'));
          out.push(t);
        }
        i += span;
        continue;
      }
      if (!isNumberWord(raw)) { out.push(t); i++; continue; }
      var best = null;
      var maxLen = Math.min(9, list.length - i);
      for (var len = maxLen; len >= 1; len--) {
        var parts = list.slice(i, i + len);
        var raws = parts.map(getRaw);
        var ks = keysOfWords(raws);
        if (ks) { best = { len: len, keys: ks, raws: raws }; break; }
      }
      if (!best) { out.push(t); i++; continue; }
      var merged = make(list.slice(i, i + best.len), best.raws.join(' '));
      setKey(merged, best.keys.join('|'));
      out.push(merged);
      i += best.len;
    }
    return out;
  }

  /** مقارنة مفتاحين: بيتطابقوا لو فيهم أي شكل مشترك */
  function keysMatch(a, b) {
    if (a === b) return true;
    if (!a || !b) return false;
    var x = String(a).split('|'), y = String(b).split('|');
    for (var i = 0; i < x.length; i++) {
      if (y.indexOf(x[i]) > -1) return true;
    }
    return false;
  }

  return {
    version: VERSION,
    keyOf: keyOf,
    canonToken: canonToken,
    keysOfDigits: keysOfDigits,
    isNumberWord: isNumberWord,
    keysOfWords: keysOfWords,
    parseWords: keysOfWords,
    merge: merge,
    keysMatch: keysMatch
  };
});
