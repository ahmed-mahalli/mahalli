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
    view.innerHTML =
      group('', '', '<div class="list">' + D.apps.map(linkCard).join('') + '</div>', 'التطبيقات') +
      group('', '', '<div class="list">' + D.pages.map(linkCard).join('') + '</div>', 'صفحات بتتابع بيها الشغل');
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
    view.innerHTML =
      group('', 'اللي لسه مفتوحة، الأقرب ميعادًا الأول.', taskList(D.tasksOpen), 'مهام جاية (' + ar(D.tasksOpen.length) + ')') +
      group('', 'اللي خلصت، الأحدث الأول.', taskList(D.tasksDone), 'مهام خلصت (' + ar(D.tasksDone.length) + ')');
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
  function dumpIdb() {
    return openIdb().then(function (db) {
      return new Promise(function (res, rej) {
        var out = {};
        if (!db.objectStoreNames || db.objectStoreNames.length === 0 || !db.objectStoreNames.contains('kv')) { res(out); return; }
        var st = db.transaction('kv', 'readonly').objectStore('kv');
        var ks = st.getAllKeys(), vs = st.getAll();
        st.transaction.oncomplete = function () {
          var keys = ks.result || [], vals = vs.result || [];
          for (var i = 0; i < keys.length; i++) out[keys[i]] = vals[i];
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
        if (k && k.indexOf('mahalli') === 0) out[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  }
  function setMsg(t) { var m = document.getElementById('localMsg'); if (m) m.textContent = t; }
  function exportAll() {
    var payload = { app: 'mahalli', kind: 'backup', version: 1, at: new Date().toISOString(), ls: dumpLs(), idb: {} };
    return dumpIdb().catch(function () { return {}; }).then(function (idb) {
      payload.idb = idb;
      var txt = JSON.stringify(payload);
      var ta = document.getElementById('localIO');
      if (ta) { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); }
      var ap = document.getElementById('localApply');
      if (ap) ap.hidden = true;
      setMsg('جاهزة — ' + ar(Math.max(1, Math.round(txt.length / 1024))) + ' كيلوبايت. انسخ النص كله واحفظه عندك.');
      return txt;
    });
  }
  function putIdb(obj) {
    return openIdb().then(function (db) {
      return new Promise(function (res, rej) {
        if (!db.objectStoreNames || !db.objectStoreNames.contains('kv')) { res(0); return; }
        var tx = db.transaction('kv', 'readwrite'), st = tx.objectStore('kv'), n = 0;
        Object.keys(obj || {}).forEach(function (k) { st.put(obj[k], k); n++; });
        tx.oncomplete = function () { res(n); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function importAll(txt) {
    var data;
    try { data = JSON.parse(txt); } catch (e) { setMsg('النص مش JSON صالح.'); return; }
    if (!data || (!data.ls && !data.idb)) { setMsg('الملف مفيهوش بيانات محلّي.'); return; }
    var lsN = 0;
    try {
      Object.keys(data.ls || {}).forEach(function (k) { localStorage.setItem(k, data.ls[k]); lsN++; });
    } catch (e) {}
    putIdb(data.idb).catch(function () { return 0; }).then(function (idbN) {
      setMsg('اتحمّل: ' + ar(lsN) + ' مفتاح + ' + ar(idbN) + ' سجل. بعيد تحميل التطبيق.');
      setTimeout(function () {
        if (localFrame) localFrame.src = './local/index.html?r=' + Date.now();
      }, 700);
    });
  }

  /* ---------- routing ---------- */
  var ROUTES = {
    channels: renderChannels, apps: renderApps, archive: renderArchive, upcoming: renderUpcoming,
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
    var lb = e.target.closest('#localExport, #localImport, #localApply');
    if (lb) {
      var id = lb.id;
      if (id === 'localExport') { exportAll(); return; }
      if (id === 'localImport') {
        var ta = document.getElementById('localIO'), ap = document.getElementById('localApply');
        if (ta) { ta.hidden = false; ta.value = ''; ta.focus(); }
        if (ap) ap.hidden = false;
        setMsg('الصق نسخة JSON في الصندوق تحت وبعدين اضغط «طبّق الاستيراد».');
        return;
      }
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

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
  }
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
