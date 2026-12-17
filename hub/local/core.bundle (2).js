/* القلب المشترك — نفس ملفات برنامج الكمبيوتر بالحرف، متجمّعة في ملف واحد للتحميل السريع. */

/* ================= core.js ================= */
/* قلب «محلّي» — الحسابات والأدوات النقية اللي مالهاش علاقة بالشاشة ولا بالتخزين.
   مفيش DOM هنا ولا IndexedDB ولا localStorage: أي حاجة محتاجة الشاشة أو التخزين مكانها في v2.js.
   بيتحمّل قبل v2.js، وبيسلّم الدوال على window.AHMED_CORE عشان تتختبر لوحدها. */
(function (global) {
  'use strict';

  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v == null ? '' : v)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/\u066B/g, '.').replace(/,/g, '.').trim();
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }

  function round2(n) { return Math.round(num(n) * 100) / 100; }

  function money(n) {
    var r = round2(n);
    var out = Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: 2 });
    return r < 0 ? '\u2066-' + out + '\u2069' : out;
  }

  /* صافي السطر = الكمية × السعر − خصم البند (الخصم ما يزيدش عن قيمة السطر) */
  function lineNet(l) {
    if (!l) return 0;
    var gross = num(l.qty) * num(l.price);
    var d = Math.min(num(l.disc), gross);
    return round2(gross - d);
  }

  /* سعر الوحدة اللي بيتسجل في المبيعات: صافي السطر بعد نصيبه من خصم الفاتورة.
     التوزيع نسبي، وآخر سطر بياخد الباقي عشان المجموع يطابق الإجمالي بالقرش. */
  function unitPrices(lines, invoiceDisc) {
    var list = lines || [];
    var nets = list.map(lineNet);
    var sum = nets.reduce(function (a, b) { return a + b; }, 0);
    var disc = Math.min(Math.max(0, num(invoiceDisc)), sum);
    var used = 0;
    return list.map(function (l, i) {
      var share;
      if (i === list.length - 1) share = round2(disc - used);
      else share = sum > 0 ? round2(disc * (nets[i] / sum)) : 0;
      if (i < list.length - 1) used = round2(used + share);
      var net = Math.max(0, round2(nets[i] - share));
      var qty = num(l.qty) || 1;
      return Math.round((net / qty) * 10000) / 10000;
    });
  }

  /* ===== خصومات الفاتورة المسمّاة (خصم الافتتاح / خصم كارت المحل) =====
     كل خصم بيتحدد نسبة من المجموع أو مبلغ ثابت، وبيتحسب بالقرش.
     مجموع كل الخصومات (المسمّاة + خصم الفاتورة) ممنوع يزيد عن المجموع. */
  var NAMED_DISCOUNTS = [
    { key: 'opening', name: 'خصم الافتتاح', mode: 'pct' },
    { key: 'card', name: 'خصم كارت المحل', mode: 'amt' }
  ];
  function discAmount(base, mode, value) {
    var b = Math.max(0, round2(num(base)));
    var v = Math.max(0, num(value));
    /* مفيش قص هنا: لو الخصم أكبر من الإجمالي بيتحسب زي ما هو وبيترفض برسالة واضحة */
    return mode === 'pct' ? round2(b * v / 100) : round2(v);
  }
  /* بيرجع سطور الخصومات محسوبة + إجماليها + هل في تجاوز */
  function invoiceDiscounts(subtotal, list, invoiceDisc) {
    var sub = Math.max(0, round2(num(subtotal)));
    var flat = Math.max(0, round2(num(invoiceDisc)));
    var rows = [], named = 0;
    (list || []).forEach(function (d) {
      if (!d) return;
      var mode = d.mode === 'pct' ? 'pct' : 'amt';
      var value = Math.max(0, num(d.value));
      if (!value) return;
      var amount = discAmount(sub, mode, value);
      rows.push({ key: String(d.key || ''), name: String(d.name || ''), mode: mode, value: value, amount: amount });
      named = round2(named + amount);
    });
    var total = round2(flat + named);
    var over = round2(total - sub);
    return { rows: rows, flat: flat, named: named, total: total, ok: over <= 0.004, over: over > 0.004 ? over : 0 };
  }

  /* تصنيفات مصاريف المحل — أي تصنيف قديم من تصنيفات البيت بيتعرض تحت «أخرى» */
  var SHOP_CATS = ['كهربا', 'مياه', 'إيجار', 'أجور', 'نقل وشحن', 'صيانة', 'ضرائب ورسوم', 'موردين', 'أخرى'];
  function shopCat(cat) {
    var c = String(cat == null ? '' : cat).trim();
    return SHOP_CATS.indexOf(c) >= 0 ? c : 'أخرى';
  }

  /* ===== مواسم البيع =====
     مواسم المحل المصرية بتواريخ ثابتة (لو from > to يبقى الموسم بيدخل في السنة اللي بعدها).
     رمضان والعيدين محسوبين من تقويم هجري حسابي — تقديري، وبيتأكد برؤية الهلال. */
  var SEASONS = [
    { id: 'summer', name: 'الصيف', from: '06-01', to: '08-31' },
    { id: 'school', name: 'العودة للمدارس', from: '08-01', to: '09-30' },
    { id: 'winter', name: 'الشتاء', from: '12-01', to: '02-29' }
  ];
  /* تقويم هجري حسابي (تبويقي) → تاريخ ميلادي */
  function hijriToGregorian(hy, hm, hd) {
    var jd = Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm - Math.floor((hm - 1) / 2) + hd + 1948440 - 385;
    var l = jd + 68569, n = Math.floor(4 * l / 146097);
    l = l - Math.floor((146097 * n + 3) / 4);
    var i = Math.floor(4000 * (l + 1) / 1461001);
    l = l - Math.floor(1461 * i / 4) + 31;
    var j = Math.floor(80 * l / 2447);
    var day = l - Math.floor(2447 * j / 80);
    l = Math.floor(j / 11);
    var month = j + 2 - 12 * l;
    var year = 100 * (n - 49) + i + l;
    return { y: year, m: month, d: day };
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function lastDay(y, m) { return new Date(y, m, 0).getDate(); }
  function isoOf(o) { return o.y + '-' + pad2(o.m) + '-' + pad2(o.d); }
  function addDays(iso, n) {
    var p = iso.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  var ISLAMIC_SEASONS = [
    { id: 'ramadan', name: 'رمضان', hm: 9, hd: 1, days: 29 },
    { id: 'eid_fitr', name: 'عيد الفطر', hm: 10, hd: 1, days: 3 },
    { id: 'eid_adha', name: 'عيد الأضحى', hm: 12, hd: 10, days: 4 }
  ];
  var EST_NOTE = 'تقديري — بيتأكد برؤية الهلال';
  /* حدود الموسم الثابت في سنة معينة */
  function seasonRange(season, year) {
    var fm = Number(season.from.slice(0, 2)), fd = Number(season.from.slice(3, 5));
    var tm = Number(season.to.slice(0, 2)), td = Number(season.to.slice(3, 5));
    var ey = tm < fm ? year + 1 : year;
    var maxd = lastDay(ey, tm);
    if (td > maxd) td = maxd;
    return { from: year + '-' + pad2(fm) + '-' + pad2(fd), to: ey + '-' + pad2(tm) + '-' + pad2(td) };
  }
  /* المواسم الهجرية اللي بتقع في السنة الميلادية دي */
  function islamicSeasonsOf(year) {
    var out = [];
    var approx = Math.floor((year - 622) * 33 / 32);
    for (var hy = approx - 1; hy <= approx + 1; hy++) {
      ISLAMIC_SEASONS.forEach(function (sp) {
        var st = isoOf(hijriToGregorian(hy, sp.hm, sp.hd));
        if (st.slice(0, 4) !== String(year)) return;
        out.push({
          id: sp.id, name: sp.name, from: st, to: addDays(st, sp.days - 1),
          estimated: true, note: EST_NOTE, hijri: hy
        });
      });
    }
    return out;
  }
  function seasonsOf(year) {
    var out = SEASONS.map(function (s) {
      var r = seasonRange(s, year);
      return { id: s.id, name: s.name, from: r.from, to: r.to, estimated: false };
    });
    out = out.concat(islamicSeasonsOf(year));
    out.sort(function (a, b) { return a.from.localeCompare(b.from); });
    return out;
  }

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function fmtDateLong(iso) {
    var parts = String(iso || '').slice(0, 10).split('-');
    if (parts.length !== 3) return String(iso || '');
    var m = Number(parts[1]) - 1;
    return Number(parts[2]) + ' ' + (MONTHS_AR[m] || '') + ' ' + parts[0];
  }

  function todayIso() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* المخزون المتاح = الرصيد الافتتاحي + المشتريات − المبيعات */
  function stockFrom(opening, purchases, sales, pid) {
    var bought = 0, sold = 0;
    (purchases || []).forEach(function (g) { if (g.pid === pid) bought += num(g.qty); });
    (sales || []).forEach(function (g) { if (g.pid === pid) sold += num(g.qty); });
    return num(opening) + bought - sold;
  }

  /* ===== تقارير المحل: دوال نقية على البيانات الخام =====
     نفس الدوال دي بيستخدمها الويندوز وأندرويد — مفيش نسخة تانية منها في أي واجهة.
     كل الدوال بتاخد المصفوفات زي ما هي متخزنة (sales.v1 / purchases.v1 / ...) وبترجع أرقام. */
  function dayOf(row) { return String((row && row.d) || '').slice(0, 10); }
  function inRange(row, from, to) {
    var d = dayOf(row);
    return !!d && d >= from && d <= to;
  }
  function monthRange(y, m0) {
    var mm = ('0' + (m0 + 1)).slice(-2);
    var last = new Date(y, m0 + 1, 0).getDate();
    return { from: y + '-' + mm + '-01', to: y + '-' + mm + '-' + ('0' + last).slice(-2), days: last };
  }
  /* مبيعات فترة: كمية، إيراد، تكلفة، ربح، عدد حركات */
  function soldRows(sales, byId, from, to) {
    var q = 0, rev = 0, cost = 0, items = 0;
    (sales || []).forEach(function (s) {
      if (!inRange(s, from, to)) return;
      var qty = num(s.qty), price = num(s.price);
      var p = byId && byId[s.pid];
      var unitCost = s.cost != null ? num(s.cost) : p ? num(p.cost) : 0;
      q += qty; rev += qty * price; cost += qty * unitCost; items++;
    });
    return { qty: q, revenue: round2(rev), cost: round2(cost), profit: round2(rev - cost), items: items };
  }
  /* مجموع حقل في فترة (مصروفات مثلًا) */
  function sumField(rows, from, to, field) {
    var t = 0, n = 0;
    (rows || []).forEach(function (r) {
      if (!inRange(r, from, to)) return;
      t += num(r[field]); n++;
    });
    return { total: round2(t), count: n };
  }
  /* المخزون الحالي لصنف: المخزون المسجل + المشتريات − المبيعات */
  function stockOfProduct(p, purchases, sales) {
    return stockFrom(p ? p.stock : 0, purchases, sales, p ? p.id : '');
  }
  /* كل المخزون مرة واحدة */
  function stockMap(products, purchases, sales) {
    var bought = {}, sold = {};
    (purchases || []).forEach(function (g) { bought[g.pid] = (bought[g.pid] || 0) + num(g.qty); });
    (sales || []).forEach(function (g) { sold[g.pid] = (sold[g.pid] || 0) + num(g.qty); });
    var out = {};
    (products || []).forEach(function (p) {
      out[p.id] = num(p.stock) + (bought[p.id] || 0) - (sold[p.id] || 0);
    });
    return out;
  }
  /* أحسن المنتجات في فترة (بالإيراد) */
  function topProducts(sales, byId, from, to, limit) {
    var map = {};
    (sales || []).forEach(function (s) {
      if (!inRange(s, from, to)) return;
      var e = map[s.pid] || (map[s.pid] = { pid: s.pid, qty: 0, revenue: 0, profit: 0 });
      var p = byId && byId[s.pid];
      var unitCost = s.cost != null ? num(s.cost) : p ? num(p.cost) : 0;
      e.qty += num(s.qty);
      e.revenue = round2(e.revenue + num(s.qty) * num(s.price));
      e.profit = round2(e.profit + num(s.qty) * (num(s.price) - unitCost));
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.revenue - a.revenue; })
      .slice(0, limit || 5)
      .map(function (e) {
        var p = byId && byId[e.pid];
        e.name = p ? p.name : 'منتج محذوف';
        e.size = p ? p.size : '';
        return e;
      });
  }
  /* مصاريف المحل مقابل مصاريف البيت القديمة */
  function splitShopExpenses(expenses) {
    var shop = [], house = [];
    (expenses || []).forEach(function (x) {
      (SHOP_CATS.indexOf(String((x && x.cat) || '').trim()) >= 0 ? shop : house).push(x);
    });
    return { shop: shop, house: house };
  }
  /* حسابات الموردين: مستحق/مدفوع/باقي لكل مورد + المشتريات اللي ملهاش مورد */
  function supplierTotals(purchases, suppliers) {
    var list = Array.isArray(suppliers) ? suppliers : [];
    var byId = {};
    list.forEach(function (sp) { byId[sp.id] = { sp: sp, rows: [], total: 0, paid: 0, rest: 0 }; });
    var loose = { sp: null, rows: [], total: 0, paid: 0, rest: 0 };
    (purchases || []).forEach(function (g) {
      var amount = round2(num(g.qty) * num(g.cost));
      var paid = g.paid != null ? num(g.paid) : amount;
      var rec = (g.sid && byId[g.sid]) ? byId[g.sid] : loose;
      rec.rows.push({ g: g, amount: amount, paid: round2(paid), rest: round2(amount - paid) });
      rec.total = round2(rec.total + amount);
      rec.paid = round2(rec.paid + paid);
      rec.rest = round2(rec.total - rec.paid);
    });
    Object.keys(byId).forEach(function (k) {
      byId[k].rows.sort(function (a, b) { return String(dayOf(b.g)).localeCompare(String(dayOf(a.g))); });
    });
    loose.rows.sort(function (a, b) { return String(dayOf(b.g)).localeCompare(String(dayOf(a.g))); });
    return { list: list, byId: byId, loose: loose };
  }

  global.AHMED_CORE = {
    num: num, round2: round2, money: money, lineNet: lineNet, unitPrices: unitPrices,
    fmtDateLong: fmtDateLong, todayIso: todayIso, esc: esc, genId: genId,
    stockFrom: stockFrom, MONTHS_AR: MONTHS_AR, SHOP_CATS: SHOP_CATS, shopCat: shopCat,
    NAMED_DISCOUNTS: NAMED_DISCOUNTS, discAmount: discAmount, invoiceDiscounts: invoiceDiscounts,
    SEASONS: SEASONS, seasonRange: seasonRange, seasonsOf: seasonsOf,
    hijriToGregorian: hijriToGregorian, islamicSeasonsOf: islamicSeasonsOf, EST_NOTE: EST_NOTE,
    /* تقارير */
    dayOf: dayOf, inRange: inRange, monthRange: monthRange, soldRows: soldRows, sumField: sumField,
    stockOfProduct: stockOfProduct, stockMap: stockMap, topProducts: topProducts,
    splitShopExpenses: splitShopExpenses, supplierTotals: supplierTotals
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= store.js ================= */
/* تخزين «محلّي» — كل التعامل مع IndexedDB في مكان واحد.
   مفيش أي رسم ولا DOM هنا. اللي بره بيتعامل مع: loadAll() و save(key, value).
   نفس السلوك القديم بالحرف: مخزن واحد (kv) ومفتاح لكل نوع، ومرآة على localStorage،
   ورسالة للهَب عشان يعرف إن البيانات اتغيرت. */
(function (global) {
  'use strict';

  var DB = 'mahalli-store';
  var OS = 'kv';

  /* ===== باك-إند التخزين =====
     الويندوز بيستخدم IndexedDB. أندرويد بيسجل باك-إند بتاعه (SQLite/SharedPreferences/ملفات)
     بنفس الشكل: { loadAll(): Promise<{key: value}>, save(key, value): Promise<void> }.
     وبكده نفس ops.js و core.js بيشتغلوا على المنصتين من غير أي تغيير. */
  var backend = null;
  function setBackend(b) { backend = b || null; }
  function hasBackend() { return !!backend; }
  /* باك-إند في الذاكرة — للاختبارات وللتشغيل من غير تخزين */
  function memoryBackend(seed) {
    var mem = {};
    Object.keys(seed || {}).forEach(function (k) { mem[k] = seed[k]; });
    return {
      loadAll: function () {
        var out = {};
        Object.keys(mem).forEach(function (k) { out[k] = JSON.parse(JSON.stringify(mem[k])); });
        return Promise.resolve(out);
      },
      save: function (key, value) {
        mem[key] = value == null ? null : JSON.parse(JSON.stringify(value));
        return Promise.resolve();
      },
      _mem: mem
    };
  }

  function openDb(attempt) {
    attempt = attempt || 0;
    return new Promise(function (resolve, reject) {
      var req;
      try { req = indexedDB.open(DB); } catch (e) { reject(e); return; }
      req.onerror = function () { reject(req.error); };
      req.onupgradeneeded = function () {
        try { if (!req.result.objectStoreNames.contains(OS)) req.result.createObjectStore(OS); } catch (e) {}
      };
      req.onsuccess = function () {
        var db = req.result;
        if (db.objectStoreNames.contains(OS)) { resolve(db); return; }
        /* المتجر لسه ما اتعملش — بنستنى التطبيق نفسه يعمله بدل ما نعمل ترقية تتعارض معاه */
        try { db.close(); } catch (e) {}
        if (attempt < 12) {
          setTimeout(function () { openDb(attempt + 1).then(resolve, reject); }, 400);
          return;
        }
        var next = 1;
        try { next = (req.result && req.result.version ? req.result.version : 1) + 1; } catch (e) {}
        var up = indexedDB.open(DB, next);
        up.onupgradeneeded = function () {
          try { if (!up.result.objectStoreNames.contains(OS)) up.result.createObjectStore(OS); } catch (e) {}
        };
        up.onerror = function () { reject(up.error); };
        up.onblocked = function () { reject(new Error('blocked')); };
        up.onsuccess = function () { resolve(up.result); };
      };
    });
  }

  /* بيرجع كل المفاتيح اللي في المخزن كـ {key: value} */
  function loadAll() {
    if (backend && typeof backend.loadAll === 'function') {
      return Promise.resolve().then(function () { return backend.loadAll(); }).catch(function () { return {}; });
    }
    var out = {};
    return openDb().then(function (db) {
      if (!db.objectStoreNames.contains(OS)) { db.close(); return out; }
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(OS, 'readonly');
        var cur = tx.objectStore(OS).openCursor();
        cur.onerror = function () { reject(cur.error); };
        cur.onsuccess = function () {
          var c = cur.result;
          if (c) {
            var v = c.value;
            if (typeof v === 'string') { try { out[String(c.key)] = JSON.parse(v); } catch (e) { out[String(c.key)] = v; } }
            else out[String(c.key)] = v;
            c.continue();
          } else { db.close(); resolve(out); }
        };
      });
    }).catch(function () { return out; });
  }

  /* بيكتب مفتاح واحد ويرجّع Promise بيخلص لما الكتابة تخلص */
  function save(key, value) {
    if (backend && typeof backend.save === 'function') {
      return Promise.resolve().then(function () { return backend.save(key, value); }).then(function () {
        try { parent.postMessage({ type: 'ahmed-data-changed', key: key }, '*'); } catch (e) {}
      });
    }
    var str = JSON.stringify(value);
    try { localStorage.setItem(key, str); } catch (e) {}
    var done = openDb().catch(function () { return null; }).then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(OS, 'readwrite');
          tx.objectStore(OS).put(str, key);
          tx.oncomplete = function () { db.close(); resolve(); };
          tx.onerror = function () { db.close(); resolve(); };
          tx.onabort = function () { db.close(); resolve(); };
        } catch (e) { resolve(); }
      });
    }).then(function () {
      try { localStorage.setItem(key, str); } catch (e) {}
    });
    try { parent.postMessage({ type: 'ahmed-data-changed', key: key }, '*'); } catch (e) {}
    return done;
  }

  /* io جاهز يتنقل لـ ops.init() أو لأي مستهلك في القلب */
  function io() {
    return { get: function () { return null; }, save: function () { return Promise.resolve(); }, loadAll: loadAll };
  }
  global.AHMED_STORE = {
    loadAll: loadAll, save: save, openDb: openDb, DB: DB, OS: OS,
    setBackend: setBackend, hasBackend: hasBackend, memoryBackend: memoryBackend, io: io
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= ops.js ================= */
/* عمليات «محلّي» — المنطق اللي بيغيّر البيانات: حفظ فاتورة، مرتجع، إلغاء، ملخّص شهر.
   مفيش DOM هنا. اللي بره بيبعت بيانات (objects) وبياخد نتيجة (Promise)، والرسم مسؤولية الواجهة.
   التخزين بيتحقن من بره: init({ get, save }) عشان يفضل مصدر واحد للحقيقة في الذاكرة. */
(function (global) {
  'use strict';

  var C = global.AHMED_CORE;
  if (!C) throw new Error('core.js لازم يتحمّل قبل ops.js');

  var K_PRODUCTS = 'products.v1';
  var K_SALES = 'sales.v1';
  var K_INVOICES = 'ahmed.invoices.v1';
  var K_SEQ = 'ahmed.invoice.seq.v1';

  var get = function () { return null; };
  var save = function () { return Promise.resolve(); };

  function init(io) {
    if (!io) return;
    if (typeof io.get === 'function') get = io.get;
    if (typeof io.save === 'function') save = io.save;
  }

  function arr(key) {
    var v = get(key);
    return Array.isArray(v) ? v : [];
  }
  function round2(n) { return C.round2(n); }

  /* ---------- حفظ فاتورة (جديدة أو تعديل) ----------
     input = { no, date, customer, phone, pay, discount, paid, lines, editing }
     lines: [{ pid, name, size, color, qty, price, cost, disc, returned }]
     بيرجع: { invoice, saleIds, created } */
  function saveInvoice(input) {
    var data = input || {};
    var lines = (data.lines || []).map(function (l) { return Object.assign({}, l); });
    if (!lines.length) return Promise.resolve({ ok: false, error: 'مفيش بنود' });

    var subtotal = round2(lines.reduce(function (t, l) { return t + C.lineNet(l); }, 0));
    var invoiceDisc = C.num(data.discount);
    var returnedTotal = C.num(data.returnedTotal);
    /* خصومات مسمّاة (خصم الافتتاح / خصم كارت المحل) — بتتحسب مع خصم الفاتورة
       وبتتوزع على البنود مع بعض، عشان المرتجع يطلع بالقرش بالظبط. */
    var dinfo = C.invoiceDiscounts(subtotal, data.discounts, invoiceDisc);
    if (!dinfo.ok) {
      return Promise.resolve({
        ok: false,
        error: 'مجموع الخصومات ' + dinfo.total + ' ج أكبر من الإجمالي ' + subtotal + ' ج بـ ' + dinfo.over + ' ج — قلّل الخصم.',
        discountOver: dinfo.over
      });
    }
    var total = Math.max(0, round2(subtotal - dinfo.total - returnedTotal));
    var paid = data.paid == null ? total : C.num(data.paid);
    var units = C.unitPrices(lines, dinfo.total);

    var all = arr(K_SALES).slice();
    var invs = arr(K_INVOICES).slice();
    var editing = data.editing || null;
    var saleIds = [];
    var nowIso = new Date().toISOString();

    if (editing) {
      var oldIds = Array.isArray(editing.saleIds) && editing.saleIds.length ? editing.saleIds : [];
      if (!oldIds.length) oldIds = matchSaleIds(all, editing);
      all = all.filter(function (r) { return oldIds.indexOf(r.id) < 0; });
    }

    lines.forEach(function (l, li) {
      var qty = C.num(l.qty) - (editing ? C.num(l.returned) : 0);
      if (!(qty > 0)) { saleIds.push(''); return; }
      var rec = { id: C.genId(), d: data.date, pid: l.pid, qty: qty, price: units[li], cost: l.cost };
      all.push(rec);
      saleIds.push(rec.id);
    });

    var invoice;
    if (editing) {
      invoice = {
        id: editing.id,
        no: data.no,
        d: data.date,
        customer: data.customer || '',
        phone: data.phone || '',
        pay: data.pay || 'كاش',
        discount: invoiceDisc,
        discounts: dinfo.rows,
        discountTotal: dinfo.total,
        total: total,
        subtotal: subtotal,
        paid: paid,
        rest: Math.max(0, round2(total - paid)),
        refund: Math.max(0, round2(paid - total)),
        returnedTotal: returnedTotal,
        returns: Array.isArray(editing.returns) ? editing.returns : [],
        lines: lines,
        saleIds: saleIds,
        status: 'ok',
        editedAt: nowIso
      };
      var idx = -1;
      for (var i = 0; i < invs.length; i++) if (invs[i].id === editing.id) { idx = i; break; }
      if (idx >= 0) invs[idx] = invoice; else invs.push(invoice);
    } else {
      invoice = {
        id: C.genId(),
        no: data.no,
        d: data.date,
        customer: data.customer || '',
        phone: data.phone || '',
        pay: data.pay || 'كاش',
        discount: invoiceDisc,
        discounts: dinfo.rows,
        discountTotal: dinfo.total,
        total: total,
        subtotal: subtotal,
        paid: paid,
        rest: Math.max(0, round2(total - paid)),
        lines: lines,
        saleIds: saleIds,
        status: 'ok',
        createdAt: nowIso
      };
      invs.push(invoice);
    }

    var seq = Math.max(C.num(get(K_SEQ)) || 0, C.num(data.no));
    return Promise.all([save(K_SALES, all), save(K_INVOICES, invs), save(K_SEQ, seq)]).then(function () {
      return { ok: true, invoice: invoice, saleIds: saleIds, created: !editing };
    });
  }

  /* مطابقة حركات البيع لفواتير النسخة القديمة اللي ملهاش saleIds */
  function matchSaleIds(all, invoice) {
    var pool = (all || []).slice();
    var ids = [];
    ((invoice && invoice.lines) || []).forEach(function (l) {
      for (var i = 0; i < pool.length; i++) {
        var r = pool[i];
        if (!r) continue;
        if (r.pid === l.pid && C.num(r.qty) === C.num(l.qty) && C.num(r.price) === C.num(l.price) && String(r.d || '').slice(0, 10) === String((invoice && invoice.d) || '').slice(0, 10)) {
          ids.push(r.id);
          pool[i] = null;
          break;
        }
      }
    });
    return ids;
  }

  function saleIdForLine(v, i, all) {
    var ids = Array.isArray(v.saleIds) ? v.saleIds : [];
    if (ids[i] && all.some(function (r) { return r.id === ids[i]; })) return ids[i];
    var l = (v.lines || [])[i];
    if (!l) return '';
    var hit = all.filter(function (r) {
      return r.pid === l.pid && C.num(r.price) === C.num(l.price) && String(r.d || '').slice(0, 10) === String(v.d || '').slice(0, 10);
    })[0];
    return hit ? hit.id : '';
  }

  /* ---------- مرتجع جزئي ---------- */
  function applyReturn(vid, picks) {
    var invs = arr(K_INVOICES).map(function (x) { return Object.assign({}, x); });
    var v = invs.filter(function (x) { return x.id === vid; })[0];
    if (!v) return Promise.resolve({ ok: false, error: 'مفيش فاتورة بالمعرّف ده' });
    if (v.status === 'canceled') return Promise.resolve({ ok: false, error: 'الفاتورة دي ملغاة' });
    var all = arr(K_SALES).slice();
    v.lines = (v.lines || []).map(function (l) { return Object.assign({}, l); });
    v.returns = Array.isArray(v.returns) ? v.returns.slice() : [];
    var entry = { id: C.genId(), d: C.todayIso(), at: new Date().toISOString(), lines: [] };
    var amount = 0;
    (picks || []).forEach(function (pk) {
      var i = Number(pk && pk.i), qty = C.num(pk && pk.qty);
      var l = v.lines[i];
      if (!l || !(qty > 0)) return;
      var already = C.num(l.returned);
      var left = C.num(l.qty) - already;
      qty = Math.min(qty, left);
      if (!(qty > 0)) return;
      var sid = saleIdForLine(v, i, all);
      var row = all.filter(function (r) { return r.id === sid; })[0];
      if (row) {
        row.qty = C.num(row.qty) - qty;
        if (!(row.qty > 0)) all = all.filter(function (r) { return r.id !== sid; });
      }
      l.returned = already + qty;
      var unitNet = row ? C.num(row.price) : (C.num(l.qty) > 0 ? C.lineNet(l) / C.num(l.qty) : C.num(l.price));
      var lineAmount = round2(qty * unitNet);
      amount = round2(amount + lineAmount);
      entry.lines.push({ i: i, pid: l.pid, name: l.name, qty: qty, price: C.num(l.price), cost: C.num(l.cost), amount: lineAmount });
    });
    if (!entry.lines.length) return Promise.resolve({ ok: false, error: 'مفيش كميات محددة للترجيع' });
    v.returns.push(entry);
    v.returnedTotal = round2(C.num(v.returnedTotal) + amount);
    var sub = C.num(v.subtotal);
    if (!sub) sub = (v.lines || []).reduce(function (t, l) { return t + C.num(l.qty) * C.num(l.price); }, 0);
    v.subtotal = sub;
    var dTot = C.num(v.discountTotal);
    if (!dTot) {
      dTot = C.num(v.discount);
      (Array.isArray(v.discounts) ? v.discounts : []).forEach(function (d) { dTot = round2(dTot + C.num(d && d.amount)); });
    }
    v.discountTotal = dTot;
    v.total = Math.max(0, round2(sub - dTot - v.returnedTotal));
    v.paid = C.num(v.paid);
    v.rest = Math.max(0, round2(v.total - v.paid));
    v.refund = Math.max(0, round2(v.paid - v.total));
    var idx = -1;
    for (var k = 0; k < invs.length; k++) if (invs[k].id === vid) { idx = k; break; }
    if (idx >= 0) invs[idx] = v;
    return Promise.all([save(K_SALES, all), save(K_INVOICES, invs)]).then(function () {
      return {
        ok: true, no: v.no, amount: amount, returnedTotal: v.returnedTotal,
        total: v.total, paid: v.paid, rest: v.rest, refund: v.refund,
        stockLeft: (v.lines || []).map(function (l) { return C.num(l.qty) - C.num(l.returned); })
      };
    });
  }

  /* ---------- إلغاء فاتورة (مرتجع كامل) ---------- */
  function cancelInvoice(vid) {
    var invs = arr(K_INVOICES);
    var v = invs.filter(function (x) { return x.id === vid; })[0];
    if (!v) return Promise.resolve({ ok: false, error: 'مفيش فاتورة بالمعرّف ده' });
    if (v.status === 'canceled') return Promise.resolve({ ok: false, error: 'الفاتورة ملغاة بالفعل' });
    var all = arr(K_SALES);
    var ids = Array.isArray(v.saleIds) && v.saleIds.length ? v.saleIds : matchSaleIds(all, v);
    var keep = all.filter(function (r) { return ids.indexOf(r.id) < 0; });
    var next = invs.map(function (x) {
      return x.id === vid ? Object.assign({}, x, { status: 'canceled', canceledAt: new Date().toISOString() }) : x;
    });
    return Promise.all([save(K_SALES, keep), save(K_INVOICES, next)]).then(function () {
      return { ok: true, no: v.no, removedSales: all.length - keep.length };
    });
  }

  /* ---------- ملخّص شهر: مبيعات/تكلفة/ربح/عدد فواتير ---------- */
  function monthSummary(monthIso) {
    var month = String(monthIso || '').slice(0, 7);
    var rows = arr(K_SALES).filter(function (r) { return String(r.d || '').slice(0, 7) === month; });
    var revenue = 0, cost = 0;
    rows.forEach(function (r) {
      revenue += C.num(r.qty) * C.num(r.price);
      cost += C.num(r.qty) * C.num(r.cost);
    });
    var invoices = arr(K_INVOICES).filter(function (v) {
      return String(v.d || '').slice(0, 7) === month && v.status !== 'canceled';
    });
    return {
      month: month,
      salesLines: rows.length,
      invoices: invoices.length,
      revenue: round2(revenue),
      cost: round2(cost),
      profit: round2(revenue - cost),
      due: round2(invoices.reduce(function (t, v) { return t + Math.max(0, C.num(v.rest)); }, 0))
    };
  }

  global.AHMED_OPS = {
    init: init,
    saveInvoice: saveInvoice,
    applyReturn: applyReturn,
    cancelInvoice: cancelInvoice,
    matchSaleIds: matchSaleIds,
    monthSummary: monthSummary
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= print.js ================= */
/* ============================================================
   الفاتورة المطبوعة (A4 + إيصال ٨٠مم) — ملف مستقل، دوال نقية:
   بتاخد بيانات الفاتورة وبترجع HTML كامل. مفيش تخزين ولا شاشة هنا.
   بيتحمّل قبل v2.js، وبيسلّم الدوال على window.AHMED_PRINT.
   ============================================================ */
(function (global) {
  'use strict';
  var C = global.AHMED_CORE;
  var num = function (v) { return C.num(v); };
  var money = function (n) { return C.money(n); };
  var esc = function (s) { return C.esc(s); };
  var lineNet = function (l) { return C.lineNet(l); };
  var fmtDateLong = function (iso) { return C.fmtDateLong(iso); };

  function pdfName(kind, no, date) {
    var d = String(date || '').slice(0, 10);
    if (kind === 'invoice-a4') return 'فاتورة-' + no + '-' + d + '.pdf';
    if (kind === 'invoice-80') return 'إيصال-' + no + '-' + d + '.pdf';
    if (kind === 'labels') return 'ملصقات-باركود-' + d + '.pdf';
    if (kind === 'stock') return 'تقرير-المخزون-' + d + '.pdf';
    return 'ملف-' + d + '.pdf';
  }

  /* دالة نقية: بتاخد الفاتورة وبترجع HTML. مفيش أي كتابة على window هنا —
     الهوك اللي بيتسجل لآخر فاتورة اتبنت مكانه في v2.js (واجهة الويندوز). */
  function invoiceHtml(d, thermal, opts) { return invoiceHtmlBuild(d, thermal, opts); }
  function invoiceHtmlBuild(d, thermal, opts) {
    var o = opts || {};
    var shop = (o.shop || 'المحل');
    var phone = o.phone || '';
    var dateLong = fmtDateLong(d.date);
    var rowsA4 = d.lines.map(function (l) {
      return '<tr>' +
        '<td class="nm">' + esc(l.name) + (l.size ? ' <span class="sm">مقاس ' + esc(l.size) + '</span>' : '') + (num(l.returned) > 0 ? ' <span class="sm">· مرتجع ' + money(l.returned) + '</span>' : '') + '</td>' +
        '<td class="c">' + money(l.qty) + '</td>' +
        '<td class="c">' + money(l.price) + (num(l.disc) > 0 ? '<div class="sm">خصم ' + money(l.disc) + '</div>' : '') + '</td>' +
        '<td class="c tot">' + money(lineNet(l)) + '</td></tr>';
    }).join('');
    var rows80 = d.lines.map(function (l) {
      return '<tr><td class="nm">' + esc(l.name) + (l.size ? ' <span class="sm">' + esc(l.size) + '</span>' : '') +
        '<div class="sub">\u2066' + money(l.qty) + ' × ' + money(l.price) + '\u2069' + (num(l.disc) > 0 ? ' <span class="sm">خصم ' + money(l.disc) + '</span>' : '') + '</div></td>' +
        '<td class="tot">' + money(lineNet(l)) + '</td></tr>';
    }).join('');

    if (thermal) {
      return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة ' + esc(d.no) + '</title>' +
        '<style>@page{size:80mm auto;margin:3mm}' +
        'body{font-family:"Cairo","Segoe UI",Tahoma,Arial,sans-serif;width:74mm;margin:0;color:#111;font-variant-numeric:tabular-nums}' +
        '.shop{font-size:13pt;font-weight:700;text-align:center;margin:0}' +
        '.phone{font-size:9pt;text-align:center;color:#5B6B67;margin:1mm 0 0}' +
        '.meta{font-size:10.5pt;text-align:center;margin:1.5mm 0 0;color:#111}' +
        'table{width:100%;border-collapse:collapse;font-size:11pt;margin-top:2mm}' +
        'th,td{padding:1.2mm 0;text-align:right;border-bottom:1px dotted #9a9a9a}' +
        'th{font-size:9.5pt;color:#5B6B67;border-bottom:1px solid #333}' +
        '.tot{text-align:left;font-weight:700;white-space:nowrap}' +
        '.sm{color:#5B6B67;font-size:9pt}.sub{color:#5B6B67;font-size:9pt;margin-top:.5mm}' +
        '.sum{border:1.5px solid #111;border-radius:1.5mm;padding:1.5mm 2mm;margin-top:2mm;display:flex;justify-content:space-between;align-items:center;font-size:14pt;font-weight:700}' +
        '.row{display:flex;justify-content:space-between;font-size:10pt;color:#333;margin-top:1mm}' +
        '.thx{text-align:center;font-size:9.5pt;margin-top:3mm;color:#333}</style></head><body>' +
        '<p class="shop">' + esc(shop) + '</p>' +
        (phone ? '<p class="phone">تليفون: ' + esc(phone) + '</p>' : '') +
        '<p class="meta">فاتورة رقم ' + esc(d.no) + ' · ' + esc(dateLong) + '</p>' +
        (d.customer ? '<p class="meta">الزبون: ' + esc(d.customer) + '</p>' : '') +
        '<table><thead><tr><th>الصنف</th><th class="tot">الإجمالي</th></tr></thead><tbody>' + rows80 + '</tbody></table>' +
        (d.discount ? '<div class="row"><span>المجموع</span><span>' + money(d.subtotal) + ' ج</span></div><div class="row"><span>خصم</span><span>' + money(-d.discount) + ' ج</span></div>' : '') +
        (Array.isArray(d.discounts) ? d.discounts.filter(function (x) { return x && num(x.amount) > 0; }).map(function (x) {
          return '<div class="row"><span>' + esc(x.name) + '</span><span>' + money(-num(x.amount)) + ' ج</span></div>';
        }).join('') : '') +
        (num(d.returnedTotal) > 0 ? '<div class="row"><span>مرتجع</span><span>' + money(-num(d.returnedTotal)) + ' ج</span></div>' : '') +
        '<div class="sum"><span>الإجمالي</span><span>' + money(d.total) + ' ج</span></div>' +
        '<div class="row"><span>الدفع</span><span>' + esc(d.pay || '') + '</span></div>' +
        (d.paid != null ? '<div class="row"><span>المدفوع</span><span>' + money(d.paid) + ' ج</span></div>' +
          '<div class="row"><span>الباقي</span><span>' + money(Math.max(0, num(d.total) - num(d.paid))) + ' ج</span></div>' : '') +
        '<p class="thx">شكرًا لتعاملكم معنا</p></body></html>';
    }

    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة ' + esc(d.no) + '</title>' +
      '<style>@page{size:A4;margin:14mm}' +
      'body{font-family:"Cairo","Segoe UI",Tahoma,Arial,sans-serif;color:#111;margin:0;font-variant-numeric:tabular-nums}' +
      '.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0F766E;padding-bottom:10px}' +
      '.shop{font-size:20pt;font-weight:700;margin:0;color:#0F766E;line-height:1.3}' +
      '.phone{font-size:10.5pt;color:#5B6B67;margin:2px 0 0}' +
      '.meta{text-align:left;font-size:14px;color:#111;line-height:1.7}' +
      '.meta b{font-size:14px;font-weight:700}' +
      'table{width:100%;border-collapse:collapse;margin-top:14px;font-size:11.5pt}' +
      'th,td{border:1px solid #E5E0D8;padding:7px 10px;text-align:right}' +
      'th{background:#EEF6F5;color:#134E4A;font-size:11pt;font-weight:700}' +
      '.c{text-align:center}.tot{font-weight:700}.sm{color:#5B6B67;font-size:9.5pt}' +
      '.sum{width:300px;margin:14px 0 0 auto;font-size:11.5pt}' +
      '.sum .line{display:flex;justify-content:space-between;padding:5px 2px;border-bottom:1px solid #EEE9E2}' +
      '.sum .grand{border:1.5px solid #0F766E;border-radius:6px;padding:9px 12px;margin-top:8px;display:flex;justify-content:space-between;font-size:16pt;font-weight:700;color:#0F766E}' +
      '.foot{margin-top:22px;border-top:1px solid #EEE9E2;padding-top:9px;display:flex;justify-content:space-between;font-size:10.5pt;color:#5B6B67}' +
      '</style></head><body>' +
      '<div class="hd"><div><p class="shop">' + esc(shop) + '</p>' + (phone ? '<p class="phone">تليفون: ' + esc(phone) + '</p>' : '') + '</div>' +
      '<div class="meta">فاتورة رقم <b>' + esc(d.no) + '</b><br>' + esc(dateLong) +
      (d.customer ? '<br>الزبون: ' + esc(d.customer) : '') + (d.phone ? '<br>' + esc(d.phone) : '') + '</div></div>' +
      '<table><thead><tr><th>الصنف</th><th class="c" style="width:90px">الكمية</th><th class="c" style="width:110px">السعر</th><th class="c" style="width:120px">الإجمالي</th></tr></thead><tbody>' + rowsA4 + '</tbody></table>' +
      '<div class="sum">' +
      '<div class="line"><span>المجموع</span><span>' + money(d.subtotal) + ' ج.م</span></div>' +
      (d.discount ? '<div class="line"><span>خصم</span><span>' + money(-d.discount) + ' ج.م</span></div>' : '') +
      (Array.isArray(d.discounts) ? d.discounts.filter(function (x) { return x && num(x.amount) > 0; }).map(function (x) {
        return '<div class="line"><span>' + esc(x.name) + '</span><span>' + money(-num(x.amount)) + ' ج.م</span></div>';
      }).join('') : '') +
      (num(d.returnedTotal) > 0 ? '<div class="line"><span>مرتجع</span><span>' + money(-num(d.returnedTotal)) + ' ج.م</span></div>' : '') +
      '<div class="grand"><span>الإجمالي</span><span>' + money(d.total) + ' ج.م</span></div>' +
      '<div class="line"><span>طريقة الدفع</span><span>' + esc(d.pay || '') + '</span></div>' +
      (d.paid != null ? '<div class="line"><span>المدفوع</span><span>' + money(d.paid) + ' ج.م</span></div>' +
        '<div class="line" style="border-bottom:0"><span>الباقي</span><span>' + money(Math.max(0, num(d.total) - num(d.paid))) + ' ج.م</span></div>' : '') +
      '</div>' +
      '<div class="foot"><span>شكرًا لتعاملكم معنا</span><span>' + esc(shop) + '</span></div></body></html>';
  }

  global.AHMED_PRINT = { invoiceHtml: invoiceHtml, pdfName: pdfName };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= images.js ================= */
/* صور المنتجات — تصغير تلقائي وحفظ مع البيانات.
   الصورة بتتحفظ في مفتاح لوحدها (ahmed.img.<id>) عشان قايمة المنتجات تفضل خفيفة،
   وبتدخل النسخة الاحتياطية والاسترجاع تلقائي لأنها في نفس المخزن. */
(function (global) {
  'use strict';

  var MAX_SIDE = 800;      /* أقصى عرض أو طول */
  var MAX_BYTES = 80000;   /* الهدف تحت ٨٠ كيلو */
  var QUALITY = 0.82;

  var get = function () { return null; };
  var save = function () { return Promise.resolve(); };

  /* ===== رسام الصور =====
     الويندوز بيرسم بـ canvas جوه كروم. أندرويد بيسجل رسّام بتاعه بنفس الشكل:
     resize(bmp, w, h, quality) -> dataURL. ولو مفيش رسّام، الدالة بترجّع '' بهدوء
     بدل ما ترمي استثناء. */
  var resizer = null;
  function setResizer(fn) { resizer = typeof fn === 'function' ? fn : null; }
  function hasResizer() { return !!resizer; }
  function canvasResizer(bmp, w, h, quality) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    return c.toDataURL('image/jpeg', quality);
  }

  function init(io) {
    if (!io) return;
    if (typeof io.get === 'function') get = io.get;
    if (typeof io.save === 'function') save = io.save;
  }

  function keyFor(pid) { return 'ahmed.img.' + pid; }

  /* بيصغّر أي صورة (ملف/لصق/سحب) ويرجّع data URL بحجم معقول */
  function fromBlob(blob) {
    if (!blob) return Promise.resolve('');
    if (typeof createImageBitmap !== 'function') {
      /* منصة مفيهاش decode للصور في الطبقة دي — لازم تسجل رسّام أو تستخدم put() مباشرة */
      return Promise.resolve('');
    }
    return createImageBitmap(blob).then(function (bmp) {
      var w = bmp.width, h = bmp.height;
      if (!w || !h) return '';
      var scale = Math.min(1, MAX_SIDE / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));
      var draw = resizer || (typeof document !== 'undefined' ? canvasResizer : null);
      if (!draw) return '';
      var q = QUALITY;
      var url = draw(bmp, cw, ch, q) || '';
      if (bmp.close) { try { bmp.close(); } catch (e) {} }
      /* data URL أطول من البايتات بحوالي التلت — بننزل الجودة لحد ما يدخل تحت الهدف */
      while (url.length > MAX_BYTES * 1.37 && q > 0.3) {
        q = Math.round((q - 0.1) * 100) / 100;
        url = draw(bmp, cw, ch, q) || url;
      }
      return url;
    }).catch(function () { return ''; });
  }

  function fromFile(file) { return fromBlob(file); }

  /* بيحفظ صورة منتج (data URL) — لو فاضي بيشيلها */
  function put(pid, dataUrl) {
    if (!pid) return Promise.resolve({ ok: false });
    if (!dataUrl) return remove(pid);
    return save(keyFor(pid), dataUrl).then(function () {
      return { ok: true, bytes: dataUrl.length, key: keyFor(pid) };
    });
  }

  function remove(pid) {
    return save(keyFor(pid), '').then(function () { return { ok: true, removed: true }; });
  }

  function src(pid) {
    if (!pid) return '';
    var v = get(keyFor(pid));
    return typeof v === 'string' ? v : '';
  }

  function sizeOf(pid) {
    var v = src(pid);
    return v ? v.length : 0;
  }

  global.AHMED_IMAGES = {
    init: init, fromBlob: fromBlob, fromFile: fromFile,
    put: put, remove: remove, src: src, sizeOf: sizeOf,
    keyFor: keyFor, MAX_SIDE: MAX_SIDE, MAX_BYTES: MAX_BYTES,
    setResizer: setResizer, hasResizer: hasResizer
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= barcode.js ================= */
/* ============================================================
   باركود Code128 + SVG — ملف مستقل، دوال نقية (من غير شاشة ولا تخزين).
   بيتحمّل قبل v2.js، وبيسلّم الدوال على window.AHMED_BARCODE.
   ============================================================ */
(function (global) {
  'use strict';
  var C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 ' +
    '112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 ' +
    '321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
    '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 ' +
    '311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 ' +
    '141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 ' +
    '121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 ' +
    '114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').trim().split(' ');

  function code128(code) {
    var text = String(code || '').replace(/[^\x20-\x7e]/g, '');
    if (!text) text = '000000';
    var values = [104]; /* START B */
    for (var i = 0; i < text.length; i++) values.push(text.charCodeAt(i) - 32);
    var sum = values[0];
    for (var j = 1; j < values.length; j++) sum += values[j] * j;
    values.push(sum % 103);
    values.push(106); /* STOP */
    var bits = '';
    values.forEach(function (v) {
      var pat = C128[v] || C128[0];
      for (var k = 0; k < pat.length; k++) {
        var w = Number(pat[k]);
        bits += (k % 2 === 0 ? '1' : '0').repeat(w);
      }
    });
    return bits;
  }

  function barcodeSvg(code, height, width) {
    var bits = code128(code);
    var w = width || 1.4;
    var h = height || 34;
    var x = 0, rects = '';
    for (var i = 0; i < bits.length; i++) {
      if (bits[i] === '1') {
        var run = 1;
        while (i + run < bits.length && bits[i + run] === '1') run++;
        rects += '<rect x="' + (x * w).toFixed(2) + '" y="0" width="' + (run * w).toFixed(2) + '" height="' + h + '"/>';
        x += run;
        i += run - 1;
      } else {
        x += 1;
      }
    }
    return '<svg class="bc" viewBox="0 0 ' + (x * w).toFixed(2) + ' ' + h + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="#000">' + rects + '</g></svg>';
  }

  global.AHMED_BARCODE = { code128: code128, barcodeSvg: barcodeSvg };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= branding.js ================= */
/* ============================================================
   ملف الهوية الوحيد — عدّل هنا وبس.
   مفيش أي اسم محل أو اسم برنامج أو لون أو شعار مثبت في الكود:
   عنوان النافذة، شاشة القفل، عنوان اللانشر، كروت اللانشر،
   اسم المحل الافتراضي في الفاتورة، رقم النسخة والتاريخ —
   كلهم بيقروا من الملف ده.

   للبيع باسم تاني: غيّر productName و appName هنا، وغيّر اسم
   الباكدج/المثبت وقت البناء بسكربت scripts/brand_build.py.
   ============================================================ */
(function (root, factory) {
  var B = factory();
  if (typeof module === 'object' && module.exports) module.exports = B;
  else root.AHMED_BRAND = B;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return {
    /* الاسم اللي البرنامج بيتباع بيه */
    productName: 'ميزان',
    /* الاسم اللي بيظهر في النافذة والقفل واللانشر (نسخة صاحب المحل) */
    appName: 'ريجينا للأحذية',
    /* اسم مساحة الشغل التانية */
    doorName: 'Door',
    /* اسم المحل الافتراضي في الفاتورة والتقارير — بيتغير من الإعدادات ويفضل محفوظ */
    shopName: 'ريجينا للأحذية',
    /* رابط المتجر الأونلاين (كارت اللانشر التاني) */
    storeUrl: 'https://ahmed-mahalli.github.io/regina/',
    /* الشعار: مسار صورة أو data URI. فاضي = أول حرف من اسم المحل */
    logo: '',
    /* اللون الأساسي للبرنامج */
    primary: '#0B6B4F',
    /* أسماء البناء (لازم ASCII — سكربتات ويندوز ممنوع فيها عربي) */
    packageName: 'ahmed-app',
    packageTitle: 'Ahmed app',
    installerBase: 'Ahmed-app-Setup',
    /* رقم النسخة والتاريخ — بيتغيروا مع كل بناء */
    version: '14.0.0',
    buildLabel: '١٤٫٠ · build14',
    buildDate: '14 ديسمبر 2026'
  };
});
