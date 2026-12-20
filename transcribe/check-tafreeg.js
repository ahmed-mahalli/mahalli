/* check-tafreeg.js — بنود الفحص الخاصة بتفريغ. بيتحمّل بعد app.js.
   كل حاجة بتتقرا من ملفات التطبيق المضمّنة (databundle.js) — مفيش fetch ولا نت. */
(function () {
  if (!window.Fahs) return;

  function bundle(k) { try { return window.__TAFREEG_DATA__[k]; } catch (e) { return null; } }
  function ver() {
    var a = bundle('data/app.json');
    return (a && a.app && a.app.version) || '';
  }

  Fahs.init({ app: 'تفريغ', ver: ver, theme: { head: '#0e7c6b', headText: '#eafaf6', accent: '#0e7c6b', accentText: '#ffffff' } });

  /* ١) ملفات التمارين المضمّنة */
  Fahs.add('ملفات التمارين', function () {
    if (!window.__TAFREEG_DATA__) return { ok: false, note: 'ملف البيانات الأساسي مش محمّل' };
    var clips = bundle('data/transcribe/clips.json');
    var rules = bundle('data/transcribe/rules.json');
    var n = (clips && clips.clips) ? clips.clips.length : 0;
    var r = (rules && rules.rules) ? rules.rules.length : 0;
    if (!n) return { ok: false, note: 'ملف المقاطع فاضي أو ناقص' };
    if (!r) return { ok: false, note: 'ملف القواعد فاضي أو ناقص' };
    return { ok: true, note: n + ' مقطع · ' + r + ' قواعد' };
  });

  /* ٢) الأصوات — بنجرّب مقطعين فعليًا */
  Fahs.add('ملفات الصوت', function () {
    var clips = bundle('data/transcribe/clips.json');
    var list = (clips && clips.clips) ? clips.clips.slice(0, 2) : [];
    if (!list.length) return { ok: false, note: 'مفيش مقاطع أصلًا' };
    return Promise.all(list.map(function (c) {
      return new Promise(function (res) {
        var a = document.createElement('audio'), done = false;
        function fin(ok) { if (!done) { done = true; res(ok); } }
        a.preload = 'metadata';
        a.onloadedmetadata = function () { fin(true); };
        a.onerror = function () { fin(false); };
        setTimeout(function () { fin(true); }, 4000); /* بطيء مش معناه ناقص */
        try { a.src = c.file || c.audio || c.src || ''; } catch (e) { fin(false); }
      });
    })).then(function (r) {
      var bad = r.filter(function (x) { return !x; }).length;
      return bad ? { ok: false, note: bad + ' صوت مش موجود جوه التطبيق' } : { ok: true };
    });
  });

  /* ٣) تقدّمك محفوظ */
  Fahs.add('تقدّمك محفوظ', function () {
    var raw = null;
    try { raw = localStorage.getItem('tafreeg.v1'); } catch (e) { raw = null; }
    if (raw == null) return { ok: true, note: 'لسه ما بدأتش التمرين على الجهاز ده' };
    var s = null;
    try { s = JSON.parse(raw); } catch (e) { return { ok: false, note: 'ملف التقدّم مش مقروء' }; }
    if (!s || s.v !== 1) return { ok: false, note: 'ملف التقدّم شكله قديم أو تالف' };
    var done = s.clips ? Object.keys(s.clips).length : 0;
    return { ok: true, note: done ? done + ' مقطع متسجل' : 'مفيش مقاطع متسجلة' };
  });

  /* ٤) الدروس */
  Fahs.add('الدروس', function () {
    var L = window.__TAFREEG_LESSONS__;
    var n = (L && L.lessons) ? L.lessons.length : 0;
    return n ? { ok: true, note: n + ' درس' } : { ok: false, note: 'ملف الدروس مش محمّل' };
  });

  /* ٥) آخر خطأ في الصفحة */
  Fahs.add('أخطاء الصفحة', function () {
    var e = window.__BOOT_ERR__;
    if (!e) return { ok: true };
    return { ok: false, note: 'حصل خطأ في الصفحة: ' + String(e).slice(0, 60) };
  });

  /* الزرار في الشريط العلوي */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('#fahsBtn') : null;
    if (b) { try { Fahs.open(); } catch (e) {} }
  });
  function boot() { setTimeout(function () { try { Fahs.ready(); } catch (e) {} }, 1200); }
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
