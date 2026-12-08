(function () {
  var D = window.HUB_DATA;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var state = { tab: 'channels', ch: 'all', st: 'all', ty: 'all' };
  var view = document.getElementById('view');

  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function fmtDate(iso) {
    var p = iso.split('-').map(Number);
    return ar(p[2]) + ' ' + MONTHS[p[1] - 1];
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function linkCard(o) {
    return '<a class="item" href="' + esc(o.href) + '" data-external data-title="' + esc(o.name) + '" target="_blank" rel="noreferrer">' +
      '<span class="item-body"><span class="item-name">' + esc(o.name) + '</span>' +
      '<span class="item-detail">' + esc(o.detail) + '</span></span>' +
      '<span class="item-arrow" aria-hidden="true">↗</span></a>';
  }
  function group(label, note, body, title) {
    var kicker = (label && label !== title) ? '<p class="group-label">' + esc(label) + '</p>' : '';
    return '<section class="group">' +
      kicker +
      (title ? '<h2 class="group-title">' + esc(title) + '</h2>' : '') +
      (note ? '<p class="group-note">' + esc(note) + '</p>' : '') + body + '</section>';
  }

  /* ---------- القنوات ---------- */
  function renderChannels() {
    var yt = D.channels.filter(function (c) { return c.kind === 'يوتيوب'; });
    var tk = D.channels.filter(function (c) { return c.kind === 'تيك توك'; });
    view.innerHTML =
      group('', '', '<div class="list">' + yt.map(linkCard).join('') + '</div>', 'يوتيوب') +
      group('', '', '<div class="list">' + tk.map(linkCard).join('') + '</div>', 'تيك توك');
  }

  /* ---------- التطبيقات ---------- */
  function renderApps() {
    var pages = D.pages || [];
    view.innerHTML =
      group('', '', '<div class="list">' + D.apps.map(linkCard).join('') + '</div>', 'التطبيقات') +
      (pages.length ? group('', '', '<div class="list">' + pages.map(linkCard).join('') + '</div>', 'صفحات بتتابع بيها الشغل') : '');
  }

  /* ---------- الجاي ---------- */
  var STATUS_ORDER = { 'مجدول': 0, 'جاهز': 1, 'متحقق': 2, 'مرشح': 3, 'منشور': 4 };
  var CH_LABEL = { mosques: 'مساجد الله', reels: 'معلومة × دقيقة' };

  function filtered(except) {
    return D.items.filter(function (it) {
      if (except !== 'ch' && state.ch !== 'all' && it.ch !== state.ch) return false;
      if (except !== 'st' && state.st !== 'all' && it.status !== state.st) return false;
      if (except !== 'ty' && state.ty !== 'all' && it.type !== state.ty) return false;
      return true;
    });
  }
  function chips(kind, options) {
    var base = filtered(kind);
    var html = options.map(function (o) {
      var n = o.k === 'all' ? base.length : base.filter(function (it) { return (kind === 'ch' ? it.ch : kind === 'st' ? it.status : it.type) === o.k; }).length;
      var on = (kind === 'ch' ? state.ch : kind === 'st' ? state.st : state.ty) === o.k;
      return '<button class="chip" type="button" data-facet="' + kind + '" data-value="' + esc(o.k) + '" aria-pressed="' + on + '">' + esc(o.l) + '<b>' + ar(n) + '</b></button>';
    }).join('');
    return '<div class="chips">' + html + '</div>';
  }
  function renderUpcoming() {
    var typeCount = {};
    D.items.forEach(function (it) { typeCount[it.type] = (typeCount[it.type] || 0) + 1; });
    var types = Object.keys(typeCount).sort(function (a, b) { return typeCount[b] - typeCount[a]; });
    var statuses = ['مجدول', 'جاهز', 'متحقق', 'مرشح', 'منشور'].filter(function (s) {
      return D.items.some(function (it) { return it.status === s; });
    });

    var rows = filtered(null).slice().sort(function (a, b) {
      var sa = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (sa !== 0) return sa;
      if (a.date && b.date) return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
      if (a.date) return -1;
      if (b.date) return 1;
      return 0;
    });

    var cards = rows.map(function (it) {
      var meta = [it.meta, it.era].filter(Boolean).join(' · ');
      return '<article class="card">' +
        '<div class="card-top"><h3 class="card-title">' + esc(it.title) + '</h3>' +
        (it.date ? '<span class="card-date">' + fmtDate(it.date) + '</span>' : '') + '</div>' +
        (meta ? '<p class="card-meta">' + esc(meta) + '</p>' : '') +
        '<span class="badge" data-status="' + esc(it.status) + '">' + esc(it.status) + '</span>' +
        '</article>';
    }).join('');

    view.innerHTML =
      '<div class="filters">' +
      '<div><p class="filter-label">القناة</p>' + chips('ch', [{ k: 'all', l: 'الكل' }, { k: 'mosques', l: CH_LABEL.mosques }, { k: 'reels', l: CH_LABEL.reels }]) + '</div>' +
      '<div><p class="filter-label">الحالة</p>' + chips('st', [{ k: 'all', l: 'الكل' }].concat(statuses.map(function (s) { return { k: s, l: s }; }))) + '</div>' +
      '<div><p class="filter-label">البلد / النوع</p>' + chips('ty', [{ k: 'all', l: 'الكل' }].concat(types.map(function (t) { return { k: t, l: t }; }))) + '</div>' +
      '</div>' +
      '<p class="group-note">' + ar(rows.length) + ' عنصر · الأقرب أولًا</p>' +
      (rows.length ? '<div class="cards">' + cards + '</div>' : '<p class="empty">مفيش حاجة بالفلتر ده.</p>') +
      '<p class="group-note" style="margin-top:18px">فيه ٧ مواضيع متحققة كمان من ليستة العشرين لسه أسماؤها مش مسجلة عندي، و١١٢ موضوع في الباك لوج لسه محتاجين تحقق.</p>';
  }

  /* ---------- المهام ---------- */
  function taskList(items) {
    return '<ul class="tasks">' + items.map(function (t) {
      return '<li class="task"><span class="task-title">' + esc(t.title) + '</span><span class="task-date">' + esc(t.date) + '</span></li>';
    }).join('') + '</ul>';
  }
  function renderTasks() {
    var open = D.tasksOpen || [], done = D.tasksDone || [];
    if (!open.length && !done.length) {
      view.innerHTML = '<section class="group">' +
        '<h2 class="group-title">المهام</h2>' +
        '<p class="group-note">المهام على جهازك بس — الصفحة دي بتعرض شغلك العام، ومفيش أي مهام محفوظة فيها.</p>' +
        '</section>';
      return;
    }
    view.innerHTML =
      group('', 'اللي لسه مفتوحة، الأقرب ميعادًا الأول.', taskList(open), 'مهام جاية (' + ar(open.length) + ')') +
      group('', 'اللي خلصت، الأحدث الأول.', taskList(done), 'مهام خلصت (' + ar(done.length) + ')');
  }


  /* ---------- الأرشيف ---------- */
  var ARCH_CH = { mosques: 'مساجد الله', reels: 'معلومة × دقيقة', tiktok_reels: 'تيك توك معلومة × دقيقة' };
  var archState = { ch: 'all', ty: 'all', st: 'all' };
  var ARCH_STATUS = ['منشور', 'مجدول'];

  function archBase(except) {
    return (D.archive || []).filter(function (it) {
      if (it.section === 'old') return false;
      if (except !== 'ch' && archState.ch !== 'all' && it.ch !== archState.ch) return false;
      if (except !== 'ty' && archState.ty !== 'all' && it.type !== archState.ty) return false;
      if (except !== 'st' && archState.st !== 'all' && it.status !== archState.st) return false;
      return true;
    });
  }
  function archChips(facet, label, options) {
    var base = archBase(facet);
    var field = facet === 'ty' ? 'type' : facet === 'st' ? 'status' : 'ch';
    var cur = archState[facet];
    var html = options.map(function (o) {
      var n = o.k === 'all' ? base.length : base.filter(function (it) { return it[field] === o.k; }).length;
      return '<button class="chip" type="button" data-afacet="' + facet + '" data-avalue="' + esc(o.k) + '" aria-pressed="' + (cur === o.k) + '">' + esc(o.l) + '<b>' + ar(n) + '</b></button>';
    }).join('');
    return '<div><p class="filter-label">' + esc(label) + '</p><div class="chips">' + html + '</div></div>';
  }
  function archCard(it) {
    var meta = [ARCH_CH[it.ch] || '', it.type].filter(Boolean).join(' · ');
    return '<a class="card arch-card" href="' + esc(it.href) + '" data-external data-title="' + esc(it.title) + '" target="_blank" rel="noreferrer">' +
      '<div class="card-top"><h3 class="card-title">' + esc(it.title) + '</h3>' +
      '<span class="card-date">' + (it.date ? fmtDate(it.date) : 'تاريخ غير معروف') + '</span></div>' +
      '<p class="card-meta">' + esc(meta) + '</p>' +
      '<span class="badge" data-status="' + esc(it.status) + '">' + esc(it.status) + '</span>' +
      (it.note ? '<p class="card-meta">' + esc(it.note) + '</p>' : '') +
      '</a>';
  }
  function renderArchive() {
    var A = D.archive || [];
    var rows = archBase('');
    var old = A.filter(function (it) { return it.section === 'old'; });
    var chOptions = [{ k: 'all', l: 'الكل' }].concat(Object.keys(ARCH_CH).filter(function (k) {
      return A.some(function (it) { return it.ch === k && it.section !== 'old'; });
    }).map(function (k) { return { k: k, l: ARCH_CH[k] }; }));
    var typeOptions = [{ k: 'all', l: 'الكل' }].concat(['حلقة', 'شورت', 'ريل'].filter(function (t) {
      return A.some(function (it) { return it.type === t && it.section !== 'old'; });
    }).map(function (t) { return { k: t, l: t }; }));
    var stOptions = [{ k: 'all', l: 'الكل' }].concat(ARCH_STATUS.map(function (s) { return { k: s, l: s }; }));

    view.innerHTML =
      '<div class="filters">' +
      archChips('ch', 'القناة', chOptions) +
      archChips('ty', 'النوع', typeOptions) +
      archChips('st', 'الحالة', stOptions) +
      '</div>' +
      '<p class="group-note">' + ar(rows.length) + ' عنصر · الأحدث أولًا</p>' +
      (rows.length ? '<div class="cards">' + rows.map(archCard).join('') + '</div>' : '<p class="empty">مفيش حاجة بالفلتر ده.</p>') +
      (old.length && archState.ch === 'all' && archState.ty === 'all' && archState.st === 'all'
        ? '<section class="group"><h2 class="group-title">قديم (' + ar(old.length) + ')</h2>' +
          '<p class="group-note">حلقات قديمة من ٢٠٢٠، مش من شغلنا الحالي.</p>' +
          '<div class="cards">' + old.map(archCard).join('') + '</div></section>'
        : '');
  }


  /* ---------- محلّي ---------- */
  var localPane = document.getElementById('localPane');
  var localFrame = null;
  function ensureLocalFrame() {
    if (localFrame || !localPane) return;
    localFrame = document.createElement('iframe');
    localFrame.id = 'localFrame';
    localFrame.title = 'محلّي';
    localFrame.src = './local/index.html';
    localPane.appendChild(localFrame);
  }
  function openIdb() {
    return new Promise(function (res, rej) {
      var q;
      try { q = indexedDB.open('mahalli-store', 1); } catch (e) { rej(e); return; }
      q.onupgradeneeded = function () { try { if (!q.result.objectStoreNames.contains('kv')) q.result.createObjectStore('kv'); } catch (e) {} };
      q.onerror = function () { rej(q.error); };
      q.onsuccess = function () { res(q.result); };
    });
  }
  function maybeParse(v) {
    if (typeof v !== 'string') return v;
    try { return JSON.parse(v); } catch (e) { return v; }
  }
  function dumpIdb() {
    return openIdb().then(function (db) {
      return new Promise(function (res, rej) {
        var out = {};
        if (!db.objectStoreNames || !db.objectStoreNames.contains('kv')) { res(out); return; }
        var st = db.transaction('kv', 'readonly').objectStore('kv');
        var ks = st.getAllKeys(), vs = st.getAll();
        st.transaction.oncomplete = function () {
          var keys = ks.result || [], vals = vs.result || [];
          for (var i = 0; i < keys.length; i++) out[keys[i]] = maybeParse(vals[i]);
          res(out);
        };
        st.transaction.onerror = function () { rej(st.transaction.error); };
      });
    });
  }
  function dumpLs() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k === 'hub.lock.v1') continue; /* قفل الصفحة ملك الجهاز ده، مش جزء من البيانات */
        out[k] = maybeParse(localStorage.getItem(k));
      }
    } catch (e) {}
    return out;
  }
  function setMsg(t) { var m = document.getElementById('localMsg'); if (m) m.textContent = t; }
  function showBox(txt, apply) {
    var ta = document.getElementById('localIO');
    if (ta) { ta.hidden = false; ta.value = txt; }
    var ap = document.getElementById('localApply');
    if (ap) ap.hidden = !apply;
    var cp = document.getElementById('localCopy');
    if (cp) cp.hidden = !txt;
  }
  function backupPayload() {
    var payload = {
      app: 'mahalli', kind: 'backup', version: 2, at: new Date().toISOString(),
      mahalliLocalStorage: {}, indexedDB: { 'mahalli-store': { kv: {} } }
    };
    return dumpIdb().catch(function () { return {}; }).then(function (idb) {
      payload.mahalliLocalStorage = dumpLs();
      payload.indexedDB['mahalli-store'].kv = idb;
      return payload;
    });
  }
  function backupName() {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'hub-backup-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + '.json';
  }
  function downloadBackup() {
    setMsg('بجهّز ملف النسخة…');
    return backupPayload().then(function (payload) {
      var txt = JSON.stringify(payload, null, 2);
      var name = backupName();
      var keys = Object.keys(payload.mahalliLocalStorage).length;
      if (window.Android && window.Android.saveBackup) {
        var res = '';
        try { res = String(window.Android.saveBackup(name, txt) || ''); } catch (e) { res = 'err:' + e.message; }
        if (res.indexOf('ok') === 0) {
          setMsg('الملف اتحفظ على التليفون: ' + name + ' (' + ar(keys) + ' مفتاح). هتلاقيه في مجلد التنزيلات.');
          return name;
        }
        setMsg('التطبيق حاول يحفظ الملف وما قدرش (' + res + '). بنزّل بالطريقة العادية…');
      }
      try {
        var blob = new Blob([txt], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = name; a.rel = 'noopener';
        document.body.appendChild(a); a.click();
        setTimeout(function () { try { URL.revokeObjectURL(url); a.parentNode.removeChild(a); } catch (e) {} }, 2000);
        setMsg('الملف اتنزّل: ' + name + ' (' + ar(keys) + ' مفتاح).');
        return name;
      } catch (e) {
        showBox(txt, false);
        setMsg('التنزيل مش شغال هنا — النسخة بقت في الصندوق تحت، دوس «انسخ النسخة».');
        return null;
      }
    }).catch(function (e) { setMsg('حصل خطأ وأنا بجهّز النسخة: ' + e.message); });
  }
  function exportAll() {
    var payload = {
      app: 'mahalli', kind: 'backup', version: 2, at: new Date().toISOString(),
      mahalliLocalStorage: {}, indexedDB: { 'mahalli-store': { kv: {} } }
    };
    return dumpIdb().catch(function () { return {}; }).then(function (idb) {
      payload.mahalliLocalStorage = dumpLs();
      payload.indexedDB['mahalli-store'].kv = idb;
      var txt = JSON.stringify(payload, null, 2);
      showBox(txt, false);
      var ta = document.getElementById('localIO');
      if (ta) { try { ta.focus(); ta.setSelectionRange(0, 0); ta.scrollTop = 0; } catch (e) {} }
      var keys = Object.keys(payload.mahalliLocalStorage).length;
      var recs = Object.keys(idb).length;
      setMsg('جاهزة: ' + ar(keys) + ' مفتاح + ' + ar(recs) + ' سجل · ' + ar(Math.max(1, Math.round(txt.length / 1024))) + ' كيلوبايت. دوس في الصندوق واختار الكل وانسخ.');
      return txt;
    });
  }
  function putIdb(obj) {
    return openIdb().then(function (db) {
      return new Promise(function (res, rej) {
        if (!db.objectStoreNames || !db.objectStoreNames.contains('kv')) { res(0); return; }
        var tx = db.transaction('kv', 'readwrite'), st = tx.objectStore('kv'), n = 0;
        Object.keys(obj || {}).forEach(function (k) {
          var v = obj[k];
          st.put(typeof v === 'string' ? v : JSON.stringify(v), k);
          n++;
        });
        tx.oncomplete = function () { res(n); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error('aborted')); };
      });
    });
  }
  var STORE_KEY_RE = /(\.v\d+$|^mahalli\.|^(expenses|products|sales|purchases|startup|madiniyat|masarifi))/;
  function looksLikeAppKeys(o) {
    if (!o || typeof o !== 'object' || Object.prototype.toString.call(o) === '[object Array]') return false;
    var ks = Object.keys(o);
    if (!ks.length) return false;
    for (var i = 0; i < ks.length; i++) {
      if (STORE_KEY_RE.test(ks[i])) return true;
    }
    return false;
  }
  function findBareMap(data) {
    if (looksLikeAppKeys(data)) return data;
    var ks = Object.keys(data || {});
    for (var i = 0; i < ks.length; i++) {
      var v = data[ks[i]];
      if (v && typeof v === 'object' && Object.prototype.toString.call(v) !== '[object Array]' && looksLikeAppKeys(v)) return v;
    }
    return null;
  }
  /* بيطلّع أول كائن JSON كامل من نص فيه كلام زيادة حواليه (زي window.X = {…};) */
  function extractJson(t) {
    var s = String(t || '').replace(/^\uFEFF/, '');
    var first = s.search(/[\{\[]/);
    if (first < 0) return null;
    var open = s.charAt(first), close = open === '{' ? '}' : ']';
    var depth = 0, inStr = false, esc = false;
    for (var i = first; i < s.length; i++) {
      var c = s.charAt(i);
      if (inStr) {
        if (esc) { esc = false; }
        else if (c === '\\') { esc = true; }
        else if (c === '"') { inStr = false; }
        continue;
      }
      if (c === '"') { inStr = true; continue; }
      if (c === open) { depth++; }
      else if (c === close) { depth--; if (depth === 0) return s.slice(first, i + 1); }
    }
    return null;
  }
  function readBackup(raw) {
    var t = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!t) return { err: 'الصندوق فاضي. الصق نسخة JSON، أو دوس «اختار ملف» واختار ملف النسخة.' };
    var data = null, parseErr = null;
    try { data = JSON.parse(t); } catch (e) { parseErr = e; }
    if (data === null && parseErr) {
      var cut = extractJson(t);
      if (cut) { try { data = JSON.parse(cut); } catch (e2) { parseErr = e2; } }
    }
    if (data === null && parseErr) {
      var head = t.slice(0, 40).replace(/\s+/g, ' ');
      return { err: 'النص اللي لصقته مش JSON صالح — ' + parseErr.message + '. طوله ' + ar(t.length) + ' حرف، وبادئ بـ«' + head + '». غالبًا اتقطع وهو بيتنسخ. الأضمن: دوس «اختار ملف» واختار ملف النسخة نفسه، ولو الملف مش عندك ابعتهولي وأنا أظبط الاستيراد عليه.' };
    }
    var guard = 0;
    while (typeof data === 'string' && guard < 3) {
      try { data = JSON.parse(data); } catch (e) { break; }
      guard++;
    }
    if (!data || typeof data !== 'object' || Object.prototype.toString.call(data) === '[object Array]') {
      return { err: 'النص JSON سليم، بس اللي جواه (' + (typeof data) + ') مش بيانات محلّي. جرّب «اختار ملف» واختار ملف النسخة نفسه.' };
    }
    var ls = data.mahalliLocalStorage || data.ls || data.localStorage || data.local || null;
    var idb = data.indexedDB || data.idb || data.db || data.indexed || null;
    if (idb && idb['mahalli-store'] && idb['mahalli-store'].kv) idb = idb['mahalli-store'].kv;
    if (idb && idb.kv && typeof idb.kv === 'object') idb = idb.kv;
    if (!ls && !idb) {
      var bare = findBareMap(data);
      if (bare) { ls = bare; }
    }
    if (!ls && !idb) {
      var found = Object.keys(data).slice(0, 8).join(', ');
      return { err: 'الملف مفيهوش بيانات محلّي. أول ٨ مفاتيح فيه: ' + (found || 'مفيش') + '. ابعتهولي (أو ابعته من «اختار ملف») وأنا أظبط الاستيراد عليه.' };
    }
    if (ls && typeof ls !== 'object') return { err: 'قسم بيانات التخزين المحلي مش مفاتيح وقيم.' };
    if (idb && typeof idb !== 'object') return { err: 'قسم قاعدة البيانات مش مفاتيح وقيم.' };
    return { ls: ls || {}, idb: idb || {} };
  }

  function copyBox() {
    var ta = document.getElementById('localIO');
    if (!ta) return;
    var txt = ta.value || '';
    function done() { setMsg('النسخة اتنسخت. الصقها في تاب الاستيراد وقت ما تحتاجها.'); }
    function fallback() {
      try {
        ta.hidden = false; ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length);
        var ok = document.execCommand('copy');
        setMsg(ok ? 'النسخة اتنسخت.' : 'النسخ التلقائي مش شغال هنا — دوس في الصندوق واختار الكل وانسخ.');
      } catch (e) { setMsg('النسخ التلقائي مش شغال هنا — دوس في الصندوق واختار الكل وانسخ.'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else { fallback(); }
  }
  function bindFilePick() {
    var fi = document.getElementById('localFile');
    if (!fi || fi.__bound) return;
    fi.__bound = true;
    fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      setMsg('بقرا الملف: ' + f.name + ' (' + ar(Math.max(1, Math.round(f.size / 1024))) + ' كيلوبايت)…');
      var rd = new FileReader();
      rd.onload = function () { importAll(String(rd.result || '')); };
      rd.onerror = function () { setMsg('مقدرتش أقرا الملف ده. جرّب تختار ملف JSON تاني.'); };
      try { rd.readAsText(f, 'utf-8'); } catch (e) { setMsg('مقدرتش أقرا الملف: ' + e.message); }
    });
  }
  function importAll(txt) {
    var r = readBackup(txt);
    if (r.err) { setMsg(r.err); return; }
    var lsN = 0;
    try {
      Object.keys(r.ls).forEach(function (k) {
        if (k === 'hub.lock.v1') return;
        var v = r.ls[k];
        localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        lsN++;
      });
    } catch (e) { setMsg('حصل خطأ في الكتابة على الجهاز: ' + e.message); return; }
    var idbN = Object.keys(r.idb || {}).length;
    var reloaded = false;
    function reload() {
      if (reloaded) return;
      reloaded = true;
      if (localFrame) localFrame.src = './local/index.html?r=' + Date.now();
    }
    var probe = Object.keys(r.ls)[0];
    if (probe && localStorage.getItem(probe) === null) {
      setMsg('حاولت أكتب على التخزين المحلي ومفيش حاجة اتخزنت — التطبيق شكله مش مسموح له يكتب هنا.');
      return;
    }
    setMsg('تم استيراد ' + ar(lsN) + ' مفتاح' + (idbN ? ' + ' + ar(idbN) + ' سجل' : '') + '. بعيد تحميل التطبيق…');
    putIdb(r.idb).then(reload).catch(function () {
      setMsg('اتحمّل ' + ar(lsN) + ' مفتاح، وقاعدة البيانات ما اتحمّلتش — التطبيق هيعيد التحميل من التخزين المحلي.');
      reload();
    });
    setTimeout(reload, 1500);
  }

  /* ---------- كورسات ---------- */
  var COURSE_TRACKS = [
    { k: 'data', l: 'تحليل بيانات', note: 'إكسيل ← SQL ← Power BI ← Python' },
    { k: 'entry', l: 'داتا إنتري', note: 'من الكيبورد والإكسيل لحد شغل الإدخال' },
    { k: 'italian', l: 'إيطالي', note: 'من A1 لحد B1' }
  ];
  var courseTrack = 'data';

  function courseCard(c) {
    var payClass = c.pay === 'مجاني' ? 'free' : 'paid';
    return '<article class="course-card">' +
      '<h3 class="course-name">' + esc(c.name) + '</h3>' +
      '<p class="course-src">' + esc(c.src) + '</p>' +
      '<p class="course-badges">' +
        '<span class="cb">' + esc(c.lvl) + '</span>' +
        '<span class="cb">' + esc(c.lang) + '</span>' +
        '<span class="cb ' + payClass + '">' + esc(c.pay) + '</span>' +
        '<span class="cb">' + esc(c.dur) + '</span>' +
      '</p>' +
      '<p class="course-why">' + esc(c.why) + '</p>' +
      '<a class="course-link" href="' + esc(c.href) + '" data-external data-title="' + esc(c.name) + '" target="_blank" rel="noreferrer">افتح الكورس ↗</a>' +
      '</article>';
  }
  function renderCourses() {
    var all = D.courses || [];
    var list = all.filter(function (c) { return c.tr === courseTrack; })
      .sort(function (a, b) { return a.ord - b.ord; });
    var t = COURSE_TRACKS.filter(function (x) { return x.k === courseTrack; })[0] || COURSE_TRACKS[0];
    var chipsHtml = '<div class="chips">' + COURSE_TRACKS.map(function (x) {
      var n = all.filter(function (c) { return c.tr === x.k; }).length;
      return '<button class="chip" type="button" data-ctrack="' + x.k + '" aria-pressed="' + (x.k === courseTrack) + '">' + esc(x.l) + '<b>' + ar(n) + '</b></button>';
    }).join('') + '</div>';
    view.innerHTML = '<section class="group">' +
      '<h2 class="group-title">كورسات</h2>' +
      '<p class="group-note">' + esc(t.note) + ' — اختيار من مصادر معروفة، واللينك بيفتح في تاب لوحده.</p>' +
      chipsHtml +
      '<div class="courses">' + list.map(courseCard).join('') + '</div>' +
      '</section>';
  }

  /* ---------- routing ---------- */
  var ROUTES = {
    channels: renderChannels, apps: renderApps, archive: renderArchive, upcoming: renderUpcoming, courses: renderCourses,
    tasks: renderTasks,
    local: function () { view.innerHTML = ''; }
  };
  function route() {
    var name = (location.hash.replace('#/', '') || 'channels').split('?')[0];
    if (!ROUTES[name]) name = 'channels';
    state.tab = name;
    ROUTES[name]();
    if (name === 'local') { ensureLocalFrame(); if (localPane) localPane.hidden = false; }
    else if (localPane) localPane.hidden = true;
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-tab') === name) tabs[i].setAttribute('aria-current', 'page');
      else tabs[i].removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (chip) {
      var ctrack = chip.getAttribute('data-ctrack');
      if (ctrack) { courseTrack = ctrack; renderCourses(); return; }
      var afacet = chip.getAttribute('data-afacet');
      if (afacet) {
        archState[afacet] = chip.getAttribute('data-avalue');
        renderArchive();
        return;
      }
      var facet = chip.getAttribute('data-facet');
      var val = chip.getAttribute('data-value');
      if (facet === 'ch') state.ch = val; else if (facet === 'st') state.st = val; else state.ty = val;
      renderUpcoming();
      return;
    }
    var lb = e.target.closest('#localExport, #localImport, #localApply, #localFileBtn, #localCopy, #localDownload');
    if (lb) {
      var id = lb.id;
      if (id === 'localExport') { exportAll(); return; }
      if (id === 'localDownload') { downloadBackup(); return; }
      if (id === 'localImport') {
        var ta = document.getElementById('localIO'), ap = document.getElementById('localApply');
        if (ta) { ta.hidden = false; ta.value = ''; ta.focus(); }
        if (ap) ap.hidden = false;
        setMsg('الصق نسخة JSON في الصندوق تحت وبعدين اضغط «طبّق الاستيراد» — أو دوس «اختار ملف» واختار ملف النسخة.');
        return;
      }
      if (id === 'localFileBtn') {
        var fi = document.getElementById('localFile');
        if (fi) { try { fi.value = ''; } catch (e) {} fi.click(); }
        return;
      }
      if (id === 'localCopy') { copyBox(); return; }
      if (id === 'localApply') {
        var t2 = document.getElementById('localIO');
        if (t2) importAll(t2.value);
        return;
      }
    }
    var a = e.target.closest('a[data-external]');
    if (a && window.Android && window.Android.openExternal) {
      e.preventDefault();
      window.Android.openExternal(a.getAttribute('href'), a.getAttribute('data-title') || '');
    }
  });

  var statsEl = document.getElementById('stats');
  if (statsEl && D.archive) {
    var curCount = D.archive.filter(function (it) { return it.section !== 'old'; }).length;
    var oldCount = D.archive.length - curCount;
    statsEl.textContent = 'الأرشيف: ' + ar(curCount) + ' منشور ومجدول · ' + ar(oldCount) + ' قديم';
  }

  window.addEventListener('hashchange', route);
  route();
  bindFilePick();

  /* ---------- القفل ---------- */
  var LOCK_KEY = 'hub.lock.v1';
  var IDLE_MS = 5 * 60 * 1000;
  var lockEl = document.getElementById('lock');
  var lockMode = 'unlock';
  var lockBuf = '', lockFirst = '';
  var idleTimer = null, hiddenAt = 0;

  function sha256hex(str) {
    function rrot(x, n) { return (x >>> n) | (x << (32 - n)); }
    var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 128) bytes.push(c);
      else if (c < 2048) { bytes.push(192 | (c >> 6), 128 | (c & 63)); }
      else { bytes.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63)); }
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 0xff);
    for (var off = 0; off < bytes.length; off += 64) {
      var w = new Array(64);
      for (i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      for (i = 16; i < 64; i++) {
        var s0 = rrot(w[i - 15], 7) ^ rrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = rrot(w[i - 2], 17) ^ rrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22);
        var mj = (a & b) ^ (a & cc) ^ (b & cc);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function derive(salt, pin) {
    var h = salt + ':' + pin;
    for (var i = 0; i < 2000; i++) h = sha256hex(h);
    return h;
  }
  function readLock() {
    try { var r = localStorage.getItem(LOCK_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  function writeLock(o) {
    try { localStorage.setItem(LOCK_KEY, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  function newSalt() {
    var s = '';
    for (var i = 0; i < 4; i++) s += ('0000000' + Math.floor(Math.random() * 4294967296).toString(16)).slice(-8);
    return s;
  }
  function lockMsg(t) { var m = document.getElementById('lockMsg'); if (m) m.textContent = t || ''; }
  function lockSub(t) { var s = document.getElementById('lockSub'); if (s) s.textContent = t; }
  function drawDots() {
    var d = document.getElementById('lockDots');
    if (!d) return;
    for (var i = 0; i < d.children.length; i++) d.children[i].className = i < lockBuf.length ? 'on' : '';
  }
  function showLock(mode, sub, msg) {
    lockMode = mode; lockBuf = ''; lockFirst = '';
    if (!lockEl) return;
    lockEl.hidden = false;
    document.body.classList.add('locked');
    lockSub(sub); lockMsg(msg || ''); drawDots();
  }
  function resetIdle() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(lockNow, IDLE_MS);
  }
  function hideLock() {
    if (lockEl) lockEl.hidden = true;
    document.body.classList.remove('locked');
    lockBuf = ''; lockFirst = ''; drawDots(); lockMsg('');
    lockSub('اكتب الرقم السري عشان تفتح');
    resetIdle();
  }
  function lockNow() {
    var L = readLock();
    if (!L) { showLock('setup', 'حدد رقم سري من ٤ أرقام', ''); return; }
    showLock('unlock', 'اكتب الرقم السري عشان تفتح', '');
  }
  function submitPin(pin) {
    if (lockMode === 'setup') {
      if (!lockFirst) {
        lockFirst = pin; lockBuf = ''; drawDots();
        lockSub('أكد الرقم مرة تانية'); lockMsg('');
        return;
      }
      if (lockFirst !== pin) {
        lockFirst = ''; lockBuf = ''; drawDots();
        lockSub('حدد رقم سري من ٤ أرقام');
        lockMsg('الرقمين مش زي بعض. جرب تاني.');
        return;
      }
      var s = newSalt();
      if (!writeLock({ v: 1, salt: s, hash: derive(s, pin), at: new Date().toISOString() })) {
        lockBuf = ''; drawDots();
        lockMsg('مش قادر أحفظ الرقم على الجهاز ده.');
        return;
      }
      hideLock();
      return;
    }
    var L = readLock();
    if (!L) { showLock('setup', 'حدد رقم سري من ٤ أرقام', 'مفيش قفل محفوظ — حدد رقم جديد.'); return; }
    if (derive(L.salt, pin) === L.hash) { hideLock(); return; }
    lockBuf = ''; drawDots();
    lockMsg('الرقم غلط. جرب تاني.');
  }
  function pressDigit(k) {
    if (k === 'del') { lockBuf = lockBuf.slice(0, -1); drawDots(); return; }
    if (lockBuf.length >= 4) return;
    lockBuf += k; drawDots();
    if (lockBuf.length < 4) return;
    var pin = lockBuf;
    setTimeout(function () { submitPin(pin); }, 120);
  }
  function initLock() {
    if (!lockEl) return;
    var pad = document.getElementById('lockPad');
    if (pad) pad.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (b) pressDigit(b.getAttribute('data-k'));
    });
    var fg = document.getElementById('lockForgot');
    if (fg) fg.addEventListener('click', function () {
      try { localStorage.removeItem(LOCK_KEY); } catch (e) {}
      showLock('setup', 'حدد رقم سري جديد من ٤ أرقام', 'اتشال القفل. بياناتك زي ما هي.');
    });
    document.addEventListener('keydown', function (e) {
      if (lockEl.hidden) return;
      if (e.key && e.key.length === 1 && e.key >= '0' && e.key <= '9') pressDigit(e.key);
      else if (e.key === 'Backspace') pressDigit('del');
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (hiddenAt && Date.now() - hiddenAt > IDLE_MS && lockEl.hidden) lockNow();
      hiddenAt = 0;
      if (lockEl.hidden) resetIdle();
    });
    ['pointerdown', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function () { if (lockEl.hidden) resetIdle(); }, { passive: true });
    });
    lockNow();
  }

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
  }
  initLock();
  var installBtn = document.getElementById('install');
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) installBtn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
  });
})();
