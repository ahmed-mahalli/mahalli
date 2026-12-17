/*!
 * Tafreeg Numbers — معادلة بين الرقم وشكله المكتوب (مصري وفصحى).
 * «1,250 جنيه» = «ألف ومئتين وخمسين جنيه» = «١٢٥٠ جنيه»
 * «12.4%» = «اتناشر فاصلة أربعة في المية» = «اثنا عشر فاصلة أربعة بالمئة»
 * (c) Ahmed Taha — Tafreeg
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.TafreegNumbers = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var VERSION = '1.0.0';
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
      .replace(/[^\p{L}\p{N}]/gu, '');
  }

  /* ---------------- قاموس الكلمات الرقمية ---------------- */
  var UNITS = {
    'صفر': 0, 'واحد': 1, 'واحده': 1, 'وحده': 1, 'واحدة': 1, 'احدي': 1, 'احدى': 1,
    'اثنان': 2, 'اثنين': 2, 'اتنين': 2, 'اثنتان': 2, 'تنين': 2,
    'ثلاثه': 3, 'ثلاثة': 3, 'تلاته': 3, 'تلاتة': 3, 'ثلاث': 3, 'تلات': 3,
    'اربعه': 4, 'أربعة': 4, 'اربع': 4, 'أربع': 4,
    'خمسه': 5, 'خمسة': 5, 'خمس': 5,
    'سته': 6, 'ستة': 6, 'ست': 6,
    'سبعه': 7, 'سبعة': 7, 'سبع': 7,
    'ثمانيه': 8, 'ثمانية': 8, 'تمانيه': 8, 'تمانية': 8, 'ثمان': 8, 'تمان': 8,
    'تسعه': 9, 'تسعة': 9, 'تسع': 9
  };
  var TEENS = {
    'عشره': 10, 'عشرة': 10, 'عشر': 10,
    'حداشر': 11, 'احدعشر': 11, 'أحدعشر': 11,
    'اتناشر': 12, 'اطناشر': 12, 'اثناعشر': 12, 'اثنيعشر': 12, 'اتنعشر': 12,
    'تلاتاشر': 13, 'ثلاثهعشر': 13, 'ثلاثةعشر': 13,
    'اربعتاشر': 14, 'اربعطاشر': 14, 'اربعهعشر': 14,
    'خمستاشر': 15, 'خمسطاشر': 15, 'خمسهعشر': 15,
    'ستاشر': 16, 'سطاشر': 16, 'ستهعشر': 16,
    'سبعتاشر': 17, 'سبعهعشر': 17,
    'تمنتاشر': 18, 'تمنتعشر': 18, 'ثمانيهعشر': 18,
    'تسعتاشر': 19, 'تسعهعشر': 19
  };
  var TENS = {
    'عشرين': 20, 'عشرون': 20, 'تلاتين': 30, 'ثلاثين': 30, 'ثلاثون': 30,
    'اربعين': 40, 'أربعين': 40, 'اربعون': 40, 'خمسين': 50, 'خمسون': 50,
    'ستين': 60, 'ستون': 60, 'سبعين': 70, 'سبعون': 70, 'تمانين': 80, 'ثمانين': 80,
    'ثمانون': 80, 'تسعين': 90, 'تسعون': 90
  };
  var HUNDREDS = {
    'مئه': 100, 'مائة': 100, 'مايه': 100, 'ميه': 100, 'مئه': 100,
    'مئتين': 200, 'ميتين': 200, 'مئتان': 200,
    'تلتميه': 300, 'تلتمائة': 300, 'ثلاثمئه': 300, 'ثلاثمائة': 300,
    'اربعميه': 400, 'اربعمائة': 400, 'اربعمئه': 400,
    'خمسميه': 500, 'خمسمائة': 500, 'خمسمئه': 500,
    'ستميه': 600, 'ستمائة': 600, 'ستمئه': 600,
    'سبعميه': 700, 'سبعمائة': 700, 'سبعمئه': 700,
    'تمنميه': 800, 'تمنماية': 800, 'ثمانمئه': 800, 'ثمانمائة': 800,
    'تسعميه': 900, 'تسعمائة': 900, 'تسعمئه': 900
  };
  var SCALES = {
    'الف': 1000, 'ألف': 1000, 'الاف': 1000, 'آلاف': 1000,
    'الفين': 2000, 'ألفين': 2000,
    'مليون': 1e6, 'مليونين': 2e6, 'ملايين': 1e6, 'مليوني': 2e6,
    'مليار': 1e9, 'مليارين': 2e9, 'مليارات': 1e9
  };
  var DECIMAL = { 'فاصله': 1, 'فاصلة': 1, 'فصله': 1, 'نقطه': 1, 'نقطة': 1 };
  var PERCENT = { 'بالميه': 1, 'بالمئه': 1, 'بالمائة': 1, 'بالميه': 1, 'ميه': 0, 'الميه': 1, 'المئه': 1, 'المائة': 1 };

  // نطبّع مفاتيح القواميس مرة واحدة
  function rekey(obj) {
    var out = {};
    Object.keys(obj).forEach(function (k) { out[keyOf(k)] = obj[k]; });
    return out;
  }
  var U = rekey(UNITS), T = rekey(TEENS), TEN = rekey(TENS), H = rekey(HUNDREDS), S = rekey(SCALES),
    DEC = rekey(DECIMAL), PCT = rekey(PERCENT);

  function isNumberWord(word) {
    var k = keyOf(word);
    if (!k) return false;
    if (k in U || k in T || k in TEN || k in H || k in S || k in DEC || k in PCT) return true;
    if (k.charAt(0) === 'و' && k.length > 2) {
      var rest = k.slice(1);
      return rest in U || rest in T || rest in TEN || rest in H || rest in S;
    }
    return false;
  }

  /* ---------------- قراءة الأرقام المكتوبة ---------------- */
  function trimNum(v) {
    if (!isFinite(v)) return '0';
    var s = String(Math.round(v * 1e6) / 1e6);
    return s;
  }

  // بيرجع {value, pct} للأرقام المكتوبة بالأرقام، أو null
  function parseDigits(raw) {
    var s = String(raw == null ? '' : raw);
    if (!/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(s)) return null;
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.')
      .replace(/[\u066C\u060C,٬]/g, '');
    var pct = /[%٪]/.test(s);
    s = s.replace(/[%٪]/g, '');
    var m = s.match(/^[^\d]*(\d+(?:\.\d+)?)[^\d]*$/);
    if (!m) return null;
    var v = parseFloat(m[1]);
    if (!isFinite(v)) return null;
    return { value: v, pct: pct };
  }

  // بيرجع 'n:1250' أو 'n:12.4%' أو null
  function canonToken(raw) {
    var p = parseDigits(raw);
    return p ? ('n:' + trimNum(p.value) + (p.pct ? '%' : '')) : null;
  }

  // يقرا تسلسل كلمات رقمية من keys[start] ويقف عند أول كلمة مش رقمية
  function readWords(keys, start, noScale) {
    var total = 0, cur = 0, i = start, used = 0;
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
        else { total += (cur || 1) * 1000; }
        cur = 0;
        i++; used++;
        continue;
      }
      var v = (k in U) ? U[k] : (k in T) ? T[k] : (k in TEN) ? TEN[k] : (k in H) ? H[k] : undefined;
      if (v === undefined) break;
      cur += v;
      i++; used++;
    }
    if (!used) return null;
    return { value: total + cur, next: i, used: used };
  }

  function digitCount(n) {
    var s = String(Math.abs(n));
    return s.length;
  }

  /**
   * يقرا تعبير رقمي كامل من كلمات: [عدد] [فاصلة كسر] [نسبة]
   * بيرجع {key:'n:12.4%', next} أو null. لازم يستهلك كل الكلمات اللي في المصفوفة.
   */
  function parseWords(rawWords) {
    var keys = rawWords.map(keyOf);
    var p = readWords(keys, 0);
    if (!p) return null;
    var value = p.value;
    var i = p.next;
    if (i < keys.length && keys[i] in DEC) {
      var f = readWords(keys, i + 1, true);
      if (!f) return null;
      var places = digitCount(f.value);
      value = value + f.value / Math.pow(10, places);
      i = f.next;
      // مقياس بعد الكسر: «تلاتة فاصلة اتنين مليار»
      if (i < keys.length && keys[i] in S) { value = value * S[keys[i]]; i++; }
    }
    var pct = false;
    if (i < keys.length && keys[i] in PCT && keys[i] !== 'ميه') {
      pct = true; i++;
    } else if (i + 1 < keys.length && keys[i] === 'في' && keys[i + 1] in PCT) {
      pct = true; i += 2;
    } else if (i < keys.length && /^[%٪]$/.test(String(rawWords[i]).trim())) {
      pct = true; i++;
    }
    if (i !== keys.length) return null;
    return { key: 'n:' + trimNum(value) + (pct ? '%' : '') };
  }

  /**
   * يدمج أي تسلسل رقمي في توكن واحد.
   * list: مصفوفة توكنات فيها raw على الأقل.
   * opts.getKey(t), opts.setKey(t, key), opts.make(parts, joinedRaw) اختيارية.
   */
  function merge(list, opts) {
    opts = opts || {};
    var getKey = opts.getKey || function (t) { return t.core; };
    var setKey = opts.setKey || function (t, k) { t.core = k; };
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
      var raw = (opts.getRaw || function (x) { return x.raw; })(t);
      var dg = parseDigits(raw);
      if (dg) {
        var getRaw = opts.getRaw || function (x) { return x.raw; };
        var nextKey = i + 1 < list.length ? keyOf(getRaw(list[i + 1])) : '';
        var nextKey2 = i + 2 < list.length ? keyOf(getRaw(list[i + 2])) : '';
        var value = dg.value, pct = dg.pct, span = 1;
        // كلمة مقياس بعد الرقم: «3.2 مليار» = «تلاتة فاصلة اتنين مليار»
        if (!pct && nextKey && (nextKey in S)) {
          value = value * S[nextKey];
          span = 2;
          nextKey = nextKey2;
          nextKey2 = i + 3 < list.length ? keyOf(getRaw(list[i + 3])) : '';
        }
        // نسبة مكتوبة كلمة بعد الرقم: «12.4 بالميه» / «12.4 في الميه»
        if (!pct && nextKey && nextKey in PCT && nextKey !== 'ميه') {
          pct = true; span += 1;
        } else if (!pct && nextKey === 'في' && nextKey2 in PCT) {
          pct = true; span += 2;
        }
        var key = 'n:' + trimNum(value) + (pct ? '%' : '');
        if (span > 1) {
          var mergedD = make(list.slice(i, i + span), list.slice(i, i + span).map(getRaw).join(' '));
          setKey(mergedD, key);
          out.push(mergedD);
        } else {
          setKey(t, key);
          out.push(t);
        }
        i += span; continue;
      }
      if (!isNumberWord(raw)) { out.push(t); i++; continue; }
      var best = null;
      var maxLen = Math.min(9, list.length - i);
      for (var len = maxLen; len >= 1; len--) {
        var parts = list.slice(i, i + len);
        var raws = parts.map(function (x) { return (opts.getRaw || function (y) { return y.raw; })(x); });
        var p = parseWords(raws);
        if (p) { best = { len: len, key: p.key, raws: raws }; break; }
      }
      if (!best) { out.push(t); i++; continue; }
      var merged = make(list.slice(i, i + best.len), best.raws.join(' '));
      setKey(merged, best.key);
      out.push(merged);
      i += best.len;
    }
    return out;
  }

  return {
    version: VERSION,
    keyOf: keyOf,
    canonToken: canonToken,
    isNumberWord: isNumberWord,
    parseWords: parseWords,
    merge: merge
  };
});
