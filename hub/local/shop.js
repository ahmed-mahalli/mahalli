/* وش المحل على أندرويد — فوق القلب المشترك (core.js / store.js / ops.js).
   كل الحسابات من القلب. الملف ده بيرسم شاشات ويبعت أوامر للتخزين، وبس.
   بيتحمّل جوه تاب «محلّي» في Door، على نفس أصل الموقع، فبيقرا نفس بيانات المحل. */
(function () {
  'use strict';

  var C = window.AHMED_CORE, S = window.AHMED_STORE, OPS = window.AHMED_OPS;
  if (!C || !S || !OPS) { document.getElementById('view').innerHTML = '<p class="empty">القلب ما اتحمّلش.</p>'; return; }

  var K = {
    products: 'products.v1', sales: 'sales.v1', purchases: 'purchases.v1',
    expenses: 'expenses.v1', invoices: 'ahmed.invoices.v1', suppliers: 'ahmed.suppliers.v1',
    seq: 'ahmed.invoice.seq.v1', shop: 'ahmed.shop.v1'
  };
  var VER = '3.0.0';
  /* الموبايل للمتابعة بس: البيع والتحصيل من برنامج الكمبيوتر لحد ما نعمل مزامنة.
     عشان يتفتح: خليها false (والشاشة جاهزة للكتابة كاملة). */
  var READ_ONLY = true;
  var PAYS = ['كاش', 'إنستاباي', 'محفظة موبايل', 'آجل'];
  var LOW = 3; /* أقل من كده = تنبيه نقص */

  var db = {}, ready = false;
  var screen = (function () {
    var q = String(location.search || '') + ' ' + String(location.hash || '');
    var m = q.match(/screen=(home|sale|invoices|stock|reports)/);
    return m ? m[1] : 'home';
  })();
  var cart = [], cartDisc = '', cartPay = 'كاش', cartCustomer = '', cartPhone = '', cartPaid = '';
  var saleQ = '', stockQ = '', invFilter = 'all', lastSaved = null;
  var repMonth = C.todayIso().slice(0, 7);

  /* ================= بيانات ================= */
  function arr(k) { var v = db[k]; return Array.isArray(v) ? v : []; }
  function products() { return arr(K.products); }
  function sales() { return arr(K.sales); }
  function invoices() { return arr(K.invoices); }
  function byId() {
    var m = {};
    products().forEach(function (p) { if (p && p.id) m[p.id] = p; });
    return m;
  }
  function shop() {
    var s = db[K.shop];
    return (s && typeof s === 'object') ? s : { name: 'ريجينا للأحذية', phone: '' };
  }
  function money(n) { return C.money(n); }
  /* عدد + المعدود بالعربي الصح: «فاتورتين» مش «2 فاتورتين» */
  function countTxt(n, one, two, few, many) {
    var v = C.num(n);
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return v + ' ' + few;
    return v + ' ' + many;
  }
  function priceOf(p) { return C.num(p && (p.price != null ? p.price : p.sell)); }
  function costOf(p) { return C.num(p && (p.cost != null ? p.cost : p.buy)); }
  function stockOf(p) { return C.num(p && (p.stock != null ? p.stock : p.qty)); }
  function bcOf(p) { return String((p && (p.bc || p.barcode)) || ''); }
  /* مصاريف المحل: بنوحّد الشكل القديم (amount/amt/value) قبل ما نسلّمه للقلب */
  function expRows() {
    return arr(K.expenses).map(function (r) {
      var a = r && (r.amount != null ? r.amount : (r.amt != null ? r.amt : r.value));
      return { id: r && r.id, d: (r && r.d) || '', cat: (r && r.cat) || 'أخرى', amount: C.num(a), note: (r && (r.note || r.n)) || '' };
    });
  }
  function curStock(p) {
    return C.stockOfProduct(p, arr(K.purchases), sales());
  }
  function write(key, value) {
    db[key] = value;
    return S.save(key, value);
  }

  /* ================= أدوات واجهة ================= */
  var view = document.getElementById('view');
  var titleEl = document.getElementById('screenTitle');
  var kickerEl = document.getElementById('shopKicker');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var TITLES = { home: 'الرئيسية', sale: 'بيع جديد', invoices: 'الفواتير', stock: 'المخزون', reports: 'التقارير' };

  function esc(s) { return C.esc(s); }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }
  function go(name) {
    if (READ_ONLY && name === 'sale') name = 'home';
    screen = name;
    render();
    window.scrollTo(0, 0);
  }

  /* ================= الشاشات ================= */
  function render() {
    kickerEl.textContent = shop().name || 'المحل';
    titleEl.textContent = TITLES[screen] || 'المحل';
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      if (READ_ONLY && b.getAttribute('data-screen') === 'sale') { b.hidden = true; return; }
      if (b.getAttribute('data-screen') === screen) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    var navEl = document.querySelector('.nav');
    if (navEl) navEl.style.gridTemplateColumns = READ_ONLY ? 'repeat(4,1fr)' : 'repeat(5,1fr)';
    if (!ready) { view.innerHTML = '<p class="empty">بفتح بيانات المحل…</p>'; return; }
    if (screen === 'home') view.innerHTML = homeHtml();
    else if (screen === 'sale') view.innerHTML = saleHtml();
    else if (screen === 'invoices') view.innerHTML = invoicesHtml();
    else if (screen === 'stock') view.innerHTML = stockHtml();
    else view.innerHTML = reportsHtml();
  }

  /* ---------- الرئيسية ---------- */
  function homeHtml() {
    var today = C.todayIso();
    var byIdM = byId();
    var t = C.soldRows(sales(), byIdM, today, today);
    var mr = C.monthRange(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1);
    var shopExp = C.splitShopExpenses(expRows()).shop;
    var expM = C.sumField(shopExp, mr.from, mr.to, 'amount');
    var invToday = invoices().filter(function (v) { return C.dayOf(v) === today && v.status !== 'canceled'; }).length;
    var due = invoices().filter(function (v) { return v.status !== 'canceled' && C.num(v.rest) > 0; });
    var dueTotal = due.reduce(function (a, v) { return a + C.num(v.rest); }, 0);
    var st = C.stockMap(products(), arr(K.purchases), sales());
    var low = products().filter(function (p) { return C.num(st[p.id]) <= LOW; });

    var html = '';
    html += '<div class="stats">' +
      '<div class="stat hero"><p class="stat-k">مبيعات النهاردة</p><p class="stat-v">' + money(t.revenue) + ' <small>ج</small></p>' +
      '<p class="stat-k">' + C.num(t.items) + ' حركة · ' + countTxt(invToday, 'فاتورة واحدة', 'فاتورتين', 'فواتير', 'فاتورة') + '</p></div>' +
      '<div class="stat"><p class="stat-k">ربح النهاردة</p><p class="stat-v ' + (t.profit < 0 ? 'neg' : 'pos') + '">' + money(t.profit) + ' <small>ج</small></p></div>' +
      '<div class="stat"><p class="stat-k">مصاريف الشهر</p><p class="stat-v">' + money(expM.total) + ' <small>ج</small></p></div>' +
      '</div>';

    if (READ_ONLY) {
      html += '<div class="alert"><span class="alert-ico">&#9432;</span><div>الموبايل <b>للمتابعة بس</b> — البيع والمصروفات بتتسجل من برنامج الكمبيوتر، وأرقامك هنا بتتحدّث لما تسترجع نسخة.</div></div>';
    } else {
      html += '<div class="btn-row">' +
        '<button class="btn btn-primary" data-act="go-sale">بيع جديد</button>' +
        '<button class="btn" data-act="new-expense">مصروف</button>' +
        '</div>';
    }

    if (low.length) {
      html += '<div class="alert warn"><span class="alert-ico">!</span><div><b>' + countTxt(low.length, 'صنف واحد', 'صنفين', 'أصناف', 'صنف') + '</b> مخزونهم ' + LOW + ' أو أقل — ' +
        esc(low.slice(0, 3).map(function (p) { return p.name; }).join('، ')) + (low.length > 3 ? ' وغيرهم' : '') +
        '</div></div>';
    }
    if (due.length) {
      html += '<div class="alert bad"><span class="alert-ico">&#9679;</span><div><b>' + money(dueTotal) + ' ج</b> آجل مستحق على ' + due.length + ' فاتورة</div></div>';
    }

    var last = invoices().slice().sort(function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')) || C.num(b.no) - C.num(a.no); }).slice(0, 4);
    html += '<section class="card"><div class="sec-h"><p class="sec-t">آخر الفواتير</p><button class="chip" data-act="go-invoices">الكل</button></div>';
    if (!last.length) html += '<p class="empty">مفيش فواتير لسه. ابدأ من «بيع جديد».</p>';
    else {
      html += '<div class="rows">' + last.map(function (v) {
        return '<button class="row" data-act="open-invoice" data-id="' + esc(v.id) + '">' +
          '<div class="row-main"><p class="row-t">فاتورة ' + esc(v.no) + (v.customer ? ' · ' + esc(v.customer) : '') + '</p>' +
          '<p class="row-s">' + esc(C.fmtDateLong(v.d)) + ' · ' + esc(v.pay || '') + '</p></div>' +
          '<div class="row-v">' + money(v.total) + ' ج' + (C.num(v.rest) > 0 ? ' <span class="badge bad">آجل</span>' : '') + '</div>' +
          '</button>';
      }).join('') + '</div>';
    }
    html += '</section>';
    return html;
  }

  /* ---------- بيع ---------- */
  function searchProducts(q) {
    var s = String(q || '').trim().toLowerCase();
    if (!s) return [];
    var st = C.stockMap(products(), arr(K.purchases), sales());
    return products().filter(function (p) {
      var hay = (String(p.name || '') + ' ' + String(p.size || '') + ' ' + String(p.color || '') + ' ' + bcOf(p)).toLowerCase();
      return hay.indexOf(s) >= 0;
    }).map(function (p) { return { p: p, st: C.num(st[p.id]) }; }).slice(0, 8);
  }
  function cartTotal() {
    var sub = cart.reduce(function (a, l) { return a + C.lineNet(l); }, 0);
    var disc = Math.min(Math.max(0, C.num(cartDisc)), sub);
    return { sub: C.round2(sub), disc: C.round2(disc), total: C.round2(sub - disc) };
  }
  function saleHtml() {
    var res = searchProducts(saleQ);
    var html = '';
    if (lastSaved) {
      html += '<div class="alert" style="background:color-mix(in srgb,var(--ds-teal) 10%,var(--ds-raised));border-color:color-mix(in srgb,var(--ds-teal) 35%,var(--ds-hairline))">' +
        '<span class="alert-ico">✓</span><div><b>فاتورة ' + esc(lastSaved.no) + ' اتحفظت</b> · ' + money(lastSaved.total) + ' ج' +
        (C.num(lastSaved.rest) > 0 ? ' · باقي ' + money(lastSaved.rest) + ' ج' : '') + '</div></div>';
    }
    html += '<div class="card"><div class="search">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>' +
      '<input class="inp" id="saleQ" inputmode="search" placeholder="اسم الصنف أو الباركود" value="' + esc(saleQ) + '">' +
      '</div>';
    if (saleQ.trim()) {
      if (!res.length) html += '<p class="empty">مفيش صنف بالاسم ده. <button class="chip" data-act="new-product">+ ضيف صنف</button></p>';
      else html += '<div class="rows" style="margin-top:10px">' + res.map(function (r) {
        return '<button class="row" data-act="add-line" data-id="' + esc(r.p.id) + '">' +
          '<div class="row-main"><p class="row-t">' + esc(r.p.name) + (r.p.size ? ' · ' + esc(r.p.size) : '') + (r.p.color ? ' · ' + esc(r.p.color) : '') + '</p>' +
          '<p class="row-s">متاح ' + money(r.st) + '</p></div>' +
          '<div class="row-v">' + money(priceOf(r.p)) + ' ج</div></button>';
      }).join('') + '</div>';
    }
    html += '</div>';

    html += '<section class="card"><div class="sec-h"><p class="sec-t">الفاتورة</p><span class="sec-n">' + cart.length + ' بند</span></div>';
    if (!cart.length) html += '<p class="empty">ابحث عن صنف فوق وضيفه للفاتورة.</p>';
    else {
      html += cart.map(function (l, i) {
        return '<div class="cart-line">' +
          '<div><p class="cart-nm">' + esc(l.name) + (l.size ? ' · ' + esc(l.size) : '') + '</p>' +
          '<p class="cart-meta">' + money(l.price) + ' ج للوحدة' + (C.num(l.disc) ? ' · خصم ' + money(l.disc) : '') + '</p></div>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
          '<div class="qty"><button data-act="qty-" data-i="' + i + '">−</button><span>' + C.num(l.qty) + '</span><button data-act="qty+" data-i="' + i + '">+</button></div>' +
          '<button class="icon-btn" data-act="del-line" data-i="' + i + '" aria-label="امسح">✕</button>' +
          '</div></div>';
      }).join('');
      var t = cartTotal();
      html += '<div class="cart-sum">' +
        '<div class="sum-line"><span>المجموع</span><b>' + money(t.sub) + ' ج</b></div>' +
        '<div class="sum-line"><span>خصم الفاتورة</span><b><input class="inp" id="cartDisc" inputmode="decimal" style="width:96px;min-height:38px;text-align:center" value="' + esc(cartDisc) + '" placeholder="0"></b></div>' +
        '<div class="sum-total"><span>الإجمالي</span><span>' + money(t.total) + ' ج</span></div></div>';

      html += '<div style="margin-top:12px"><p class="tiny muted" style="margin-bottom:6px">طريقة الدفع</p><div class="chips">' +
        PAYS.map(function (p) { return '<button class="chip" data-act="pay" data-v="' + esc(p) + '" aria-pressed="' + (cartPay === p) + '">' + esc(p) + '</button>'; }).join('') +
        '</div></div>';

      if (cartPay === 'آجل' || cartCustomer) {
        html += '<div class="grid2" style="margin-top:10px">' +
          '<div class="field"><label>اسم العميل</label><input class="inp" id="cartCustomer" value="' + esc(cartCustomer) + '"></div>' +
          '<div class="field"><label>تليفون</label><input class="inp" id="cartPhone" inputmode="tel" value="' + esc(cartPhone) + '"></div>' +
          '</div>';
      }
      if (cartPay === 'آجل') {
        html += '<div class="field" style="margin-top:10px"><label>دفع كام دلوقتي؟ (الباقي آجل)</label>' +
          '<input class="inp" id="cartPaid" inputmode="decimal" value="' + esc(cartPaid) + '" placeholder="0"></div>';
      }
      html += '<button class="btn btn-primary btn-block" style="margin-top:12px" data-act="save-sale">احفظ الفاتورة · ' + money(t.total) + ' ج</button>';
      html += '<button class="btn btn-block" style="margin-top:8px" data-act="clear-cart">فضّي الفاتورة</button>';
    }
    html += '</section>';
    return html;
  }

  /* ---------- الفواتير ---------- */
  function invoicesHtml() {
    var today = C.todayIso();
    var list = invoices().filter(function (v) {
      if (invFilter === 'today') return C.dayOf(v) === today;
      if (invFilter === 'due') return v.status !== 'canceled' && C.num(v.rest) > 0;
      return true;
    }).sort(function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')) || C.num(b.no) - C.num(a.no); });

    var html = '<div class="chips">' +
      [['all', 'الكل'], ['today', 'النهاردة'], ['due', 'آجل']].map(function (f) {
        return '<button class="chip" data-act="inv-filter" data-v="' + f[0] + '" aria-pressed="' + (invFilter === f[0]) + '">' + f[1] + '</button>';
      }).join('') + '</div>';

    if (!list.length) return html + '<p class="empty">مفيش فواتير هنا.</p>';
    html += '<div class="rows">' + list.slice(0, 120).map(function (v) {
      var canceled = v.status === 'canceled';
      return '<button class="row" data-act="open-invoice" data-id="' + esc(v.id) + '" style="' + (canceled ? 'opacity:.55' : '') + '">' +
        '<div class="row-main"><p class="row-t">فاتورة ' + esc(v.no) + (v.customer ? ' · ' + esc(v.customer) : '') + '</p>' +
        '<p class="row-s">' + esc(C.fmtDateLong(v.d)) + ' · ' + esc(v.pay || '') + (canceled ? ' · ملغاة' : '') + '</p></div>' +
        '<div class="row-v">' + money(v.total) + ' ج' +
        (C.num(v.rest) > 0 && !canceled ? '<br><span class="badge bad">باقي ' + money(v.rest) + '</span>' : '') +
        '</div></button>';
    }).join('') + '</div>';
    return html;
  }

  /* ---------- المخزون ---------- */
  function stockHtml() {
    var st = C.stockMap(products(), arr(K.purchases), sales());
    var q = stockQ.trim().toLowerCase();
    var list = products().filter(function (p) {
      if (!q) return true;
      return ((String(p.name || '') + ' ' + String(p.size || '') + ' ' + String(p.color || '') + ' ' + bcOf(p)).toLowerCase()).indexOf(q) >= 0;
    }).map(function (p) { return { p: p, st: C.num(st[p.id]) }; })
      .sort(function (a, b) { return a.st - b.st; });

    var lowN = products().filter(function (p) { return C.num(st[p.id]) <= LOW; }).length;
    var value = products().reduce(function (a, p) { return a + Math.max(0, C.num(st[p.id])) * costOf(p); }, 0);

    var html = '<div class="stats"><div class="stat"><p class="stat-k">أصناف</p><p class="stat-v">' + products().length + '</p></div>' +
      '<div class="stat"><p class="stat-k">تحتاج طلب</p><p class="stat-v ' + (lowN ? 'neg' : '') + '">' + lowN + '</p></div>' +
      '<div class="stat" style="grid-column:1/-1"><p class="stat-k">قيمة المخزون بسعر التكلفة</p><p class="stat-v">' + money(value) + ' <small>ج</small></p></div></div>';

    html += '<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>' +
      '<input class="inp" id="stockQ" placeholder="دوّر على صنف" value="' + esc(stockQ) + '"></div>';
    if (!READ_ONLY) html += '<button class="btn btn-primary btn-block" data-act="new-product">+ صنف جديد</button>';

    if (!list.length) return html + '<p class="empty">مفيش أصناف. اضغط «صنف جديد».</p>';
    html += '<div class="rows">' + list.map(function (r) {
      var cls = r.st <= 0 ? 'bad' : (r.st <= LOW ? 'low' : 'ok');
      return '<button class="row" data-act="' + (READ_ONLY ? 'noop' : 'edit-product') + '" data-id="' + esc(r.p.id) + '">' +
        '<div class="row-main"><p class="row-t">' + esc(r.p.name) + (r.p.size ? ' · ' + esc(r.p.size) : '') + '</p>' +
        '<p class="row-s">' + money(priceOf(r.p)) + ' ج · تكلفة ' + money(costOf(r.p)) + ' ج' + (bcOf(r.p) ? ' · ' + esc(bcOf(r.p)) : '') + '</p></div>' +
        '<span class="badge ' + cls + '">' + money(r.st) + '</span></button>';
    }).join('') + '</div>';
    return html;
  }

  /* ---------- التقارير ---------- */
  function monthShift(m, delta) {
    var y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7)) - 1 + delta;
    var d = new Date(y, mo, 1);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
  }
  function reportsHtml() {
    var y = Number(repMonth.slice(0, 4)), m0 = Number(repMonth.slice(5, 7)) - 1;
    var r = C.monthRange(y, m0);
    var byIdM = byId();
    var sold = C.soldRows(sales(), byIdM, r.from, r.to);
    var exp = C.splitShopExpenses(expRows()).shop;
    var expM = C.sumField(exp, r.from, r.to, 'amount');
    var net = C.round2(sold.profit - expM.total);
    var ms = OPS.monthSummary(repMonth);
    var top = C.topProducts(sales(), byIdM, r.from, r.to, 5);
    var st = C.stockMap(products(), arr(K.purchases), sales());
    var lowList = products().filter(function (p) { return C.num(st[p.id]) <= LOW; }).slice(0, 6);

    var html = '<div class="card card-tight"><div class="split" style="align-items:center">' +
      '<button class="chip" data-act="rep-prev" aria-label="الشهر السابق">›</button>' +
      '<b>' + C.MONTHS_AR[m0] + ' ' + y + '</b>' +
      '<button class="chip" data-act="rep-next" aria-label="الشهر التالي">‹</button></div></div>';

    html += '<div class="stats">' +
      '<div class="stat hero"><p class="stat-k">صافي الشهر</p><p class="stat-v">' + money(net) + ' <small>ج</small></p>' +
      '<p class="stat-k">' + countTxt(ms.invoices, 'فاتورة واحدة', 'فاتورتين', 'فواتير', 'فاتورة') + ' · ' + countTxt(sold.qty, 'وحدة', 'وحدتين', 'وحدات', 'وحدة') + '</p></div>' +
      '<div class="stat"><p class="stat-k">إيراد</p><p class="stat-v">' + money(sold.revenue) + '</p></div>' +
      '<div class="stat"><p class="stat-k">ربح البيع</p><p class="stat-v ' + (sold.profit < 0 ? 'neg' : 'pos') + '">' + money(sold.profit) + '</p></div>' +
      '<div class="stat"><p class="stat-k">تكلفة البضاعة</p><p class="stat-v">' + money(sold.cost) + '</p></div>' +
      '<div class="stat"><p class="stat-k">مصاريف المحل</p><p class="stat-v neg">' + money(expM.total) + '</p></div>' +
      '</div>';

    html += '<section class="card"><div class="sec-h"><p class="sec-t">أحسن ٥ أصناف</p><span class="sec-n">بالإيراد</span></div>';
    if (!top.length) html += '<p class="empty">مفيش مبيعات في الشهر ده.</p>';
    else html += '<div class="rows">' + top.map(function (t, i) {
      return '<div class="row" style="box-shadow:none"><div class="row-main"><p class="row-t">' + (i + 1) + '. ' + esc(t.name) + (t.size ? ' · ' + esc(t.size) : '') + '</p>' +
        '<p class="row-s">' + money(t.qty) + ' وحدة · ربح ' + money(t.profit) + ' ج</p></div>' +
        '<div class="row-v">' + money(t.revenue) + ' ج</div></div>';
    }).join('') + '</div>';
    html += '</section>';

    if (lowList.length) {
      html += '<section class="card"><div class="sec-h"><p class="sec-t">محتاج طلب</p><button class="chip" data-act="go-stock">المخزون</button></div>' +
        '<p class="tiny muted">' + esc(lowList.map(function (p) { return p.name; }).join(' · ')) + '</p></section>';
    }

    /* مصاريف الشهر */
    var expList = exp.filter(function (x) { return C.inRange(x, r.from, r.to); })
      .sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
    html += '<section class="card"><div class="sec-h"><p class="sec-t">مصاريف المحل</p>' +
      (!READ_ONLY ? '<button class="chip" data-act="new-expense">+ مصروف</button>' : '') + '</div>';
    if (!expList.length) html += '<p class="empty">مفيش مصاريف الشهر ده.</p>';
    else html += '<div class="rows">' + expList.map(function (x) {
      return '<div class="row" style="box-shadow:none"><div class="row-main"><p class="row-t">' + esc(x.cat) + '</p>' +
        '<p class="row-s">' + esc(C.fmtDateLong(x.d)) + (x.note ? ' · ' + esc(x.note) : '') + '</p></div>' +
        '<div class="row-v">' + money(x.amount) + ' ج</div>' +
        (READ_ONLY ? '' : '<button class="icon-btn" data-act="del-expense" data-id="' + esc(x.id) + '" aria-label="امسح">✕</button>') + '</div>';
    }).join('') + '</div>';
    html += '</section>';
    return html;
  }

  /* ================= النوافذ ================= */
  var sheetEl = document.getElementById('sheet');
  var sheetPanel = document.getElementById('sheetPanel');
  function openSheet(html) {
    sheetPanel.innerHTML = html;
    sheetEl.hidden = false;
  }
  function closeSheet() { sheetEl.hidden = true; sheetPanel.innerHTML = ''; }

  function invoiceSheet(id) {
    var v = invoices().filter(function (x) { return x.id === id; })[0];
    if (!v) { toast('الفاتورة مش موجودة'); return; }
    var lines = (v.lines || []).map(function (l, i) {
      var left = C.num(l.qty) - C.num(l.returned);
      return '<div class="row" style="box-shadow:none"><div class="row-main"><p class="row-t">' + esc(l.name) + (l.size ? ' · ' + esc(l.size) : '') + '</p>' +
        '<p class="row-s">' + C.num(l.qty) + ' × ' + money(l.price) + ' ج' + (C.num(l.returned) ? ' · رجع ' + C.num(l.returned) : '') + '</p></div>' +
        '<div class="row-v">' + money(C.lineNet(l)) + ' ج</div>' +
        (!READ_ONLY && v.status !== 'canceled' && left > 0 ? '<button class="chip" data-act="return-line" data-id="' + esc(v.id) + '" data-i="' + i + '">ترجيع</button>' : '') +
        '</div>';
    }).join('');
    var html = '<div class="sheet-h"><p class="sheet-t">فاتورة ' + esc(v.no) + '</p><button class="chip" data-act="close-sheet">إغلاق</button></div>';
    html += '<div class="card">' +
      '<div class="split tiny muted"><span>' + esc(C.fmtDateLong(v.d)) + '</span><span>' + esc(v.pay || '') + '</span></div>' +
      (v.customer ? '<p class="tiny" style="margin-top:4px">العميل: ' + esc(v.customer) + (v.phone ? ' · ' + esc(v.phone) : '') + '</p>' : '') +
      '<div class="hr" style="margin:10px 0"></div>' + (lines || '<p class="empty">مفيش بنود</p>') +
      '<div class="cart-sum"><div class="sum-line"><span>المجموع</span><b>' + money(v.subtotal) + ' ج</b></div>' +
      (C.num(v.discountTotal) || C.num(v.discount) ? '<div class="sum-line"><span>خصم</span><b>−' + money(C.num(v.discountTotal) || C.num(v.discount)) + ' ج</b></div>' : '') +
      (C.num(v.returnedTotal) ? '<div class="sum-line"><span>مرتجع</span><b>−' + money(v.returnedTotal) + ' ج</b></div>' : '') +
      '<div class="sum-total"><span>الإجمالي</span><span>' + money(v.total) + ' ج</span></div>' +
      '<div class="sum-line"><span>مدفوع</span><b>' + money(v.paid) + ' ج</b></div>' +
      (C.num(v.rest) > 0 ? '<div class="sum-line"><span>باقي على العميل</span><b class="neg">' + money(v.rest) + ' ج</b></div>' : '') +
      '</div></div>';
    if (v.status === 'canceled') html += '<p class="empty">الفاتورة دي ملغاة.</p>';
    else if (!READ_ONLY) html += '<button class="btn btn-danger btn-block" data-act="cancel-invoice" data-id="' + esc(v.id) + '">إلغاء الفاتورة (مرتجع كامل)</button>';
    openSheet(html);
  }

  function returnSheet(id, i) {
    var v = invoices().filter(function (x) { return x.id === id; })[0];
    if (!v) return;
    var l = (v.lines || [])[i];
    if (!l) return;
    var left = C.num(l.qty) - C.num(l.returned);
    openSheet('<div class="sheet-h"><p class="sheet-t">ترجيع · ' + esc(l.name) + '</p><button class="chip" data-act="close-sheet">إلغاء</button></div>' +
      '<div class="card"><p class="tiny muted">المتبقي في الفاتورة: ' + left + '</p>' +
      '<div class="field" style="margin-top:8px"><label>الكمية الراجعة</label>' +
      '<input class="inp" id="retQty" inputmode="numeric" value="' + left + '"></div></div>' +
      '<button class="btn btn-primary btn-block" data-act="do-return" data-id="' + esc(id) + '" data-i="' + i + '">رجّع</button>');
  }

  function productSheet(id) {
    var p = id ? products().filter(function (x) { return x.id === id; })[0] : null;
    var val = function (k, d) { return p && p[k] != null ? p[k] : (d || ''); };
    openSheet('<div class="sheet-h"><p class="sheet-t">' + (p ? 'تعديل صنف' : 'صنف جديد') + '</p><button class="chip" data-act="close-sheet">إلغاء</button></div>' +
      '<div class="card"><div class="grid2">' +
      '<div class="field" style="grid-column:1/-1"><label>الاسم</label><input class="inp" id="pName" value="' + esc(val('name')) + '"></div>' +
      '<div class="field"><label>المقاس</label><input class="inp" id="pSize" value="' + esc(val('size')) + '"></div>' +
      '<div class="field"><label>اللون</label><input class="inp" id="pColor" value="' + esc(val('color')) + '"></div>' +
      '<div class="field"><label>سعر البيع</label><input class="inp" id="pPrice" inputmode="decimal" value="' + esc(val('price')) + '"></div>' +
      '<div class="field"><label>سعر التكلفة</label><input class="inp" id="pCost" inputmode="decimal" value="' + esc(val('cost')) + '"></div>' +
      '<div class="field"><label>المخزون الحالي</label><input class="inp" id="pStock" inputmode="numeric" value="' + esc(p ? curStock(p) : '') + '"></div>' +
      '<div class="field"><label>باركود</label><input class="inp" id="pBc" value="' + esc(bcOf(p)) + '"></div>' +
      '<div class="field" style="grid-column:1/-1"><label>التصنيف</label><input class="inp" id="pCat" value="' + esc(val('cat')) + '"></div>' +
      '</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="save-product" data-id="' + esc(id || '') + '">حفظ</button>' +
      (p ? '<button class="btn btn-danger btn-block" data-act="del-product" data-id="' + esc(id) + '">امسح الصنف</button>' : ''));
  }

  function expenseSheet() {
    openSheet('<div class="sheet-h"><p class="sheet-t">مصروف جديد</p><button class="chip" data-act="close-sheet">إلغاء</button></div>' +
      '<div class="card"><div class="field"><label>النوع</label><div class="chips" id="expCats">' +
      C.SHOP_CATS.map(function (c, i) { return '<button class="chip" data-act="exp-cat" data-v="' + esc(c) + '" aria-pressed="' + (i === 0) + '">' + esc(c) + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="grid2" style="margin-top:10px">' +
      '<div class="field"><label>المبلغ</label><input class="inp" id="expAmt" inputmode="decimal" placeholder="0"></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp" id="expDate" type="date" value="' + C.todayIso() + '"></div>' +
      '<div class="field" style="grid-column:1/-1"><label>ملاحظة</label><input class="inp" id="expNote" placeholder="اختياري"></div>' +
      '</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="save-expense">احفظ المصروف</button>');
  }

  function settingsSheet() {
    var s = shop();
    openSheet('<div class="sheet-h"><p class="sheet-t">إعدادات المحل</p><button class="chip" data-act="close-sheet">إغلاق</button></div>' +
      '<div class="card"><div class="field"><label>اسم المحل</label><input class="inp" id="setName" value="' + esc(s.name || '') + '"></div>' +
      '<div class="field" style="margin-top:10px"><label>تليفون المحل</label><input class="inp" id="setPhone" inputmode="tel" value="' + esc(s.phone || '') + '"></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="save-shop">حفظ</button></div>' +
      '<div class="card"><p class="sec-t" style="margin-bottom:8px">النسخة الاحتياطية</p>' +
      '<p class="tiny muted">كل بيانات المحل بتتخزن على الجهاز ده. نزّل نسخة واحفظها بره.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn" data-act="backup">نزّل نسخة</button>' +
      '<button class="btn" data-act="restore-btn">استرجع نسخة</button></div>' +
      '<input type="file" id="restoreFile" accept=".json,application/json" hidden>' +
      '<p class="tiny muted" style="margin-top:10px">النسخة بتشتغل مع برنامج الكمبيوتر كمان — نفس الشكل.</p></div>' +
      '<div class="card"><p class="sec-t">عن التطبيق</p><p class="tiny muted">وش المحل جوه Door — إصدار ' + VER + ' · نفس قلب برنامج الكمبيوتر.</p>' +
      '<a class="btn btn-block" style="margin-top:10px;text-decoration:none" href="./classic.html" target="_blank" rel="noreferrer">افتح الشاشة القديمة</a></div>');
  }

  /* ================= أفعال ================= */
  function saveSale() {
    if (!cart.length) { toast('الفاتورة فاضية'); return; }
    var no = C.num(db[K.seq]) + 1;
    var t = cartTotal();
    var lines = cart.map(function (l) {
      return { pid: l.pid, name: l.name, size: l.size, color: l.color, qty: l.qty, price: l.price, cost: l.cost, disc: C.num(l.disc) };
    });
    var paid = cartPay === 'آجل' ? C.num(cartPaid) : t.total;
    OPS.saveInvoice({
      no: no, date: C.todayIso(), customer: cartCustomer, phone: cartPhone,
      pay: cartPay, discount: t.disc, paid: paid, lines: lines
    }).then(function (res) {
      if (!res || !res.ok) { toast((res && res.error) || 'ما اتحفظتش'); return; }
      cart = []; cartDisc = ''; cartCustomer = ''; cartPhone = ''; cartPaid = ''; cartPay = 'كاش'; saleQ = '';
      lastSaved = { no: res.invoice.no, total: res.invoice.total, rest: res.invoice.rest };
      toast('فاتورة ' + res.invoice.no + ' اتحفظت · ' + money(res.invoice.total) + ' ج');
      render();
    }).catch(function (e) { toast('خطأ: ' + e.message); });
  }

  function saveProduct(id) {
    var name = (document.getElementById('pName').value || '').trim();
    if (!name) { toast('اكتب اسم الصنف'); return; }
    var list = products().slice();
    var p = id ? list.filter(function (x) { return x.id === id; })[0] : null;
    var rec = p || { id: C.genId() };
    rec.name = name;
    rec.size = (document.getElementById('pSize').value || '').trim();
    rec.color = (document.getElementById('pColor').value || '').trim();
    rec.cat = (document.getElementById('pCat').value || '').trim();
    rec.price = C.num(document.getElementById('pPrice').value);
    rec.cost = C.num(document.getElementById('pCost').value);
    var wantStock = C.num(document.getElementById('pStock').value);
    var nowStock = p ? curStock(p) : 0;
    /* الرصيد المخزّن هو الافتتاحي؛ بنحرّكه بفرق اللي اتكتب عشان «الحالي» يطلع صح */
    rec.stock = C.num(p ? p.stock : 0) + (wantStock - nowStock);
    rec.bc = (document.getElementById('pBc').value || '').trim();
    if (!p) list.push(rec);
    write(K.products, list).then(function () {
      closeSheet();
      toast(p ? 'الصنف اتعدّل' : 'الصنف اتضاف');
      render();
    });
  }

  function saveExpense() {
    var sel = document.querySelector('#expCats .chip[aria-pressed="true"]');
    var cat = sel ? sel.getAttribute('data-v') : 'أخرى';
    var amt = C.num(document.getElementById('expAmt').value);
    if (!(amt > 0)) { toast('اكتب مبلغ'); return; }
    var list = arr(K.expenses).slice();
    list.push({ id: C.genId(), d: document.getElementById('expDate').value || C.todayIso(), cat: C.shopCat(cat), amount: amt, note: (document.getElementById('expNote').value || '').trim() });
    write(K.expenses, list).then(function () { closeSheet(); toast('المصروف اتسجل'); render(); });
  }

  function backup() {
    var payload = {
      app: 'mahalli', kind: 'backup', version: 2, at: new Date().toISOString(),
      mahalliLocalStorage: {},
      indexedDB: { 'mahalli-store': { kv: db } }
    };
    var txt = JSON.stringify(payload, null, 2);
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    var name = 'mahal-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + '.json';
    try {
      if (window.Android && window.Android.saveBackup) {
        var r = String(window.Android.saveBackup(name, txt) || '');
        if (r.indexOf('ok') === 0) { toast('النسخة اتحفظت في التنزيلات'); return; }
      }
    } catch (e) {}
    var url = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('النسخة اتنزّلت');
  }

  function restore(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var data;
      try { data = JSON.parse(String(fr.result)); } catch (e) { toast('الملف مش نسخة صالحة'); return; }
      var kv = (data && data.indexedDB && data.indexedDB['mahalli-store'] && data.indexedDB['mahalli-store'].kv) || (data && data.kv) || null;
      if (!kv || typeof kv !== 'object') { toast('الملف مش نسخة صالحة'); return; }
      var keys = Object.keys(kv);
      Promise.all(keys.map(function (k) { return S.save(k, kv[k]); })).then(function () {
        keys.forEach(function (k) { db[k] = kv[k]; });
        closeSheet();
        toast('اتسترجع ' + keys.length + ' مجموعة بيانات');
        render();
      });
    };
    fr.readAsText(file);
  }

  /* ================= أحداث ================= */
  document.addEventListener('click', function (e) {
    var nav = e.target.closest('.nav-btn');
    if (nav) { go(nav.getAttribute('data-screen')); return; }

    var t = e.target.closest('[data-act]');
    if (!t) {
      if (e.target.id === 'btnSettings') { settingsSheet(); return; }
      if (e.target.id === 'sheet' ) { closeSheet(); return; }
      return;
    }
    var act = t.getAttribute('data-act');
    var id = t.getAttribute('data-id');
    var i = Number(t.getAttribute('data-i'));

    if (act === 'close-sheet') { closeSheet(); return; }
    if (act === 'noop') return;
    var WRITES = ['save-sale', 'save-product', 'del-product', 'save-expense', 'del-expense',
      'cancel-invoice', 'do-return', 'add-line', 'qty+', 'qty-', 'del-line', 'new-expense', 'new-product', 'edit-product', 'go-sale'];
    if (READ_ONLY && WRITES.indexOf(act) >= 0) {
      toast('الموبايل للمتابعة بس — البيع والتسجيل من برنامج الكمبيوتر');
      return;
    }
    if (act === 'go-sale') { go('sale'); return; }
    if (act === 'go-invoices') { go('invoices'); return; }
    if (act === 'go-stock') { go('stock'); return; }
    if (act === 'new-expense') { expenseSheet(); return; }
    if (act === 'new-product') { productSheet(''); return; }
    if (act === 'edit-product') { productSheet(id); return; }
    if (act === 'save-product') { saveProduct(id); return; }
    if (act === 'del-product') {
      if (!confirm('تمسح الصنف ده؟')) return;
      write(K.products, products().filter(function (p) { return p.id !== id; })).then(function () { closeSheet(); toast('اتمسح'); render(); });
      return;
    }
    if (act === 'add-line') {
      lastSaved = null;
      var p = products().filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var ex = cart.filter(function (l) { return l.pid === p.id; })[0];
      if (ex) ex.qty = C.num(ex.qty) + 1;
      else cart.push({ pid: p.id, name: p.name, size: p.size || '', color: p.color || '', qty: 1, price: priceOf(p), cost: costOf(p), disc: 0 });
      saleQ = '';
      render();
      return;
    }
    if (act === 'qty+') { cart[i].qty = C.num(cart[i].qty) + 1; render(); return; }
    if (act === 'qty-') {
      cart[i].qty = C.num(cart[i].qty) - 1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      render(); return;
    }
    if (act === 'del-line') { cart.splice(i, 1); render(); return; }
    if (act === 'clear-cart') { cart = []; cartDisc = ''; cartCustomer = ''; cartPhone = ''; cartPaid = ''; render(); return; }
    if (act === 'pay') { cartPay = t.getAttribute('data-v'); render(); return; }
    if (act === 'save-sale') { saveSale(); return; }
    if (act === 'open-invoice') { invoiceSheet(id); return; }
    if (act === 'cancel-invoice') {
      if (!confirm('إلغاء الفاتورة كلها؟ المخزون هيرجع.')) return;
      OPS.cancelInvoice(id).then(function (r) {
        if (!r.ok) { toast(r.error || 'ما اتحفظتش'); return; }
        closeSheet(); toast('الفاتورة اتلغت'); render();
      });
      return;
    }
    if (act === 'return-line') { returnSheet(id, i); return; }
    if (act === 'do-return') {
      var qty = C.num(document.getElementById('retQty').value);
      if (!(qty > 0)) { toast('اكتب كمية'); return; }
      OPS.applyReturn(id, [{ i: i, qty: qty }]).then(function (r) {
        if (!r.ok) { toast(r.error || 'ما اترجعش'); return; }
        closeSheet(); toast('اترجّع ' + money(r.amount) + ' ج'); render();
      });
      return;
    }
    if (act === 'inv-filter') { invFilter = t.getAttribute('data-v'); render(); return; }
    if (act === 'rep-prev') { repMonth = monthShift(repMonth, -1); render(); return; }
    if (act === 'rep-next') { repMonth = monthShift(repMonth, 1); render(); return; }
    if (act === 'exp-cat') {
      document.querySelectorAll('#expCats .chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
      return;
    }
    if (act === 'save-expense') { saveExpense(); return; }
    if (act === 'del-expense') {
      if (!confirm('تمسح المصروف؟')) return;
      write(K.expenses, arr(K.expenses).filter(function (x) { return x.id !== id; })).then(function () { toast('اتمسح'); render(); });
      return;
    }
    if (act === 'save-shop') {
      var s = shop();
      s.name = (document.getElementById('setName').value || '').trim() || 'المحل';
      s.phone = (document.getElementById('setPhone').value || '').trim();
      write(K.shop, s).then(function () { closeSheet(); toast('اتحفظ'); render(); });
      return;
    }
    if (act === 'backup') { backup(); return; }
    if (act === 'restore-btn') { document.getElementById('restoreFile').click(); return; }
  });

  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'saleQ') { saleQ = e.target.value; render(); var q = document.getElementById('saleQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } return; }
    if (id === 'stockQ') { stockQ = e.target.value; render(); var s = document.getElementById('stockQ'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } return; }
    if (id === 'cartDisc') {
      cartDisc = e.target.value; render();
      var cd = document.getElementById('cartDisc');
      if (cd) { cd.focus(); cd.setSelectionRange(cd.value.length, cd.value.length); }
      return;
    }
    if (id === 'cartCustomer') { cartCustomer = e.target.value; return; }
    if (id === 'cartPhone') { cartPhone = e.target.value; return; }
    if (id === 'cartPaid') { cartPaid = e.target.value; return; }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'restoreFile' && e.target.files && e.target.files[0]) restore(e.target.files[0]);
  });

  /* ================= تشغيل ================= */
  /* ?demo=1 — يشتغل على بيانات تجريبية في الذاكرة، من غير ما يلمس بيانات المحل */
  if (String(location.search || '').indexOf('demo=1') >= 0) {
    var D0 = C.todayIso();
    S.setBackend(S.memoryBackend({
      'products.v1': [
        { id: 'd1', name: 'حذاء نسائي', size: '38', color: 'أسود', cat: 'أحذية', price: 450, cost: 300, stock: 6, bc: '6221001' },
        { id: 'd2', name: 'شنطة يد', size: '', color: 'بيج', cat: 'شنط', price: 620, cost: 420, stock: 2, bc: '6221002' },
        { id: 'd3', name: 'حذاء أطفال', size: '31', color: 'أحمر', cat: 'أحذية', price: 260, cost: 165, stock: 12, bc: '6221003' },
        { id: 'd4', name: 'شبشب بيت', size: '40', color: 'رمادي', cat: 'أحذية', price: 120, cost: 70, stock: 0, bc: '6221004' }
      ],
      'sales.v1': [
        { id: 's1', d: D0, pid: 'd1', qty: 1, price: 450, cost: 300 },
        { id: 's2', d: D0, pid: 'd3', qty: 2, price: 260, cost: 165 },
        { id: 's3', d: D0.slice(0, 8) + '05', pid: 'd2', qty: 1, price: 620, cost: 420 }
      ],
      'purchases.v1': [],
      'expenses.v1': [
        { id: 'e1', d: D0, cat: 'كهربا', amount: 340, note: 'فاتورة الشهر' },
        { id: 'e2', d: D0, cat: 'نقل وشحن', amount: 150, note: '' }
      ],
      'ahmed.invoices.v1': [
        { id: 'v1', no: 1, d: D0, customer: '', phone: '', pay: 'كاش', discount: 0, discounts: [], discountTotal: 0, subtotal: 450, total: 450, paid: 450, rest: 0, returnedTotal: 0, lines: [{ pid: 'd1', name: 'حذاء نسائي', size: '38', qty: 1, price: 450, cost: 300, disc: 0 }], saleIds: ['s1'], status: 'ok' },
        { id: 'v2', no: 2, d: D0, customer: 'أم يوسف', phone: '01000000000', pay: 'آجل', discount: 0, discounts: [], discountTotal: 0, subtotal: 520, total: 520, paid: 200, rest: 320, returnedTotal: 0, lines: [{ pid: 'd3', name: 'حذاء أطفال', size: '31', qty: 2, price: 260, cost: 165, disc: 0 }], saleIds: ['s2'], status: 'ok' }
      ],
      'ahmed.invoice.seq.v1': 2,
      'ahmed.shop.v1': { name: 'ريجينا للأحذية', phone: '' }
    }));
  }

  S.loadAll().then(function (all) {
    db = all || {};
    OPS.init({
      get: function (k) { return db[k]; },
      save: function (k, v) { db[k] = v; return S.save(k, v); }
    });
    ready = true;
    /* خطافات معاينة (وضع العرض بس): سلة مليانة أو فاتورة مفتوحة */
    var Q = String(location.search || '');
    if (Q.indexOf('demo=1') >= 0) {
      if (Q.indexOf('cart=1') >= 0) {
        cart = [
          { pid: 'd1', name: 'حذاء نسائي', size: '38', color: 'أسود', qty: 1, price: 450, cost: 300, disc: 0 },
          { pid: 'd3', name: 'حذاء أطفال', size: '31', color: 'أحمر', qty: 2, price: 260, cost: 165, disc: 0 }
        ];
      }
    }
    render();
    if (Q.indexOf('demo=1') >= 0 && Q.indexOf('open=invoice') >= 0) {
      var first = invoices()[0];
      if (first) invoiceSheet(first.id);
    }
    try { parent.postMessage({ type: 'door-shop-ready' }, '*'); } catch (e) {}
  }).catch(function () {
    ready = true;
    /* خطافات معاينة (وضع العرض بس): سلة مليانة أو فاتورة مفتوحة */
    var Q = String(location.search || '');
    if (Q.indexOf('demo=1') >= 0) {
      if (Q.indexOf('cart=1') >= 0) {
        cart = [
          { pid: 'd1', name: 'حذاء نسائي', size: '38', color: 'أسود', qty: 1, price: 450, cost: 300, disc: 0 },
          { pid: 'd3', name: 'حذاء أطفال', size: '31', color: 'أحمر', qty: 2, price: 260, cost: 165, disc: 0 }
        ];
      }
    }
    render();
    if (Q.indexOf('demo=1') >= 0 && Q.indexOf('open=invoice') >= 0) {
      var first = invoices()[0];
      if (first) invoiceSheet(first.id);
    }
  });

  window.DOOR_SHOP = { render: render, go: go, version: VER };
})();
