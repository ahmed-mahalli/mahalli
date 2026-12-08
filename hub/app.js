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
  var archState = { ch: 'all', ty: 'all', st: 'all', q: '' };
  var ARCH_STATUS = ['منشور', 'مجدول'];

  function archBase(except) {
    return (D.archive || []).filter(function (it) {
      if (it.section === 'old') return false;
      if (except !== 'ch' && archState.ch !== 'all' && it.ch !== archState.ch) return false;
      if (except !== 'ty' && archState.ty !== 'all' && it.type !== archState.ty) return false;
      if (except !== 'st' && archState.st !== 'all' && it.status !== archState.st) return false;
      var q = String(archState.q || '').trim().toLowerCase();
      if (q) {
        var hay = (String(it.title || '') + ' ' + String(it.note || '') + ' ' + String(it.type || '') + ' ' + String(ARCH_CH[it.ch] || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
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
      '<div class="search"><input id="archSearch" type="search" placeholder="دوّر في الأرشيف بالاسم أو الملاحظة…" value="' + esc(archState.q || '') + '"></div>' +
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


  /* ---------- تشخيص على الشاشة ---------- */
  var diagLines = [];
  var bundleStatus = 'لسه ما اتفحصش';
  function diagPush(line) {
    var t = String(line == null ? '' : line).replace(/\s+/g, ' ').slice(0, 260);
    if (!t) return;
    diagLines.push(t);
    if (diagLines.length > 5) diagLines.shift();
    renderDiag();
  }
  window.addEventListener('error', function (e) {
    diagPush('خطأ: ' + ((e && e.message) || '') + ' @ ' + String((e && e.filename) || '').split('/').pop() + ':' + ((e && e.lineno) || ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    diagPush('وعد مرفوض: ' + ((r && (r.message || r)) || ''));
  });
  var nativeConsoleError = console.error ? console.error.bind(console) : null;
  if (nativeConsoleError) {
    console.error = function () {
      try { diagPush('console: ' + Array.prototype.slice.call(arguments).join(' ')); } catch (e) {}
      return nativeConsoleError.apply(null, arguments);
    };
  }
  function deviceInfo() {
    try { if (window.Android && window.Android.info) return String(window.Android.info()); } catch (e) {}
    return 'browser · ' + (navigator.userAgent.match(/Chrome\/[0-9.]+/) || ['?'])[0];
  }
  function diagText() {
    var head = [
      'الأصل: ' + location.origin,
      'الجهاز: ' + deviceInfo(),
      'ملف محلّي: ' + bundleStatus
    ];
    var errs = diagLines.length ? diagLines : ['(مفيش أخطاء متسجلة)'];
    return head.concat(['آخر الأخطاء:']).concat(errs).join('\n');
  }
  function renderDiag() {
    var box = document.getElementById('diagBox');
    if (box) box.textContent = diagText();
  }
  function checkBundle() {
    bundleStatus = 'بيفحص…';
    renderDiag();
    try {
      fetch('./local/bundle-f6b86df7.js', { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        bundleStatus = r && r.ok ? ('اتحمّل عادي (' + r.status + ')') : ('فشل — السيرفر رد ' + (r ? r.status : '?'));
        renderDiag();
        if (!r || !r.ok) { frameFail(true); setMsg('ملف محلّي مش بيتحمّل على الجهاز ده. ' + failReason()); }
      }).catch(function (e) {
        bundleStatus = 'فشل — ' + ((e && e.message) || e);
        renderDiag();
        frameFail(true);
        setMsg('ملف محلّي مش بيتحمّل على الجهاز ده. ' + failReason());
      });
    } catch (e) {
      bundleStatus = 'فشل — ' + e.message;
      renderDiag();
    }
  }
  function copyDiag() {
    var txt = diagText();
    function done() { setMsg('نص التشخيص اتنسخ — ابعته لأحمد/لينا.'); }
    function fallback() {
      var box = document.getElementById('diagBox');
      if (!box) return;
      try {
        var r = document.createRange();
        r.selectNodeContents(box);
        var sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(r);
        var ok = document.execCommand('copy');
        setMsg(ok ? 'نص التشخيص اتنسخ.' : 'مقدرتش أنسخ تلقائيًا — اضغط على الصندوق واختار الكل.');
      } catch (e) { setMsg('مقدرتش أنسخ — اضغط على الصندوق واختار الكل.'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else { fallback(); }
  }
  function failReason() {
    var o = String(location.origin || '');
    if (o === 'null' || o.indexOf('file:') === 0) {
      return 'التطبيق شغال من ملفات محلية (file://)، والويب فيو بيمنع تحميل ملفات الـmodule من الأصل ده.';
    }
    return 'الإطار فتح بس المحتوى ما ظهرش — شوف صندوق الأخطاء فوق.';
  }

  /* ---------- محلّي ---------- */
  var localPane = document.getElementById('localPane');
  var localFrame = null;
  var frameTimer = null;
  var LOCAL_SRC = './local/index.html';
  function frameFail(show) {
    var box = document.getElementById('localFail');
    if (box) box.hidden = !show;
  }
  function watchFrame() {
    if (frameTimer) { clearTimeout(frameTimer); frameTimer = null; }
    if (!localFrame) return;
    frameTimer = setTimeout(function () {
      if (localFrame && localFrame.getAttribute('data-loaded') !== '1') {
        frameFail(true);
        setMsg('محلّي ما فتحش على الجهاز ده. ' + failReason());
      }
    }, 9000);
  }
  function mountFrame() {
    if (!sheetBody && !localPane) return;
    frameFail(false);
    if (localFrame && localFrame.parentNode) localFrame.parentNode.removeChild(localFrame);
    localFrame = document.createElement('iframe');
    localFrame.id = 'localFrame';
    localFrame.title = 'محلّي';
    localFrame.setAttribute('data-loaded', '0');
    localFrame.addEventListener('load', function () {
      localFrame.setAttribute('data-loaded', '1');
      if (frameTimer) { clearTimeout(frameTimer); frameTimer = null; }
      frameFail(false);
      syncFrameTheme();
      setTimeout(checkFrameRendered, 900);
      setTimeout(checkFrameRendered, 2500);
    });
    localFrame.src = LOCAL_SRC;
    if (sheetBody) sheetBody.appendChild(localFrame); else localPane.appendChild(localFrame);
    watchFrame();
  }
  /* بيتأكد إن محلّي عرض حاجة فعلًا، مش مجرد إن الإطار حمّل */
  function checkFrameRendered() {
    if (!localFrame) return;
    try {
      var d = localFrame.contentDocument;
      if (!d) return;
      var root = d.getElementById('root');
      var txt = (d.body ? (d.body.innerText || '') : '').trim();
      var empty = (root && root.children.length === 0) || txt.length < 2;
      if (empty) {
        frameFail(true);
        setMsg('محلّي فتح بس ما عرضش حاجة. ' + failReason());
      } else {
        frameFail(false);
      }
    } catch (e) { /* مش مسموح لنا نقرا جواه */ }
  }
  function ensureLocalFrame() { if (!localFrame) mountFrame(); }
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
      mountFrame();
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

  /* ================= v2.0: الوضع الليلي ================= */
  var THEME_KEY = 'hub.theme.v1';
  var themeChoice = 'system';
  var APP_VER_AR = '٢٫٠';
  var CATS = { food: 'أكل وشرب', transport: 'مواصلات', home: 'بيت', bills: 'فواتير', health: 'صحة', education: 'تعليم', clothes: 'لبس', fun: 'ترفيه', other: 'أخرى' };
  var INV_TYPES = { stock: 'سهم', gold: 'ذهب', usd: 'دولار', land: 'أرض', fund: 'صندوق', other: 'أخرى' };
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function money(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    v = Math.round(v * 100) / 100;
    var s;
    try { s = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v); }
    catch (e) { s = String(v); }
    return ar(s);
  }
  function systemDark() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; }
  }
  function readTheme() {
    var v = null;
    try { v = localStorage.getItem(THEME_KEY); } catch (e) {}
    return (v === 'light' || v === 'dark' || v === 'system') ? v : 'system';
  }
  function resolvedTheme() {
    if (themeChoice === 'dark') return 'dark';
    if (themeChoice === 'light') return 'light';
    return systemDark() ? 'dark' : 'light';
  }
  function applyTheme() {
    var t = resolvedTheme();
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0f1514' : '#f4efec');
    var seg = document.getElementById('themeSeg');
    if (seg) {
      var bs = seg.querySelectorAll('button[data-theme-choice]');
      for (var i = 0; i < bs.length; i++) {
        bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-theme-choice') === themeChoice));
      }
    }
    syncFrameTheme();
  }
  function setTheme(v) {
    themeChoice = (v === 'light' || v === 'dark') ? v : 'system';
    try { localStorage.setItem(THEME_KEY, themeChoice); } catch (e) {}
    applyTheme();
  }
  var FRAME_DARK_CSS = ':root{--ds-page:#0f1514;--ds-raised:#182120;--ds-ink:#e9f0ee;--ds-ink-2:#a7b6b2;--ds-hairline:#26312f;--ds-teal:#2fa898;--ds-red:#f08a7d;--ds-amber:#e2b866;--ds-soft:#1d2726;--ds-chip:#1d2726;color-scheme:dark}' + 'html,body{background:#0f1514;color:#e9f0ee}' + 'input,select,textarea,.mh-field input,.mh-field select,.mh-field textarea,.file-field input,.file-field textarea{background:#1d2726;color:#e9f0ee;border-color:#26312f}' + '.file-callout-note{background:#12302c;border-color:#2c5c55;color:#cfe6e2}' + '.file-callout-warning{background:#2a2213;border-color:#6b5520;color:#f0e0b8}' + '.file-btn-primary,.wh-sections a.active,.file-choice-opt.selected{color:#06110f !important}';
  function syncFrameTheme() {
    var f = document.getElementById('localFrame');
    if (!f) return;
    try {
      var d = f.contentDocument;
      if (!d || !d.documentElement) return;
      var el = d.getElementById('hub-theme');
      if (resolvedTheme() !== 'dark') {
        if (el && el.parentNode) el.parentNode.removeChild(el);
        return;
      }
      if (!el) {
        el = d.createElement('style');
        el.id = 'hub-theme';
        (d.head || d.documentElement).appendChild(el);
      }
      el.textContent = FRAME_DARK_CSS;
    } catch (e) { /* الإطار على أصل تاني */ }
  }

  /* ================= قراءة بيانات محلّي ================= */
  function lsGet(k) {
    try {
      var v = localStorage.getItem(k);
      if (v == null) return null;
      try { return JSON.parse(v); } catch (e) { return v; }
    } catch (e) { return null; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function masarifiData() {
    var o = lsGet('masarifi.v1');
    if (!o || typeof o !== 'object') o = {};
    return { rows: Array.isArray(o.rows) ? o.rows : [], budget: Number(o.budget) || 0, raw: o };
  }
  function debtsData() {
    var o = lsGet('madiniyat.v1');
    if (!o || typeof o !== 'object') o = {};
    return { rows: Array.isArray(o.rows) ? o.rows : [], raw: o };
  }
  function investData() {
    var o = lsGet('masarifi.inv.v1');
    if (!o || typeof o !== 'object') o = {};
    return { holdings: Array.isArray(o.holdings) ? o.holdings : [], raw: o };
  }
  function monthKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function rowDate(r) { return String((r && r[1]) || '').slice(0, 10); }

  /* ================= الداشبورد ================= */
  function barChart(months, sums) {
    var max = 0;
    for (var i = 0; i < sums.length; i++) if (sums[i] > max) max = sums[i];
    var bars = months.map(function (m, i) {
      var h = max > 0 ? Math.max(3, Math.round(sums[i] / max * 100)) : 3;
      var empty = sums[i] <= 0;
      return '<div class="bar-wrap">' +
        '<span class="bar-val">' + (empty ? '—' : money(sums[i])) + '</span>' +
        '<div class="bar' + (empty ? ' is-empty' : '') + '" style="height:' + h + '%"></div>' +
        '<span class="bar-label">' + esc(m) + '</span>' +
        '</div>';
    }).join('');
    return '<div class="bars">' + bars + '</div>';
  }
  function catBreakdown(rows) {
    var totals = {}, order = [];
    rows.forEach(function (r) {
      var k = String(r[3] || 'other');
      if (!totals[k]) { totals[k] = 0; order.push(k); }
      totals[k] += Number(r[2]) || 0;
    });
    order.sort(function (a, b) { return totals[b] - totals[a]; });
    var max = order.length ? totals[order[0]] : 0;
    if (!order.length) return '<p class="empty">مفيش مصاريف الشهر ده.</p>';
    return '<div class="cat-list">' + order.slice(0, 6).map(function (k) {
      var pct = max > 0 ? Math.max(4, Math.round(totals[k] / max * 100)) : 4;
      return '<div class="cat-row"><span class="cat-name">' + esc(CATS[k] || k) + '</span>' +
        '<span class="cat-track"><span class="cat-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="cat-val">' + money(totals[k]) + '</span></div>';
    }).join('') + '</div>';
  }
  function dashRow(kind, idx, title, sub, amount, sign) {
    var amtHtml = (amount === null || amount === undefined || amount === '') ? '' :
      '<div class="row-amt" style="color:' + (sign === 'in' ? 'var(--accent)' : sign === 'out' ? 'var(--danger)' : 'inherit') + '">' + money(amount) + '</div>';
    return '<div class="row">' +
      '<div class="row-main"><div class="row-title">' + esc(title) + '</div><div class="row-sub">' + esc(sub) + '</div></div>' +
      amtHtml +
      '<div class="row-actions">' +
        '<button type="button" class="icon-btn" data-edit="' + kind + '" data-idx="' + idx + '">تعديل</button>' +
        '<button type="button" class="icon-btn danger" data-del="' + kind + '" data-idx="' + idx + '" aria-label="حذف">✕</button>' +
      '</div></div>';
  }
  function renderDash() {
    var dash = document.getElementById('dash');
    if (!dash) return;
    var now = new Date();
    var mk = monthKey(now);
    var ex = masarifiData(), db = debtsData(), inv = investData();
    var monthRows = ex.rows.filter(function (r) { return rowDate(r).slice(0, 7) === mk; });
    var monthTotal = monthRows.reduce(function (s, r) { return s + (Number(r[2]) || 0); }, 0);

    var oweMe = 0, iOwe = 0;
    db.rows.forEach(function (r) {
      var v = Number(r[3]) || 0;
      if (r[2] === 'li') oweMe += v; else iOwe += v;
    });

    var hasAny = ex.rows.length || db.rows.length || inv.holdings.length || ex.budget;
    if (!hasAny) {
      dash.innerHTML = '<div class="dash-head"><h2 class="dash-title">نظرة على فلوسك</h2></div>' +
        '<div class="empty">محلّي لسه ما فيهش بيانات على الجهاز ده.<br>افتح محلّي وسجّل أول مصروف، والداشبورد هيتعبى لوحده.</div>' +
        '<button type="button" class="btn btn-block" id="openLocal" style="margin-top:12px">افتح محلّي</button>';
      return;
    }

    var months = [], sums = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var k = monthKey(d);
      months.push(MONTHS_AR[d.getMonth()]);
      sums.push(ex.rows.filter(function (r) { return rowDate(r).slice(0, 7) === k; })
        .reduce(function (s, r) { return s + (Number(r[2]) || 0); }, 0));
    }

    var remain = ex.budget > 0 ? ex.budget - monthTotal : 0;
    var html = '';
    html += '<div class="dash-head"><h2 class="dash-title">نظرة على فلوسك</h2>' +
      '<span class="dash-date">' + esc(MONTHS_AR[now.getMonth()] + ' ' + ar(now.getFullYear())) + '</span></div>';

    var EG = '<small>ج.م</small>';
    html += '<div class="stat-grid">' +
      '<div class="stat"><div class="stat-k">مصاريف الشهر</div><div class="stat-v">' + money(monthTotal) + EG +
      '</div><div class="stat-sub">' + ar(monthRows.length) + ' عملية</div></div>' +
      '<div class="stat is-accent"><div class="stat-k">المتبقي</div><div class="stat-v">' +
      (ex.budget > 0 ? money(remain) + EG : 'غير محدد') + '</div><div class="stat-sub">' +
      (ex.budget > 0 ? ('من ميزانية ' + money(ex.budget) + ' ج.م') : 'حدد الميزانية من محلّي') + '</div></div>' +
      '<div class="stat"><div class="stat-k">مستحق ليا</div><div class="stat-v" style="color:var(--accent)">' + money(oweMe) + EG +
      '</div><div class="stat-sub">' + ar(db.rows.filter(function (r) { return r[2] === 'li'; }).length) + ' بند</div></div>' +
      '<div class="stat"><div class="stat-k">عليا</div><div class="stat-v" style="color:var(--danger)">' + money(iOwe) + EG +
      '</div><div class="stat-sub">' + ar(db.rows.filter(function (r) { return r[2] !== 'li'; }).length) + ' بند</div></div>' +
      '</div>';

    html += '<div class="card-block"><h3>آخر ٦ شهور</h3><p class="hint">إجمالي المصاريف كل شهر</p>' +
      barChart(months, sums) + '</div>';

    html += '<div class="card-block"><h3>فلوسك رايحة فين</h3><p class="hint">مصاريف ' +
      esc(MONTHS_AR[now.getMonth()]) + ' حسب النوع</p>' + catBreakdown(monthRows) + '</div>';

    if (db.rows.length) {
      html += '<div class="card-block"><h3>المديونيات</h3><p class="hint">ليا اللي حد مدينه ليّ، وعليا اللي أنا مدينه.</p><div class="list">' +
        db.rows.map(function (r, idx) {
          var isLi = r[2] === 'li';
          return dashRow('debt', idx, String(r[1] || 'بدون اسم'), (isLi ? 'ليا' : 'عليا') + (r[4] ? ' · ' + String(r[4]) : ''), r[3], isLi ? 'in' : 'out');
        }).join('') + '</div></div>';
    }

    if (monthRows.length) {
      var sorted = monthRows.slice().sort(function (a, b) { return rowDate(b) < rowDate(a) ? -1 : 1; });
      html += '<div class="card-block"><h3>مصاريف ' + esc(MONTHS_AR[now.getMonth()]) + '</h3>' +
        '<p class="hint">الأحدث الأول · تقدر تعدّل أو تحذف من هنا.</p><div class="list">' +
        sorted.slice(0, 12).map(function (r) {
          var idx = ex.rows.indexOf(r);
          var sub = rowDate(r) + (r[4] ? ' · ' + String(r[4]) : '');
          return dashRow('expense', idx, CATS[String(r[3])] || String(r[3] || 'أخرى'), sub, r[2], null);
        }).join('') + '</div>' +
        (monthRows.length > 12 ? '<p class="hint" style="margin-top:8px">وفيه ' + ar(monthRows.length - 12) + ' عملية تانية الشهر ده.</p>' : '') +
        '</div>';
    }

    if (inv.holdings.length) {
      html += '<div class="card-block"><h3>الاستثمارات</h3><p class="hint">' + ar(inv.holdings.length) + ' أصل مسجل.</p><div class="list">' +
        inv.holdings.slice(0, 8).map(function (h) {
          var t = INV_TYPES[String(h[2])] || String(h[2] || '');
          return '<div class="row"><div class="row-main"><div class="row-title">' + esc(String(h[1] || 'بدون اسم')) +
            '</div><div class="row-sub">' + esc(t) + '</div></div><div class="row-amt">' + money(h[3]) + '</div></div>';
        }).join('') + '</div></div>';
    }

    html += '<button type="button" class="btn btn-block" id="openLocal" style="margin-top:16px">افتح محلّي</button>';
    dash.innerHTML = html;
  }

  /* ================= محرّر التعديل ================= */
  var editCtx = null;
  function closeEditor() {
    var m = document.getElementById('editModal');
    if (m) m.hidden = true;
    editCtx = null;
  }
  function fieldInput(id, label, value, type, extra) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value == null ? '' : value) + '" ' + (extra || '') + '></div>';
  }
  function openEditor(kind, idx) {
    var modal = document.getElementById('editModal');
    var box = document.getElementById('editFields');
    var title = document.getElementById('editTitle');
    if (!modal || !box || !title) return;
    var html = '';
    if (kind === 'debt') {
      var d = debtsData(), r = d.rows[idx] || [];
      editCtx = { kind: 'debt', idx: idx };
      title.textContent = 'تعديل مديونية';
      html += fieldInput('eName', 'الاسم', r[1] || '');
      html += '<div class="field"><label for="eKind">النوع</label><select id="eKind">' +
        '<option value="li"' + (r[2] === 'li' ? ' selected' : '') + '>ليا (حد مديني)</option>' +
        '<option value="ali"' + (r[2] !== 'li' ? ' selected' : '') + '>عليا (أنا مدين)</option></select></div>';
      html += fieldInput('eAmount', 'المبلغ', r[3], 'number', 'inputmode="decimal" step="0.01"');
      html += fieldInput('eNote', 'ملاحظة', r[4] || '');
    } else if (kind === 'expense') {
      var e = masarifiData(), rr = e.rows[idx] || [];
      editCtx = { kind: 'expense', idx: idx };
      title.textContent = 'تعديل مصروف';
      html += fieldInput('eDate', 'التاريخ', rowDate(rr), 'date');
      html += fieldInput('eAmount', 'المبلغ', rr[2], 'number', 'inputmode="decimal" step="0.01"');
      var opts = Object.keys(CATS).map(function (k) {
        return '<option value="' + k + '"' + (String(rr[3]) === k ? ' selected' : '') + '>' + esc(CATS[k]) + '</option>';
      }).join('');
      html += '<div class="field"><label for="eCat">النوع</label><select id="eCat">' + opts + '</select></div>';
      html += fieldInput('eNote', 'ملاحظة', rr[4] || '');
    } else {
      return;
    }
    box.innerHTML = html;
    modal.hidden = false;
  }
  function valOf(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }
  function saveEdit() {
    if (!editCtx) return;
    if (editCtx.kind === 'debt') {
      var d = debtsData(), rows = d.rows.slice();
      var r = (rows[editCtx.idx] || []).slice();
      var amount = Number(valOf('eAmount'));
      if (!valOf('eName')) { setMsg('اكتب الاسم الأول.'); return; }
      if (!isFinite(amount) || amount < 0) { setMsg('المبلغ لازم يكون رقم.'); return; }
      r[0] = r[0] || ('d' + Date.now());
      r[1] = valOf('eName');
      r[2] = valOf('eKind') === 'li' ? 'li' : 'ali';
      r[3] = amount;
      r[4] = valOf('eNote');
      rows[editCtx.idx] = r;
      var raw = d.raw || {};
      raw.rows = rows;
      if (!lsSet('madiniyat.v1', raw)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
    } else if (editCtx.kind === 'expense') {
      var e = masarifiData(), rows2 = e.rows.slice();
      var r2 = (rows2[editCtx.idx] || []).slice();
      var amount2 = Number(valOf('eAmount'));
      if (!valOf('eDate')) { setMsg('اختار التاريخ.'); return; }
      if (!isFinite(amount2) || amount2 < 0) { setMsg('المبلغ لازم يكون رقم.'); return; }
      r2[0] = r2[0] || ('x' + Date.now());
      r2[1] = valOf('eDate');
      r2[2] = amount2;
      r2[3] = valOf('eCat') || 'other';
      r2[4] = valOf('eNote');
      rows2[editCtx.idx] = r2;
      var raw2 = e.raw || {};
      raw2.rows = rows2;
      if (!lsSet('masarifi.v1', raw2)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
    }
    closeEditor();
    renderDash();
    frameStale = true;
    setMsg('التعديل اتحفظ.');
  }
  function delRow(kind, idx) {
    var name = '', store = '', raw = null, rows = [];
    if (kind === 'debt') {
      var d = debtsData();
      rows = d.rows.slice();
      raw = d.raw || {};
      name = String((rows[idx] || [])[1] || 'البند');
      store = 'madiniyat.v1';
    } else {
      var e = masarifiData();
      rows = e.rows.slice();
      raw = e.raw || {};
      name = 'مصروف ' + money((rows[idx] || [])[2]);
      store = 'masarifi.v1';
    }
    if (!rows[idx]) return;
    if (!window.confirm('متأكد تحذف «' + name + '»؟ الحذف نهائي.')) return;
    rows.splice(idx, 1);
    raw.rows = rows;
    if (!lsSet(store, raw)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
    renderDash();
    frameStale = true;
    setMsg('اتحذف.');
  }

  /* ================= تغيير الرقم السري ================= */
  function openPinEditor() {
    var modal = document.getElementById('editModal');
    var box = document.getElementById('editFields');
    var title = document.getElementById('editTitle');
    if (!modal || !box || !title) return;
    var L = readLock();
    editCtx = { kind: 'pin', has: !!L };
    title.textContent = 'الرقم السري';
    var html = '';
    if (L) html += fieldInput('pOld', 'الرقم الحالي', '', 'password', 'inputmode="numeric" maxlength="4"');
    html += fieldInput('pNew', 'الرقم الجديد (٤ أرقام)', '', 'password', 'inputmode="numeric" maxlength="4"');
    html += fieldInput('pNew2', 'أكد الرقم الجديد', '', 'password', 'inputmode="numeric" maxlength="4"');
    box.innerHTML = html;
    modal.hidden = false;
  }
  function savePin() {
    if (!editCtx || editCtx.kind !== 'pin') return;
    var L = readLock();
    var oldPin = valOf('pOld'), n1 = valOf('pNew'), n2 = valOf('pNew2');
    if (L) {
      if (derive(L.salt, oldPin) !== L.hash) { setMsg('الرقم الحالي غلط.'); return; }
    }
    if (!/^\d{4}$/.test(n1)) { setMsg('الرقم الجديد لازم ٤ أرقام.'); return; }
    if (n1 !== n2) { setMsg('الرقمين الجداد مش زي بعض.'); return; }
    var s = newSalt();
    if (!writeLock({ v: 1, salt: s, hash: derive(s, n1), at: new Date().toISOString() })) {
      setMsg('مش قادر أحفظ الرقم على الجهاز ده.');
      return;
    }
    closeEditor();
    setMsg('الرقم السري اتغير.');
    renderSettings();
  }

  /* ================= الإعدادات ================= */
  function renderSettings() {
    var v = document.getElementById('verLabel');
    if (v) v.textContent = APP_VER_AR;
    var fv = document.getElementById('footVer');
    if (fv) fv.textContent = 'الإصدار ' + APP_VER_AR;
    var note = document.getElementById('pinNote');
    if (note) {
      var L = readLock();
      note.textContent = L ? 'فيه رقم متسجل على الجهاز ده. تقدر تغيّره في أي وقت.' : 'مفيش رقم متسجل على الجهاز ده لسه.';
    }
    applyTheme();
  }

  /* ================= شيت محلّي ================= */
  var sheetEl = document.getElementById('appSheet');
  var frameStale = false;
  var sheetBody = document.getElementById('sheetBody');
  function openSheet() {
    if (!sheetEl) return;
    sheetEl.hidden = false;
    ensureLocalFrame();
    if (frameStale && localFrame) { frameStale = false; reloadFrame(); }
    syncFrameTheme();
    setTimeout(syncFrameTheme, 700);
    setTimeout(syncFrameTheme, 2000);
    checkBundle();
  }
  function closeSheet() {
    if (!sheetEl) return;
    sheetEl.hidden = true;
    renderDash();
  }
  function reloadFrame() {
    if (localFrame) {
      localFrame.setAttribute('data-loaded', '0');
      localFrame.src = LOCAL_SRC + '?t=' + Date.now();
      watchFrame();
    } else {
      ensureLocalFrame();
    }
    setTimeout(syncFrameTheme, 900);
  }

  /* ================= ٧ دوسات على رقم الإصدار ================= */
  var verTaps = 0, verTapAt = 0;
  function revealDiag() {
    var d = document.getElementById('diag');
    if (d) d.hidden = false;
    if (location.hash !== '#/settings') location.hash = '#/settings';
    setTimeout(function () {
      var d2 = document.getElementById('diag');
      if (d2 && d2.scrollIntoView) d2.scrollIntoView({ block: 'start' });
    }, 60);
  }
  function verTap() {
    var now = Date.now();
    if (now - verTapAt > 1500) verTaps = 0;
    verTapAt = now;
    verTaps++;
    if (verTaps >= 7) { verTaps = 0; revealDiag(); }
  }

  /* ================= أحداث الإعدادات والداشبورد ================= */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#openLocal')) { openSheet(); return; }
    if (t.closest('#localRetry')) { openSheet(); return; }
    if (t.closest('#sheetClose')) { closeSheet(); return; }
    if (t.closest('#sheetReload')) { reloadFrame(); return; }
    if (t.closest('#editSave')) { if (editCtx && editCtx.kind === 'pin') savePin(); else saveEdit(); return; }
    if (t.closest('#editCancel')) { closeEditor(); return; }
    if (t.closest('#pinChange')) { openPinEditor(); return; }
    if (t.closest('#footVer')) { verTap(); return; }
    if (t.closest('#diagCopy')) { copyDiag(); return; }
    var th = t.closest('[data-theme-choice]');
    if (th) { setTheme(th.getAttribute('data-theme-choice')); return; }
    var ed = t.closest('[data-edit]');
    if (ed) { openEditor(ed.getAttribute('data-edit'), parseInt(ed.getAttribute('data-idx'), 10) || 0); return; }
    var dl = t.closest('[data-del]');
    if (dl) { delRow(dl.getAttribute('data-del'), parseInt(dl.getAttribute('data-idx'), 10) || 0); return; }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'archSearch') {
      archState.q = String(t.value || '');
      var pos = t.selectionStart;
      renderArchive();
      var again = document.getElementById('archSearch');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (er) {} }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeEditor(); if (sheetEl && !sheetEl.hidden) closeSheet(); }
  });
  try {
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onMq = function () { if (themeChoice === 'system') applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  } catch (e) {}
  themeChoice = readTheme();
  applyTheme();

  /* ---------- routing ---------- */
  var ROUTES = {
    channels: renderChannels, apps: renderApps, archive: renderArchive, upcoming: renderUpcoming, courses: renderCourses,
    tasks: renderTasks,
    settings: function () { view.innerHTML = ''; renderSettings(); },
    local: function () { view.innerHTML = ''; }
  };
  function route() {
    var name = (location.hash.replace('#/', '') || 'channels').split('?')[0];
    if (!ROUTES[name]) name = 'channels';
    state.tab = name;
    ROUTES[name]();
    document.body.classList.toggle('tab-sub', name !== 'channels');
    var lp = document.getElementById('localPane'), sp = document.getElementById('settingsPane');
    if (lp) lp.hidden = name !== 'local';
    if (sp) sp.hidden = name !== 'settings';
    if (name === 'local') { renderDash(); checkBundle(); renderDiag(); }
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
    var lb = e.target.closest('#localExport, #localImport, #localApply, #localFileBtn, #localCopy, #localDownload, #localRetry');
    if (lb) {
      var id = lb.id;
      if (id === 'localExport') { exportAll(); return; }
      if (id === 'localDownload') { downloadBackup(); return; }
      if (id === 'localRetry') { mountFrame(); checkBundle(); setMsg('بفتح محلّي من جديد…'); return; }
      if (id === 'diagCopy') { copyDiag(); return; }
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
    statsEl.innerHTML = '<span class="stat-pill"><b>' + ar(curCount) + '</b> منشور ومجدول</span>' +
      '<span class="stat-pill"><b>' + ar(oldCount) + '</b> قديم</span>' +
      '<span class="stat-pill"><b>' + ar((D.courses || []).length) + '</b> كورس</span>';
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
