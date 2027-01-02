/* ===== ver.js ===== */
window.DOOR_VER="3.0.31";
window.DOOR_VC=139;

/* ===== diag.js ===== */
/* diag.js - in-app diagnostics + crash reporting. No dependencies, ES5, safe to load first.
   Contract (the standard depends on these three lines):
     <script src="diag.js"></script>            first script in the page
     window.__diag.markPaint();                 at the end of the SYNCHRONOUS first render
     window.__diag.markReady();                 when live data has landed
   Everything else is optional. The panel opens with #diag in the URL, or by tapping the version label 5 times.
*/
(function () {
  var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
  var STEPS = [], ERRS = [], painted = false, ready = false;
  var KEY = 'diag.log.v1', ENDPOINT = window.DIAG_ENDPOINT || '';
  var APP = window.DIAG_APP || 'app';

  function ms() { return Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0); }
  function nowISO() { try { return new Date().toISOString(); } catch (e) { return ''; } }
  function add(name, ok, extra) {
    STEPS.push({ t: ms(), name: name, ok: ok !== false, extra: extra ? String(extra).slice(0, 200) : '' });
    if (STEPS.length > 120) STEPS.shift();
    persist();
    if (ok === false) err(name, extra);
  }
  function err(name, extra) {
    ERRS.push({ t: ms(), at: nowISO(), name: name, extra: extra ? String(extra).slice(0, 300) : '' });
    if (ERRS.length > 40) ERRS.shift();
    persist();
  }
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, app: APP, version: window.DOOR_VER || '', at: nowISO(), steps: STEPS, errors: ERRS }));
    } catch (e) {}
  }
  function markPaint() {
    painted = true;
    try { document.documentElement.setAttribute('data-boot', 'paint'); } catch (e) {}
    add('paint', true);
  }
  function markReady() {
    if (!painted) { violation('markReady before the first paint'); return; }
    ready = true;
    try { document.documentElement.setAttribute('data-boot', 'ready'); } catch (e) {}
    add('ready', true);
  }

  /* Guard for the 2.28 bug: the screen only rendered inside loadAll().then(), so a hung
     IndexedDB left it white. Rule: NO promise callback may run before the first paint.
     We watch promise callbacks themselves, so a deferred render is caught in the app. */
  var violated = false;
  var violation = function (where) {
    if (violated || painted) return;
    violated = true;
    add('ASYNC_BEFORE_PAINT', false, where);
  };
  try {
    var then0 = Promise.prototype.then;
    Promise.prototype.then = function (onFulfilled, onRejected) {
      var wrap = function (fn) {
        if (typeof fn !== 'function') return fn;
        return function (v) { violation('promise callback ran before paint'); return fn.call(this, v); };
      };
      return then0.call(this, wrap(onFulfilled), wrap(onRejected));
    };
  } catch (e) {}

  /* Catch failures anywhere, including inside the WebView bridge. */
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName && (t.tagName === 'SCRIPT' || t.tagName === 'LINK' || t.tagName === 'IMG')) {
      add('asset_failed', false, t.tagName + ' ' + (t.src || t.href || ''));
    } else {
      add('js_error', false, (e && e.message ? e.message : 'error') + ' @' + (e && e.lineno ? e.lineno : '?'));
    }
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    add('promise_rejected', false, r && r.message ? r.message : String(r));
  });
  window.addEventListener('load', function () { add('window_load', true); });

  /* Report: no personal data. Version, steps, errors, screen size, user agent. */
  function report() {
    return {
      app: APP,
      version: window.DOOR_VER || (window.Android && window.Android.versionName ? window.Android.versionName() : ''),
      built: window.DOOR_BUILT || '',
      at: nowISO(),
      screen: (window.screen ? screen.width + 'x' + screen.height : ''),
      ua: navigator.userAgent,
      steps: STEPS,
      errors: ERRS
    };
  }
  function reportText() { return JSON.stringify(report(), null, 1); }
  function send() {
    var body = reportText();
    try { if (navigator.sendBeacon && ENDPOINT) { navigator.sendBeacon(ENDPOINT, body); add('report_sent', true); return true; } } catch (e) {}
    if (ENDPOINT) { try { var x = new XMLHttpRequest(); x.open('POST', ENDPOINT, true); x.setRequestHeader('Content-Type', 'text/plain'); x.send(body); add('report_sent', true); return true; } catch (e) {} }
    add('report_queued', true, 'no endpoint');
    return false;
  }
  function copy() {
    var body = reportText();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(body); add('report_copied', true); return true; }
    } catch (e) {}
    var ta = document.createElement('textarea');
    ta.value = body; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    add('report_copied', true);
    return true;
  }

  /* Panel */
  function panel() {
    var old = document.getElementById('diagPanel');
    if (old) { old.parentNode.removeChild(old); return; }
    var d = document.createElement('div');
    d.id = 'diagPanel';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f1514f2;color:#e9e4df;font:13px/1.6 system-ui,sans-serif;padding:14px;overflow:auto';
    var rows = STEPS.map(function (s) {
      return '<div style="display:flex;gap:8px;border-bottom:1px solid #ffffff14;padding:3px 0"><b style="color:' + (s.ok ? '#5ad18b' : '#ff6b6b') + ';min-width:52px">' + s.t + 'ms</b><span>' + s.name + '</span><span style="opacity:.6">' + s.extra + '</span></div>';
    }).join('');
    var errs = ERRS.length ? ERRS.map(function (e) {
      return '<div style="color:#ff9b9b;border-bottom:1px solid #ffffff14;padding:3px 0">' + e.name + ': ' + e.extra + '</div>';
    }).join('') : '<div style="opacity:.6">مفيش أخطاء</div>';
    d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<b style="font-size:15px">تشخيص — ' + (window.DOOR_VER || '') + '</b>' +
      '<button id="diagClose" style="background:#ffffff1a;color:inherit;border:0;border-radius:8px;padding:6px 12px;font:inherit">إغلاق</button></div>' +
      '<div style="opacity:.75;margin-bottom:10px">boot: ' + (document.documentElement.getAttribute('data-boot') || '—') + ' · paint: ' + (painted ? 'تم' : 'لأ') + ' · ready: ' + (ready ? 'تم' : 'لأ') + '</div>' +
      '<div style="margin:6px 0 12px;display:flex;gap:8px"><button id="diagCopy" style="background:#2e6b4f;color:#fff;border:0;border-radius:8px;padding:8px 12px;font:inherit">انسخ التقرير</button>' +
      '<button id="diagSend" style="background:#274a6b;color:#fff;border:0;border-radius:8px;padding:8px 12px;font:inherit">ابعت التقرير</button></div>' +
      '<div style="opacity:.7;margin:8px 0 4px">الخطوات</div>' + rows +
      '<div style="opacity:.7;margin:12px 0 4px">الأخطاء</div>' + errs;
    document.body.appendChild(d);
    document.getElementById('diagClose').onclick = panel;
    document.getElementById('diagCopy').onclick = function () { copy(); };
    document.getElementById('diagSend').onclick = function () { if (!send()) copy(); };
  }
  function openIfAsked() {
    if ((location.hash || '').indexOf('diag') >= 0 || (location.search || '').indexOf('diag') >= 0) panel();
  }
  var taps = 0, tapAt = 0;
  function tap() {
    var t = Date.now();
    taps = (t - tapAt < 900) ? taps + 1 : 1;
    tapAt = t;
    if (taps >= 5) { taps = 0; panel(); }
  }

  window.__diag = {
    steps: STEPS, errors: ERRS, add: add, markPaint: markPaint, markReady: markReady,
    report: report, reportText: reportText, send: send, copy: copy, panel: panel, tapVersion: tap,
    isPainted: function () { return painted; }
  };
  try { document.documentElement.setAttribute('data-boot', 'booting'); } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      add('dom_ready', true);
      if (!painted) violation('still no synchronous paint at DOMContentLoaded');
      openIfAsked();
    });
  } else {
    add('dom_ready', true);
    if (!painted) violation('still no synchronous paint at DOMContentLoaded');
    openIfAsked();
  }
})();

/* ===== data.js ===== */
window.HUB_DATA = {"items":[{"ch":"reels","status":"منشور","type":"ريل","title":"برج بيزا كان مايل وهو بيتبني — مش بعد ما خلص","meta":"٨:٠٠ م","era":"","date":"2026-12-23"},{"ch":"reels","status":"منشور","type":"ريل","title":"الحلزون عنده آلاف الأسنان… ومش في بقه","meta":"٥:٠٠ م","era":"","date":"2026-12-23"},{"ch":"reels","status":"منشور","type":"ريل","title":"نبتون: أبعد كوكب عن الشمس وعنده أسرع رياح في المجموعة الشمسية #Shorts","meta":"٣:١٧ م","era":"","date":"2026-12-23"},{"ch":"reels","status":"منشور","type":"ريل","title":"فينيسيا واقفة على عواميد خشب مغروزة في الطين — من أكتر من ألف سنة","meta":"٨:٠٠ م","era":"","date":"2026-12-24"},{"ch":"reels","status":"منشور","type":"ريل","title":"مدينة كاملة تحت الأرض عاشت فيها آلاف الناس — في كابادوكيا","meta":"٥:٠٠ م","era":"","date":"2026-12-24"},{"ch":"reels","status":"منشور","type":"ريل","title":"أطول عمر بشري موثق ١٢٢ سنة و١٦٤ يوم — ومحدش كسره من ١٩٩٧","meta":"١٢:٠٠ م","era":"","date":"2026-12-24"},{"ch":"reels","status":"منشور","type":"ريل","title":"المشتري: كتلته أكبر من كل الكواكب التانية مجتمعة #Shorts","meta":"٨:٠٠ م","era":"","date":"2026-12-25"},{"ch":"reels","status":"منشور","type":"ريل","title":"القطب الشمالي: جليد عايم على المحيط… ومفيش أرض تحته #Shorts","meta":"٥:٠٠ م","era":"","date":"2026-12-25"},{"ch":"reels","status":"منشور","type":"ريل","title":"تيتان: بحيرات وبحار من الميثان السائل على قمر زحل #Shorts","meta":"١٢:٠٠ م","era":"","date":"2026-12-25"},{"ch":"mosques","status":"منشور","type":"ريل","title":"أربعة إيوانات غيّرت تخطيط المساجد","meta":"٣:١٢ م","era":"","date":"2026-12-27"},{"ch":"mosques","status":"منشور","type":"ريل","title":"ما المقرنصات؟","meta":"٢:٣٥ م","era":"","date":"2026-12-27"},{"ch":"mosques","status":"منشور","type":"ريل","title":"بابٌ من خشب ونحاس","meta":"٢:٠٠ م","era":"","date":"2026-12-27"},{"ch":"mosques","status":"منشور","type":"ريل","title":"الخطّ المحفور في محراب أولجايتو","meta":"١:٥٨ م","era":"","date":"2026-12-27"},{"ch":"mosques","status":"منشور","type":"ريل","title":"كيف تبدأ القبة من مربّع؟","meta":"١:٢٣ م","era":"","date":"2026-12-27"},{"ch":"mosques","status":"منشور","type":"ريل","title":"بوابةٌ من سبعة أمتار","meta":"٢:٠٠ م","era":"","date":"2026-12-28"},{"ch":"mosques","status":"منشور","type":"ريل","title":"الضريح","meta":"٢:٠٠ م","era":"","date":"2026-12-29"},{"ch":"riyada","status":"منشور","type":"ريل","title":"١٩٦٤ ثم ١٩٦٥: الحكاية اللي أنكرها أوينز بنفسه","meta":"٥:٠٠ م","era":"","date":"2026-12-29"},{"ch":"riyada","status":"منشور","type":"حلقة","title":"زامبيا 2012 — نفس المدينة | الطيارة وقعت في ليبرفيل، وبعد 19 سنة الكأس رجعت لنفس المكان","meta":"٣:٤٧ م","era":"","date":"2026-12-29"},{"ch":"mosques","status":"منشور","type":"ريل","title":"من هنا بدأ الموحدون","meta":"٢:٠٠ م","era":"","date":"2026-12-30"},{"ch":"mosques","status":"منشور","type":"ريل","title":"سيدي بومدين: الزليج الذي لا تُقرأ زخرفته بسرعة","meta":"١٠:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"mosques","status":"منشور","type":"حلقة","title":"سيدي بومدين في تلمسان: مسجدٌ على قبر شيخٍ ومئذنةٌ على طراز مراكش","meta":"٩:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"riyada","status":"منشور","type":"ريل","title":"«ما اتدعيتش أسلم على هتلر، وما اتدعيتش أسلم على رئيس أمريكا»","meta":"١٠:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"riyada","status":"منشور","type":"ريل","title":"نفس المدينة، وبعد 19 سنة | زامبيا 2012","meta":"١٠:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"riyada","status":"منشور","type":"ريل","title":"19 سنة في الظل | زامبيا 2012","meta":"١٠:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"riyada","status":"منشور","type":"ريل","title":"30 راكب، ولا واحد رجع | زامبيا 2012","meta":"١٠:٠٠ ص","era":"","date":"2026-12-30"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"سيدي بومدين: المسجد على التل","meta":"١٠:٠٠ ص","era":"","date":"2026-12-31"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"المحراب","meta":"٢:٠٠ م","era":"","date":"2026-12-31"},{"ch":"reels","status":"منشور","type":"ريل","title":"الإسكندر ساب إسكندرية وراح سيوة بنفسه يسأل معبد آمون","meta":"٧:٢٥ ص","era":"","date":"2026-12-31"},{"ch":"reels","status":"منشور","type":"حلقة","title":"سيوة: الإسكندر ساب إسكندرية وراح يسأل معبد آمون","meta":"٧:٢٢ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"منشور","type":"ريل","title":"الكاميرون ١٩٩٠: تسعة لاعبين هزموا حامل اللقب","meta":"٨:١٩ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"منشور","type":"حلقة","title":"الجزائر وألمانيا ١٩٨٢: كسبت ألمانيا وخرجت من المونديال","meta":"٨:١٧ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"منشور","type":"حلقة","title":"روجر ميلا ١٩٩٠: تسعة لاعبين هزموا حامل اللقب","meta":"٨:١٠ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"مجدول","type":"ريل","title":"إزاي اتعملت الحلقة: مفيش موسيقى ومفيش وشوش | زامبيا 2012","meta":"١٠:٠٠ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"مجدول","type":"ريل","title":"الكأس في نفس المدينة اللي ماتوا فيها | زامبيا 2012","meta":"١٠:٠٠ ص","era":"","date":"2026-12-31"},{"ch":"riyada","status":"مجدول","type":"ريل","title":"8-7 | زامبيا كسبت كوت ديفوار في ليبرفيل","meta":"١٠:٠٠ ص","era":"","date":"2026-12-31"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"سيدي بومدين: المدرسة داخل المجمع","meta":"١٠:٠٠ ص","era":"","date":"2027-01-01"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"سيدي بومدين: مئذنة القرميد","meta":"١٠:٠٠ ص","era":"","date":"2027-01-02"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"سيدي بومدين: القبّة التي سبقت المسجد","meta":"١٠:٠٠ ص","era":"","date":"2027-01-03"},{"ch":"mosques","status":"مجدول","type":"ريل","title":"سيدي بومدين: المدخل المزيّن","meta":"١٠:٠٠ ص","era":"","date":"2027-01-04"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"المسجد الأزرق في إسطنبول: ست مآذن لم يبنها أحدٌ قبله","meta":"٩:٠٠ ص","era":"","date":"2027-01-05"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"جامع تينمل في جبال الأطلس: مسجدٌ من الطوب كان قلب دولة","meta":"٩:٠٠ ص","era":"","date":"2027-01-08"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"الجامع الأموي في دمشق: ألف وثلاثمئة سنة وما زال يُصلّى فيه","meta":"٩:٠٠ ص","era":"","date":"2027-01-14"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"جامع جِنِّي في مالي: مسجدٌ من طين، يحميه أهله كل سنة","meta":"٩:٠٠ ص","era":"","date":"2027-01-20"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"مسجد كيلوا الكبير في تنزانيا: بُني من مرجان البحر","meta":"٩:٠٠ ص","era":"","date":"2027-01-23"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"ملوية سامراء: مسجدٌ لم يبقَ منه إلا سُلَّمٌ حلزوني","meta":"٩:٠٠ ص","era":"","date":"2027-01-26"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"بيت الرحمن في باندا آتشيه: رفضه أهله أولًا، ثم صار ملجأ للناس","meta":"٩:٠٠ ص","era":"","date":"2027-01-29"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"السليمانية في إسطنبول: سنان سمّاه «عمل الصانع المتمرّن»","meta":"٩:٠٠ ص","era":"","date":"2027-02-01"},{"ch":"mosques","status":"مجدول","type":"حلقة","title":"جامع بورصة الكبير: عشرون قبة بلا صحن","meta":"٩:٠٠ ص","era":"","date":"2027-02-04"}],"channels":[{"name":"مساجد الله / حكاية كل مسجد","detail":"حلقات عن تاريخ المساجد، ومعاها شورتس لكل مسجد.","href":"https://www.youtube.com/@masajed2026","kind":"يوتيوب"},{"name":"معلومة × دقيقة","detail":"معلومة جديدة كل يوم في ريل أقصر من دقيقة.","href":"https://www.youtube.com/@maloma_x_daqeqa","kind":"يوتيوب"},{"name":"حكاية × رياضة","detail":"حلقات تاريخ الكورة: الديربيات، المونديال، وأول مرة.","href":"https://www.youtube.com/channel/UCx_8u4M2iFdHgP0Ues1EoFQ","kind":"يوتيوب"},{"name":"معلومة × دقيقة","detail":"نفس الريلز على تيك توك، بوست كل يوم.","href":"https://www.tiktok.com/@maloma.x.daqeqa","kind":"تيك توك"},{"name":"حكاية كل مسجد","detail":"شورتس المساجد على تيك توك.","href":"https://www.tiktok.com/@hekayet.masajed","kind":"تيك توك"}],"apps":[{"name":"داشبورد الأسهم","detail":"أسهم البورصة المصرية المتوافقة شرعًا، بفلاتر ومحفظتك.","href":"https://ahmed-mahalli.github.io/egx/"},{"name":"محلّي وفلوسي","detail":"حسابات المحل والبيت والمديونيات في تطبيق واحد.","href":"https://ahmed-mahalli.github.io/mahalli/"}],"pages":[],"tasksOpen":[],"tasksDone":[],"archive":[{"id":"uHL-1Lp6xyI","title":"جامع شاه جهان في ثتة: ثلاثٌ وتسعون قبة... ولا مئذنة | حكاية مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/uHL-1Lp6xyI","note":"","section":"current"},{"id":"ShVOXYfjzcM","title":"جامع الستين قبة.. ستون عمودًا وواحد وثمانون قبة في غابة بنغلاديش | حكاية مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/ShVOXYfjzcM","note":"","section":"current"},{"id":"0_85Qt_vaag","title":"مسجد الستين قبة.. وليس فيه ستين قبة","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/0_85Qt_vaag","note":"","section":"current"},{"id":"DqIZupQu3h0","title":"ستون عمودًا وواحد وثمانون قبة","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/DqIZupQu3h0","note":"","section":"current"},{"id":"ltdycRT5ZYc","title":"بقي وحده في العراء محفوظًا بالطوب والطين","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/ltdycRT5ZYc","note":"","section":"current"},{"id":"mRNMGRRWFIw","title":"لماذا «الستين قبة»؟ رأيان في الاسم","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/mRNMGRRWFIw","note":"","section":"current"},{"id":"RX6pEbEsQ9o","title":"لماذا بقي هذا المسجد وحده؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/RX6pEbEsQ9o","note":"","section":"current"},{"id":"BqNzx53eM24","title":"جامع شاه جهان في ثتة - ٩٣ قبة، ولا مئذنة | حكاية مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-08","href":"https://youtu.be/BqNzx53eM24","note":"","section":"current"},{"id":"njKuOo9ihUU","title":"خوذة الفايكنج بقرنين… الصورة جت من الأوبرا مش من التاريخ","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=njKuOo9ihUU","note":"","section":"current"},{"id":"fPQpEttbDGg","title":"يوم على الزهرة أطول من سنتها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=fPQpEttbDGg","note":"","section":"current"},{"id":"4w5hzIbGWow","title":"البرق أسخن من سطح الشمس بخمس مرات","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=4w5hzIbGWow","note":"","section":"current"},{"id":"t4_yLbSMmEo","title":"سحابة واحدة فوقك ممكن توزن 500 طن","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=t4_yLbSMmEo","note":"","section":"current"},{"id":"ZP0f0MTqFu4","title":"أقدم غابة في العالم اتلقت في مكان اسمه القاهرة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=ZP0f0MTqFu4","note":"","section":"current"},{"id":"Z4YMM85mBMw","title":"في الفضاء ممكن انفجار يحصل جنبك ومتسمعش حاجة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=Z4YMM85mBMw","note":"","section":"current"},{"id":"vW8fDVREU3Q","title":"قبة الصخرة في القدس: من عبد الملك إلى ذهب الملك حسين | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/vW8fDVREU3Q","note":"","section":"current"},{"id":"B5FyrnAq2P8","title":"اختبأ سنة كاملة في خرائبه","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/B5FyrnAq2P8","note":"","section":"current"},{"id":"pLst28fNtws","title":"ثمانون كيلوغراماً من ذهب: كيف صارت قبة الصخرة ذهبية؟ | حكاية كل مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/pLst28fNtws","note":"","section":"current"},{"id":"c1GiqphsuyY","title":"أقدم نص قرآني على بناء إسلامي: شريط قبة الصخرة الكوفي | حكاية كل مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/c1GiqphsuyY","note":"","section":"current"},{"id":"l1hzMulXhOg","title":"لماذا بنى عبد الملك قبة الصخرة في زمن الفتنة؟ | حكاية كل مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/l1hzMulXhOg","note":"","section":"current"},{"id":"hnDyBClOsTc","title":"من كنيسة إلى مسجد: صلاح الدين وقبة الصخرة | حكاية كل مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-07","href":"https://youtu.be/hnDyBClOsTc","note":"","section":"current"},{"id":"7JAR9FsWEGo","title":"مكتبة الإسكندرية ما اتحرقتش في ليلة واحدة، والحكاية أطول من كده","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=7JAR9FsWEGo","note":"","section":"current"},{"id":"gkdPKZkt6o4","title":"حكاية الإسماعيلي (4): كأس مصر، أول مرة سنة 1997 وتاني مرة سنة 2000","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=gkdPKZkt6o4","note":"","section":"current"},{"id":"4lCeg2oT6FE","title":"قناة بنما… أكتر من 27 ألف ماتوا قبل ما تفتح","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=4lCeg2oT6FE","note":"","section":"current"},{"id":"K2SuZgcPHrE","title":"مكسيكو سيتي بتهبط في الأرض 35 سنتيمتر كل سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=K2SuZgcPHrE","note":"","section":"current"},{"id":"dvDNOwqDvPQ","title":"كوباية عصير واحدة بتاخد نص رصيدك من السكر في اليوم","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=dvDNOwqDvPQ","note":"","section":"current"},{"id":"6p0JZ0jRMac","title":"خوذة الفايكنج بقرنين… اختراع مصمم أزياء في أوبرا 1876","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=6p0JZ0jRMac","note":"","section":"current"},{"id":"9FFvMODawwo","title":"سور الصين 21196 كيلومتر… واللي في الصور أغلبه من عهد مينج","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-07","href":"https://www.youtube.com/watch?v=9FFvMODawwo","note":"","section":"current"},{"id":"7716606302767598869","title":"القرنين اللي على خوذة الفايكنج ملهاش أي علاقة بالفايكنج 😅 #تاريخ #فايكنج #معلومات #حقائق_تاريخية","type":"ريل","ch":"tiktok_reels","status":"منشور","date":"2026-12-07","href":"https://www.tiktok.com/@maloma.x.daqeqa/video/7716606302767598869","note":"","section":"current"},{"id":"7716591534707084565","title":"الماموث كان لسه بيمشي على الأرض بعد ما الهرم الأكبر اتبني 🐘 #الماموث #مصر_القديمة #تاريخ #معلومات","type":"ريل","ch":"tiktok_reels","status":"منشور","date":"2026-12-07","href":"https://www.tiktok.com/@maloma.x.daqeqa/video/7716591534707084565","note":"","section":"current"},{"id":"ucUVBSdNwbk","title":"مسجد ابن طولون في القاهرة: أقدم مسجدٍ بقي على صورته، ومئذنةٌ سلّمها في الخارج | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-06","href":"https://youtu.be/ucUVBSdNwbk","note":"","section":"current"},{"id":"P1T8UqlXelE","title":"جامع الصالح طلائع في القاهرة: الجامع الذي بُني لرأس الحسين... فرفض الخليفة | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-06","href":"https://youtu.be/P1T8UqlXelE","note":"","section":"current"},{"id":"ap5Hz76At5k","title":"أول مسجد في الإسلام: بناه النبي من الطين وجريد النخل | حكاية كل مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-06","href":"https://youtu.be/ap5Hz76At5k","note":"","section":"current"},{"id":"kD2SRm2vmXg","title":"جامع شيرامان: أول مسجد في الهند؟ | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-04","href":"https://youtu.be/kD2SRm2vmXg","note":"","section":"current"},{"id":"_1W3eP_owok","title":"المصباح الذي يعتقدون أنه مشتعل منذ نشأة المسجد | جامع شيرامان #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-04","href":"https://youtu.be/_1W3eP_owok","note":"","section":"current"},{"id":"a_dl8uso8PA","title":"629 أم القرن الحادي عشر؟ ماذا يقول المؤرخون | جامع شيرامان #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-04","href":"https://youtu.be/a_dl8uso8PA","note":"","section":"current"},{"id":"Qvsr7wjukz8","title":"الملك الذي رأى القمر ينشق نصفين | جامع شيرامان #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-04","href":"https://youtu.be/Qvsr7wjukz8","note":"","section":"current"},{"id":"l2_U8ugciHU","title":"جامع جنّي الكبير في مالي: أكبر مبنى من الطين في العالم يُطلى من جديد كل عام | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/l2_U8ugciHU","note":"","section":"current"},{"id":"ZzCGpbJ0JUc","title":"هل انتقد المقريزي من جدّد جامع الأقمر؟ #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/ZzCGpbJ0JUc","note":"","section":"current"},{"id":"YLzcVHQ0aBI","title":"ما سرّ البئر القديمة في جامع الأقمر؟ #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/YLzcVHQ0aBI","note":"","section":"current"},{"id":"MUedIFsLAhU","title":"مبنى نسخ واجهة جامع الأقمر وهو ليس مسجدًا #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/MUedIFsLAhU","note":"","section":"current"},{"id":"rvqE7joumG8","title":"كيف يموّل مسجد نفسه منذ تسعة قرون؟ #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/rvqE7joumG8","note":"","section":"current"},{"id":"fwddd-T-T1w","title":"من الخراب إلى جامع جنّي الحالي سنة 1907 #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/fwddd-T-T1w","note":"","section":"current"},{"id":"AoK0pzlWeUE","title":"كل سنة مدينة كاملة تطلي مسجدها بالطين! #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/AoK0pzlWeUE","note":"","section":"current"},{"id":"ou_HKVtKkZU","title":"أكبر مبنى من الطين في العالم! جامع جنّي في مالي #Shorts","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-03","href":"https://youtu.be/ou_HKVtKkZU","note":"","section":"current"},{"id":"qBsyg-So-Xk","title":"جامع الأقمر.. من أقدم الواجهات الحجرية المزخرفة في القاهرة | حكاية مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/qBsyg-So-Xk","note":"","section":"current"},{"id":"NYAOvcqJvx0","title":"مسجد شيآن الكبير: أُغلق ثم عاد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/NYAOvcqJvx0","note":"","section":"current"},{"id":"dYbEJ0qp9Nc","title":"مسجد شيآن الكبير: أين المئذنة؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/dYbEJ0qp9Nc","note":"","section":"current"},{"id":"3xLxXrLzKIA","title":"الوزير الذي بقي اسمه في الحجر","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/3xLxXrLzKIA","note":"","section":"current"},{"id":"O4K7SAzEJYQ","title":"لماذا بُني جامع الأقمر بلا مئذنة أصلية؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/O4K7SAzEJYQ","note":"","section":"current"},{"id":"7dhzhkZlVpc","title":"جامع الأقمر: واجهة تحكي | حكاية مسجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-02","href":"https://youtu.be/7dhzhkZlVpc","note":"","section":"current"},{"id":"L-BTuTf5uAk","title":"الجامع الكبير في شيآن: مسجد بسقف صيني وخط عربي عمره أكثر من ألف ومئتي عام | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/L-BTuTf5uAk","note":"","section":"current"},{"id":"M_31Ypp6r34","title":"مسجد شيآن الكبير: مسجدٌ بلا قبة","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/M_31Ypp6r34","note":"","section":"current"},{"id":"u1TPQZA7Q5Q","title":"المسجد النبوي: من ثلاثين مترًا إلى ثمانيةٍ وتسعين ألف متر","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/u1TPQZA7Q5Q","note":"","section":"current"},{"id":"AWB4MDTS2Io","title":"المسجد النبوي: من أين جاءت القبة الخضراء؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/AWB4MDTS2Io","note":"","section":"current"},{"id":"zPS6ln5pbOo","title":"مسجد أبي الحجاج: لماذا سُمّي المسجد المعلّق؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/zPS6ln5pbOo","note":"","section":"current"},{"id":"QGGcP9v8u4w","title":"مسجد أبي الحجاج: من هو الشيخ أبو الحجاج؟","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/QGGcP9v8u4w","note":"","section":"current"},{"id":"42gxI1buA-o","title":"المسجد الأقصى: صلاح الدين وإعادة الأقصى مسجدًا","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/42gxI1buA-o","note":"","section":"current"},{"id":"Biu7kRcpzks","title":"مسجد أبي الحجاج: مسجدٌ داخل معبد فرعوني","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/Biu7kRcpzks","note":"","section":"current"},{"id":"U1G15BEmmOM","title":"المسجد الأقصى: العهدة العمرية وقبة الصخرة","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/U1G15BEmmOM","note":"","section":"current"},{"id":"SVrqcFlc3d4","title":"المسجد النبوي: مسجدٌ من الطين وجريد النخل","type":"شورت","ch":"mosques","status":"منشور","date":"2026-12-01","href":"https://youtu.be/SVrqcFlc3d4","note":"","section":"current"},{"id":"ZTUBRglU6aE","title":"المسجد النبوي: حكاية ألف وأربعمائة سنة | مساجد الله","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/ZTUBRglU6aE","note":"","section":"current"},{"id":"hmMrPq1lkFM","title":"المسجد الحرام: حكاية المسجد عبر القرون | مساجد الله","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/hmMrPq1lkFM","note":"","section":"current"},{"id":"gWNuLyTg1ZE","title":"مسجد أبي الحجاج في الأقصر: حكاية المسجد داخل المعبد | مساجد الله","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/gWNuLyTg1ZE","note":"","section":"current"},{"id":"Q7UDeRH3IXc","title":"المسجد الأقصى: حكاية المسجد عبر القرون | مساجد الله","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/Q7UDeRH3IXc","note":"","section":"current"},{"id":"GxRaGF6tPeQ","title":"المسجد الأقصى: ليس مبنىً واحدًا","type":"شورت","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/GxRaGF6tPeQ","note":"","section":"current"},{"id":"vLdOV_-uMqU","title":"#تاريخ_المساجد #مكة_المكرمة #المسجد_الحرام","type":"شورت","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/vLdOV_-uMqU","note":"","section":"current"},{"id":"9d_iUiGn8wE","title":"#المسجد_الحرام #مكة_المكرمة #تاريخ_المساجد","type":"شورت","ch":"mosques","status":"منشور","date":"2026-11-30","href":"https://youtu.be/9d_iUiGn8wE","note":"","section":"current"},{"id":"92V-NeykVrM","title":"#المسجد_الحرام #مكة_المكرمة","type":"شورت","ch":"mosques","status":"منشور","date":"2026-11-29","href":"https://youtu.be/92V-NeykVrM","note":"","section":"current"},{"id":"7ZO6MIg1H1M","title":"حكاية المسجد الحرام في أقل من 3 دقايق 🕋الكعبة أقدم من المسجد نفسه، فمين وسّعه عبر 14 قرن","type":"شورت","ch":"mosques","status":"منشور","date":"2026-11-29","href":"https://youtu.be/7ZO6MIg1H1M","note":"","section":"current"},{"id":"6rxE9weCWFA","title":"الصحرا البيضاء في مصر مش حاجة اتبنت، الريح نحتتها","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=6rxE9weCWFA","note":"","section":"current"},{"id":"4MRHbPNrVR8","title":"نابليون مكانش قصير… الرقم كان بالمقياس الفرنساوي","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=4MRHbPNrVR8","note":"","section":"current"},{"id":"SG0d6Zc7ciQ","title":"الماموث كان لسه عايش بعد ما الهرم الأكبر اتبني","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=SG0d6Zc7ciQ","note":"","section":"current"},{"id":"OsTvo6JcUyY","title":"وادي الحيتان: حيتان بأرجل وأصابع في صحراء الفيوم","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=OsTvo6JcUyY","note":"","section":"current"},{"id":"EfnteySxepY","title":"حكاية الإسماعيلي (3): تلات ألقاب دوري، آخرها بقاله 24 سنة","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=EfnteySxepY","note":"","section":"current"},{"id":"1WtwvrVnqgs","title":"ليه ساعة القمر الصناعي ماشية أسرع من ساعتك؟ 38 ميكروثانية كل يوم","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=1WtwvrVnqgs","note":"","section":"current"},{"id":"XW1s2U203DU","title":"الأهرامات: عمال بأجر مش عبيد، وهيرودوت مش الدليل","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=XW1s2U203DU","note":"","section":"current"},{"id":"USPKv56lHUM","title":"بير طويل: أرض محدش عايزها، ومصر والسودان كل واحد سايبها للتاني","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=USPKv56lHUM","note":"","section":"current"},{"id":"JOdIQuXLqHA","title":"حجر رشيد: الحجر نفسه مكانش السر، واليوناني هو اللي فك اللغة","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=JOdIQuXLqHA","note":"","section":"current"},{"id":"oAEluPC3rzg","title":"قناة السويس: مصر حفرتها بالسخرة، وباعت نصيبها بـ 4 مليون جنيه","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=oAEluPC3rzg","note":"","section":"current"},{"id":"17Folgx9b4g","title":"حكاية الإسماعيلي (2): أول نادٍ مصري يفوز بدوري أبطال أفريقيا","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=17Folgx9b4g","note":"","section":"current"},{"id":"oXxFAB9Qau4","title":"من أين جاءت 8 أكواب الماء و10 آلاف خطوة و\"الفطار أهم وجبة\"؟","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=oXxFAB9Qau4","note":"","section":"current"},{"id":"ISD5mBlqt8c","title":"كيف نُقل معبد أبو سمبل؟ 1036 كتلة حجرية و208 أمتار في أربع سنوات","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=ISD5mBlqt8c","note":"","section":"current"},{"id":"2Kx2WtRskUA","title":"حكاية الإسماعيلي (1): نادٍ بُني بتبرعات أهل الإسماعيلية سنة 1921","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=2Kx2WtRskUA","note":"","section":"current"},{"id":"5-k7F9AZ9Ns","title":"نهر النيل بيعدي على 11 دولة! #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=5-k7F9AZ9Ns","note":"","section":"current"},{"id":"KG0Rd8jfBy0","title":"اليوم اللي وقف فيه الجيش المصري زحف المغول! #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=KG0Rd8jfBy0","note":"","section":"current"},{"id":"s13IJePoid0","title":"الآية التي تكررت 31 مرة في سورة واحدة #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=s13IJePoid0","note":"","section":"current"},{"id":"o75EyXi57Ew","title":"الهرم الأكبر فضل أطول مبنى في العالم حوالي 3800 سنة! #shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=o75EyXi57Ew","note":"","section":"current"},{"id":"4mRSeX_ot88","title":"نينتندو عمرها أكتر من 140 سنة وبدأت بكروت لعب! #shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=4mRSeX_ot88","note":"","section":"current"},{"id":"K_kiEthb10c","title":"الموزة توت والفراولة لأ! ازاي؟ #shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=K_kiEthb10c","note":"","section":"current"},{"id":"LptA2Gb1m1k","title":"أقصر حرب في التاريخ خلصت في 38 دقيقة! #shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=LptA2Gb1m1k","note":"","section":"current"},{"id":"X9h9fFl7khU","title":"أين فيتامين سي أكثر: البرتقال أم الفلفل الأحمر؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=X9h9fFl7khU","note":"","section":"current"},{"id":"cijUNpv_BOU","title":"هل يزيد طول برج إيفل في الصيف؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=cijUNpv_BOU","note":"","section":"current"},{"id":"eomORSC-Xhs","title":"لماذا للأخطبوط ثلاثة قلوب ودمه أزرق؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=eomORSC-Xhs","note":"","section":"current"},{"id":"AYi4zxaZFRc","title":"أول منتخب عربي وأفريقي في كأس العالم: مصر 1934 #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=AYi4zxaZFRc","note":"","section":"current"},{"id":"-8ho6pKozU4","title":"هل عاشت كليوباترا أقرب إلينا من بناء الهرم الأكبر؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=-8ho6pKozU4","note":"","section":"current"},{"id":"MjqSiMfX-eg","title":"هل لفة الزهرة حول نفسها أطول من سنتها؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=MjqSiMfX-eg","note":"","section":"current"},{"id":"kapyeRQ3Fd8","title":"هل جامعة أكسفورد أقدم من إمبراطورية الأزتك؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=kapyeRQ3Fd8","note":"","section":"current"},{"id":"M7__kJv5uK8","title":"لماذا يبقى العسل صالحًا آلاف السنين؟ #Shorts","type":"ريل","ch":"reels","status":"منشور","date":null,"href":"https://www.youtube.com/watch?v=M7__kJv5uK8","note":"","section":"current"},{"id":"Gmef8oCA8JU","title":"اللهم صلي علي سيدنا محمد","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-02-01","href":"https://youtu.be/Gmef8oCA8JU","note":"","section":"old"},{"id":"tHzB1DlL8O0","title":"الشيخ خالد الجليل","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-02-01","href":"https://youtu.be/tHzB1DlL8O0","note":"","section":"old"},{"id":"ZMilWIedK7I","title":"تلاوة رائعة","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-01-28","href":"https://youtu.be/ZMilWIedK7I","note":"","section":"old"},{"id":"RU2B1ATfE5o","title":"وسارعوا# الي # مغفرة # من #ربكم","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-01-26","href":"https://youtu.be/RU2B1ATfE5o","note":"","section":"old"},{"id":"ge4WN0-mcJY","title":"#تلاوة رائعة","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-01-24","href":"https://youtu.be/ge4WN0-mcJY","note":"","section":"old"},{"id":"HYvBA-U7WrY","title":"#من #اجمل # التلاوات","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-01-24","href":"https://youtu.be/HYvBA-U7WrY","note":"","section":"old"},{"id":"TlSjmbTQJqo","title":"رائعة المنشاوي","type":"حلقة","ch":"mosques","status":"غير مُدرَج","date":"2020-01-24","href":"https://youtu.be/TlSjmbTQJqo","note":"","section":"old"},{"id":"s7kbaVOnUr0","title":"مسجد السلطان حسن: مسجدٌ لم يُدفن فيه بانيه | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=s7kbaVOnUr0","note":"","section":"current"},{"id":"YUPXmz-5jfg","title":"الجامع الكبير بقرطبة: مسجدٌ صار كاتدرائية | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-10","href":"https://www.youtube.com/watch?v=YUPXmz-5jfg","note":"","section":"current"},{"id":"9l3MWTyWEqw","title":"جامع عقبة بن نافع في القيروان، تونس: أقدم مسجد باقٍ في المغرب الإسلامي | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=9l3MWTyWEqw","note":"","section":"current"},{"id":"BYdMSHTCfpw","title":"مسجد ديماك الكبير: مسجدٌ بلا قبة على ساحل جاوة | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=BYdMSHTCfpw","note":"","section":"current"},{"id":"fT3VIrK0l5Q","title":"ملوية سامراء: برجٌ يدور فوق مدينة | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=fT3VIrK0l5Q","note":"","section":"current"},{"id":"yiE335K9qAU","title":"مسجد الجمعة في دربند: مسجدٌ صار سجنًا ثم عاد | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=yiE335K9qAU","note":"","section":"current"},{"id":"qEuYWyG3YHY","title":"مسجد الكتبية بمراكش: مسجدٌ في مسجدين | حكاية كل مسجد","type":"حلقة","ch":"mosques","status":"منشور","date":"2026-12-19","href":"https://www.youtube.com/watch?v=qEuYWyG3YHY","note":"","section":"current"},{"id":"zfk-Puepe1U","title":"القمر بيبعد عن الأرض 3.8 سنتيمتر كل سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=zfk-Puepe1U","note":"","section":"current"},{"id":"O6aI5bLAhFo","title":"حكاية الإسماعيلي (5): أول هبوط بعد ٦٨ سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-08","href":"https://www.youtube.com/watch?v=O6aI5bLAhFo","note":"","section":"current"},{"id":"KAvTft8ynaM","title":"أعمق نقطة في البحر: 10,935 متر تحت السطح","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=KAvTft8ynaM","note":"","section":"current"},{"id":"dVs9Waeuz5s","title":"بين الستيجوسور وتيركس 80 مليون سنة.. وتيركس أقرب لينا","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=dVs9Waeuz5s","note":"","section":"current"},{"id":"9G_wg32oX-k","title":"ضوء الشمس اتحرك قبل ما تقرا الجملة دي بـ8 دقائق و20 ثانية","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=9G_wg32oX-k","note":"","section":"current"},{"id":"SnTred9cRSo","title":"المولود بيبدأ بحوالي 300 عظمة.. إزاي بيبقى 206 بس؟","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=SnTred9cRSo","note":"","section":"current"},{"id":"e7Ph99GhHH8","title":"أعمق نقطة في البحر 10,935 متر.. أعمق من إيفرست بحوالي ألفين متر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-09","href":"https://www.youtube.com/watch?v=e7Ph99GhHH8","note":"","section":"current"},{"id":"s491xeAQtOw","title":"كولا: أعمق حفرة حفرها الإنسان في الأرض","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=s491xeAQtOw","note":"","section":"current"},{"id":"e4qDIQwYeLI","title":"إيزنر وماهو: أطول ماتش تنس في التاريخ","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=e4qDIQwYeLI","note":"","section":"current"},{"id":"ThjyaEbbOyQ","title":"القرش أقدم من الشجر: 450 مليون سنة في البحر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=ThjyaEbbOyQ","note":"","section":"current"},{"id":"etgtqOLM7BU","title":"ماراثون: ليه المسافة 42 كم و195 متر بالظبط؟","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-14","href":"https://www.youtube.com/watch?v=etgtqOLM7BU","note":"","section":"current"},{"id":"ImJkB7a-CG8","title":"هاشيما: الجزيرة اللي بقت مدينة فاضية في البحر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-14","href":"https://www.youtube.com/watch?v=ImJkB7a-CG8","note":"","section":"current"},{"id":"ckmhxFGebXQ","title":"مايكروبيوم: البكتيريا اللي في جسمك مش 10 أضعاف خلاياك","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-14","href":"https://www.youtube.com/watch?v=ckmhxFGebXQ","note":"","section":"current"},{"id":"7oiyzwo2B_A","title":"أكبر بركان في المجموعة الشمسية مش على الأرض… على المريخ واسمه أوليمبوس مونس","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=7oiyzwo2B_A","note":"","section":"current"},{"id":"3L5U2IZLZqQ","title":"الطماطم اللي في السلطة كل يوم… أوروبا خافت منها أكتر من ٢٠٠ سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=3L5U2IZLZqQ","note":"","section":"current"},{"id":"gPYwKuO8LSU","title":"إيجين: بحيرة حمضها 0.1 وعمال بيشتغلوا جواها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=gPYwKuO8LSU","note":"","section":"current"},{"id":"zWuZDnjKiPQ","title":"الزرافة عندها نفس عدد فقرات رقبتك… والفرق كله في حجم الفقرة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=zWuZDnjKiPQ","note":"","section":"current"},{"id":"A7SRF57Mfyk","title":"الحوت الأزرق أكبر حيوان عاش على الأرض… وقلبه أكبر قلب في أي حيوان","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=A7SRF57Mfyk","note":"","section":"current"},{"id":"MUdcHY3fXYA","title":"أعلى صوت في التاريخ: انفجار كراكاتوا 1883 اتسمع على بعد 4,800 كيلومتر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=MUdcHY3fXYA","note":"","section":"current"},{"id":"38VCzNapodo","title":"٧١ في المية من سطح الأرض مياه… وأقل من ١ في المية منها سهل نوصلها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=38VCzNapodo","note":"","section":"current"},{"id":"R3nBsiOE0GU","title":"قطر الأرض مش واحد… في فرق بين خط الاستواء والقطبين","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=R3nBsiOE0GU","note":"","section":"current"},{"id":"bjjd9C4TSJA","title":"توت عنخ آمون: شهرته جاية من مقبرته مش من حكمه","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=bjjd9C4TSJA","note":"","section":"current"},{"id":"x2WD3rwuYtk","title":"ليه الساعة ٦٠ دقيقة؟ الحكاية بدأت في بابل","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=x2WD3rwuYtk","note":"","section":"current"},{"id":"yEo1DIgEotw","title":"الكبد أكبر عضو داخلي في جسمك… ولو اتشال منه تلتين بيرجع","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-15","href":"https://www.youtube.com/watch?v=yEo1DIgEotw","note":"","section":"current"},{"id":"52hBJ054JLg","title":"بيج بن اللي في دماغك مش اسم البرج… ده اسم الجرس اللي جواه","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=52hBJ054JLg","note":"","section":"current"},{"id":"WZXqt-4QnHw","title":"اليوم على الأرض بيطول كل قرن… ١.٧ مللي ثانية كل ١٠٠ سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=WZXqt-4QnHw","note":"","section":"current"},{"id":"6GMLCPGj_4Y","title":"دب الماء: الكائن اللي بيعيش في الفضاء","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=6GMLCPGj_4Y","note":"","section":"current"},{"id":"miJ9pfBYTAw","title":"النملة تشيل أكتر من ٥٠ ضعف وزنها… وكل النمل على الأرض أثقل من الطيور والثدييات البرية كلها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=miJ9pfBYTAw","note":"","section":"current"},{"id":"KBRPbVE3Q4Q","title":"القرش أقدم من الشجر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=KBRPbVE3Q4Q","note":"","section":"current"},{"id":"zasItnRsnCw","title":"شيمبورازو: أبعد نقطة عن مركز الأرض مش إيفرست","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=zasItnRsnCw","note":"","section":"current"},{"id":"SJ0mBgWoSuY","title":"أنتاركتيكا صحرا… أكبر صحرا في العالم متغطية تلج","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=SJ0mBgWoSuY","note":"","section":"current"},{"id":"Hoo_5IGaMss","title":"الشمس بتخسر ٤ مليون طن كل ثانية… وده اللي مخلينا عايشين","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=Hoo_5IGaMss","note":"","section":"current"},{"id":"3ugsIZycvp0","title":"سور برلين: الليلة اللي اتفتح فيها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=3ugsIZycvp0","note":"","section":"current"},{"id":"g4Q11H_pk48","title":"البطريق الإمبراطور بيحضن البيضة ٩ أسابيع من غير أكل","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=g4Q11H_pk48","note":"","section":"current"},{"id":"6E4ZaoKx-Jg","title":"قلب الطنان بيدق ١٢٠٠ نبضة في الدقيقة وهو طاير","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=6E4ZaoKx-Jg","note":"","section":"current"},{"id":"OtfDOHG6lfA","title":"حقيقة رقم ١: الأخطبوط عنده تلات قلوب","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=OtfDOHG6lfA","note":"","section":"current"},{"id":"axwzk5GYcPk","title":"حقيقة رقم ٢: قنديل البحر عايش من غير مخ ولا قلب","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=axwzk5GYcPk","note":"","section":"current"},{"id":"MdJXeZdkYRk","title":"هيراكليون: مدينة مصرية غرقت تحت البحر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=MdJXeZdkYRk","note":"","section":"current"},{"id":"PG_7DN1UZjI","title":"حقيقة رقم ٣: الدلفين بينام بنص مخه بس","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=PG_7DN1UZjI","note":"","section":"current"},{"id":"HG64uUhqUsg","title":"حقيقة رقم ٤: زحل هو الكوكب الوحيد اللي هيعوم في المية","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=HG64uUhqUsg","note":"","section":"current"},{"id":"Cb19T4Nf_5A","title":"حقيقة رقم ٥: عين النعامة أكبر من مخها","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=Cb19T4Nf_5A","note":"","section":"current"},{"id":"b8fGQ0-VLw4","title":"القنديل اللي بيرجع يبدأ حياته من الأول","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=b8fGQ0-VLw4","note":"","section":"current"},{"id":"Qv4VsChwh3M","title":"البحر الميت مش بحر… بحيرة مالحة بنسبة ٣٤ في المية وأخفض نقطة على سطح الأرض","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=Qv4VsChwh3M","note":"","section":"current"},{"id":"iJDYyvWho7I","title":"حقيقة رقم ٦: الفهد أسرع حيوان بري، بس مش لمسافة طويلة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=iJDYyvWho7I","note":"","section":"current"},{"id":"e0B8DEcyw38","title":"أنتيكيثيرا: أول كمبيوتر في التاريخ؟","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=e0B8DEcyw38","note":"","section":"current"},{"id":"S4lEWW6sprM","title":"حقيقة رقم ٧: النجم البحري بيطلّع ذراع جديدة مكان اللي بتضيع","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=S4lEWW6sprM","note":"","section":"current"},{"id":"cM1EgtumwOw","title":"أبرد درجة حرارة اتسجلت على الأرض: ٨٩.٢ تحت الصفر في أنتاركتيكا سنة ١٩٨٣","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=cM1EgtumwOw","note":"","section":"current"},{"id":"Bmc5AkL3bqU","title":"قبو البذور اللي بيحفظ زراعة العالم","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=Bmc5AkL3bqU","note":"","section":"current"},{"id":"wc09fS-wLZ4","title":"خطوط نازكا: رسومات في الصحرا عمرها 2000 سنة","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=wc09fS-wLZ4","note":"","section":"current"},{"id":"LGBFMId_9Io","title":"ماتشو بيتشو: مدينة الإنكا اللي فوق السحاب","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=LGBFMId_9Io","note":"","section":"current"},{"id":"hT1l1MHydY4","title":"البتراء: مدينة كاملة منحوتة في الصخر","type":"ريل","ch":"reels","status":"منشور","date":"2026-12-19","href":"https://www.youtube.com/watch?v=hT1l1MHydY4","note":"","section":"current"},{"id":"oG5WdnHDGb8","title":"ديربي القاهرة: مئة وتسع سنوات بين الأحمر والأبيض | الجزء الأول","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-10","href":"https://www.youtube.com/watch?v=oG5WdnHDGb8","note":"","section":"current"},{"id":"f50krYR8NXw","title":"ضاع موسم كامل في دقيقة واحدة | ديربي القاهرة ١٩٧١","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-10","href":"https://www.youtube.com/watch?v=f50krYR8NXw","note":"","section":"current"},{"id":"ZPRCmpWw90A","title":"ديربي القاهرة: مئة وتسع سنوات بين الأحمر والأبيض | الجزء الثاني","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-11","href":"https://www.youtube.com/watch?v=ZPRCmpWw90A","note":"","section":"current"},{"id":"p0zonglej0c","title":"٩ فبراير ١٩١٧: أول ماتش موثّق بين الأهلي والمختلط","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=p0zonglej0c","note":"","section":"current"},{"id":"gZ2jEEVyzqA","title":"٦–١: أكبر نتيجة في تاريخ ديربي الأهلي والزمالك","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=gZ2jEEVyzqA","note":"","section":"current"},{"id":"ueRe-VTEVcc","title":"جوهانسبرج ١٩٩٤: أول مرة الديربي يخرج من القاهرة","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=ueRe-VTEVcc","note":"","section":"current"},{"id":"O4T0EgV993Q","title":"٢٦ يونيو ١٩٩٢: أيمن شوقي في الدقيقة ٩٢","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=O4T0EgV993Q","note":"","section":"current"},{"id":"9xVGrCrUWD0","title":"٢٠٢٠: نهائي أفريقيا بين فريقين من مدينة واحدة","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=9xVGrCrUWD0","note":"","section":"current"},{"id":"woTty5aVaY4","title":"ديربي الغضب: ميلان × إنتر | مئة وثمانية عشر عامًا في مدينة واحدة","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-12","href":"https://www.youtube.com/watch?v=woTty5aVaY4","note":"","section":"current"},{"id":"hY0nzGuOse0","title":"ديربي شمال لندن: الحكاية اللي بدأت بتصويت","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=hY0nzGuOse0","note":"","section":"current"},{"id":"_x51LQ_Hhdo","title":"مارس ١٩١٩: ١٨ صوت مقابل ٨ | كيف دخل أرسنال الدرجة الأولى؟ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=_x51LQ_Hhdo","note":"","section":"current"},{"id":"YtMIeJ0gYl8","title":"الدقيقة ٨٨: اللقب اتحسم في ملعب الجار | ١٩٧١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=YtMIeJ0gYl8","note":"","section":"current"},{"id":"G82ldefuebQ","title":"٣-١ في ويمبلي: نصف نهائي ١٩٩١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=G82ldefuebQ","note":"","section":"current"},{"id":"TCCqXHc831E","title":"انتقال مجاني هزّ شمال لندن | صيف ٢٠٠١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=TCCqXHc831E","note":"","section":"current"},{"id":"A1w7dLz50iI","title":"٤-٤ في وايت هارت لين: ليلة ٢٠٠٨ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=A1w7dLz50iI","note":"","section":"current"},{"id":"uUbuBcKFLj8","title":"مارس ١٩٠٨: ٤٤ رجلاً انفصلوا عن ميلان | ديربي الغضب #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=uUbuBcKFLj8","note":"","section":"current"},{"id":"MasJ8VwONng","title":"١٩٢٦: ميلان يفتتح سان سيرو | وإنتر فيه من ١٩٤٧ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=MasJ8VwONng","note":"","section":"current"},{"id":"8Tn6GshP3VQ","title":"٢٠ نوفمبر ١٩٦٠: أول ديربي لهيريرا #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=8Tn6GshP3VQ","note":"","section":"current"},{"id":"XQiSFKKUZ6I","title":"١٩٧٤: إنتر ٥-١ في سان سيرو | ديربي الغضب #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=XQiSFKKUZ6I","note":"","section":"current"},{"id":"cPRNCXDaUyU","title":"١١ مايو ٢٠٠١: ميلان ٦-٠ في سان سيرو #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-13","href":"https://www.youtube.com/watch?v=cPRNCXDaUyU","note":"","section":"current"},{"id":"hoBWCJPXZGU","title":"مصر ١٩٣٤: أول فريق من أفريقيا في كأس العالم | حكاية المنتخب في إيطاليا","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=hoBWCJPXZGU","note":"","section":"current"},{"id":"kSIb4G0ex44","title":"١٩١٣: أرسنال ساب ووليتش وراح هايبري | أول ماتش ٢-١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=kSIb4G0ex44","note":"","section":"current"},{"id":"clRvm5zldtU","title":"٢٠٠٣: نصف نهائي أوروبي في ملعب واحد | ديربي الغضب #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=clRvm5zldtU","note":"","section":"current"},{"id":"hg7YPYW376o","title":"أكتر من ٥٠ ألف شافوا اللقب في ملعب الجار | ٣ مايو ١٩٧١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=hg7YPYW376o","note":"","section":"current"},{"id":"3N4ChkDKC2c","title":"٢-٢ في وايت هارت لين: أرسنال بطل في ملعب توتنهام | ٢٥ أبريل ٢٠٠٤ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-16","href":"https://www.youtube.com/watch?v=3N4ChkDKC2c","note":"","section":"current"},{"id":"jdiPGbO7Dn0","title":"أول كأس أفريقية لمصر وأول كأس أندية للعرب","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=jdiPGbO7Dn0","note":"","section":"current"},{"id":"tC9pJETA0qw","title":"النادي الإسماعيلي اتأسس سنة كام؟ المصادر مش متفقين","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=tC9pJETA0qw","note":"","section":"current"},{"id":"6Ias19Bkkug","title":"١٢٠ ألف متفرج في استاد واحد — بحسب الصحافة المصرية","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=6Ias19Bkkug","note":"","section":"current"},{"id":"hZbHrddL7lM","title":"الطريق للنهائي بلا خسارة: ٨-٠ ثم ٤-٢ ثم ٥-٤","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=hZbHrddL7lM","note":"","section":"current"},{"id":"OmcyY1YFmWg","title":"الإسماعيلي ١٩٦٩: أول كأس أفريقية لمصر والعرب","type":"حلقة","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=OmcyY1YFmWg","note":"","section":"current"},{"id":"EqcQV9MjjOA","title":"ليلة ٩ يناير: الإسماعيلي ٣-١ في القاهرة | حكاية × رياضة","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=EqcQV9MjjOA","note":"","section":"current"},{"id":"ImtdQ__6k3Q","title":"٢٠٠٥: البلد كان مقسوم نصين، والتأهل جه من أم درمان | أول مونديال لساحل العاج #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=ImtdQ__6k3Q","note":"","section":"current"},{"id":"7B3C_vuviMI","title":"٥٦ سنة انتظار انتهت في ٣ دقايق و٢٢ ثانية | كرم جابر وأثينا ٢٠٠٤ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=7B3C_vuviMI","note":"","section":"current"},{"id":"z8rE9hywLhA","title":"٢٠١٠: أول منتخب يكسب تلات بطولات أفريقيا ورا بعض | جيدو في الدقيقة ٨٥ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-17","href":"https://www.youtube.com/watch?v=z8rE9hywLhA","note":"","section":"current"},{"id":"Rh_sxCwxxog","title":"١٩٧٨: أول فوز أفريقي في تاريخ كأس العالم | تونس ٣-١ المكسيك #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=Rh_sxCwxxog","note":"","section":"current"},{"id":"I4X-i0koai8","title":"١٩٨٦: أول منتخب أفريقي يعدّي دور المجموعات | المغرب ٣-١ البرتغال #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=I4X-i0koai8","note":"","section":"current"},{"id":"ACwg0vH5EMI","title":"٢٠٠٢: السنغال تسقط حامل اللقب في الماتش الافتتاحي | فرنسا ٠-١ #Shorts","type":"شورت","ch":"riyada","status":"منشور","date":"2026-12-18","href":"https://www.youtube.com/watch?v=ACwg0vH5EMI","note":"","section":"current"}],"courses":[{"tr":"data","ord":1,"name":"Excel Essentials","src":"Coursera · Macquarie University","lang":"إنجليزي","pay":"مدفوع (اشتراك) — فيه وصول مجاني للمشاهدة","dur":"٣ أسابيع · ١٠ ساعات في الأسبوع","lvl":"مبتدئ","why":"أول خطوة حقيقية: أساسيات الإكسيل اللي أي تحليل بيانات بيبدأ منها، وتقييمه ٤.٨٧ على كورسيرا.","href":"https://www.coursera.org/learn/excel-essentials"},{"tr":"data","ord":2,"name":"Excel Skills for Business","src":"Coursera · Macquarie University","lang":"إنجليزي","pay":"مدفوع (اشتراك)","dur":"٣ شهور · ١٠ ساعات في الأسبوع","lvl":"مبتدئ → متوسط","why":"التخصص الكامل بعد الأساسيات: صيغ وجداول وتحليل، وتقييمه ٤.٨٥ على كورسيرا.","href":"https://www.coursera.org/specializations/excel"},{"tr":"data","ord":3,"name":"Intro to SQL","src":"Khan Academy","lang":"إنجليزي","pay":"مجاني","dur":"بتقدم فيه بنفسك","lvl":"مبتدئ","why":"أفضل بداية في SQL: شرح قصير وتمارين تفاعلية بتتصلح معاك خطوة بخطوة.","href":"https://www.khanacademy.org/computing/computer-programming/sql"},{"tr":"data","ord":4,"name":"SQL for Data Science","src":"Coursera · UC Davis","lang":"إنجليزي","pay":"مدفوع (فيه وصول مجاني للمشاهدة)","dur":"أسبوعين · ١٠ ساعات في الأسبوع","lvl":"مبتدئ → متوسط","why":"بيركز على SQL للتحليل مش للبرمجة، وتقييمه ٤.٦٢ على كورسيرا.","href":"https://www.coursera.org/learn/sql-for-data-science"},{"tr":"data","ord":5,"name":"Get started with Microsoft data analytics","src":"Microsoft Learn","lang":"إنجليزي (فيه نسخة عربية لوحدة Power BI)","pay":"مجاني","dur":"وحدات قصيرة، بتقدم بنفسك","lvl":"مبتدئ","why":"المسار الرسمي من مايكروسوفت لتحليل البيانات وPower BI، وهو نفس المسار اللي بيجهزك لشهادة PL-300.","href":"https://learn.microsoft.com/en-us/training/paths/data-analytics-microsoft/"},{"tr":"data","ord":6,"name":"Data Analysis with Python","src":"freeCodeCamp","lang":"إنجليزي","pay":"مجاني","dur":"شهادة كاملة بمشاريع","lvl":"متوسط","why":"تطبيق عملي كامل بـPandas وNumPy ومشاريع لازم تسلمها، ومجانًا بشهادة.","href":"https://www.freecodecamp.org/learn/data-analysis-with-python/"},{"tr":"entry","ord":1,"name":"Excel video training","src":"Microsoft Support","lang":"عربي","pay":"مجاني","dur":"فيديوهات قصيرة","lvl":"مبتدئ","why":"شرح رسمي من مايكروسوفت بالعربي: الإدخال والتنسيق والجداول من غير ما تسجل في أي حاجة.","href":"https://support.microsoft.com/ar-sa/office/excel-video-training-9bc05390-e94c-46af-a5b3-d7c22f6990bb"},{"tr":"entry","ord":2,"name":"Excel","src":"GCFGlobal","lang":"إنجليزي","pay":"مجاني","dur":"دروس قصيرة + تمارين","lvl":"مبتدئ","why":"كل درس وراه تمرين على ملف جاهز، وده اللي بيفرق في شغل الإدخال.","href":"https://edu.gcfglobal.org/en/excel/"},{"tr":"entry","ord":3,"name":"Typing Tutorial","src":"GCFGlobal","lang":"إنجليزي","pay":"مجاني","dur":"دروس قصيرة","lvl":"مبتدئ","why":"أساس السرعة والدقة على الكيبورد، وهو أول شرط في أي شغل إدخال بيانات.","href":"https://edu.gcfglobal.org/en/typing/"},{"tr":"entry","ord":4,"name":"10KeyTrainer","src":"10KeyTrainer","lang":"إنجليزي","pay":"مجاني","dur":"تدريب مستمر","lvl":"مبتدئ","why":"تدريب على اللوحة الرقمية بالأرقام، وهو اللي بيستخدموه في إدخال الفواتير والجداول.","href":"https://10keytrainer.com/"},{"tr":"italian","ord":1,"name":"Complete Italian","src":"Language Transfer","lang":"إنجليزي","pay":"مجاني","dur":"سلسلة صوتية قصيرة","lvl":"A1","why":"بيبنيلك قواعد إيطالي من الصفر بالأذن من غير حفظ، وأشهر بداية مجانية للمبتدئين.","href":"https://www.languagetransfer.org/italian"},{"tr":"italian","ord":2,"name":"Learn Italian — free lessons","src":"The Italian Experiment","lang":"إنجليزي","pay":"مجاني","dur":"دروس قصيرة","lvl":"A1","why":"دروس مكتوبة بصوت نطق واضح، مناسبة تذاكر منها وانت ماشي.","href":"https://www.theitalianexperiment.com/learn-italian"},{"tr":"italian","ord":3,"name":"Italian for beginners","src":"Loecsen","lang":"إنجليزي","pay":"مجاني","dur":"بتقدم فيه بنفسك","lvl":"A1","why":"عبارات جاهزة للاستخدام اليومي مع نطق، بيدي ثقة سريعة في الكلام.","href":"https://www.loecsen.com/en/learn-italian"},{"tr":"italian","ord":4,"name":"Coffee Break Italian","src":"Coffee Break Languages","lang":"إنجليزي","pay":"مجاني","dur":"بودكاست متسلسل","lvl":"A1 → B1","why":"أشهر بودكاست لتعلم الإيطالي، بيمشي معاك من A1 لحد B1 بترتيب واضح.","href":"https://coffeebreaklanguages.com/coffeebreakitalian/"}]};

/* ===== media.js ===== */
window.HUB_MEDIA = {
 "updated": "٢٧ ديسمبر ٢٠٢٦",
 "folder": "https://drive.google.com/drive/folders/13fI2AKNfEAIpVM2ZEWzVzKhVZtxJBIwi",
 "groups": [
  {
   "key": "apps",
   "label": "تطبيقات",
   "note": "اللي عملناه واشتغل. «افتح» بيفتحه، و«نزّل» بيحفظ نسخة على جهازك.",
   "items": [
    {
     "name": "Door — كل شغلنا",
     "sub": "التطبيق اللي انت فيه · أندرويد · ٢٫٤٧",
     "kind": "apk",
     "open": "#/home",
     "openLabel": "انت هنا",
     "dl": "https://drive.usercontent.google.com/download?id=1jmEVi0JyEIRvNqNnPPf14mpda7qJnP3Q&export=download&confirm=t",
     "size": "٠٫٨ م.ب"
    },
    {
     "name": "متجر ريجينا",
     "sub": "الموقع · أحذية وشنط · تطبيق أندرويد",
     "kind": "web",
     "open": "https://ahmed-mahalli.github.io/regina/",
     "dl": "https://drive.usercontent.google.com/download?id=1m7vWnAwq2TgFz_xu5oapBGYSbe8G82AU&export=download&confirm=t",
     "size": "٠٫٩ م.ب"
    },
    {
     "name": "داشبورد الأسهم",
     "sub": "٩١ سهم من البورصة المصرية · بيانات يومية",
     "kind": "web",
     "open": "https://ahmed-mahalli.github.io/egx/"
    },
    {
     "name": "محلّي وفلوسي",
     "sub": "المصاريف والمحل · نسخة الويب",
     "kind": "web",
     "open": "https://ahmed-mahalli.github.io/mahalli/"
    }
   ]
  },
  {
   "key": "contracts",
   "label": "عقود ومستندات",
   "note": "العقود والجداول الرسمية في مكان واحد. العقود فيها بيانات شخصية، فبتتحفظ على درايف بتاعك انت.",
   "items": [
    {
     "name": "عقد مشاركة الحاوية",
     "sub": "PDF · النسخة النهائية — مؤسسة فردية، بدون شهود",
     "kind": "doc",
     "state": "missing",
     "cmd": "ارفعلي عقد مشاركة الحاوية PDF وWord على درايف وحطه في تاب ميديا"
    },
    {
     "name": "عقد مشاركة الحاوية — نسخة للتعديل",
     "sub": "Word · نفس النسخة النهائية",
     "kind": "doc",
     "state": "missing",
     "cmd": "ارفعلي عقد مشاركة الحاوية PDF وWord على درايف وحطه في تاب ميديا"
    },
    {
     "name": "تقسيم المرتب",
     "sub": "إكسل · ٥٠٪ مصاريف · ٢٠٪ رفاهية · ١٥٪ استثمار · ١٥٪ طوارئ",
     "kind": "sheet",
     "dl": "https://drive.usercontent.google.com/download?id=1XQ5KSHaaRchIXNK-okzXccrToIjmIRBj&export=download&confirm=t",
     "size": "١١ ك.ب"
    }
   ]
  },
  {
   "key": "files",
   "label": "ملفات",
   "note": "نصوص وملفات الشغل، منزّلة على درايف وبتنزل منها على طول.",
   "items": [
    {
     "name": "سكريبت حلقة القيروان",
     "sub": "جامع عقبة بن نافع · النص الكامل بفواصل الصوت والكروت",
     "kind": "doc",
     "dl": "https://drive.usercontent.google.com/download?id=1bA5v5tBrMwn33PoaDLSh_pkQV1pg1pIi&export=download&confirm=t",
     "size": "١٢ ك.ب"
    },
    {
     "name": "تواريخ ومصادر القيروان",
     "sub": "كل تاريخ بمصدرين · وإيه اللي اتحذف",
     "kind": "doc",
     "dl": "https://drive.usercontent.google.com/download?id=1xUkUDmwi-VseHwSxUdbX_t158qbgBzMu&export=download&confirm=t",
     "size": "٥ ك.ب"
    },
    {
     "name": "تراخيص صور القيروان",
     "sub": "مصادر الصور ومؤلفيها",
     "kind": "doc",
     "dl": "https://drive.usercontent.google.com/download?id=13DXQ18KOJPDBwuFiVTmgogIEkKfMDyer&export=download&confirm=t",
     "size": "٧ ك.ب"
    },
    {
     "name": "سكريبت حلقة ثتة",
     "sub": "شاه جهان · النص الكامل",
     "kind": "doc",
     "dl": "https://drive.usercontent.google.com/download?id=1n1EJQbygiJ6WGR24OL6kU2q4Y1WB7eZ-&export=download&confirm=t",
     "size": "١١ ك.ب"
    },
    {
     "name": "ترشيحات ومصادر الحلقات",
     "sub": "قايمة المساجد المترشحة والمصادر",
     "kind": "doc",
     "dl": "https://drive.usercontent.google.com/download?id=1VKlH39mirkiYSo7wik8RKHARI4SaPf1B&export=download&confirm=t",
     "size": "١٠ ك.ب"
    }
   ]
  },
  {
   "key": "images",
   "label": "صور",
   "note": "لوجوهات وبانرات ومعاينات التطبيقات. اضغط على الصورة تفتحها بحجمها، و«نزّل» بتنزّلها.",
   "items": [
    {
     "name": "بانر قناة مساجد الله",
     "sub": "٢٥٦٠×٤٢٤ · الشكل اللي على القناة",
     "kind": "img",
     "thumb": "./media/banner.jpg",
     "open": "https://drive.google.com/file/d/1w6dhA7ffhRAWulyZJnvdqJ7RCeZiHR3x/view",
     "dl": "https://drive.usercontent.google.com/download?id=1w6dhA7ffhRAWulyZJnvdqJ7RCeZiHR3x&export=download&confirm=t",
     "size": "٦٠ ك.ب"
    },
    {
     "name": "لوجو قناة مساجد الله",
     "sub": "دائري · ٥١٢×٥١٢",
     "kind": "img",
     "thumb": "./media/logo-circle.jpg",
     "open": "https://drive.google.com/file/d/18cf5s0J3grFlZTdOzOunIouqX-mjHZYF/view",
     "dl": "https://drive.usercontent.google.com/download?id=18cf5s0J3grFlZTdOzOunIouqX-mjHZYF&export=download&confirm=t",
     "size": "١٤٧ ك.ب"
    },
    {
     "name": "معاينة Door",
     "sub": "شاشة البيت",
     "kind": "img",
     "thumb": "./media/preview-door.jpg",
     "open": "https://drive.google.com/file/d/1FdEeqtp05_I1FvAjkvXwp3lxqGo-Gyjr/view",
     "dl": "https://drive.usercontent.google.com/download?id=1FdEeqtp05_I1FvAjkvXwp3lxqGo-Gyjr&export=download&confirm=t",
     "size": "٢٣٢ ك.ب"
    },
    {
     "name": "معاينة داشبورد الأسهم",
     "sub": "شاشة الملخص",
     "kind": "img",
     "thumb": "./media/preview-egx.jpg",
     "open": "https://drive.google.com/file/d/14AUAovv4oXVe4mBeVMJKvQX4uSmVtTdS/view",
     "dl": "https://drive.usercontent.google.com/download?id=14AUAovv4oXVe4mBeVMJKvQX4uSmVtTdS&export=download&confirm=t",
     "size": "١١٨ ك.ب"
    },
    {
     "name": "معاينة متجر ريجينا",
     "sub": "الصفحة الرئيسية",
     "kind": "img",
     "thumb": "./media/preview-regina.jpg",
     "open": "https://drive.google.com/file/d/1LHmGGH_ujGkVomml2zY2-TTfGMCog9cB/view",
     "dl": "https://drive.usercontent.google.com/download?id=1LHmGGH_ujGkVomml2zY2-TTfGMCog9cB&export=download&confirm=t",
     "size": "٦٣٢ ك.ب"
    }
   ]
  }
 ]
};

/* ===== system-data.js ===== */
// شاشة النظام — نسخة مدفونة تشتغل من غير نت، والنسخة الحية من درايف
window.DOOR_SYSTEM_URL = 'https://drive.usercontent.google.com/download?id=17HkEzt1ZS3N8i3LMcDfuTcafi6BIlzsl&export=download&confirm=t';
window.DOOR_TEAM_URL = 'https://drive.usercontent.google.com/download?id=1nZM7Jwe0zjWAO0K_6aWe51n9uN8A0DIK&export=download&confirm=t';
// فيد التحديث — جدول النشر والمهام (مفيش أي بيانات مالية أو شخصية جوّاه)
window.DOOR_FEED_URL = 'https://drive.usercontent.google.com/download?id=1jow3pCPRkvT-W-NVEgRiUNr-2iFuSSqt&export=download&confirm=t';
window.DOOR_SYSTEM = {
 "v": 1,
 "updated": "2026-12-19T12:53:00+02:00",
 "title": "النظام شغّال",
 "decisions": [
  {
   "t": "الكاميرون ١٩٩٠ والجزائر ١٩٨٢ — ينشروا؟",
   "w": "الاتنين جاهزين Private على «حكاية × رياضة» من ١٩ ديسمبر، ومستنيين موافقتك بس.",
   "cmd": "انشر الكاميرون والجزائر على حكاية × رياضة"
  },
  {
   "t": "٦ شورتس المساجد — ينشروا؟",
   "w": "أصفهان · بادشاهي · بيبي خانم · قول شريف · كيلوا · بيت الرحمن — اترفعوا Private النهاردة ومفيش جدولة على حد فيهم.",
   "cmd": "انشر الست شورتس بتاعة المساجد"
  },
  {
   "t": "صلاحية YouTube Analytics",
   "w": "من غيرها مش بنعرف ليه الفيديوهات وقعت — محتاجة تفعيل الـAPI وموافقة جديدة من حسابك.",
   "cmd": "فعّل صلاحية YouTube Analytics على القناة"
  }
 ],
 "lines": [
  {
   "n": "مساجد الله",
   "tag": "يوتيوب",
   "s": "running",
   "what": "حلقة مسجد كل يوم ٩ الصبح + شورتسها",
   "now": "٦ شورتس اترفعوا النهاردة Private: أصفهان، بادشاهي، بيبي خانم، قول شريف، كيلوا، بيت الرحمن",
   "next": "أصفهان ٢٥/١٢ · بادشاهي ٢٨/١٢ · لحد بيت الرحمن ٩/١"
  },
  {
   "n": "حكاية × رياضة",
   "tag": "يوتيوب",
   "s": "running",
   "what": "حلقة كرة تاريخية + كاتسها",
   "now": "صوت حلقة كأس الأمم ١٩٥٧ (٣٩ مقطع) شغال",
   "next": "قرارك على الكاميرون والجزائر"
  },
  {
   "n": "معلومة × دقيقة",
   "tag": "ريلز",
   "s": "waiting",
   "what": "ريلز معلومة قصيرة",
   "now": "القناة واقفة عند ١٧ مشترك",
   "next": "خطة النمو"
  },
  {
   "n": "تيك توك المساجد",
   "tag": "تيك توك",
   "s": "running",
   "what": "ريل يومي للمساجد",
   "now": "٧ ريلز بعد الخطة · أعلى واحد ١١٤ مشاهدة",
   "next": "بايكال ٥ م النهاردة"
  },
  {
   "n": "أغاني الأطفال",
   "tag": "للبيت",
   "s": "running",
   "what": "فيديو AI لأغاني الأطفال",
   "now": "أغنية ١ خلصت · أغنية ٢ مشاهدها ١٢ من ٢٨",
   "next": "الباقي بينزل على درايف",
   "link": "https://drive.google.com/file/d/1iuNpFmL5LHLhNioWkIkQ3RI1wJk43DUl/view"
  },
  {
   "n": "محرك الأنيميشن",
   "tag": "إنتاج",
   "s": "waiting",
   "what": "موشن جرافيك لكل القنوات",
   "now": "الكاميرون ٧:١٨ والجزائر ٣:٣٧ جاهزين Private",
   "next": "بعد قرارك نعمل الجزائر والحلقات الجاية على المحرك"
  },
  {
   "n": "التطبيقات",
   "tag": "شغلنا",
   "s": "running",
   "what": "Door · محلّي ويندوز · ريجينا · مواقيت قوص",
   "now": "Door ٢٫٤٦ بينزل بشاشة النظام دي",
   "next": "باقي التطبيقات على نفس القلب"
  }
 ],
 "channels": [
  {
   "n": "مساجد الله / حكاية كل مسجد",
   "k": "يوتيوب + تيك توك",
   "last": "ساراييفو ١٧/١٢"
  },
  {
   "n": "حكاية × رياضة",
   "k": "يوتيوب + تيك توك",
   "last": "مصر ١٩٣٤ + ٤ شورتس"
  },
  {
   "n": "معلومة × دقيقة",
   "k": "يوتيوب + تيك توك",
   "last": "ريلز المعلومة"
  }
 ],
 "recent": [
  {
   "t": "ساراييفو — غازي خسرو بك",
   "d": "١٧ ديسمبر",
   "u": ""
  },
  {
   "t": "دربند — أقدم مسجد في روسيا",
   "d": "١٦ ديسمبر",
   "u": "https://www.youtube.com/watch?v=yiE335K9qAU"
  },
  {
   "t": "سامراء — الملوية",
   "d": "١٥ ديسمبر",
   "u": "https://www.youtube.com/watch?v=fT3VIrK0l5Q"
  }
 ],
 "tools": [
  {
   "n": "Google Flow",
   "w": "فيديوهات AI — ٥٠ كريدت في اليوم",
   "limit": "مجاني"
  },
  {
   "n": "loremotion",
   "w": "تحويل الصور لفيديو — مشهد مشهد",
   "limit": "مجاني"
  },
  {
   "n": "أصوات AI",
   "w": "تعليق الحلقات والريلز",
   "limit": "مجاني"
  },
  {
   "n": "Google Drive",
   "w": "تخزين كل الملفات والنسخ",
   "limit": "مساحتنا"
  },
  {
   "n": "محرك الأنيميشن",
   "w": "موشن جرافيك داخلي بالقوالب",
   "limit": "عندنا"
  }
 ]
};

/* ===== studio-data.js ===== */
// الاستوديو — نسخة مدفونة تشتغل من غير نت، والنسخة الحالية من درايف
window.DOOR_STUDIO_URL='https://drive.usercontent.google.com/download?id=12v4GRA6HXTmCNc3akUmCd7jGCB-lM0TF&export=download&confirm=t';
window.DOOR_STUDIO_SEED={"v":1,"channels":[{"key":"masajed","n":"مساجد الله","k":"يوتيوب + تيك توك","yt":{"subs":118,"videos":151,"totalViews":59655,"views7d":2212,"videos7d":4},"tt":{"followers":15,"likes":53,"videos":43},"next":{"what":"بادشاهي — حلقة","when":"٢ يناير ٩:٠٠ الصبح","state":"plan"},"waiting":[],"episodes":[{"t":"سيدي بومدين في تلمسان: مسجدٌ على قبر شيخٍ ومئذنةٌ على طراز مراكش","v":7,"d":"30/12","id":"YYdqKRyxQ9w"},{"t":"جامع أصفهان العتيق: مسجدٌ لم يُبنَ في زمن واحد","v":21,"d":"27/12","id":"0VPyUWyYoWE"},{"t":"جامع الزيتونة في تونس: أقدم مسجد في المدينة","v":40,"d":"25/12","id":"3pgoII3yCLU"},{"t":"جامع القرويين في فاس: مسجدٌ بنته امرأة","v":25,"d":"24/12","id":"ur1cwAePQvo"}],"ready":[],"note":"شورت سيدي بومدين كل يوم ١٠:٠٠ الصبح (٦ شورتس)","wow":{"views":null,"subs":null,"state":"first"}},{"key":"riyada","n":"حكاية × رياضة","k":"يوتيوب","yt":{"subs":6,"videos":74,"totalViews":4368,"views7d":544,"videos7d":3},"tt":null,"next":{"what":"٣ شورتس زامبيا مجدولين","when":"١٠:٠٠ الصبح","state":"plan"},"waiting":[],"episodes":[{"t":"زامبيا 2012 — نفس المدينة | الطيارة وقعت في ليبرفيل، وبعد 19 سنة الكأس رجعت لنفس","v":0,"d":"29/12","id":"Cht0CtEm3Yk"},{"t":"ناديا كومانيتشي: الرقم اللي مكنش موجود | مونتريال ١٩٧٦","v":2,"d":"28/12","id":"Iihjf8soi30"},{"t":"فضيحة خيخون: كيف خرجت الجزائر من المونديال بفوزين","v":2,"d":"21/12","id":"z1ZNzecqMFY"},{"t":"الكاميرون ١٩٩٠: تسعة لاعبين هزموا حامل اللقب","v":1,"d":"19/12","id":"lNiLKFmQDcU"}],"ready":[],"note":"الشورتات بتتنشر مجدولة من غير ما تحتاج موافقة منك","wow":{"views":null,"subs":null,"state":"first"}},{"key":"makkan","n":"حكاية × مكان","k":"يوتيوب + تيك توك","yt":{"subs":20,"videos":116,"totalViews":50305,"views7d":1633,"videos7d":0},"tt":{"followers":41,"likes":128,"videos":47},"next":{"what":"مفيش حاجة مجدولة","when":"","state":"empty"},"waiting":[],"episodes":[],"ready":[],"note":"تيك توك: ريل الساعة ٢ بالضهر وريل الساعة ٩ بالليل كل يوم","wow":{"views":null,"subs":null,"state":"first"}}],"updated":"2026-12-31T01:06:19+02:00"};

/* ===== studio.js ===== */
/* Door — تبويب «الاستوديو»: القنوات التلاتة في شاشة واحدة.
الأرقام كلها جاية من ملف بيتحدّث لوحده (DOOR_STUDIO_URL) — مفيش رقم مكتوب هنا. */
(function () {
'use strict';
var URL = window.DOOR_STUDIO_URL || '';
var CACHE = 'door.studio.v1';
var data = null, remote = false, loading = false, tried = false, host = null;
function ar(n) {
if (n === null || n === undefined || n === '') return '—';
return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
}
function esc(s) {
return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
});
}
function signed(n) {
if (n === null || n === undefined) return '—';
if (n === 0) return '٠';
return (n > 0 ? '+' : '−') + ar(Math.abs(n));
}
function dec(n) {
if (n === null || n === undefined || isNaN(n)) return '—';
return ar(Number(n).toFixed(1).replace('.', '\u066b'));
}
function clock(iso) {
var m = /T(\d{2}):(\d{2})/.exec(String(iso || ''));
if (!m) return '';
var h = +m[1], part;
if (h < 5) part = 'بالليل';
else if (h < 12) part = 'الصبح';
else if (h < 17) part = 'بالضهر';
else part = 'بالليل';
var h12 = h % 12;
if (!h12) h12 = 12;
return ar(h12) + ':' + ar(m[2]) + ' ' + part;
}
function srcDown() { return !!(data && data.src && data.src.ok === false); }
function freezeTxt() {
var a = (data && data.src && data.src.as_of) || (data && data.updated) || '';
return 'الأرقام متجمدة من ' + (clock(a) || 'آخر تحديث') + ' — المصدر واقع، فمش بنعرف لو نزل جديد';
}
function css() {
if (document.getElementById('stCSS')) return;
var s = document.createElement('style');
s.id = 'stCSS';
s.textContent = [
'.st-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 12px}',
'.st-title{font-size:19px;font-weight:800;letter-spacing:-.2px}',
'.st-upd{font-size:11.5px;color:var(--ink-3)}',
'.st-upd button{font:inherit;color:var(--accent);background:none;border:0;padding:0;cursor:pointer;font-weight:700}',
'.st-ask{background:var(--card);border:1px solid color-mix(in srgb,var(--accent) 34%,transparent);',
'border-radius:var(--radius);padding:13px 14px;margin-bottom:12px;box-shadow:var(--shadow-sm)}',
'.st-ask-h{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;color:var(--accent)}',
'.st-ask-n{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;',
'border-radius:999px;background:var(--accent);color:#fff;font-size:12.5px;font-weight:800;padding:0 6px}',
'.st-ask ul{margin:9px 0 0;padding:0;list-style:none}',
'.st-ask li{display:block;padding:8px 0;border-top:1px solid var(--line);font-size:13.5px}',
'.st-ask li:first-child{border-top:0}',
'.st-ask li b{font-weight:700}',
'.st-ask li small{display:block;color:var(--ink-2);font-size:12.5px;margin-top:3px}',
'.st-card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:14px;',
'margin-bottom:11px;box-shadow:var(--shadow-sm)}',
'.st-ch{display:flex;align-items:baseline;gap:8px;margin-bottom:10px}',
'.st-n{font-size:15.5px;font-weight:800}',
'.st-k{font-size:11px;color:var(--ink-3);background:var(--accent-soft);border-radius:999px;padding:3px 9px}',
'.st-kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:11px}',
'.st-kpi{background:var(--bg);border:1px solid var(--line);border-radius:13px;padding:9px 11px}',
'.st-kpi b{display:block;font-size:21px;font-weight:800;line-height:1.15}',
'.st-kpi span{display:block;font-size:12px;color:var(--ink-2);margin-top:3px;line-height:1.45}',
'.st-row{display:flex;gap:8px;padding:9px 0;border-top:1px solid var(--line);font-size:14px;align-items:baseline}',
'.st-row:first-of-type{border-top:0}',
'.st-lbl{color:var(--ink-2);font-size:12.5px;min-width:92px;flex:0 0 auto}',
'.st-v{flex:1 1 auto;font-weight:600}',
'.st-v small{display:block;color:var(--ink-2);font-weight:500;font-size:12.5px;margin-top:3px;line-height:1.5}',
'.st-empty{color:var(--ink-2);font-weight:500}',
'.st-wait li{font-size:13px;padding:5px 0;border-top:1px dashed var(--line);list-style:none}',
'.st-wait{margin:4px 0 0;padding:0}',
'.st-wait li:first-child{border-top:0}',
'.st-cmp{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px;margin-top:4px}',
'.st-cmp p{font-size:12.5px;margin:0;padding:7px 0;border-top:1px solid var(--line);display:flex;gap:6px;flex-wrap:wrap}',
'.st-cmp p:first-child{border-top:0}',
'.st-cmp b{font-weight:800}',
'.st-today{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:13px 14px;margin-bottom:11px;box-shadow:var(--shadow-sm)}',
'.st-today-h{display:flex;align-items:center;justify-content:space-between;font-size:14.5px;font-weight:800;margin:0 0 8px}',
'.st-today-h small{font-size:11.5px;color:var(--ink-3);font-weight:600}',
'.st-today ul{list-style:none;margin:0;padding:0}',
'.st-today li{display:flex;align-items:baseline;gap:7px;padding:6px 0;border-top:1px solid var(--line);font-size:13px;line-height:1.5}',
'.st-today li:first-child{border-top:0}',
'.st-today li b{flex:0 0 auto;font-size:12px;font-weight:800}',
'.st-today li span{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.st-today li em{flex:0 0 auto;font-style:normal;font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px}',
'.st-today li em[data-s="ok"]{background:var(--accent-soft);color:var(--accent)}',
'.st-today li em[data-s="sched"]{background:rgba(201,162,39,.16);color:#8a6d12}',
'.st-today li em[data-s="miss"]{background:rgba(190,60,60,.14);color:#a33}',
'.st-today p.st-today-empty{font-size:12.5px;color:var(--ink-2);margin:2px 0 0}',
'.st-freeze{background:var(--card);border:1px solid color-mix(in srgb,var(--warn,#c9821f) 45%,transparent);',
'border-radius:var(--radius);padding:11px 13px;margin-bottom:11px;font-size:12.5px;font-weight:700;',
'color:var(--ink);line-height:1.6}',
'.st-note{font-size:11px;color:var(--ink-3);line-height:1.7;margin:12px 2px 4px}',
'.st-dot{width:7px;height:7px;border-radius:50%;background:var(--accent);display:inline-block;flex:0 0 auto}',
'.st-ask-empty{border-color:var(--line);box-shadow:none}',
'.st-ask-empty .st-ask-h{color:var(--ink-2);font-weight:700;font-size:13.5px}',
'.st-ask-zero{background:var(--ink-3);opacity:.55}',
'.st-eps{margin:4px 0 10px;border-top:1px solid var(--line);padding-top:9px}',
'.st-eps .st-lbl{display:block;margin-bottom:6px}',
'.st-eps ul{list-style:none;margin:0;padding:0}',
'.st-eps li{display:flex;align-items:baseline;gap:7px;padding:5px 0;font-size:13px;line-height:1.45}',
'.st-eps li b{font-size:15px;font-weight:800;min-width:32px;text-align:center;color:var(--accent)}',
'.st-eps li span{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.st-eps li small{color:var(--ink-3);font-size:11.5px;flex:0 0 auto}'
].join('');
document.head.appendChild(s);
}
function ageTxt(iso) {
var t = Date.parse(String(iso || ''));
if (isNaN(t)) return '';
var d = Math.floor((Date.now() - t) / 86400000);
if (d < 0) d = 0;
if (d === 0) return 'مستني من النهاردة';
if (d === 1) return 'مستني يوم';
if (d === 2) return 'مستني يومين';
if (d <= 10) return 'مستني ' + ar(d) + ' أيام';
return 'مستني ' + ar(d) + ' يوم';
}
function askBlock(list) {
if (!list.length) {
return '<div class="st-ask st-ask-empty"><div class="st-ask-h"><span class="st-ask-n st-ask-zero">٠</span>مفيش حاجة مستنية موافقتك دلوقتي</div></div>';
}
var items = list.map(function (w) {
return '<li><span class="st-dot"></span><b>' + esc(w.t) + '</b>' +
'<small>' + esc(w.ch) + ' · ' + esc(w.w) + (w.since ? ' · ' + ageTxt(w.since) : '') + '</small></li>';
}).join('');
return '<div class="st-ask"><div class="st-ask-h"><span class="st-ask-n">' + ar(list.length) + '</span>مستني موافقتك</div>' +
'<ul>' + items + '</ul></div>';
}
function epsBlock(c) {
var eps = c.episodes || [];
if (!eps.length) {
return '<div class="st-row"><span class="st-lbl">مشاهدات الحلقات</span>' +
'<span class="st-v st-empty">' + (srcDown() ? 'مش عارف — المصدر واقع' : 'مفيش حلقة طويلة في السجل') + '</span></div>';
}
var rows = eps.map(function (e) {
return '<li><b>' + (e.v === 0 ? 'صفر' : ar(e.v)) + '</b><span>' + esc(e.t) + '</span><small>' + esc(e.d) + '</small></li>';
}).join('');
return '<div class="st-eps"><p class="st-lbl">مشاهدات الحلقات الطويلة</p><ul>' + rows + '</ul></div>';
}
function nextRow(nx) {
nx = nx || {};
if (!nx.what || nx.state === 'empty') {
return '<div class="st-row"><span class="st-lbl">النشر الجاي</span>' +
'<span class="st-v st-empty">' + (srcDown() ? 'مش معروف — المصدر واقع' : 'مفيش حاجة مجدولة') + '</span></div>';
}
return '<div class="st-row"><span class="st-lbl">النشر الجاي</span><span class="st-v">' + esc(nx.what) +
(nx.when ? '<small>' + esc(nx.when) + (nx.state === 'plan' ? ' · الخطة' : '') + '</small>' : '') +
'</span></div>';
}
function feedItems() {
var H = window.HUB_DATA;
if (H && Array.isArray(H.items) && H.items.length) return H.items;
var f = window.DOOR_FEED;
if (!f || !Array.isArray(f.items)) { try { f = JSON.parse(localStorage.getItem('door.feed.v1') || 'null'); } catch (e) { f = null; } }
return (f && Array.isArray(f.items)) ? f.items : null;
}
function isoDay(d) {
return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
var CH_NAMES = { mosques: 'مساجد', riyada: 'رياضة', reels: 'مكان', tiktok_reels: 'تيك توك' };
function todayBlock() {
var items = feedItems();
var now = new Date();
var today = isoDay(now);
var mine = items ? items.filter(function (i) { return String(i.date || '') === today; }) : [];
var up = items ? items.filter(function (i) { return String(i.date || '') > today; })
  .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).slice(0, 4) : [];
var rows = mine.map(function (i) {
var done = i.status === 'منشور';
var late = !done && (function () {
var m = /(\d{1,2}):(\d{2})\s*(ص|م)/.exec(String(i.meta || ''));
if (!m) return false;
var h = (+m[1]) % 12 + (m[3] === 'م' ? 12 : 0);
return now.getHours() * 60 + now.getMinutes() > h * 60 + (+m[2]);
})();
var st = done ? 'ok' : (late ? 'miss' : 'sched');
var txt = done ? 'نزل' : (late ? 'مجدول وعدّى' : 'مجدول');
return '<li><b>' + esc(CH_NAMES[i.ch] || i.ch) + '</b><span>' + esc(i.title) + '</span><em data-s="' + st + '">' + esc(txt) + '</em></li>';
}).join('');
var body = rows || '<p class="st-today-empty">مفيش حاجة متجدولة النهاردة على القنوات التلاتة.</p>';
var nextTxt = up.length ? '<ul>' + up.map(function (i) {
var p = String(i.date).split('-');
return '<li><b>' + esc(CH_NAMES[i.ch] || i.ch) + '</b><span>' + esc(i.title) + '</span><em data-s="sched">' + ar(+p[2]) + '/' + ar(+p[1]) + ' · ' + esc(i.meta || '') + '</em></li>';
}).join('') + '</ul>' : '';
return '<div class="st-today"><p class="st-today-h"><span>النهاردة · ' + ar(now.getDate()) + ' ' + MONTHS_AR[now.getMonth()] + '</span>' +
'<small>' + ar(mine.length ? mine.filter(function (i) { return i.status === 'منشور'; }).length : 0) + ' نزل من ' + ar(mine.length) + '</small></p>' +
'<ul>' + body.replace(/^<ul>|<\/ul>$/g, '') + '</ul>' +
(nextTxt ? '<p class="st-today-h" style="margin-top:10px;font-size:12.5px"><span>اللي جاي</span></p>' + nextTxt : '') +
'</div>';
}
var MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function card(c) {
var yt = c.yt || {}, tt = c.tt || {};
var no7 = (yt.videos7d === 0);
var v7 = yt.views7d, stale7 = false;
if (v7 !== null && v7 !== undefined) {
var t7 = Date.parse(yt.views7d_asof || '');
if (isNaN(t7) || (Date.now() - t7) > 86400000) stale7 = true;
}
var viewsN = yt.totalViews, convTxt = '—';
if (viewsN && viewsN > 0 && yt.subs !== null && yt.subs !== undefined) convTxt = dec(yt.subs / viewsN * 1000);
var convRow = '<div class="st-row"><span class="st-lbl">مشاهدات القناة</span><span class="st-v">' + ar(viewsN) + '</span></div>' +
'<div class="st-row"><span class="st-lbl">التحويل</span><span class="st-v">' + convTxt + '<small>مشترك لكل ألف مشاهدة</small></span></div>';
var kpis = '<div class="st-kpis">' +
'<div class="st-kpi"><b>' + ar(yt.subs) + '</b><span>مشترك على يوتيوب</span></div>' +
(stale7
? '<div class="st-kpi"><b>—</b><span>محتاج تحديث</span></div>'
: (no7
? '<div class="st-kpi"><b>—</b><span>' + (srcDown() ? 'مش عارف — المصدر واقع' : 'مفيش فيديو نزل في آخر ٧ أيام') + '</span></div>'
: '<div class="st-kpi"><b>' + ar(yt.views7d) + '</b><span>' + (yt.views7d_window ? ('مشاهدة · ' + esc(yt.views7d_window)) : 'مشاهدة لفيديوهات آخر ٧ أيام') + '</span></div>')) +
'</div>';
var ttRow = '';
if (tt && tt.followers !== null && tt.followers !== undefined) {
ttRow = '<div class="st-row"><span class="st-lbl">تيك توك</span><span class="st-v">' +
ar(tt.followers) + ' متابع<small>' + ar(tt.videos) + ' فيديو، والإعجابات ' + ar(tt.likes) + '</small></span></div>';
}
var waiting = (c.waiting || []).length
? '<div class="st-row"><span class="st-lbl">مستني موافقة</span><span class="st-v">' + ar(c.waiting.length) +
' حاجة<small>' + c.waiting.map(function (w) { return esc(w.t); }).join(' · ') + '</small></span></div>'
: '<div class="st-row"><span class="st-lbl">مستني موافقة</span><span class="st-v st-empty">مفيش حاجة محتاجة موافقتك</span></div>';
var ready = (c.ready || []).length
? '<div class="st-row"><span class="st-lbl">جاهز وما اتنشرش</span><span class="st-v">' +
c.ready.map(function (r) { return esc(r.t); }).join(' · ') + '</span></div>'
: '<div class="st-row"><span class="st-lbl">جاهز وما اتنشرش</span><span class="st-v st-empty">مفيش حاجة جاهزة ومستنية</span></div>';
var note = c.note ? '<div class="st-row"><span class="st-lbl">ملاحظة</span><span class="st-v">' + esc(c.note) + '</span></div>' : '';
return '<div class="st-card">' +
'<div class="st-ch"><span class="st-n">' + esc(c.n) + '</span><span class="st-k">' + esc(c.k || '') + '</span></div>' +
kpis + convRow + ttRow + epsBlock(c) + nextRow(c.next) + waiting + ready + note + '</div>';
}
function cmpLine(c) {
var w = c.wow || {};
if (w.state !== 'ok') {
return '<p><b>' + esc(c.n) + ':</b> أول أسبوع تسجيل — المقارنة تبدأ لما يبقى عندنا أسبوعين.</p>';
}
return '<p><b>' + esc(c.n) + ':</b> المشاهدات ' + signed(w.views) + ' · المشتركين ' + signed(w.subs) +
' <span style="color:var(--ink-3)">مقارنة بـ' + esc(w.from || 'الأسبوع اللي فات') + '</span></p>';
}
function noteText() {
if (!remote) return 'دي آخر نسخة محفوظة جوه التطبيق — التحديث محتاج نت.';
var t = Date.parse(String((data && data.updated) || ''));
if (isNaN(t)) return 'الأرقام بتتحدّث لوحدها كل يوم من صفحات القنوات.';
var hrs = (Date.now() - t) / 3600000;
if (hrs > 30) return 'الأرقام ما اتحدّثتش من ' + ar(Math.round(hrs)) + ' ساعة — ممكن تكون قديمة.';
return 'الأرقام مقروءة من صفحات القنوات نفسها، وبتتحدّث لوحدها كل يوم.';
}
function render() {
if (!host) return;
var d = data;
if (!d || !d.channels || !d.channels.length) {
host.innerHTML = '<p class="empty">الاستوديو لسه ما وصلش.</p>';
return;
}
var asks = [];
d.channels.forEach(function (c) {
(c.waiting || []).forEach(function (w) { asks.push({ t: w.t, w: w.w, ch: c.n, since: w.since }); });
});
host.innerHTML =
'<div class="st-head"><span class="st-title">الاستوديو</span>' +
'<span class="st-upd">آخر تحديث ' + clock(d.updated) + ' · <button type="button" id="stRefresh">حدّث</button></span></div>' +
(srcDown() ? '<div class="st-freeze">' + esc(freezeTxt()) + '</div>' : '') +
todayBlock() +
askBlock(asks) +
d.channels.map(card).join('') +
'<div class="st-cmp">' +
(d.channels.every(function (c) { return (c.wow || {}).state !== 'ok'; })
? '<p><b>أول أسبوع تسجيل.</b> المقارنة بالأسبوع اللي فات تبدأ لما يبقى عندنا أسبوعين أرقام.</p>'
: d.channels.map(cmpLine).join('')) +
'</div>' +
'<p class="st-note">' + noteText() +
' «مشاهدة لفيديوهات آخر ٧ أيام» = مجموع مشاهدات الفيديوهات اللي نزلت في آخر ٧ أيام، مش إجمالي مشاهدات القناة.</p>';
}
function load(force) {
if (!URL || loading) return;
if (tried && !force) return;
loading = true; tried = true;
var bust = URL + (URL.indexOf('?') >= 0 ? '&' : '?') + 'cb=' + Date.now();
fetch(bust, { cache: 'no-store' })
.then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
.then(function (j) {
if (j && j.channels && j.channels.length) {
data = j; remote = true;
try { localStorage.setItem(CACHE, JSON.stringify(j)); } catch (e) {}
}
loading = false; render();
})
.catch(function () { remote = false; loading = false; render(); });
}
function cached() {
try {
var s = localStorage.getItem(CACHE);
if (s) { data = JSON.parse(s); return true; }
} catch (e) {}
if (window.DOOR_STUDIO_SEED && window.DOOR_STUDIO_SEED.channels) {
data = window.DOOR_STUDIO_SEED;
return true;
}
return false;
}
document.addEventListener('click', function (e) {
if (e.target && e.target.closest && e.target.closest('#stRefresh')) { render(); load(true); }
});
window.addEventListener('door:feed', function () { if (host) { try { render(); } catch (e) {} } });
window.DOOR_STUDIO = {
render: function (view) {
css();
host = view;
if (!data && !cached()) { host.innerHTML = '<p class="empty">بجيب أرقام القنوات…</p>'; }
render();
load(false);
}
};
})();

/* ===== courses-data.js ===== */
/* ===== أهم كورس — بيانات السلسلة (مكان واحد للتعديل) ===== */
window.HUB_COURSES = {
  updated: '2026-12-22',
  courses: [{
    key: 'aham',
    title: 'أهم كورس',
    sub: 'سلسلة صنعة المحتوى · حكاية × رياضة',
    note: '٧ حلقات · كل حلقة قرار واحد · كلها جوّه التطبيق وتشتغل من غير نت',
    dir: 'courses/aham/',
    episodes: [
      { n: 1, title: 'اللقطة والقطع', dur: '2:22', idea: 'القطع بيحصل لما الجملة تخلص، مش لما الصورة تخلص.', video: 'ep01.mp4', poster: 'ep01.jpg', pdf: '' },
      { n: 2, title: 'تفكيك شورت', dur: '4:57', idea: 'القطعة مكانها في السكتة، مش عند رقم ثانية.', video: 'ep07.mp4', poster: 'ep07.jpg', pdf: 'ep07.pdf' },
      { n: 3, title: 'الصوت', dur: '3:57', idea: 'الصوت النضيف مش ميكروفون غالي — مستوى مضبوط وضوضاء أقل.', video: 'ep02.mp4', poster: 'ep02.jpg', pdf: 'ep02.pdf' },
      { n: 4, title: 'السكريبت والمصادر', dur: '4:52', idea: 'السكريبت هو اللي بيقرر مين هيفضل يتفرج.', video: 'ep03.mp4', poster: 'ep03.jpg', pdf: 'ep03.pdf' },
      { n: 5, title: 'الصور والحقوق', dur: '5:24', idea: 'اسم صاحب الصورة مش تصريح — اقرا الترخيص.', video: 'ep04.mp4', poster: 'ep04.jpg', pdf: 'ep04.pdf' },
      { n: 6, title: 'الستايل والموشن جرافيك', dur: '5:01', idea: 'الستايل تلات قرارات: لون، وخط، وحركة.', video: 'ep05.mp4', poster: 'ep05.jpg', pdf: 'ep05.pdf' },
      { n: 7, title: 'الرفع', dur: '5:09', idea: 'العنوان وعد، والغلاف هو الفيديو عند المشاهد.', video: 'ep06.mp4', poster: 'ep06.jpg', pdf: 'ep06.pdf' }
    ]
  }]
};

/* ===== check.js ===== */
/* check.js — الفحص الذاتي وشاشة التقرير. بدون أي مكتبة، ES5، بيتحمّل قبل التطبيق.
   الاستخدام:
     Fahs.init({app:'Door', ver:window.DOOR_VER});
     Fahs.add('اسم البند', function () { return {ok:true, note:''} ; });   // أو Promise
     Fahs.ready();        // بعد ما التطبيق يجهز — يشغّل فحص النهاردة لو لسه ما اشتغلش
     Fahs.open();         // يفتح الشاشة
   قاعدة الخصوصية: البنود بتطلع اسم الحالة بس، ومفيش أي رقم موبايل ولا سعر ولا مبلغ.
   safe() بيمسح أي حاجة شبه كده قبل ما تتحط في التقرير اللي بيتنسخ. */
(function () {
  var LS = 'fahs.v1', CFG = { app: 'التطبيق', ver: '', banner: true,
    theme: { head: '#0E3B2E', headText: '#F3E3B8', accent: '#0E3B2E', accentText: '#F3E3B8' } }, items = [], checks = [];
  var running = false, last = null;

  /* ---------- أدوات ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  /* كل الأرقام في الواجهة والتقرير بالعربي زي باقي تطبيقاته */
  function toAr(s) { return String(s).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function when(d) {
    var h = d.getHours(), m = pad(d.getMinutes()), ap = h < 12 ? 'ص' : 'م', h12 = h % 12; if (h12 === 0) h12 = 12;
    return toAr(d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ' · ' + h12 + ':' + m + ' ' + ap);
  }
  /* أي حاجة ممكن تكون خاصة بتتشال قبل ما تدخل التقرير */
  function safe(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, 'بريد');
    s = s.replace(/https?:\/\/[^\s]+/g, function (u) { try { return new URL(u).hostname; } catch (e) { return 'لينك'; } });
    s = s.replace(/\b\d{7,}\b/g, '•••');
    s = s.replace(/\s+/g, ' ').replace(/^ | $/g, '');
    return s.length > 140 ? s.slice(0, 140) + '…' : s;
  }
  function readJSON(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

  /* ---------- الفحوصات العامة (كل تطبيق بياخدها) ---------- */
  function generic() {
    checks.push({ l: 'التطبيق بيفتح', f: function () { return { ok: true }; } });

    if (CFG.ver) {
      checks.push({ l: 'النسخة مقروءة', f: function () {
        var v = typeof CFG.ver === 'function' ? CFG.ver() : CFG.ver;
        return { ok: !!v, note: v ? '' : 'رقم النسخة مش مقروء — التطبيق ممكن يكون ناقص ملف' };
      } });
    }

    checks.push({ l: 'البيانات بتتقرا وتتكتب', f: function () {
      try {
        var k = '__fahs_probe__', v = 'ok' + Date.now();
        localStorage.setItem(k, v);
        var back = localStorage.getItem(k);
        localStorage.removeItem(k);
        return back === v ? { ok: true } : { ok: false, note: 'الكتابة في ذاكرة الجهاز مش راجعة زي ما هي' };
      } catch (e) { return { ok: false, note: 'ذاكرة الجهاز مليانة أو مقفولة' }; }
    } });

    checks.push({ l: 'مساحة التخزين', f: function () {
      if (!navigator.storage || !navigator.storage.estimate) return { ok: true };
      return navigator.storage.estimate().then(function (e) {
        if (!e || !e.quota) return { ok: true };
        var pct = Math.round((e.usage || 0) / e.quota * 100);
        return pct >= 90 ? { ok: false, note: 'المساحة على الجهاز قربت تخلص' } : { ok: true };
      }, function () { return { ok: true }; });
    } });

    checks.push({ l: 'آخر خطأ', f: function () {
      var log = readJSON('diag.log.v1');
      if (!log || !log.errors || !log.errors.length) return { ok: true };
      var lastErr = log.errors[log.errors.length - 1] || {};
      var t = lastErr.at ? new Date(lastErr.at) : null;
      var fresh = t && !isNaN(t) && (Date.now() - t.getTime() < 3 * 86400000);
      if (!fresh) return { ok: true, note: 'فيه أخطاء قديمة متسجلة، آخرها مش حديث' };
      return { ok: false, note: 'حصل خطأ ' + when(t) + ' (المرة ' + log.errors.length + ')' };
    } });

    checks.push({ l: 'الاتصال', f: function () {
      var on = (typeof navigator.onLine === 'boolean') ? navigator.onLine : true;
      return on ? { ok: true } : { ok: true, note: 'من غير نت دلوقتي — التطبيق شغال باللي على الجهاز' };
    } });
  }

  /* ---------- الشكل ---------- */
  var CSS = [
    '#fahsScreen{position:fixed;inset:0;z-index:9000;background:#f4efec;color:#22302b;display:flex;flex-direction:column;font-family:inherit;direction:rtl}',
    '#fahsScreen[hidden]{display:none}',
    '.fahs-head{flex:0 0 auto;background:var(--fahs-head,#0E3B2E);color:var(--fahs-head-tx,#F3E3B8);padding:14px 56px 12px 16px;position:relative}',
    '.fahs-title{font-size:19px;font-weight:700;margin:0 0 3px}',
    '.fahs-sub{font-size:12px;opacity:.75;margin:0}',
    '.fahs-x{position:absolute;inset-inline-end:12px;inset-block-start:12px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:transparent;color:var(--fahs-head-tx,#F3E3B8);font-size:19px;line-height:1;cursor:pointer;font-family:inherit}',
    '.fahs-body{flex:1 1 auto;overflow:auto;padding:14px 14px 100px}',
    '.fahs-sum{border-radius:16px;padding:14px 16px;margin:0 0 12px;font-size:15px;font-weight:700;line-height:1.5}',
    '.fahs-sum.good{background:#e3f1e7;color:#14532d;border:1px solid #b6ddc3}',
    '.fahs-sum.bad{background:#fdeaea;color:#8a1c1c;border:1px solid #f3c2c2}',
    '.fahs-sum small{display:block;font-weight:400;font-size:12px;margin-top:4px;opacity:.85}',
    '.fahs-list{background:#fff;border:1px solid #e6ded7;border-radius:16px;overflow:hidden}',
    '.fahs-row{display:flex;gap:10px;align-items:flex-start;padding:11px 14px;border-bottom:1px solid #f0eae4}',
    '.fahs-row:last-child{border-bottom:0}',
    '.fahs-dot{flex:0 0 auto;width:20px;height:20px;border-radius:50%;margin-top:1px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;font-weight:700}',
    '.fahs-dot.ok{background:#1f8a4c}',
    '.fahs-dot.no{background:#c0392b}',
    '.fahs-lab{font-size:14px;line-height:1.45}',
    '.fahs-note{font-size:12px;color:#6b625c;margin-top:3px;line-height:1.45}',
    '.fahs-foot{position:absolute;inset-inline:0;bottom:0;display:flex;gap:8px;padding:10px 14px 14px;background:linear-gradient(to top,#f4efec 70%,rgba(244,239,236,0))}',
    '.fahs-foot button{flex:1;border-radius:14px;padding:13px 10px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;border:1px solid var(--fahs-accent,#0E3B2E)}',
    '.fahs-again{background:#fff;color:var(--fahs-accent,#0E3B2E)}',
    '.fahs-copy{background:var(--fahs-accent,#0E3B2E);color:var(--fahs-accent-tx,#F3E3B8)}',
    '.fahs-msg{margin:10px 2px 0;font-size:12.5px;color:#14532d}',
    '.fahs-txt{width:100%;min-height:150px;margin-top:10px;border-radius:12px;border:1px solid #d9d0c8;padding:10px;font-family:inherit;font-size:13px;direction:rtl}',
    '.fahs-band{position:fixed;inset-inline:10px;bottom:78px;z-index:8500;background:#fdeaea;border:1px solid #f3c2c2;color:#8a1c1c;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;box-shadow:0 6px 18px rgba(0,0,0,.12);font-family:inherit}',
    '.fahs-band[hidden]{display:none}',
    '.fahs-band p{margin:0;flex:1;font-size:13px;line-height:1.45}',
    '.fahs-band button{font-family:inherit;font-size:12.5px;border-radius:10px;padding:7px 10px;cursor:pointer}',
    '.fahs-band .go{background:#8a1c1c;color:#fff;border:0;font-weight:700}',
    '.fahs-band .no{background:transparent;border:1px solid #d9a3a3;color:#8a1c1c}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('fahsCSS')) return;
    var s = el('style'); s.id = 'fahsCSS'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function screen() {
    var sc = document.getElementById('fahsScreen');
    if (sc) return sc;
    injectCSS();
    sc = el('div'); sc.id = 'fahsScreen'; sc.hidden = true;
    var head = el('div', 'fahs-head');
    var x = el('button', 'fahs-x', '×'); x.setAttribute('aria-label', 'قفل');
    head.appendChild(x);
    head.appendChild(el('div', 'fahs-title', 'فحص ' + CFG.app));
    head.appendChild(el('div', 'fahs-sub', 'بيتشيّك على التطبيق ويقولك فيه حاجة غلط ولا لأ'));
    sc.appendChild(head);
    var body = el('div', 'fahs-body');
    body.appendChild(el('div', 'fahs-sum good', '…')).id = 'fahsSum';
    var list = el('div', 'fahs-list'); list.id = 'fahsList'; body.appendChild(list);
    var msg = el('p', 'fahs-msg'); msg.id = 'fahsMsg'; body.appendChild(msg);
    sc.appendChild(body);
    var foot = el('div', 'fahs-foot');
    var again = el('button', 'fahs-again', 'إعادة الفحص'); again.id = 'fahsAgain';
    var cp = el('button', 'fahs-copy', 'انسخ التقرير'); cp.id = 'fahsCopy';
    foot.appendChild(again); foot.appendChild(cp); sc.appendChild(foot);
    document.body.appendChild(sc);
    x.onclick = function () { close(); };
    again.onclick = function () { run(true); };
    cp.onclick = function () { copyReport(); };
    return sc;
  }

  function applyTheme() {
    var t = CFG.theme || {};
    var root = document.documentElement.style;
    if (t.head) root.setProperty('--fahs-head', t.head);
    if (t.headText) root.setProperty('--fahs-head-tx', t.headText);
    if (t.accent) root.setProperty('--fahs-accent', t.accent);
    if (t.accentText) root.setProperty('--fahs-accent-tx', t.accentText);
  }

  function paint(res) {
    var sc = screen();
    applyTheme();
    var sum = document.getElementById('fahsSum');
    var list = document.getElementById('fahsList');
    var fails = res.items.filter(function (i) { return !i.ok; });
    sum.className = 'fahs-sum ' + (fails.length ? 'bad' : 'good');
    sum.textContent = fails.length
      ? (fails.length === 1 ? 'فيه بند واحد محتاج مراجعة' : 'فيه ' + toAr(fails.length) + ' بنود محتاجة مراجعة')
      : 'كل حاجة تمام';
    var small = el('small', null, toAr(res.items.length - fails.length) + ' تمام · ' + toAr(fails.length) + ' مشكلة · ' + when(new Date(res.at)));
    sum.appendChild(small);
    list.innerHTML = '';
    res.items.forEach(function (i) {
      var row = el('div', 'fahs-row');
      row.appendChild(el('span', 'fahs-dot ' + (i.ok ? 'ok' : 'no'), i.ok ? '✓' : '!'));
      var box = el('div');
      box.appendChild(el('div', 'fahs-lab', i.l));
      if (i.note) box.appendChild(el('div', 'fahs-note', i.note));
      row.appendChild(box);
      list.appendChild(row);
    });
    document.getElementById('fahsMsg').textContent = '';
    return sc;
  }

  /* ---------- التقرير ---------- */
  function report() {
    var r = last;
    if (!r) return '';
    var fails = r.items.filter(function (i) { return !i.ok; });
    var out = [];
    out.push('تقرير فحص ' + CFG.app + (r.ver ? ' — نسخة ' + r.ver : ''));
    out.push(when(new Date(r.at)));
    out.push('النتيجة: ' + toAr(r.items.length - fails.length) + ' تمام · ' + toAr(fails.length) + ' مشكلة');
    out.push('');
    r.items.forEach(function (i) {
      out.push((i.ok ? '✅ ' : '❌ ') + i.l + (i.note ? ' — ' + i.note : ''));
    });
    if (fails.length) {
      out.push('');
      out.push('المشاكل: ' + fails.map(function (i) { return i.l; }).join(' · '));
    }
    return out.join('\n');
  }

  function copyText(txt) {
    return new Promise(function (res, rej) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(res, function () { legacy(); });
      } else legacy();
      function legacy() {
        try {
          var ta = document.createElement('textarea');
          ta.value = txt; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '-1000px';
          document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? res() : rej(new Error('copy'));
        } catch (e) { rej(e); }
      }
    });
  }

  function copyReport() {
    var txt = report();
    var msg = document.getElementById('fahsMsg');
    if (!txt) { if (msg) msg.textContent = 'اعمل فحص الأول.'; return; }
    copyText(txt).then(function () {
      if (msg) { msg.textContent = 'التقرير اتنسخ ✓ — الصقه في شات إنستنكت.'; }
      var cp = document.getElementById('fahsCopy'); if (cp) { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = 'انسخ التقرير'; }, 2200); }
    }, function () {
      if (msg) msg.textContent = 'النسخ ما اشتغلش — علّم على النص تحت وانسخه بإيدك.';
      var old = document.getElementById('fahsTxt');
      if (old) old.parentNode.removeChild(old);
      var ta = el('textarea', 'fahs-txt'); ta.id = 'fahsTxt'; ta.value = txt; ta.readOnly = true;
      var body = document.querySelector('#fahsScreen .fahs-body');
      if (body) body.appendChild(ta);
      if (ta.select) { ta.focus(); ta.select(); }
    });
  }

  /* ---------- التشغيل ---------- */
  function one(c) {
    try {
      var r = c.f();
      if (r && typeof r.then === 'function') {
        return r.then(function (x) { return norm(c, x); }, function (e) { return { l: c.l, ok: false, note: 'البند ما اشتغلش' }; });
      }
      return Promise.resolve(norm(c, r));
    } catch (e) { return Promise.resolve({ l: c.l, ok: false, note: 'البند ما اشتغلش' }); }
  }
  function norm(c, x) {
    x = x || {};
    return { l: safe(c.l), ok: x.ok !== false, note: toAr(safe(x.note || '')) };
  }

  function run(show) {
    if (running) return Promise.resolve(last);
    running = true;
    var list = checks.slice();
    var out = [];
    var chain = Promise.resolve();
    list.forEach(function (c) { chain = chain.then(function () { return one(c); }).then(function (r) { out.push(r); }); });
    return chain.then(function () {
      var ver = typeof CFG.ver === 'function' ? CFG.ver() : CFG.ver;
      last = { at: Date.now(), ver: safe(ver), items: out };
      try { localStorage.setItem(LS, JSON.stringify({ at: last.at, ver: last.ver, items: out })); } catch (e) {}
      running = false;
      var fails = out.filter(function (i) { return !i.ok; }).length;
      if (show) { paint(last); if (typeof window.Fahs.onRun === 'function') { try { window.Fahs.onRun(last); } catch (e) {} } }
      if (fails && CFG.banner) band(fails);
      return last;
    }, function () { running = false; return last; });
  }

  function band(n) {
    var b = document.getElementById('fahsBand');
    if (!b) {
      b = el('div', 'fahs-band'); b.id = 'fahsBand';
      var p = el('p'); p.id = 'fahsBandTxt'; b.appendChild(p);
      var go = el('button', 'go', 'افتح الفحص'); b.appendChild(go);
      var no = el('button', 'no', 'مش دلوقتي'); b.appendChild(no);
      go.onclick = function () { b.hidden = true; open(); };
      no.onclick = function () { b.hidden = true; try { localStorage.setItem('fahs.band.' + dayKey(new Date()), '1'); } catch (e) {} };
      document.body.appendChild(b);
    }
    document.getElementById('fahsBandTxt').textContent = n === 1 ? 'فيه بند محتاج مراجعة في التطبيق' : 'فيه ' + toAr(n) + ' بنود محتاجة مراجعة في التطبيق';
    var skip = false; try { skip = localStorage.getItem('fahs.band.' + dayKey(new Date())) === '1'; } catch (e) {}
    b.hidden = !!skip;
  }

  function open() {
    screen().hidden = false;
    document.documentElement.style.overflow = 'hidden';
    return run(true);
  }
  function close() {
    var sc = document.getElementById('fahsScreen');
    if (sc) sc.hidden = true;
    document.documentElement.style.overflow = '';
    if (location.hash === '#/check') { try { location.hash = '#/settings'; } catch (e) {} }
  }

  /* الفحص اليومي: أول ما التطبيق يفتح، لو ما اتعملش النهاردة */
  function ready() {
    var today = dayKey(new Date());
    var saved = readJSON(LS);
    if (saved && saved.at && dayKey(new Date(saved.at)) === today) {
      last = saved;
      var fails = (saved.items || []).filter(function (i) { return !i.ok; }).length;
      if (fails && CFG.banner) band(fails);
      if (typeof window.Fahs.onRun === 'function') { try { window.Fahs.onRun(saved); } catch (e) {} }
      return Promise.resolve(saved);
    }
    return run(false);
  }

  window.Fahs = {
    init: function (cfg) {
      cfg = cfg || {};
      if (cfg.app) CFG.app = cfg.app;
      if (cfg.ver) CFG.ver = cfg.ver;
      if (cfg.banner === false) CFG.banner = false;
      if (cfg.theme) CFG.theme = cfg.theme;
      checks = [];
      generic();
      return window.Fahs;
    },
    add: function (label, fn) { checks.push({ l: label, f: fn }); return window.Fahs; },
    run: run, open: open, close: close, ready: ready,
    report: report, last: function () { return last; },
    /* للتطبيقات اللي عندها إعدادات: سطر الحالة اللي بيتحط جوه الإعدادات */
    statusLine: function () {
      var r = last;
      if (!r) return 'لسه ما اتعملش فحص على الجهاز ده.';
      var fails = r.items.filter(function (i) { return !i.ok; }).length;
      return (fails ? 'آخر فحص ' + when(new Date(r.at)) + ': فيه ' + toAr(fails) + ' بنود محتاجة مراجعة.'
        : 'آخر فحص ' + when(new Date(r.at)) + ': كله تمام.');
    }
  };
})();

/* ===== today.js ===== */
/* ===== شاشة «النهاردة» — أول حاجة بيشوفها =====
   كل الأرقام بتتحسب من بيانات التطبيق نفسها (HUB_DATA + فيد التحديث + شاشة النظام).
   مفيش رقم مكتوب بإيد هنا. */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var CH = { mosques: 'مساجد الله', reels: 'معلومة × دقيقة', riyada: 'حكاية × رياضة', tiktok_reels: 'تيك توك' };
  var DEFAULT_TIME = { 'حلقة': [9, 0], 'ريل': [12, 0], 'شورت': [17, 0], 'بوست': [20, 0] };

  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function toLatin(s) { return String(s).replace(/[\u0660-\u0669]/g, function (c) { return String(AR.indexOf(c)); }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayIso() { return isoDay(new Date()); }
  function dayLabel(d) { return DAYS[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; }

  /* وقت النشر: من الحقل meta لو مكتوب، وإلا الوقت المعتاد للنوع.
     لو أكتر من ريل في نفس اليوم بنوزّع ١٢ / ٥ / ٨ بالترتيب. */
  function timeOf(it, sameTypeIndex) {
    var m = String(it.meta || '').match(/^([\u0660-\u0669\d]{1,2})\s*[:\uff1a]\s*([\u0660-\u0669\d]{2})\s*([\u0635\u0645])?/);
    if (m) {
      var h12 = +toLatin(m[1]), mi = +toLatin(m[2]);
      var ap = m[3] === '\u0645' ? 'م' : 'ص';
      /* ١٢ ساعة → ٢٤ ساعة عشان الترتيب بالساعة يبقى صح */
      var h24 = h12 % 12;
      if (ap === 'م') h24 += 12;
      return { h: h24, mi: mi, h12: h12 || 12, label: ar(h12 || 12) + ':' + ar(pad(mi)) + ' ' + ap, src: 'meta' };
    }
    var base = DEFAULT_TIME[it.type] || [12, 0];
    var slots = { 'ريل': [[12, 0], [17, 0], [20, 0]], 'شورت': [[17, 0], [20, 0]] };
    var arr = slots[it.type] || [base];
    var pick = arr[(sameTypeIndex || 0) % arr.length];
    return { h: pick[0], mi: pick[1], label: ar(pick[0]) + ':' + ar(pad(pick[1])) + ' ' + (pick[0] >= 12 ? 'م' : 'ص'), src: 'default' };
  }

  function tsOf(it) {
    var p = String(it.date || '').split('-').map(Number);
    if (!p[0] || !p[1] || !p[2]) return null;
    var t = timeOf(it, it._slot || 0);
    return new Date(p[0], p[1] - 1, p[2], t.h, t.mi, 0, 0).getTime();
  }

  function items() { return (window.HUB_DATA && window.HUB_DATA.items) || []; }

  /* ---------- «متأخر» بمعنى حقيقي، مش صف قديم في الجدول ----------
     صف مجدول ميعاده عدّى ومش منشور: لو نفس الموضوع موجود في الأرشيف كمنشور،
     يبقى ده صف قديم اتنسى تحديثه — مش شغل واقف، ومش بنقلق أحمد بيه. */
  function words(s) {
    return String(s || '').replace(/[^\u0621-\u064A0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
  }
  function sim(a, b) {
    var A = words(a), B = words(b);
    if (!A.length || !B.length) return { j: 0, hit: 0 };
    var setB = {};
    B.forEach(function (w) { setB[w] = 1; });
    var hit = 0;
    A.forEach(function (w) { if (setB[w]) hit++; });
    return { j: hit / (A.length + B.length - hit || 1), hit: hit };
  }
  var _pubCache = null;
  function publishedIndex() {
    if (_pubCache) return _pubCache;
    var out = [];
    try {
      ((window.HUB_DATA && window.HUB_DATA.archive) || []).forEach(function (a) {
        if (a && (a.status === 'منشور' || a.status === 'منشورة')) out.push(String(a.title || ''));
      });
    } catch (e) {}
    _pubCache = out;
    return out;
  }
  function looksPublished(title) {
    var pub = publishedIndex();
    for (var i = 0; i < pub.length; i++) {
      var r = sim(title, pub[i]);
      /* نفس الموضوع بكلمات مختلفة (٣ كلمات مشتركة كفاية) أو نفس العنوان تقريبًا */
      if (r.j >= 0.45 || (r.hit >= 3 && r.j >= 0.24)) return true;
    }
    return false;
  }
  window.DOOR_RESET_PUB = function () { _pubCache = null; };

  /* ---------- آخر نشر فعلي لكل قناة ----------
     المصدر: الأرشيف + أي تصحيح جاي في الفيد. لو عدّى ٢٤ ساعة من غير نشر،
     القناة بتظهر بتحذير واضح على شاشة النهاردة. */
  /* وتيرة كل قناة بالساعات — الأساس من الفيد، ولو مش موجود دي الوتيرة المعروفة */
  var CADENCE = { mosques: 96, reels: 48, riyada: 72, tiktok_reels: 48 };
  function lastPublishMap() {
    var map = {};
    try {
      ((window.HUB_DATA && window.HUB_DATA.archive) || []).forEach(function (a) {
        if (!a || !a.date || !a.ch) return;
        var d = String(a.date).slice(0, 10);
        if (!map[a.ch] || d > String(map[a.ch].last).slice(0, 10)) map[a.ch] = { last: d, src: 'archive' };
      });
    } catch (e) {}
    try {
      var f = window.DOOR_FEED || {};
      (f.channels || []).forEach(function (c) {
        if (!c || !c.ch || !c.last) return;
        map[c.ch] = { last: String(c.last), src: 'feed', everyHours: Number(c.everyHours) || 0 };
      });
    } catch (e) {}
    return map;
  }
  /* «كل ٤ أيام» / «كل ٤٨ ساعة» */
  function fmtEvery(h) {
    if (!h) return '';
    if (h % 24 === 0) {
      var d = h / 24;
      return 'كل ' + (d === 1 ? 'يوم' : (d === 2 ? 'يومين' : ar(d) + ' أيام'));
    }
    return 'كل ' + ar(h) + ' ساعة';
  }
  function tsOfLast(v) {
    var s = String(v || '');
    if (/^\d{4}-\d{2}-\d{2}T/.test(s)) { var t = Date.parse(s); if (!isNaN(t)) return t; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      var p = s.split('-').map(Number);
      return new Date(p[0], p[1] - 1, p[2], 23, 59, 0, 0).getTime();
    }
    return null;
  }
  /* حالة القنوات: «آخر نشر» بييجي من الفيد بس (مصدر حقيقي).
     الأرشيف المدفون مش مصدر لآخر نشر — لو مفيش مصدر حديث بنقول «مش معروف» ومبنخمّنش. */
  function channelStatus() {
    var feedCh = (window.DOOR_FEED && window.DOOR_FEED.channels) || [];
    var out = [], seen = {};
    feedCh.forEach(function (c) {
      if (!c || !c.ch) return;
      seen[c.ch] = 1;
      var every = Number(c.everyHours) || CADENCE[c.ch] || 48;
      var ts = c.last ? tsOfLast(c.last) : null;
      var base = { ch: c.ch, label: CH[c.ch] || c.ch, every: every, everyLabel: fmtEvery(every), stale: false };
      if (!ts) { base.known = false; out.push(base); return; }
      var hours = (Date.now() - ts) / 3600000;
      base.known = true;
      base.last = c.last;
      base.ts = ts;
      base.hours = hours;
      base.days = Math.floor(hours / 24);
      base.stale = hours >= every;
      out.push(base);
    });
    /* قنوات عندنا في الأرشيف ومش في الفيد: تظهر «مش معروف» رمادي */
    Object.keys(CH).forEach(function (ch) {
      if (seen[ch]) return;
      var has = false;
      try {
        has = ((window.HUB_DATA && window.HUB_DATA.archive) || []).some(function (a) { return a && a.ch === ch; });
      } catch (e) {}
      if (!has) return;
      var every2 = CADENCE[ch] || 48;
      out.push({ ch: ch, label: CH[ch] || ch, known: false, every: every2, everyLabel: fmtEvery(every2), stale: false });
    });
    out.sort(function (a, b) {
      if (a.stale !== b.stale) return a.stale ? -1 : 1;
      if (a.known !== b.known) return a.known ? -1 : 1;
      return (b.hours || 0) - (a.hours || 0);
    });
    return out;
  }

  /* تاريخ عربي مختصر: «٢١ ديسمبر» أو «٢١ ديسمبر · ٨:٠٠ م» */
  function fmtLast(v) {
    var str = String(v || '');
    var d = null, hasTime = false;
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) { d = new Date(str); hasTime = true; }
    else if (/^\d{4}-\d{2}-\d{2}$/.test(str)) { var p = str.split('-').map(Number); d = new Date(p[0], p[1] - 1, p[2]); }
    if (!d || isNaN(d.getTime())) return str;
    var out = ar(d.getDate()) + ' ' + MONTHS[d.getMonth()];
    if (hasTime) {
      var h = d.getHours(), mi = d.getMinutes(), h12 = h % 12;
      if (h12 === 0) h12 = 12;
      out += ' · ' + ar(h12) + ':' + ar(pad(mi)) + ' ' + (h >= 12 ? 'م' : 'ص');
    }
    return out;
  }

  /* وقت التحديث: ISO من الفيد → شكل عربي مفهوم */
  function fmtStamp(v) {
    var s = String(v || '');
    var d = null;
    if (/^\d{4}-\d{2}-\d{2}T/.test(s)) d = new Date(s);
    if (!d || isNaN(d.getTime())) return s;
    var h = d.getHours(), mi = d.getMinutes();
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' · ' + ar(h12) + ':' + ar(pad(mi)) + ' ' + (h >= 12 ? 'م' : 'ص');
  }

  function plan() {
    var t0 = todayIso();
    var byDay = {};
    var counters = {};
    items().forEach(function (it) {
      if (!it || !it.date) return;
      var key = String(it.date).slice(0, 10);
      byDay[key] = byDay[key] || [];
      var n = counters[key + '|' + it.type] || 0;
      it._slot = n;
      counters[key + '|' + it.type] = n + 1;
      byDay[key].push(it);
    });
    Object.keys(byDay).forEach(function (k) {
      byDay[k].sort(function (a, b) { return (tsOf(a) || 0) - (tsOf(b) || 0); });
    });

    var today = (byDay[t0] || []).filter(function (it) { return it.status !== 'منشور' && it.status !== 'منشورة'; });

    var late = [];
    var lateStale = [];
    var cutIso = isoDay(new Date(Date.now() - 21 * 86400000));
    items().forEach(function (it) {
      if (!it || !it.date) return;
      var d = String(it.date).slice(0, 10);
      if (d >= t0) return;
      if (it.status === 'منشور' || it.status === 'منشورة') return;
      if (looksPublished(it.title)) { lateStale.push(it); return; }   /* اتنشر فعلًا في الأرشيف */
      if (d < cutIso) { lateStale.push(it); return; }                  /* صف قديم — مش شغل النهاردة */
      late.push(it);
    });
    late.sort(function (a, b) { return (tsOf(a) || 0) - (tsOf(b) || 0); });

    var todayTitles = {};
    today.forEach(function (it) { todayTitles[it.title] = true; });
    var pending = items().filter(function (it) {
      if (it.status !== 'جاهز' && it.status !== 'جاهزة' && it.status !== 'متحقق') return false;
      return !todayTitles[it.title];
    });

    var next = null;
    var keys = Object.keys(byDay).filter(function (k) { return k > t0; }).sort();
    if (keys.length) next = { date: keys[0], rows: byDay[keys[0]] };

    var tasks = ((window.HUB_DATA && window.HUB_DATA.tasksOpen) || []).slice(0, 4);
    var decisions = [];
    try {
      var sys = window.DOOR_SYSTEM || {};
      (sys.decisions || []).forEach(function (d) { if (d && d.cmd) decisions.push(d); });
    } catch (e) {}

    return {
      today: today, late: late, lateStale: lateStale, pending: pending, next: next,
      tasks: tasks, decisions: decisions, byDay: byDay, channels: channelStatus()
    };
  }

  function row(it, opts) {
    opts = opts || {};
    var t = timeOf(it, it._slot || 0);
    var chName = CH[it.ch] || it.ch || '';
    var badge = (it.status === 'جاهز' || it.status === 'جاهزة' || it.status === 'متحقق')
      ? '<span class="td-badge wait">مستني موافقتك</span>'
      : ((it.status === 'منشور' || it.status === 'منشورة') ? '<span class="td-badge done">اتنشر</span>' : '');
    return '<a class="td-row" href="#/upcoming?h=' + encodeURIComponent(String(it.title || '')) + '">' +
      '<span class="td-time">' + esc(t.label) + '</span>' +
      '<span class="td-body"><span class="td-title">' + esc(it.title || 'بدون عنوان') + '</span>' +
      '<span class="td-meta">' + esc(chName) + (it.type ? ' · ' + esc(it.type) : '') +
      (opts.late && it.date ? ' · <b class="td-late">كان ' + esc(dayLabel(new Date(String(it.date).slice(0, 10) + 'T00:00:00'))) + '</b>' : '') +
      '</span></span>' + badge + '</a>';
  }

  function section(title, note, body, action) {
    return '<section class="td-sec">' +
      '<div class="td-sec-top"><h2 class="td-sec-t">' + esc(title) + '</h2>' +
      (action ? '<a class="td-sec-a" href="' + esc(action.href) + '">' + esc(action.label) + '</a>' : '') + '</div>' +
      (note ? '<p class="td-sec-n">' + esc(note) + '</p>' : '') + body + '</section>';
  }

  function render(el) {
    var p = plan();
    var d = new Date();
    var head = '<div class="td-hero">' +
      '<p class="td-kicker">' + esc(dayLabel(d)) + '</p>' +
      '<h1 class="td-h1">شغل النهاردة</h1>' +
      '<div class="td-stats">' +
        '<span class="td-stat"><b>' + ar(p.today.length) + '</b><i>هينشر النهاردة</i></span>' +
        '<span class="td-stat"><b>' + ar(p.pending.length + p.decisions.length + p.tasks.length) + '</b><i>مستني منك</i></span>' +
        '<span class="td-stat"><b>' + ar(p.late.length) + '</b><i>متأخر</i></span>' +
      '</div></div>';

    /* ١) النشر */
    var pubBody;
    if (p.today.length) {
      pubBody = '<div class="td-list">' + p.today.map(function (it) { return row(it); }).join('') + '</div>';
    } else {
      var nx = '';
      if (p.next && p.next.rows.length) {
        var nd = new Date(String(p.next.date).slice(0, 10) + 'T00:00:00');
        nx = '<div class="td-next"><p class="td-next-t">أقرب يوم نشر: ' + esc(dayLabel(nd)) + '</p>' +
          p.next.rows.slice(0, 3).map(function (it) { return row(it); }).join('') + '</div>';
      }
      pubBody = '<p class="td-empty">مفيش حاجة متجدولة تنشر النهاردة.</p>' + nx;
    }

    /* ٢) مستني منك */
    var waitRows = [];
    p.pending.forEach(function (it) {
      waitRows.push('<a class="td-row" href="#/upcoming"><span class="td-time td-time-ic">✓</span>' +
        '<span class="td-body"><span class="td-title">' + esc(it.title || '') + '</span>' +
        '<span class="td-meta">' + esc(CH[it.ch] || it.ch || '') + ' · جاهزة ومستنية موافقتك</span></span></a>');
    });
    p.decisions.slice(0, 3).forEach(function (dc) {
      waitRows.push('<a class="td-row" href="#/system"><span class="td-time td-time-ic">؟</span>' +
        '<span class="td-body"><span class="td-title">' + esc(dc.t || 'قرار') + '</span>' +
        '<span class="td-meta">' + esc(String(dc.w || '').slice(0, 90)) + '</span></span></a>');
    });
    p.tasks.forEach(function (tk) {
      waitRows.push('<a class="td-row" href="#/tasks"><span class="td-time td-time-ic">•</span>' +
        '<span class="td-body"><span class="td-title">' + esc(tk.title || '') + '</span>' +
        '<span class="td-meta">' + esc(tk.date || 'مهمة مفتوحة') + '</span></span></a>');
    });
    var waitBody = waitRows.length
      ? '<div class="td-list">' + waitRows.join('') + '</div>'
      : '<p class="td-empty">مفيش حاجة مستنية منك.</p>';

    /* ٣) متأخر */
    var lateBody = p.late.length
      ? '<div class="td-list">' + p.late.slice(0, 4).map(function (it) { return row(it, { late: true }); }).join('') + '</div>' +
        (p.late.length > 4 ? '<a class="td-more" href="#/upcoming">وفيه ' + ar(p.late.length - 4) + ' كمان</a>' : '')
      : '<p class="td-empty">مفيش حاجة فاتت ميعادها.</p>';

    /* ٤) فلوس النهاردة → الرصيد السريع */
    var foot = '';
    try {
      var f = window.DOOR_FEED || {};
      if (f.updated) foot = '<p class="td-foot">البيانات محدّثة: ' + esc(fmtStamp(f.updated)) + '</p>';
      else foot = '<p class="td-foot">البيانات جوه التطبيق (بتتحدث لوحدها لما النت يبقى متاح)</p>';
    } catch (e) {}

    var stale = p.channels.filter(function (c) { return c.stale; });
    var alert = '';
    if (stale.length) {
      alert = '<div class="td-alert"><b>⚠ ' + ar(stale.length) + (stale.length === 1 ? ' قناة عدّت وتيرتها' : ' قنوات عدّت وتيرتها') + '</b>' +
        '<span>' + stale.map(function (c) {
          return esc(c.label) + ' — آخر نشر ' + esc(fmtLast(c.last)) + ' (' + (c.days >= 1 ? ar(c.days) + ' يوم' : ar(Math.round(c.hours)) + ' ساعة') + ')';
        }).join(' · ') + '</span></div>';
    }
    var chRows = p.channels.map(function (c) {
      var badge, cls;
      if (!c.known) { badge = '؟'; cls = ' td-time-unk'; }
      else if (c.stale) { badge = (c.days >= 1 ? ar(c.days) + ' يوم' : ar(Math.round(c.hours)) + ' ساعة'); cls = ' td-time-bad'; }
      else { badge = 'تمام'; cls = ''; }
      var meta = c.known
        ? 'آخر نشر: ' + esc(fmtLast(c.last))
        : '<b class="td-unk">مش معروف</b> — محتاج مصدر من وكيل القناة';
      return '<a class="td-row" href="#/channels"><span class="td-time' + cls + '">' + badge + '</span>' +
        '<span class="td-body"><span class="td-title">' + esc(c.label) + '</span>' +
        '<span class="td-meta">' + meta +
        (c.everyLabel ? ' · وتيرتها ' + esc(c.everyLabel) : '') +
        (c.stale ? ' · <b class="td-late">واقفة</b>' : (c.known ? ' · <b class="td-ok">في وقتها</b>' : '')) + '</span></span></a>';
    }).join('');
    el.innerHTML = head + alert +
      section('هينشر النهاردة', p.today.length ? 'بالترتيب بالساعة' : '', pubBody, { href: '#/upcoming', label: 'كل الجاي' }) +
      section('مستني منك', '', waitBody, { href: '#/tasks', label: 'المهام' }) +
      section('حالة القنوات', 'آخر نشر فعلي لكل قناة — الأحمر لما تعدّي وتيرتها', '<div class="td-list">' + chRows + '</div>', { href: '#/archive', label: 'الأرشيف' }) +
      section('متأخر أو وقع', p.late.length ? 'ميعاده عدّى ولسه مش منشور' : '', lateBody, { href: '#/upcoming', label: 'الجاي' }) +
      foot;
    window.__DOOR_TODAY = p;
  }

  /* رابط النشر القادم — بيستخدمه الإشعارات */
  function upcoming(limit) {
    var p = plan();
    var out = [];
    var all = [];
    Object.keys(p.byDay).forEach(function (k) {
      p.byDay[k].forEach(function (it) { all.push(it); });
    });
    var now = Date.now();
    all.forEach(function (it) {
      var ts = tsOf(it);
      if (ts && ts > now && it.status !== 'منشور' && it.status !== 'منشورة') out.push({ ts: ts, it: it });
    });
    out.sort(function (a, b) { return a.ts - b.ts; });
    return out.slice(0, limit || 20);
  }

  window.DOOR_TODAY = { render: render, plan: plan, upcoming: upcoming, timeOf: timeOf, tsOf: tsOf, todayIso: todayIso, ar: ar };
})();

/* ===== gsearch-ext.js ===== */
/* ===== توسيع البحث: منتجات المحل، المصاريف، الملفات، حلقات الكورسات، قرارات النظام =====
   كل نتيجة ليها رابط تنقّل للتاب الصح. */
(function () {
  function ls(k) {
    try {
      var v = localStorage.getItem(k);
      if (!v) return null;
      var o = JSON.parse(v);
      return o;
    } catch (e) { return null; }
  }
  function arrOf(v) {
    if (!v) return [];
    if (Array.isArray(v)) return v;
    if (Array.isArray(v.rows)) return v.rows;
    return [];
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  /* منتجات المحل: المخزون المحفوظ، وإلا بذرة ريجينا المدفونة */
  function products() {
    var p = arrOf(ls('products.v1'));
    if (!p.length) p = arrOf(ls('regina.products.v1'));
    if (!p.length && Array.isArray(window.REGINA_SEED)) p = window.REGINA_SEED;
    return p.map(function (x) {
      return {
        name: x.name || x.title || 'منتج',
        detail: [x.cat, x.color, x.size].filter(Boolean).join(' · ') || 'منتج في المحل',
        price: num(x.price),
        stock: num(x.stock),
        href: '#/local'
      };
    });
  }

  /* المصاريف: صفوف مساريفي (مصفوفات) */
  function expenses() {
    var rows = arrOf(ls('masarifi.v1'));
    return rows.map(function (r) {
      if (Array.isArray(r)) {
        return {
          name: String(r[4] || r[3] || 'مصروف'),
          detail: [r[1] ? String(r[1]).slice(0, 10) : '', r[2] ? String(r[2]) : ''].filter(Boolean).join(' · '),
          amount: num(r[2]),
          href: '#/home'
        };
      }
      return { name: String(r.note || r.cat || 'مصروف'), detail: String(r.date || ''), href: '#/home' };
    });
  }

  function debts() {
    var rows = arrOf(ls('madiniyat.v1'));
    return rows.map(function (r) {
      if (Array.isArray(r)) return { name: String(r[3] || r[2] || 'مديونية'), detail: String(r[1] || ''), href: '#/home' };
      return { name: String(r.name || 'مديونية'), detail: String(r.date || ''), href: '#/home' };
    });
  }

  /* الملفات والتطبيقات في تاب ميديا */
  function mediaItems() {
    var out = [];
    try {
      var m = window.HUB_MEDIA || {};
      (m.groups || []).forEach(function (g) {
        (g.items || []).forEach(function (it) {
          out.push({
            name: it.name || '',
            detail: [g.label, it.sub].filter(Boolean).join(' · '),
            href: it.open && String(it.open).indexOf('#/') === 0 ? it.open : (it.open || it.dl || '#/media')
          });
        });
      });
    } catch (e) {}
    return out;
  }

  /* حلقات الكورسات */
  function episodes() {
    var out = [];
    try {
      var C = window.HUB_COURSES || {};
      (C.courses || []).forEach(function (c) {
        (c.episodes || []).forEach(function (e) {
          out.push({ name: 'حلقة ' + (e.n || '') + ' — ' + (e.title || ''), detail: c.title || '', href: '#/courses' });
        });
      });
    } catch (e) {}
    return out;
  }

  /* قرارات شاشة النظام */
  function decisions() {
    var out = [];
    try {
      var s = window.DOOR_SYSTEM || {};
      (s.decisions || []).forEach(function (d) {
        out.push({ name: d.t || 'قرار', detail: String(d.w || '').slice(0, 120), href: '#/system' });
      });
    } catch (e) {}
    return out;
  }

  /* الحلقات والريلز المجدولة (تاب «الجاي») */
  function upcomingItems() {
    var out = [];
    try {
      ((window.HUB_DATA && window.HUB_DATA.items) || []).forEach(function (it) {
        out.push({
          name: it.title || '',
          detail: [it.type, it.status, it.date].filter(Boolean).join(' · '),
          href: '#/upcoming'
        });
      });
    } catch (e) {}
    return out;
  }

  function extend(groups) {
    if (!Array.isArray(groups)) return;
    groups.push({ key: 'upcoming', label: 'الجاي', src: upcomingItems });
    groups.push({ key: 'products', label: 'منتجات المحل', src: products });
    groups.push({ key: 'expenses', label: 'المصاريف', src: expenses });
    groups.push({ key: 'debts', label: 'المديونيات', src: debts });
    groups.push({ key: 'episodes', label: 'حلقات الكورسات', src: episodes });
    groups.push({ key: 'media', label: 'الملفات', src: mediaItems });
    groups.push({ key: 'system', label: 'قرارات النظام', src: decisions });
  }

  window.DOOR_SEARCH = { extend: extend, products: products, expenses: expenses, media: mediaItems };
})();

/* ===== feed.js ===== */
/* ===== تحديث البيانات من غير APK + إشعارات مواعيد النشر =====
   الفكرة: نسخة مدفوعة جوه التطبيق تشتغل أوفلاين، وفوقها فيد JSON بيتنزّل
   في الخلفية لما النت يبقى متاح. لو النت قطع، التطبيق بيفضل شغال بالنسخة المحفوظة.
   مفيش أي بيانات شخصية أو مالية هنا — الفيد فيه الحلقات والريلز والمهام بس. */
(function () {
  var KEY = 'door.feed.v1';
  var NOTIF_KEY = 'door.notif.v1';
  var DEFAULT_URL = 'https://drive.usercontent.google.com/download?id=1jow3pCPRkvT-W-NVEgRiUNr-2iFuSSqt&export=download&confirm=t';
  var url = window.DOOR_FEED_URL || DEFAULT_URL;
  var busy = false;

  function lsGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  function valid(f) {
    if (!f || typeof f !== 'object') return false;
    if (!Array.isArray(f.items)) return false;
    for (var i = 0; i < f.items.length; i++) {
      var it = f.items[i];
      if (!it || typeof it.title !== 'string' || !it.title) return false;
    }
    return true;
  }

  /* دمج الفيد فوق النسخة المدفونة: نفس الحلقة (نفس القناة والتاريخ والعنوان) بتتحدّث،
     والجديد بيتضاف، والقديم اللي مش في الفيد بيفضل زي ما هو. */
  function apply(f) {
    var D = window.HUB_DATA || (window.HUB_DATA = {});
    var base = Array.isArray(D.items) ? D.items : [];
    function key(it) { return String(it.ch || '') + '|' + String(it.date || '') + '|' + String(it.title || ''); }
    function norm(it) {
      return {
        ch: it.ch || 'mosques', status: it.status || 'مجدول', type: it.type || 'حلقة',
        title: it.title, meta: it.meta || '', era: it.era || '', date: it.date || ''
      };
    }
    /* النسخة المدفونة الأساس، والفيد بيغطي اللي بنفس المفتاح ويضيف الجديد.
       حاجة مش موجودة في الفيد مابتتشالش — عشان لو الفيد ناقص مايضيّعش الشغل. */
    var map = {};
    var order = [];
    /* replaceItems: الفيد هو الجدول الرسمي — بيمسح أي صف قديم في النسخة المدفونة.
       من غيرها بنحتفظ بالمدفون ونغطي المتطابق بس. */
    var replace = f.replaceItems === true;
    if (!replace) {
      base.forEach(function (it) { var k = key(it); if (!map[k]) order.push(k); map[k] = it; });
    } else {
      /* إضافات المستخدم من التطبيق نفسه بتفضل دايمًا */
      base.forEach(function (it) {
        if (!it || !it._local) return;
        var k = key(it); if (!map[k]) order.push(k); map[k] = it;
      });
    }
    f.items.forEach(function (it) {
      var k = key(it);
      if (!map[k]) order.push(k);
      map[k] = norm(it);
    });
    D.items = order.map(function (k) { return map[k]; });
    if (Array.isArray(f.tasksOpen)) D.tasksOpen = f.tasksOpen;
    if (Array.isArray(f.tasksDone)) D.tasksDone = f.tasksDone;
    if (Array.isArray(f.archive) && f.archive.length) D.archive = f.archive;
    window.DOOR_FEED = { updated: f.updated || '', v: f.v || 1, at: Date.now(), channels: Array.isArray(f.channels) ? f.channels : [] };
    try { window.dispatchEvent(new CustomEvent('door:feed')); } catch (e) {}
    lsSet(KEY, f);
    lsSet(KEY + '.meta', window.DOOR_FEED);
  }

  function restore() {
    var f = lsGet(KEY);
    if (valid(f)) { try { apply(f); } catch (e) {} }
  }

  function refresh(force) {
    if (busy || !url || url.indexOf('REPLACE_FEED_ID') > -1) return Promise.resolve(false);
    var A = window.Android;
    if (A && typeof A.fetchFeed === 'function') {
      /* الـWebView بيمنع الطلبات دي بسبب CORS، فالتنزيل بيحصل في الجافا */
      busy = true;
      try { A.fetchFeed(url); } catch (e) { busy = false; return Promise.resolve(false); }
      setTimeout(function () { busy = false; }, 20000);
      return Promise.resolve(true);
    }
    busy = true;
    var ctrl = null, to = null;
    var p = new Promise(function (resolve) {
      try { ctrl = new AbortController(); } catch (e) {}
      to = setTimeout(function () { try { ctrl && ctrl.abort(); } catch (e) {} resolve(false); }, 12000);
      fetch(url + '&_=' + Date.now(), { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (f) {
          clearTimeout(to);
          if (!valid(f)) { resolve(false); return; }
          var meta = lsGet(KEY + '.meta') || {};
          if (!force && meta && meta.updated && f.updated && meta.updated === f.updated) { resolve(false); return; }
          apply(f);
          try { if (window.DOOR_REFRESH) window.DOOR_REFRESH(); } catch (e) {}
          syncNotifications();
          resolve(true);
        })
        .catch(function () { clearTimeout(to); resolve(false); });
    });
    p.then(function () { busy = false; });
    return p;
  }

  /* ---------- إشعارات ---------- */
  function notifList() {
    var out = [];
    try {
      var up = window.DOOR_TODAY ? window.DOOR_TODAY.upcoming(24) : [];
      var AR = '٠١٢٣٤٥٦٧٨٩';
      function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
      var CH = { mosques: 'مساجد الله', reels: 'معلومة × دقيقة', riyada: 'حكاية × رياضة', tiktok_reels: 'تيك توك' };
      up.forEach(function (o, i) {
        var it = o.it;
        var d = new Date(o.ts);
        var hh = d.getHours(), mm = d.getMinutes();
        var time = ar(hh > 12 ? hh - 12 : (hh === 0 ? 12 : hh)) + ':' + ar((mm < 10 ? '0' : '') + mm) + (hh >= 12 ? ' م' : ' ص');
        var kind = it.type === 'حلقة' ? 'حلقة النهاردة' : (it.type === 'ريل' ? 'ريل النهاردة' : 'نشر النهاردة');
        out.push({
          id: 'door-' + o.ts + '-' + i,
          ts: o.ts,
          title: kind + ' · ' + time,
          body: String(it.title || '') + (it.ch ? ' — ' + (CH[it.ch] || it.ch) : ''),
          link: '#/upcoming?h=' + encodeURIComponent(String(it.title || ''))
        });
      });
    } catch (e) {}
    return out;
  }

  function syncNotifications() {
    var A = window.Android;
    var list = notifList();
    lsSet(NOTIF_KEY, list);
    if (!A || typeof A.scheduleNotifs !== 'function') return false;
    try { A.scheduleNotifs(JSON.stringify(list)); return true; } catch (e) { return false; }
  }

  function askPermission() {
    var A = window.Android;
    if (!A) return;
    try {
      if (typeof A.notifPermission === 'function' && String(A.notifPermission()) === '0' && typeof A.askNotifPermission === 'function') {
        A.askNotifPermission();
      }
    } catch (e) {}
  }

  function init() {
    restore();
    try { if (window.DOOR_REFRESH) window.DOOR_REFRESH(); } catch (e) {}
    setTimeout(function () { refresh(false); }, 1200);
    setTimeout(function () { askPermission(); syncNotifications(); }, 2500);
    /* كل ما التطبيق يرجع للمقدمة بنشوف لو فيه تحديث */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { refresh(false); syncNotifications(); }
    });
  }

  /* الجافا بتنادي الدالة دي بالنص اللي نزّلته */
  window.DOOR_FEED_RECEIVED = function (txt) {
    busy = false;
    if (!txt || typeof txt !== 'string') return false;
    var f = null;
    try { f = JSON.parse(txt); } catch (e) { return false; }
    if (!valid(f)) return false;
    var meta = lsGet(KEY + '.meta') || {};
    if (meta && meta.updated && f.updated && meta.updated === f.updated) return false;
    apply(f);
    try { if (window.DOOR_REFRESH) window.DOOR_REFRESH(); } catch (e) {}
    syncNotifications();
    return true;
  };

  window.DOOR_FEED_REFRESH = refresh;
  window.DOOR_NOTIF_SYNC = syncNotifications;
  window.DOOR_NOTIF_LIST = notifList;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===== app.js ===== */
(function () {
  var D = window.HUB_DATA;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var state = { tab: 'channels', ch: 'all', st: 'all', ty: 'all' };
  var view = document.getElementById('view');

  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  /* مجدول ميعاده عدّى يخرج من «الجاي» أوتوماتيك بساعة الموبايل — مش محتاج تحديث بيانات */
  function toLatin(s) { return String(s).replace(/[\u0660-\u0669]/g, function (c) { return String(AR.indexOf(c)); }); }
  function itemTs(it) {
    if (!it || !it.date) return null;
    var p = String(it.date).split('-').map(Number);
    if (!p[0] || !p[1] || !p[2]) return null;
    var h = 23, mi = 59;
    var m = String(it.meta || '').match(/^([\u0660-\u0669\d]{1,2})\s*[:\uff1a]\s*([\u0660-\u0669\d]{2})\s*([\u0635\u0645])?/);
    if (m) {
      h = +toLatin(m[1]); mi = +toLatin(m[2]);
      if (m[3] === '\u0645' && h < 12) h += 12;
      else if (m[3] === '\u0635' && h === 12) h = 0;
    }
    return new Date(p[0], p[1] - 1, p[2], h, mi, 0, 0).getTime();
  }
  function isPastItem(it) { var t = itemTs(it); return t !== null && t < Date.now(); }
  function liveItems() { return (D.items || []).filter(function (it) { return !isPastItem(it); }); }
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

  /* ---------- قنوات محلية: إضافة من التطبيق ---------- */
  var CHAN_KEY = 'channels.local.v1';
  var CHAN_TYPES = { mosques: 'حلقة', reels: 'ريل', riyada: 'شورت' };
  function chanLocal() {
    var o = getStore(CHAN_KEY);
    if (!o || typeof o !== 'object') o = {};
    return { rows: Array.isArray(o.rows) ? o.rows : [], raw: o };
  }
  function mergeChanLocal() {
    var rows = chanLocal().rows;
    D.items = (D.items || []).filter(function (it) { return !it._local; });
    D.archive = (D.archive || []).filter(function (it) { return !it._local; });
    rows.forEach(function (r) {
      if (!r || !r.title) return;
      var st = (r.status === 'منشورة' || r.status === 'منشور') ? 'منشور' : (r.status === 'جاهزة' ? 'جاهز' : 'مجدول');
      var it = {
        id: r.id, ch: r.ch, title: r.title, status: st, type: r.type || CHAN_TYPES[r.ch] || 'حلقة',
        date: r.date || '', note: r.note || '', href: '', meta: '', era: '', _local: true
      };
      if (st === 'منشور') { it.section = 'current'; D.archive.unshift(it); }
      else { D.items.push(it); }
    });
  }

  /* ---------- القنوات: تبويب لكل قناة + جدول حلقات (أحمر خلصت / أخضر جاية) ---------- */
  var CH_META = [
    { k: 'mosques', l: 'مساجد الله', kind: 'يوتيوب' },
    { k: 'reels', l: 'معلومة × دقيقة', kind: 'يوتيوب' },
    { k: 'riyada', l: 'حكاية × رياضة', kind: 'يوتيوب' },
    { k: 'tiktok_reels', l: 'تيك توك معلومة', kind: 'تيك توك' },
    { k: 'tiktok_masajed', l: 'تيك توك مساجد', kind: 'تيك توك' }
  ];
  var chTab = 'mosques';

  function chOf(c) {
    var n = String((c && c.name) || ''), k = String((c && c.kind) || '');
    if (k === 'تيك توك') return n.indexOf('مساجد') > -1 ? 'tiktok_masajed' : 'tiktok_reels';
    if (n.indexOf('رياضة') > -1) return 'riyada';
    if (n.indexOf('معلومة') > -1) return 'reels';
    return 'mosques';
  }
  function chHref(k) {
    var out = '';
    (D.channels || []).forEach(function (c) { if (!out && chOf(c) === k) out = String(c.href || ''); });
    return out;
  }
  function chLabel(k) {
    for (var i = 0; i < CH_META.length; i++) { if (CH_META[i].k === k) return CH_META[i].l; }
    return k;
  }
  function chState(s) {
    s = String(s || '').trim();
    if (s === 'منشور' || s === 'منشورة') return 'منشور';
    if (s === 'غير مُدرَج' || s === 'غير مدرج' || s === 'مستور' || s === 'Private') return 'Private';
    return s || 'مجدول';
  }
  function chToday() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  /* الصف: خلصت = اتنشر · مسودة = خاص/غير مدرج · ميعاده عدّى = مجدول ووقته فات · جاي = ليه تاريخ لسه */
  function chKind(st, date) {
    if (st === 'منشور') return 'done';
    if (st === 'Private') return 'draft';
    if (date && date < chToday()) return 'late';
    return 'next';
  }
  function chRows(k) {
    var seen = {}, out = [];
    function push(it) {
      if (!it || it.ch !== k || !it.title) return;
      var st = chState(it.status), date = String(it.date || '');
      var key = String(it.title) + '|' + date;
      var row = {
        title: String(it.title), date: date, type: String(it.type || 'حلقة'),
        status: st, href: String(it.href || ''), kind: chKind(st, date)
      };
      if (seen[key] != null) {
        if (row.kind === 'done' || out[seen[key]].kind !== 'done') out[seen[key]] = row;
        return;
      }
      seen[key] = out.length;
      out.push(row);
    }
    (D.archive || []).forEach(push);
    (D.items || []).forEach(push);
    return out;
  }
  function epRow(r) {
    var badge = r.kind === 'late' ? 'ميعاده عدّى' : r.status;
    var inner = '<span class="ep-dot" aria-hidden="true"></span>' +
      '<span class="ep-body"><span class="ep-title">' + esc(r.title) + '</span>' +
      '<span class="ep-meta">' + esc(r.type + ' · ' + (r.date ? fmtDate(r.date) : 'من غير تاريخ')) + '</span></span>' +
      '<span class="ep-badge" data-s="' + esc(badge) + '">' + esc(badge) + '</span>';
    var cls = 'ep-row is-' + r.kind;
    if (r.href) {
      return '<a class="' + cls + '" href="' + esc(r.href) + '" data-external data-title="' + esc(r.title) + '" target="_blank" rel="noreferrer">' + inner + '</a>';
    }
    return '<div class="' + cls + '">' + inner + '</div>';
  }
  function chStamp() {
    var f = window.DOOR_FEED || null;
    if (!f) { try { f = JSON.parse(localStorage.getItem('door.feed.v1.meta') || 'null'); } catch (e) { f = null; } }
    var iso = f && f.updated ? String(f.updated) : '';
    if (!iso) return 'النسخة المدفونة';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    var hh = d.getHours(), ap = hh < 12 ? 'ص' : 'م', h12 = hh % 12; if (!h12) h12 = 12;
    return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' · ' + ar(h12) + ':' + ar(('0' + d.getMinutes()).slice(-2)) + ' ' + ap;
  }
  function chSection(title, note, rows, empty) {
    return '<section class="group"><h2 class="group-title"><span class="count">' + ar(rows.length) + '</span> ' + esc(title) + '</h2>' +
      '<p class="group-note">' + esc(note) + '</p>' +
      (rows.length ? '<div class="eplist">' + rows.map(epRow).join('') + '</div>' : '<p class="empty">' + esc(empty) + '</p>') +
      '</section>';
  }
  function chSortDesc(a, b) { if (!a.date) return 1; if (!b.date) return -1; return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }
  function chSortAsc(a, b) { if (!a.date) return 1; if (!b.date) return -1; return a.date > b.date ? 1 : a.date < b.date ? -1 : 0; }

  function renderChannels() {
    try { if (window.DOOR_FEED_REFRESH) window.DOOR_FEED_REFRESH(false); } catch (e) {}

    var tabs = CH_META.filter(function (m) {
      if (chRows(m.k).length) return true;
      return (D.channels || []).some(function (c) { return chOf(c) === m.k; });
    });
    var found = false;
    tabs.forEach(function (m) { if (m.k === chTab) found = true; });
    if (!found && tabs.length) chTab = tabs[0].k;

    var rows = chRows(chTab);
    var pick = function (k) { return rows.filter(function (r) { return r.kind === k; }); };
    var done = pick('done').sort(chSortDesc);
    var next = pick('next').sort(chSortAsc);
    var late = pick('late').sort(chSortDesc);
    var draft = pick('draft').sort(chSortDesc);
    var href = chHref(chTab);

    var html = '<div class="chtabs">' + tabs.map(function (m) {
      var rs = chRows(m.k);
      var live = rs.filter(function (r) { return r.kind === 'next' || r.kind === 'late'; }).length;
      return '<button type="button" class="chtab" data-chtab="' + esc(m.k) + '" aria-pressed="' + (m.k === chTab) + '">' +
        esc(m.l) + '<b>' + ar(live) + '</b></button>';
    }).join('') + '</div>';

    html += '<section class="group chhead">' +
      '<div class="chhead-top"><h2 class="group-title">' + esc(chLabel(chTab)) + '</h2>' +
      (href ? '<a class="ch-open" href="' + esc(href) + '" data-external data-title="' + esc(chLabel(chTab)) + '" target="_blank" rel="noreferrer">افتح القناة ↗</a>' : '') +
      '</div>' +
      '<p class="ch-counters"><span class="c-done">خلصت ' + ar(done.length) + '</span><span class="c-next">جاية ' + ar(next.length) + '</span>' +
      (late.length ? '<span class="c-late">ميعادها عدّى ' + ar(late.length) + '</span>' : '') +
      (draft.length ? '<span class="c-draft">مسودات ' + ar(draft.length) + '</span>' : '') + '</p>' +
      '<p class="ch-stamp">آخر تحديث للبيانات: ' + esc(chStamp()) + '</p>' +
      '</section>';

    html += chSection('جاية', 'اللي ليه تاريخ نشر لسه — بالأخضر.', next, 'مفيش حلقات مجدولة على القناة دي.');
    html += chSection('خلصت', 'اللي اتنشر فعلًا — بالأحمر.', done, 'مفيش حلقات منشورة على القناة دي.');
    if (late.length) html += chSection('ميعادها عدّى', 'مجدولة ووقتها فات والبيانات لسه ما اتحدّثتش — أكّد نشرها.', late, '');
    if (draft.length) html += chSection('مسودات', 'رفعات خاصة/غير مدرجة — مش محسوبة في «جاية».', draft, '');

    view.innerHTML = html;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-chtab]') : null;
    if (!b) return;
    chTab = b.getAttribute('data-chtab');
    if (state.tab === 'channels') renderChannels();
  });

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
    return liveItems().filter(function (it) {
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
    liveItems().forEach(function (it) { typeCount[it.type] = (typeCount[it.type] || 0) + 1; });
    var types = Object.keys(typeCount).sort(function (a, b) { return typeCount[b] - typeCount[a]; });
    var statuses = ['مجدول', 'جاهز', 'متحقق', 'مرشح', 'منشور'].filter(function (s) {
      return liveItems().some(function (it) { return it.status === s; });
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
        (it._local ? '<button type="button" class="icon-btn danger" data-chandel="' + esc(it.id) + '" aria-label="حذف">✕</button>' : '') +
        '</article>';
    }).join('');

    view.innerHTML =
      '<div class="filters">' +
      '<div><p class="filter-label">القناة</p>' + chips('ch', [{ k: 'all', l: 'الكل' }, { k: 'mosques', l: CH_LABEL.mosques }, { k: 'reels', l: CH_LABEL.reels }]) + '</div>' +
      '<div><p class="filter-label">البلد / النوع</p>' + chips('ty', [{ k: 'all', l: 'الكل' }].concat(types.map(function (t) { return { k: t, l: t }; }))) + '</div>' +
      '</div>' +
      '<p class="group-note">' + ar(rows.length) + ' في الجاي · الأقرب أولًا</p>' +
      (rows.length ? '<div class="cards">' + cards + '</div>' : '<p class="empty">مفيش حاجة بالفلتر ده.</p>') +
      '';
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
  var ARCH_CH = { mosques: 'مساجد الله', reels: 'معلومة × دقيقة', riyada: 'حكاية × رياضة', tiktok_reels: 'تيك توك معلومة × دقيقة' };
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
    var openTag = it._local
      ? '<article class="card arch-card">'
      : '<a class="card arch-card" href="' + esc(it.href) + '" data-external data-title="' + esc(it.title) + '" target="_blank" rel="noreferrer">';
    var closeTag = it._local
      ? ('<button type="button" class="icon-btn danger" data-chandel="' + esc(it.id) + '" aria-label="حذف">✕</button></article>')
      : '</a>';
    return openTag +
      '<div class="card-top"><h3 class="card-title">' + esc(it.title) + '</h3>' +
      '<span class="card-date">' + (it.date ? fmtDate(it.date) : 'تاريخ غير معروف') + '</span></div>' +
      '<p class="card-meta">' + esc(meta) + '</p>' +
      '<span class="badge" data-status="' + esc(it.status) + '">' + esc(it.status) + '</span>' +
      (it.note ? '<p class="card-meta">' + esc(it.note) + '</p>' : '') +
      closeTag;
  }
  function renderArchive() {
    var A = D.archive || [];
    var rows = archBase('').slice().sort(function (a, b) {
      var da = a.date || '', db2 = b.date || '';
      if (!da && !db2) return 0;
      if (!da) return 1;
      if (!db2) return -1;
      return db2 < da ? -1 : db2 > da ? 1 : 0;
    });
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
      '</div>' +
      '<p class="group-note">' + ar(rows.length) + ' منشور · الأحدث أولًا</p>' +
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
  var localWatch = null;
  var localTries = 0;
  var LOCAL_SRC = './local/index.html';
  function frameFail(show, msg) {
    var box = document.getElementById('localFail');
    if (box) box.hidden = !show;
    var m = document.getElementById('localFailMsg');
    if (msg && m) m.textContent = msg;
  }
  /* فيه محتوى جوه المحل فعلًا؟ ولو مقدرناش نقرا (أصل تاني) بنفترض إنه فتح */
  function frameHasContent() {
    if (!localFrame) return false;
    var d = null;
    try { d = localFrame.contentDocument; } catch (e) { return true; }
    if (!d) return true;
    try {
      var body = d.body;
      if (!body) return false;
      var txt = String(body.innerText || '').trim();
      var root = d.getElementById('view') || d.getElementById('root');
      return txt.length > 2 || !!(root && root.children && root.children.length > 0);
    } catch (e) { return true; }
  }
  function stopLocalWatch() { if (localWatch) { clearInterval(localWatch); localWatch = null; } }
  /* مراقب واحد: بيقفل «لسه بيفتح» أول ما يظهر محتوى، ولو الإطار ما فتحش بيصلّح نفسه
     مرة واحدة، وبعدها بيقول رسالة مفهومة — مفيش تعليق من غير كلام */
  function startLocalWatch() {
    stopLocalWatch();
    var t0 = Date.now();
    localWatch = setInterval(function () {
      if (frameHasContent()) {
        stopLocalWatch(); hideLocalLoading(); frameFail(false);
        try { syncFrameTheme(); } catch (e) {}
        return;
      }
      var dt = Date.now() - t0;
      if (dt > 2500 && localTries < 1) { localTries += 1; remountFrame(); return; }
      if (dt > 7000) {
        stopLocalWatch(); hideLocalLoading();
        frameFail(true, 'محلّي ما فتحش على التليفون ده. دوس «افتح محلّي من جديد».');
      }
    }, 150);
  }
  function watchFrame() { startLocalWatch(); }
  function remountFrame() {
    if (!localFrame) { mountFrame(); return; }
    try {
      localFrame.setAttribute('data-loaded', '0');
      localFrame.src = LOCAL_SRC + '?t=' + Date.now();
    } catch (e) {}
  }
  function mountFrame() {
    if (!localPane && !sheetBody) return;
    frameFail(false);
    if (localFrame && localFrame.parentNode) localFrame.parentNode.removeChild(localFrame);
    localFrame = document.createElement('iframe');
    localFrame.id = 'localFrame';
    localFrame.title = 'محلّي';
    localFrame.setAttribute('data-loaded', '0');
    localFrame.addEventListener('load', function () {
      localFrame.setAttribute('data-loaded', '1');
      frameFail(false);
      try { syncFrameTheme(); } catch (e) {}
      if (frameHasContent()) { hideLocalLoading(); stopLocalWatch(); }
    });
    localFrame.src = LOCAL_SRC;
    /* الإطار بيروح للشيت لو الشيت مفتوح، وإلا للتاب نفسه */
    var sheetOpen = sheetEl && !sheetEl.hidden && sheetBody;
    if (sheetOpen) sheetBody.appendChild(localFrame); else if (localPane) localPane.appendChild(localFrame);
    startLocalWatch();
  }
  function ensureLocalFrame() { if (!localFrame) mountFrame(); }

  /* ---------- ريجينا أونلاين: المتجر الحقيقي على النت، بيفتح جوّه التطبيق ---------- */
  var storePane = document.getElementById('storePane');
  var storeFrame = null;
  var storeWatch = null;
  var storeTries = 0;
  var STORE_REMOTE = 'https://ahmed-mahalli.github.io/regina/';
  var STORE_ADMIN = 'https://ahmed-mahalli.github.io/regina/admin.html';
  var STORE_SRC = STORE_REMOTE;
  /* الهدف الحالي: المتجر ولا لوحة التحكم — الاتنين في نفس الـWebView بنفس مجلد البيانات
     عشان رقم اللوحة والمسودة يفضلوا محفوظين على الجهاز. */
  var storeTarget = STORE_REMOTE;
  function storeCard(show, msg) {
    var box = document.getElementById('storeFail');
    if (!box) return;
    box.hidden = !show;
    var m = document.getElementById('storeFailMsg');
    if (msg && m) m.textContent = msg;
    if (storeFrame) storeFrame.style.visibility = show ? 'hidden' : 'visible';
  }
  function stopStoreWatch() { if (storeWatch) { clearTimeout(storeWatch); storeWatch = null; } }
  function startStoreWatch() {
    stopStoreWatch();
    /* مفيش اعتماد على فحص الشبكة من جوه الصفحة (بيرجع نجاح كاذب) —
       القرار من حالة الشبكة بتاعة الجهاز نفسها + مهلة لو المتجر ما فتحش */
    storeWatch = setTimeout(function () {
      storeWatch = null;
      if (!navigator.onLine) { storeCard(true, storeNeeds() + ' — وباقي التطبيق شغال عادي.'); return; }
      storeCard(true, storeLabel() + ' بطيء أو مفيش نت — جرّب «حاول تاني».');
    }, 12000);
  }
  /* المتجر ولوحة التحكم بيفتحوا في نفس الـWebView بتاع التطبيق، في إطار جوّاه.
     نفس مجلد بيانات الـWebView = نفس التخزين = رقم اللوحة والمسودة مايتضيعوش. */
  function openStore(target) {
    if (target) storeTarget = target;
    if (!storeFrame) mountStoreFrame(true);
    else mountStoreFrame(true);
  }
  function storeLabel() { return storeTarget === STORE_ADMIN ? 'لوحة التحكم' : 'المتجر'; }
  function storeNeeds() { return storeTarget === STORE_ADMIN ? 'لوحة التحكم محتاجة نت' : 'المتجر محتاج نت'; }
  function mountStoreFrame(force) {
    if (!storePane) return;
    if (storeFrame && !force) return;
    stopStoreWatch();
    if (!navigator.onLine) { storeCard(true, 'مفيش نت دلوقتي — ' + storeNeeds() + '، وباقي التطبيق شغال عادي.'); if (!storeFrame) { storeFrame = document.createElement('iframe'); storeFrame.id = 'storeFrame'; storeFrame.title = 'ريجينا أونلاين'; storeFrame.setAttribute('allow', 'geolocation'); storePane.appendChild(storeFrame); } return; }
    if (!storeFrame) {
      storeFrame = document.createElement('iframe');
      storeFrame.id = 'storeFrame';
      storeFrame.title = 'ريجينا أونلاين';
      storeFrame.setAttribute('allow', 'geolocation');
      storePane.appendChild(storeFrame);
    }
    storeCard(false);
    /* لو الشبكة موجودة والإطار حمّل، الكارت يتشال. لو مفيش نت بيفضل ظاهر */
    storeFrame.onload = function () { if (navigator.onLine) { stopStoreWatch(); storeCard(false); } };
    storeTries += 1;
    var base = storeTarget;
    storeFrame.src = base + (storeTries > 1 ? (base.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now() : '');
    startStoreWatch();
  }
  window.addEventListener('offline', function () { storeCard(true, 'النت قطع — المتجر محتاج نت، وباقي التطبيق شغال عادي.'); });
  window.addEventListener('online', function () { if (state && state.tab === 'store') mountStoreFrame(true); });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#storeRetry')) { storeCard(false); mountStoreFrame(true); return; }
    if (t.closest('#storeBrowser')) {
      try { if (window.Android && window.Android.openExternal) { window.Android.openExternal(storeTarget); return; } } catch (err) {}
      try { window.open(storeTarget, '_blank'); } catch (err) {}
      return;
    }
  });

  /* روابط بره التطبيق (واتساب / تليفون) تتفتح بره */
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'open-external' || typeof d.url !== 'string') return;
    if (!/^(https?:\/\/|tel:|mailto:)/i.test(d.url)) return;
    try { if (window.Android && window.Android.openExternal) { window.Android.openExternal(d.url); return; } } catch (err) {}
    try { location.href = d.url; } catch (err) {}
  });

  /* حماية من صفر مقاس: لو الحاوية مش مرسومة بعد (٠×٠)، نستنى أول مقاس حقيقي
     ونركّب الإطار بعدها — بدل ما الشاشة تفضل فاضية من غير ما حد يعرف ليه. */
  function mountWhenVisible(container) {
    if (!container) return;
    var r = container.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) { ensureLocalFrame(); return; }
    var done = false;
    function go() {
      if (done) return;
      done = true;
      ensureLocalFrame();
    }
    if (typeof ResizeObserver === 'function') {
      try {
        var ro = new ResizeObserver(function (entries) {
          var b = entries[0] && entries[0].contentRect;
          if (b && b.width > 0 && b.height > 0) { try { ro.disconnect(); } catch (e) {} go(); }
        });
        ro.observe(container);
        setTimeout(function () { try { ro.disconnect(); } catch (e) {} go(); }, 1500);
        return;
      } catch (e) {}
    }
    setTimeout(go, 300);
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
        if (!k || k === 'hub.lock.v1' || k === 'hub.prices.v1') continue; /* قفل الصفحة وأسعار اليوم ملك الجهاز ده، مش جزء من البيانات */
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
    var idbMap = {};
    Object.keys(r.ls || {}).forEach(function (k) { if (k !== 'hub.lock.v1') idbMap[k] = r.ls[k]; });
    Object.keys(r.idb || {}).forEach(function (k) { idbMap[k] = r.idb[k]; });
    putIdb(idbMap).then(function () { return hydrateStores(); }).then(reload).catch(function () {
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

  /* ---------- أهم كورس (سلسلة صنعة المحتوى) ---------- */
  function ahamBlock() {
    var C = window.HUB_COURSES && window.HUB_COURSES.courses && window.HUB_COURSES.courses[0];
    if (!C) return '';
    var dir = C.dir || '';
    var cards = C.episodes.map(function (e) {
      var vid = dir + e.video, pos = dir + e.poster;
      var pdfBtn = e.pdf ? '<button class="aham-btn" type="button" data-pdf="' + esc(dir + e.pdf) + '" data-title="' + esc('الحلقة ' + e.n + ' — ' + e.title) + '">الملخص PDF</button>' : '';
      return '<article class="aham-card" data-ep="' + e.n + '">' +
        '<div class="aham-top">' +
          '<span class="aham-num">' + ar(e.n) + '</span>' +
          '<div class="aham-info"><h3 class="aham-etitle">' + esc(e.title) + '</h3>' +
            '<p class="aham-idea">' + esc(e.idea || '') + '</p></div>' +
          '<span class="aham-dur">' + esc(e.dur || '') + '</span>' +
        '</div>' +
        '<div class="aham-actions">' +
          '<button class="aham-btn primary" type="button" data-play="' + esc(vid) + '" data-poster="' + esc(pos) + '">شغّل الحلقة</button>' +
          pdfBtn +
          '<span class="aham-off">محفوظة — تشتغل من غير نت</span>' +
        '</div>' +
        '<div class="aham-player"></div>' +
      '</article>';
    }).join('');
    return '<section class="aham-wrap">' +
      '<div class="aham-head"><h2 class="aham-title">' + esc(C.title) + '</h2>' +
        '<span class="aham-sub">' + esc(C.sub || '') + '</span></div>' +
      '<p class="aham-note">' + esc(C.note || '') + '</p>' +
      '<div class="aham-grid">' + cards + '</div>' +
    '</section>';
  }

  function ahamPlay(btn) {
    var card = btn.closest('.aham-card'); if (!card) return;
    var box = card.querySelector('.aham-player');
    if (box.classList.contains('on')) {
      var v0 = box.querySelector('video'); if (v0) v0.pause();
      box.classList.remove('on'); box.innerHTML = ''; btn.textContent = 'شغّل الحلقة'; return;
    }
    document.querySelectorAll('.aham-player.on').forEach(function (p) {
      var v = p.querySelector('video'); if (v) v.pause();
      p.classList.remove('on'); p.innerHTML = '';
      var b = p.parentElement.querySelector('[data-play]'); if (b) b.textContent = 'شغّل الحلقة';
    });
    box.innerHTML = '<video controls playsinline preload="metadata" poster="' + btn.getAttribute('data-poster') + '" src="' + btn.getAttribute('data-play') + '"></video>';
    box.classList.add('on'); btn.textContent = 'اقفل';
    var vv = box.querySelector('video'); if (vv) vv.play().catch(function () {});
  }

  document.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-play]'); if (p) { ev.preventDefault(); ahamPlay(p); return; }
    var d = ev.target.closest('[data-pdf]'); if (d) {
      ev.preventDefault();
      var url = d.getAttribute('data-pdf'), t = d.getAttribute('data-title') || 'ملخص';
      if (window.Android && typeof window.Android.openExternal === 'function') { window.Android.openExternal(url); }
      else { window.open(url, '_blank'); }
      return;
    }
  }, true);

  function renderCourses() {
    var all = D.courses || [];
    var list = all.filter(function (c) { return c.tr === courseTrack; })
      .sort(function (a, b) { return a.ord - b.ord; });
    var t = COURSE_TRACKS.filter(function (x) { return x.k === courseTrack; })[0] || COURSE_TRACKS[0];
    var chipsHtml = '<div class="chips">' + COURSE_TRACKS.map(function (x) {
      var n = all.filter(function (c) { return c.tr === x.k; }).length;
      return '<button class="chip" type="button" data-ctrack="' + x.k + '" aria-pressed="' + (x.k === courseTrack) + '">' + esc(x.l) + '<b>' + ar(n) + '</b></button>';
    }).join('') + '</div>';
    view.innerHTML = ahamBlock() + '<section class="group">' +
      '<h2 class="group-title">كورسات</h2>' +
      '<p class="group-note">' + esc(t.note) + ' — اختيار من مصادر معروفة، واللينك بيفتح في تاب لوحده.</p>' +
      chipsHtml +
      '<div class="courses">' + list.map(courseCard).join('') + '</div>' +
      '</section>';
  }

  /* ================= v2.0: الوضع الليلي ================= */
  var dataLoaded = false; /* البيانات وصلت من التخزين ولا لسه */
  var THEME_KEY = 'hub.theme.v1';
  var themeChoice = 'system';
  /* رقم الإصدار: من الحزمة نفسها لو إحنا جوه تطبيق أندرويد، وإلا النص الاحتياطي */
  function arVer(v) {
    return String(v).replace(/\d/g, function (d) { return AR[+d]; }).replace(/\./g, '٫');
  }
  var APP_VER_AR = arVer(window.DOOR_VER ? String(window.DOOR_VER) : '—');
  try {
    if (window.Android && typeof window.Android.versionName === 'function') {
      var _vn = String(window.Android.versionName() || '').trim();
      if (_vn) APP_VER_AR = arVer(_vn);
    }
  } catch (e) {}
  /* الفوتر بياخد الرقم الصحيح من أول لحظة، مش لما الإعدادات تتفتح */
  try {
    var _fv = document.getElementById('footVer');
    if (_fv) _fv.textContent = 'الإصدار ' + String(APP_VER_AR);
    var _vl = document.getElementById('verLabel');
    if (_vl) _vl.textContent = String(APP_VER_AR);
    var _lv = document.getElementById('lockVer');
    if (_lv) _lv.textContent = 'الإصدار ' + String(APP_VER_AR);
  } catch (e) {}
  /* نسخة المحتوى: بتبان لو التحديث اللي نزل أحدث من نسخة الـAPK المثبتة */
  function paintContentVer() {
    try {
      var w = document.getElementById('contentVerWrap');
      var c = document.getElementById('contentVer');
      if (!w || !c) return;
      var apk = '';
      try { if (window.Android && Android.versionName) apk = String(Android.versionName() || ''); } catch (e) { }
      var cv = window.DOOR_VER ? String(window.DOOR_VER) : '';
      if (cv && apk && cv !== apk) { c.textContent = arVer(cv); w.hidden = false; }
      else { w.hidden = true; }
    } catch (e) { }
  }
  paintContentVer();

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
  /* جمع عربي صح: ١ / ٢ / ٣-١٠ / ١١+ */
  function plural(n, one, two, few, many) {
    var v = Math.abs(Number(n) || 0);
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return few;
    return many;
  }
  function countOps(n) {
    return ar(n) + ' ' + plural(n, 'عملية واحدة', 'عمليتين', 'عمليات', 'عملية');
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
  /* ===== مخزن محلّي الحقيقي: IndexedDB (mahalli-store/kv) والـlocalStorage مرآة =====
     محلّي بيقرا من IDB الأول، فلو الهَب كتب في localStorage بس التعديل ما يوصلش لمحلّي. */
  var DATA_KEYS = ['masarifi.v1', 'madiniyat.v1', 'masarifi.inv.v1', 'startup.v1', 'products.v1', 'sales.v1', 'purchases.v1', 'g1q.best.v2', 'g1q.last.v1'];
  var idbCache = {}, idbReady = false;
  function idbGetOne(k) {
    return openIdb().then(function (db) {
      return new Promise(function (res) {
        try {
          if (!db.objectStoreNames || !db.objectStoreNames.contains('kv')) { res(undefined); return; }
          var q = db.transaction('kv', 'readonly').objectStore('kv').get(k);
          q.onsuccess = function () { res(q.result); };
          q.onerror = function () { res(undefined); };
        } catch (e) { res(undefined); }
      });
    }).catch(function () { return undefined; });
  }
  function idbPutOne(k, str) {
    return openIdb().then(function (db) {
      return new Promise(function (res, rej) {
        if (!db.objectStoreNames || !db.objectStoreNames.contains('kv')) { rej(new Error('no kv store')); return; }
        var tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(str, k);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error('aborted')); };
      });
    });
  }
  /* قراءة متزامنة من كاش اتعمر من IDB (مصدر الحقيقة) */
  function getStore(k) {
    if (idbReady && Object.prototype.hasOwnProperty.call(idbCache, k)) return idbCache[k];
    return lsGet(k);
  }
  /* كتابة على المخزنين مع بعض: IDB (اللي محلّي بيقرا منه) + localStorage مرآة */
  function setStore(k, v) {
    var str;
    try { str = JSON.stringify(v); } catch (e) { return false; }
    var okLs = lsSet(k, v);
    idbCache[k] = maybeParse(str);
    idbReady = true;
    idbPutOne(k, str).catch(function () { /* المرآة في localStorage بتغطي */ });
    return okLs || true;
  }
  /* تعمير الكاش من IDB + ترحيل أي مفتاح موجود في localStorage بس */
  var hydratePromise = null, hydrateAt = 0;
  function hydrateStores(force) {
    var now = Date.now();
    if (!force && hydratePromise && (now - hydrateAt) < 4000) return hydratePromise;
    hydrateAt = now;
    hydratePromise = hydrateOnce();
    return hydratePromise;
  }
  function hydrateOnce() {
    var changed = false;
    return Promise.all(DATA_KEYS.map(function (k) {
      return idbGetOne(k).then(function (raw) {
        var val = (raw === undefined || raw === null) ? null : maybeParse(raw);
        if (val && typeof val === 'object') {
          idbCache[k] = val;
          if (JSON.stringify(val) !== JSON.stringify(lsGet(k))) { lsSet(k, val); changed = true; }
        } else {
          var lv = lsGet(k);
          if (lv != null) {
            idbCache[k] = lv;
            idbPutOne(k, JSON.stringify(lv)).catch(function () {});
            changed = true;
          }
        }
      });
    })).then(function () { idbReady = true; return changed; }).catch(function () { idbReady = true; return changed; });
  }
  function masarifiData() {
    var o = getStore('masarifi.v1');
    if (!o || typeof o !== 'object') o = {};
    return { rows: Array.isArray(o.rows) ? o.rows : [], budget: Number(o.budget) || 0, raw: o };
  }
  function debtsData() {
    var o = getStore('madiniyat.v1');
    if (!o || typeof o !== 'object') o = {};
    return { rows: Array.isArray(o.rows) ? o.rows : [], raw: o };
  }
  function investData() {
    var o = getStore('masarifi.inv.v1');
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
    return '<div class="row" data-edit="' + kind + '" data-idx="' + idx + '">' +
      '<div class="row-main"><div class="row-title">' + esc(title) + '</div><div class="row-sub">' + esc(sub) + '</div></div>' +
      amtHtml +
      '<div class="row-actions">' +
        '<button type="button" class="icon-btn" data-edit="' + kind + '" data-idx="' + idx + '">تعديل</button>' +
        '<button type="button" class="icon-btn danger" data-del="' + kind + '" data-idx="' + idx + '" aria-label="حذف">✕</button>' +
      '</div></div>';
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
    if (kind === 'invest') { openInvestEditor(idx == null ? null : idx); return; }
    if (kind === 'debt') {
      var d = debtsData(), r = d.rows[idx] || [];
      editCtx = { kind: 'debt', idx: idx };
      title.textContent = 'تعديل مديونية';
      html += fieldInput('eName', 'الاسم', r[1] || '');
      html += '<div class="field"><label for="eKind">النوع</label><select id="eKind">' +
        '<option value="li"' + (r[2] === 'li' ? ' selected' : '') + '>ليا (حد مديني)</option>' +
        '<option value="ali"' + (r[2] !== 'li' ? ' selected' : '') + '>عليا (أنا مدين)</option></select></div>';
      html += fieldInput('eAmount', 'المبلغ', r[3], 'text', 'inputmode="decimal"');
      html += fieldInput('eNote', 'ملاحظة', r[4] || '');
    } else if (kind === 'expense') {
      var e = masarifiData(), rr = e.rows[idx] || [];
      editCtx = { kind: 'expense', idx: idx };
      title.textContent = 'تعديل مصروف';
      html += fieldInput('eDate', 'التاريخ', rowDate(rr), 'date');
      html += fieldInput('eAmount', 'المبلغ', rr[2], 'text', 'inputmode="decimal"');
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
  /* كل خانة فيها فلوس في الهب بتشتغل كمعادلة: 50+60 · 3×120 · (200-35)÷2 */
  function calcAmount(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/[×xX*]/g, '*').replace(/[÷\/]/g, '/')
      .replace(/\s+/g, '');
    if (!s) return NaN;
    if (!/^[0-9.+\-*/()]+$/.test(s)) return NaN;
    var i = 0;
    function peek() { return s.charAt(i); }
    function readNum() { var st = i; while (i < s.length && /[0-9.]/.test(s.charAt(i))) i += 1; if (st === i) return null; var v = Number(s.slice(st, i)); return isFinite(v) ? v : null; }
    function factor() {
      var c = peek();
      if (c === '(') { i += 1; var v = expr(); if (v === null || peek() !== ')') return null; i += 1; return v; }
      if (c === '+') { i += 1; return factor(); }
      if (c === '-') { i += 1; var w = factor(); return w === null ? null : -w; }
      return readNum();
    }
    function term() {
      var v = factor(); if (v === null) return null;
      while (peek() === '*' || peek() === '/') { var op = s.charAt(i); i += 1; var r = factor(); if (r === null) return null; if (op === '/') { if (!r) return null; v = v / r; } else v = v * r; }
      return v;
    }
    function expr() {
      var v = term(); if (v === null) return null;
      while (peek() === '+' || peek() === '-') { var op = s.charAt(i); i += 1; var r = term(); if (r === null) return null; v = op === '+' ? v + r : v - r; }
      return v;
    }
    var out = expr();
    if (out === null || i !== s.length || !isFinite(out)) return NaN;
    return Math.round(out * 100) / 100;
  }
  function isMoneyField(el) {
    if (!el || !el.getAttribute) return false;
    var m = el.getAttribute('inputmode');
    return (m === 'decimal' || m === 'numeric') && el.type !== 'password';
  }
  /* الناتج يظهر تحت الخانة أول ما يكتب */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!isMoneyField(el)) return;
    var outId = 'hc_' + (el.id || 'x');
    var out = document.getElementById(outId);
    if (!out) { out = document.createElement('p'); out.id = outId; out.className = 'calc-out'; if (el.parentNode) el.parentNode.appendChild(out); }
    var raw = String(el.value || '');
    if (!raw.trim()) { out.textContent = ''; out.className = 'calc-out'; return; }
    var v = calcAmount(raw);
    if (isFinite(v)) { out.textContent = '= ' + ar(v) + ' ج'; out.className = 'calc-out ok'; }
    else { out.textContent = 'مش معادلة صح'; out.className = 'calc-out bad'; }
  });
  /* قبل الحفظ: كل خانة بتتحوّل لرقمها، والتعبير الغلط بيمنع الحفظ */
  function normalizeAppNums() {
    var els = document.querySelectorAll('input[inputmode="decimal"], input[inputmode="numeric"]');
    for (var i = 0; i < els.length; i += 1) {
      var el = els[i];
      if (!el.offsetParent && el.type === 'hidden') continue;
      if (el.type === 'password') continue;
      var raw = String(el.value || '').trim();
      if (!raw) continue;
      var v = calcAmount(raw);
      if (!isFinite(v)) { setMsg('فيه خانة مش رقم صح — صحّحها الأول.'); try { el.focus(); } catch (e) {} return false; }
      if (String(v) !== raw) el.value = String(v);
    }
    return true;
  }

  function saveEdit() {
    if (!editCtx) return;
    if (!normalizeAppNums()) return;
    if (editCtx.kind !== 'debt' && editCtx.kind !== 'expense') { closeEditor(); return; }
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
      if (!setStore('madiniyat.v1', raw)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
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
      if (!setStore('masarifi.v1', raw2)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
    }
    closeEditor();
    renderDash();
    frameStale = true;
    setMsg('التعديل اتحفظ.');
  }
  function delRow(kind, idx) {
    var name = '', store = '', raw = null, rows = [];
    if (kind === 'invest') {
      var invD = investData();
      rows = invD.holdings.slice();
      raw = invD.raw || {};
      if (!rows[idx]) return;
      name = String((rows[idx] || [])[1] || 'الأصل');
      if (!window.confirm('متأكد تحذف «' + name + '»؟ الحذف نهائي.')) return;
      rows.splice(idx, 1);
      raw.holdings = rows;
      if (!setStore('masarifi.inv.v1', raw)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
      renderDash();
      if (state && state.tab === 'invest') renderInvest();
      frameStale = true;
      toast('اتحذف');
      return;
    }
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
    if (!setStore(store, raw)) { setMsg('مش قادر أحفظ على الجهاز ده.'); return; }
    renderDash();
    if (state && state.tab === 'invest') renderInvest();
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
    paintContentVer();
    var v = document.getElementById('verLabel');
    if (v) v.textContent = String(APP_VER_AR);
    var fv = document.getElementById('footVer');
    if (fv) fv.textContent = 'الإصدار ' + String(APP_VER_AR);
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
    if (t.closest('#investRefresh')) { mountInvest(true); return; }
    if (t.closest('#investLive')) { loadInvest(true); investLine('investPrices', 'الأسعار: النسخة الحيّة (من غير تعديل)'); return; }
    if (t.closest('#pricesRefresh')) { pricesRefresh(); return; }
    if (t.closest('#localRetry')) { openSheet(); return; }
    if (t.closest('#sheetClose')) { closeSheet(); return; }
    if (t.closest('#sheetReload')) { reloadFrame(); return; }
    if (t.closest('#editSave')) {
      if (editCtx && editCtx.kind === 'pin') savePin();
      else if (editCtx && editCtx.kind === 'invest') saveInvest();
      else saveEdit();
      return;
    }
    if (t.closest('#editCancel')) { closeEditor(); return; }
    if (t.closest('#pinChange')) { openPinEditor(); return; }
    if (t.closest('#footVer')) { verTap(); return; }
    if (t.closest('#diagCopy')) { copyDiag(); return; }
    var th = t.closest('[data-theme-choice]');
    if (th) { setTheme(th.getAttribute('data-theme-choice')); return; }
    var dl = t.closest('[data-del]');
    if (dl) { delRow(dl.getAttribute('data-del'), parseInt(dl.getAttribute('data-idx'), 10) || 0); return; }
    var ed = t.closest('[data-edit]');
    if (ed) { openEditor(ed.getAttribute('data-edit'), parseInt(ed.getAttribute('data-idx'), 10) || 0); return; }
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

  /* ================= v2.1: جولة التصميم ================= */
  var TODAY_ISO = function () {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  };

  /* ---------- توست ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    t.classList.add('on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.hidden = true; }, 260); }, 2200);
  }

  /* ---------- مؤشر تحميل الإطار ---------- */
  function frameLoading(show) {
    var el = document.getElementById('frameLoading');
    if (el) el.hidden = !show;
  }

  /* ---------- استثمارات: مجموع ---------- */
  function invTotals() {
    var inv = investData(), value = 0, cost = 0, n = 0;
    inv.holdings.forEach(function (h) {
      var q = Number(h[3]) || 0, buy = Number(h[4]) || 0, now = Number(h[5]) || 0;
      if (!q) return;
      n++;
      value += q * (now || buy);
      cost += q * buy;
    });
    return { value: value, cost: cost, profit: value - cost, count: n };
  }

  /* ===== أسعار يومية من prices.json ===== */
  var PRICES_KEY = 'hub.prices.v1';
  /* ملف الأسعار اليومي: اللينك اللايف الأول، وبعده نسخة نفس الأصل */
  var PRICES_URLS = [
    'https://ahmed-mahalli.github.io/mahalli/hub/prices.json'
  ];
  var PRICES_MAX_AGE = 3; /* أيام */
  var prices = (function () {
    var p = lsGet(PRICES_KEY);
    if (!p || typeof p !== 'object') p = {};
    return {
      updated: p.updated || null,
      rates: (p.rates && typeof p.rates === 'object') ? p.rates : {},
      stocks: (p.stocks && typeof p.stocks === 'object') ? p.stocks : {},
      fetchedAt: p.fetchedAt || null
    };
  })();
  var pricesBusy = false;
  function savePrices() { try { localStorage.setItem(PRICES_KEY, JSON.stringify(prices)); } catch (e) {} }
  function isoToday() {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function dayDiff(a, b) {
    if (!a || !b) return null;
    var t1 = new Date(a + 'T00:00:00').getTime(), t2 = new Date(b + 'T00:00:00').getTime();
    if (!isFinite(t1) || !isFinite(t2)) return null;
    return Math.round((t2 - t1) / 86400000);
  }
  function pricesAge() { return prices.updated ? dayDiff(prices.updated, isoToday()) : null; }
  /* سعر الأصل من الملف: الرمز الأول، وبعده النوع (دولار/ذهب) */
  function priceFor(h) {
    if (!h) return null;
    var sym = String(h[6] || '').trim().toUpperCase();
    if (sym && prices.stocks && prices.stocks[sym] != null) {
      var sv = Number(prices.stocks[sym]);
      if (isFinite(sv) && sv > 0) return { v: sv, from: 'stock' };
    }
    var t = String(h[2] || '');
    if (prices.rates) {
      var keys = [];
      if (t === 'usd') keys = ['USD'];
      else if (t === 'gold') {
        /* العيار من الرمز لو مكتوب (G21/G24)، وإلا ٢١ */
        var karat = sym === 'G24' ? 'G24' : (sym === 'G21' ? 'G21' : 'G21');
        keys = [karat, 'GOLD' + karat.slice(1)];
      }
      for (var i = 0; i < keys.length; i++) {
        if (prices.rates[keys[i]] != null) {
          var rv = Number(prices.rates[keys[i]]);
          if (isFinite(rv) && rv > 0) return { v: rv, from: 'rate' };
        }
      }
    }
    return null;
  }
  function pricesLabel() {
    if (!prices.updated) return 'مفيش ملف أسعار لسه — كل الأسعار يدوية.';
    var age = pricesAge();
    if (age != null && age > PRICES_MAX_AGE) return 'الأسعار مش محدثة · آخر ملف: ' + prices.updated + ' (قبل ' + ar(age) + ' يوم)';
    if (age === 0) return 'آخر تحديث للأسعار: النهاردة (' + prices.updated + ') · أسعار إغلاق، مش لحظية';
    return 'آخر تحديث للأسعار: ' + prices.updated + ' · أسعار إغلاق، مش لحظية';
  }
  /* يطبّق الأسعار على الاستثمارات ويكتبها في التخزين */
  function applyPrices() {
    var inv = investData();
    if (!inv.holdings.length) return 0;
    var holdings = inv.holdings.map(function (h) { return h.slice(); });
    var changed = 0;
    holdings.forEach(function (h) {
      var p = priceFor(h);
      if (!p) return;
      if (Number(h[5]) !== p.v) { h[5] = p.v; changed++; }
      while (h.length < 8) h.push(null);
      h[7] = isoToday();
    });
    if (changed) {
      var raw = inv.raw || {};
      raw.holdings = holdings;
      setStore('masarifi.inv.v1', raw);
      frameStale = true;
      renderDash();
    }
    return changed;
  }
  function pricesRefresh() {
    if (pricesBusy) return Promise.resolve(false);
    pricesBusy = true;
    var line = document.querySelector('.prices-line');
    if (line) line.textContent = 'بجيب الأسعار…';
    return fetchPrices().then(function (r) {
      pricesBusy = false;
      if (r.ok) { toast('الأسعار اتحدّثت' + (r.changed ? ' · ' + ar(r.changed) + ' أصل' : '')); }
      else { toast(r.why || 'مفيش تحديث'); }
      renderDash();
      return r.ok;
    }).catch(function () { pricesBusy = false; return false; });
  }
  function fetchPrices() {
    if (!window.fetch) return Promise.resolve({ ok: false, why: 'الجهاز ده مش بيدعم التحديث' });
    function getJson(i) {
      if (i >= PRICES_URLS.length) return Promise.reject(new Error('مفيش نت'));
      var url = PRICES_URLS[i] + (PRICES_URLS[i].charAt(0) === '.' ? '?t=' : (PRICES_URLS[i].indexOf('?') >= 0 ? '&' : '?') + 't=') + Date.now();
      return fetch(url, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(function () { return getJson(i + 1); });
    }
    return getJson(0).then(function (j) {
      if (!j || typeof j !== 'object') throw new Error('شكل الملف مش صح');
      var upd = String(j.updated || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(upd)) throw new Error('مفيش تاريخ تحديث في الملف');
      var nRates = Object.keys(j.rates || {}).length, nStocks = Object.keys(j.stocks || {}).length;
      if (!nRates && !nStocks) throw new Error('الملف فاضي');
      prices.updated = upd;
      prices.rates = (j.rates && typeof j.rates === 'object') ? j.rates : {};
      prices.stocks = (j.stocks && typeof j.stocks === 'object') ? j.stocks : {};
      prices.fetchedAt = new Date().toISOString();
      savePrices();
      var age = pricesAge();
      if (age != null && age > PRICES_MAX_AGE) {
        renderDash();
        return { ok: false, why: 'ملف الأسعار قديم (' + prices.updated + ') — سيبت أسعارك زي ما هي' };
      }
      var changed = applyPrices();
      renderDash();
      return { ok: true, changed: changed };
    }).catch(function (e) {
      return { ok: false, why: 'مش قادر أجيب الأسعار (' + (e && e.message ? e.message : 'مفيش نت') + ')' };
    });
  }

  /* ---------- الداشبورد الجديد: شاشة بتحكي القصة ---------- */
  var dashShowAll = false;
  function renderDash() {
    var dash = document.getElementById('dash');
    if (!dash) return;
    /* الداشبورد بتاع البيت بيظهر في تاب «البيت» وبس — مش فوق المحل ولا فوق أي تاب تاني */
    if (!state || state.tab !== 'home') { dash.innerHTML = ''; dash.hidden = true; return; }
    dash.hidden = false;
    var now = new Date();
    var mk = monthKey(now);
    var today = TODAY_ISO();
    var ex = masarifiData(), db = debtsData(), inv = investData();
    var monthRows = ex.rows.filter(function (r) { return rowDate(r).slice(0, 7) === mk; });
    var monthTotal = monthRows.reduce(function (s, r) { return s + (Number(r[2]) || 0); }, 0);
    var todayTotal = ex.rows.filter(function (r) { return rowDate(r) === today; })
      .reduce(function (s, r) { return s + (Number(r[2]) || 0); }, 0);
    var oweMe = 0, iOwe = 0;
    db.rows.forEach(function (r) {
      var v = Number(r[3]) || 0;
      if (r[2] === 'li') oweMe += v; else iOwe += v;
    });
    var hasAny = ex.rows.length || db.rows.length || inv.holdings.length || ex.budget;
    if (!hasAny) {
      if (!dataLoaded) {
        dash.innerHTML = '<div class="dash-head"><h2 class="dash-title">البيت</h2></div>' +
          '<div class="empty"><p class="empty-title">بتأكد من البيانات…</p>' +
          '<p class="empty-sub">بقرا مصاريفك ومديونياتك من التخزين. ثانية واحدة.</p></div>';
        return;
      }
      dash.innerHTML = '<div class="dash-head"><h2 class="dash-title">البيت</h2>' +
        '<span class="dash-date">' + esc(MONTHS_AR[now.getMonth()] + ' ' + ar(now.getFullYear())) + '</span></div>' +
        '<div class="empty empty-art"><span class="empty-icon">🧾</span>' +
        '<p class="empty-title">لسه مفيش أرقام</p>' +
        '<p class="empty-sub">سجّل أول مصروف من الزرار اللي تحت، والشاشة دي هتحكي لك شهرك أول بأول.</p>' +
        '<button type="button" class="btn btn-soft" id="emptyAdd">سجّل أول مصروف</button></div>';
      return;
    }

    var day = now.getDate();
    var daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var avg = day > 0 ? monthTotal / day : 0;
    var remain = ex.budget > 0 ? ex.budget - monthTotal : null;
    var pct = ex.budget > 0 ? Math.min(100, Math.round(monthTotal / ex.budget * 100)) : 0;
    var projection = '';
    if (ex.budget > 0 && avg > 0 && remain > 0) {
      var daysLeft = Math.floor(remain / avg);
      var target = new Date(now.getFullYear(), now.getMonth(), day + daysLeft);
      projection = daysLeft >= daysInMonth - day
        ? 'بالمعدل ده الميزانية مكفية لآخر الشهر'
        : ('بالمعدل ده الميزانية تكفي لحد ' + ar(target.getDate()) + ' ' + MONTHS_AR[target.getMonth()]);
    } else if (ex.budget > 0 && remain <= 0) {
      projection = 'خلصت الميزانية الشهر ده';
    } else if (ex.budget <= 0) {
      projection = 'حدد ميزانية البيت عشان أعرف أحسبلك الباقي';
    }

    var invT = invTotals();
    var sparkMonths = [], sparkSums = [];
    for (var si = 5; si >= 0; si--) {
      var sd = new Date(now.getFullYear(), now.getMonth() - si, 1);
      var sk = monthKey(sd);
      sparkMonths.push(MONTHS_AR[sd.getMonth()]);
      sparkSums.push(ex.rows.filter(function (r) { return rowDate(r).slice(0, 7) === sk; })
        .reduce(function (acc, r) { return acc + (Number(r[2]) || 0); }, 0));
    }
    var sparkMax = Math.max.apply(null, sparkSums.concat([1]));
    var sparkHtml = '<div class="hero-spark">' + sparkSums.map(function (v, i) {
      var h = v > 0 ? Math.max(12, Math.round(v / sparkMax * 100)) : 6;
      return '<span class="hs-col' + (i === sparkSums.length - 1 ? ' is-now' : '') + '"><i style="height:' + h + '%"></i></span>';
    }).join('') + '</div>' +
      '<div class="hero-spark-cap"><span>' + esc(sparkMonths[0]) + '</span><span>آخر ٦ شهور · ' +
      esc(sparkMonths[sparkMonths.length - 1]) + '</span></div>';
    var html = '';

    /* الهيرو */
    html += '<section class="hero">' +
      '<div class="hero-top"><span class="hero-k">صرفت في ' + esc(MONTHS_AR[now.getMonth()]) + '</span>' +
      '<span class="hero-chip">' + countOps(monthRows.length) + '</span></div>' +
      '<div class="hero-v">' + money(monthTotal) + '<small>جنيه</small></div>' +
      (ex.budget > 0
        ? '<div class="hero-bar" id="budgetBar" role="button" tabindex="0"><span style="width:' + pct + '%"></span></div>' +
          '<div class="hero-foot"><span>فاضل ' + money(remain) + ' جنيه</span><span>من ' + money(ex.budget) + ' جنيه</span></div>'
        : '<div class="hero-foot"><span>مفيش ميزانية محددة</span></div>') +
      '<button type="button" class="hero-editbtn" id="budgetEdit">✎ ' +
        (ex.budget > 0 ? 'تعديل الميزانية' : 'حدد ميزانية الشهر') + '</button>' +
      sparkHtml +
      (projection ? '<p class="hero-note">' + esc(projection) + '</p>' : '') +
      '</section>';

    /* ميني ستاتس */
    html += '<div class="mini-grid">' +
      '<div class="mini"><span class="mini-k">النهاردة</span><b class="mini-v">' + money(todayTotal) + '</b></div>' +
      '<div class="mini"><span class="mini-k">متوسط اليوم</span><b class="mini-v">' + money(Math.round(avg)) + '</b></div>' +
      '<div class="mini"><span class="mini-k">عمليات الشهر</span><b class="mini-v">' + ar(monthRows.length) + '</b></div>' +
      '</div>';

    /* رايح فين */
    html += '<div class="card-block"><div class="block-head"><h3>رايح فين</h3>' +
      '<span class="block-sub">' + esc(MONTHS_AR[now.getMonth()]) + '</span></div>' +
      catBreakdown(monthRows) + '</div>';

    /* جاي إيه */
    var coming = [];
    if (ex.budget > 0 && remain > 0) coming.push('فاضل من ميزانية الشهر ' + money(remain) + ' جنيه');
    /* المديونيات والاستثمارات اتنقلوا لتاب الاستثمار */
    if (avg > 0) coming.push('متوسط صرفك اليومين دول ' + money(Math.round(avg)) + ' جنيه في اليوم');
    if (coming.length) {
      html += '<div class="card-block"><div class="block-head"><h3>جاي إيه</h3></div><ul class="story-list">' +
        coming.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }

    /* الحركات — آخر ٦ أو الكل */
    if (ex.rows.length) {
      var sorted = ex.rows.slice().sort(function (a, b) { return rowDate(b) < rowDate(a) ? -1 : 1; });
      var shown = dashShowAll ? sorted : sorted.slice(0, 6);
      var rowsHtml = '', lastMk = '';
      shown.forEach(function (r) {
        var idx = ex.rows.indexOf(r);
        var d = rowDate(r), mk2 = d.slice(0, 7);
        if (dashShowAll && mk2 !== lastMk) {
          lastMk = mk2;
          var parts = mk2.split('-');
          rowsHtml += '<p class="tx-month">' + esc(MONTHS_AR[(Number(parts[1]) || 1) - 1] + ' ' + ar(Number(parts[0]))) + '</p>';
        }
        var sub = d + (r[4] ? ' · ' + String(r[4]) : '');
        rowsHtml += dashRow('expense', idx, CATS[String(r[3])] || String(r[3] || 'أخرى'), sub, r[2], null);
      });
      html += '<div class="card-block"><div class="block-head"><h3>' + (dashShowAll ? 'كل الحركات' : 'آخر الحركات') + '</h3>' +
        '<button type="button" class="icon-btn" id="allTxBtn">' +
        (dashShowAll ? 'أقل' : ('كل الحركات (' + ar(sorted.length) + ')')) + '</button></div>' +
        '<div class="list">' + rowsHtml + '</div></div>';
    }

    dash.innerHTML = html;
  }

  /* ---------- محرّر الاستثمار (إضافة وتعديل) ---------- */
  function invTypesOptions(sel) {
    return Object.keys(INV_TYPES).map(function (k) {
      return '<option value="' + k + '"' + (sel === k ? ' selected' : '') + '>' + esc(INV_TYPES[k]) + '</option>';
    }).join('');
  }
  function openInvestEditor(idx) {
    var modal = document.getElementById('editModal');
    var box = document.getElementById('editFields');
    var title = document.getElementById('editTitle');
    if (!modal || !box || !title) return;
    var inv = investData();
    var h = (idx == null) ? [] : (inv.holdings[idx] || []);
    editCtx = { kind: 'invest', idx: (idx == null ? -1 : idx) };
    title.textContent = (idx == null) ? 'إضافة استثمار' : 'تعديل استثمار';
    var html = '';
    html += fieldInput('iName', 'الاسم', h[1] || '', 'text', 'autofocus');
    html += '<div class="field"><label for="iType">النوع</label><select id="iType">' + invTypesOptions(h[2] || 'stock') + '</select></div>';
    html += fieldInput('iQty', 'الكمية', h[3] == null ? '' : h[3], 'text', 'inputmode="decimal"');
    html += fieldInput('iBuy', 'سعر الشراء', h[4] == null ? '' : h[4], 'text', 'inputmode="decimal"');
    html += fieldInput('iNow', 'السعر دلوقتي', h[5] == null ? '' : h[5], 'text', 'inputmode="decimal"');
    html += fieldInput('iSym', 'الرمز (لأسهم البورصة بس)', h[6] || '', 'text', 'placeholder="مثال: COMI"');
    box.innerHTML = html;
    modal.hidden = false;
  }
  function saveInvest() {
    if (!normalizeAppNums()) return false;
    if (!editCtx || editCtx.kind !== 'invest') return;
    var inv = investData(), holdings = inv.holdings.slice();
    var name = valOf('iName'), type = valOf('iType') || 'stock';
    var qty = Number(valOf('iQty')), buy = Number(valOf('iBuy')), nowP = Number(valOf('iNow'));
    var sym = valOf('iSym');
    if (!name) { toast('اكتب اسم الأصل'); return false; }
    if (!isFinite(qty) || qty <= 0) { toast('الكمية لازم تكون أكبر من صفر'); return false; }
    if (!isFinite(buy) || buy < 0) { toast('سعر الشراء لازم يكون رقم'); return false; }
    if (!isFinite(nowP) || nowP < 0) nowP = buy;
    var row;
    if (editCtx.idx >= 0) {
      row = (holdings[editCtx.idx] || []).slice();
    } else {
      row = ['h' + Date.now(), '', 'stock', 0, 0, 0, null, null];
    }
    row[0] = row[0] || ('h' + Date.now());
    row[1] = name;
    row[2] = type;
    row[3] = qty;
    row[4] = buy;
    row[5] = nowP;
    row[6] = sym ? sym : (type === 'stock' ? null : null);
    if (row.length < 8) row.push(null);
    if (editCtx.idx >= 0) holdings[editCtx.idx] = row; else holdings.push(row);
    var raw = inv.raw || {};
    raw.holdings = holdings;
    if (!setStore('masarifi.inv.v1', raw)) { toast('مش قادر أحفظ على الجهاز ده'); return false; }
    var wasEdit = editCtx.idx >= 0;
    closeEditor();
    renderDash();
    if (state && state.tab === 'invest') renderInvest();
    frameStale = true;
    toast(wasEdit ? 'الاستثمار اتعدّل' : 'الاستثمار اتضاف');
    return true;
  }

  /* ---------- إضافة سريعة من أي مكان ---------- */
  var addKind = 'expense';
  function addFields(kind) {
    var html = '';
    if (kind === 'expense') {
      html += '<div class="add-amount"><input id="aAmount" type="text" inputmode="decimal" placeholder="0" aria-label="المبلغ"></div>';
      html += '<div class="add-chips" id="aCats">' + Object.keys(CATS).map(function (k) {
        return '<button type="button" class="chip" data-acat="' + k + '" aria-pressed="' + (k === 'food') + '">' + esc(CATS[k]) + '</button>';
      }).join('') + '</div>';
      html += '<div class="field"><label for="aDate">التاريخ</label><input id="aDate" type="date" value="' + TODAY_ISO() + '"></div>';
      html += fieldInput('aNote', 'ملاحظة (اختياري)', '');
    } else if (kind === 'debt') {
      html += fieldInput('aName', 'الاسم', '', 'text', 'autofocus');
      html += '<div class="field"><label for="aKind">النوع</label><select id="aKind">' +
        '<option value="li">ليا (حد مديني)</option><option value="ali">عليا (أنا مدين)</option></select></div>';
      html += '<div class="add-amount"><input id="aAmount" type="text" inputmode="decimal" placeholder="0" aria-label="المبلغ"></div>';
      html += fieldInput('aNote', 'ملاحظة (اختياري)', '');
    } else {
      html += fieldInput('iName', 'الاسم', '', 'text', 'autofocus');
      html += '<div class="field"><label for="iType">النوع</label><select id="iType">' + invTypesOptions('stock') + '</select></div>';
      html += fieldInput('iQty', 'الكمية', '', 'text', 'inputmode="decimal"');
      html += fieldInput('iBuy', 'سعر الشراء', '', 'text', 'inputmode="decimal"');
      html += fieldInput('iNow', 'السعر دلوقتي', '', 'text', 'inputmode="decimal"');
    }
    return html;
  }
  function openAdd(kind) {
    var sh = document.getElementById('addSheet');
    var body = document.getElementById('addBody');
    var seg = document.getElementById('addSeg');
    if (!sh || !body) return;
    addKind = kind || 'expense';
    if (seg) {
      var bs = seg.querySelectorAll('button[data-add]');
      for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-add') === addKind));
    }
    body.innerHTML = addFields(addKind);
    sh.hidden = false;
    setTimeout(function () {
      var f = body.querySelector('input');
      if (f && addKind !== 'expense') { try { f.focus(); } catch (e) {} }
    }, 120);
  }
  function closeAdd() {
    var sh = document.getElementById('addSheet');
    if (sh) sh.hidden = true;
    var body = document.getElementById('addBody');
    if (body) body.innerHTML = '';
  }
  function saveAdd() {
    if (!normalizeAppNums()) return;
    if (addKind === 'expense') {
      var amt = Number(valOf('aAmount'));
      var cat = 'food';
      var on = document.querySelector('#aCats .chip[aria-pressed="true"]');
      if (on) cat = on.getAttribute('data-acat');
      if (!isFinite(amt) || amt <= 0) { toast('اكتب مبلغ أكبر من صفر'); return; }
      var ex = masarifiData(), rows = ex.rows.slice();
      rows.push(['x' + Date.now(), valOf('aDate') || TODAY_ISO(), amt, cat, valOf('aNote')]);
      var raw = ex.raw || {};
      raw.rows = rows;
      if (!setStore('masarifi.v1', raw)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    } else if (addKind === 'debt') {
      var name = valOf('aName'), amt2 = Number(valOf('aAmount'));
      if (!name) { toast('اكتب الاسم'); return; }
      if (!isFinite(amt2) || amt2 <= 0) { toast('اكتب مبلغ أكبر من صفر'); return; }
      var db = debtsData(), rows2 = db.rows.slice();
      rows2.push(['d' + Date.now(), name, valOf('aKind') === 'li' ? 'li' : 'ali', amt2, valOf('aNote')]);
      var raw2 = db.raw || {};
      raw2.rows = rows2;
      if (!setStore('madiniyat.v1', raw2)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    } else {
      editCtx = { kind: 'invest', idx: -1 };
      if (saveInvest() === true) closeAdd();
      return;
    }
    closeAdd();
    renderDash();
    frameStale = true;
    toast('اتضاف');
  }

  /* ---------- شيت إضافة عنصر لقناة ---------- */
  function openChan() {
    var sh = document.getElementById('chanSheet');
    if (!sh) return;
    var sel = document.getElementById('chSel');
    if (sel) sel.value = 'mosques';
    var t = document.getElementById('chTitle'); if (t) t.value = '';
    var d = document.getElementById('chDate'); if (d) d.value = TODAY_ISO();
    var n = document.getElementById('chNote'); if (n) n.value = '';
    var chips = document.querySelectorAll('#chStatus .chip');
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute('aria-pressed', String(chips[i].getAttribute('data-chst') === 'مجدولة'));
    sh.hidden = false;
    setTimeout(function () { var f = document.getElementById('chTitle'); if (f) { try { f.focus(); } catch (e) {} } }, 120);
  }
  function closeChan() {
    var sh = document.getElementById('chanSheet');
    if (sh) sh.hidden = true;
  }
  function saveChan() {
    var title = (document.getElementById('chTitle') || {}).value || '';
    title = String(title).trim();
    if (!title) { toast('اكتب عنوان الحلقة'); return; }
    var ch = (document.getElementById('chSel') || {}).value || 'mosques';
    var date = (document.getElementById('chDate') || {}).value || TODAY_ISO();
    var note = ((document.getElementById('chNote') || {}).value || '').trim();
    var on = document.querySelector('#chStatus .chip[aria-pressed="true"]');
    var st = on ? on.getAttribute('data-chst') : 'مجدولة';
    var o = chanLocal(), raw = o.raw || {};
    var rows = o.rows.slice();
    rows.push({ id: 'c' + Date.now(), ch: ch, title: title, status: st, date: date, note: note, type: CHAN_TYPES[ch] || 'حلقة' });
    raw.rows = rows;
    if (!setStore(CHAN_KEY, raw)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    mergeChanLocal();
    closeChan();
    route();
    toast('اتضاف للقناة');
  }
  function delChan(id) {
    var o = chanLocal(), raw = o.raw || {};
    raw.rows = o.rows.filter(function (r) { return String(r.id) !== String(id); });
    if (!setStore(CHAN_KEY, raw)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    mergeChanLocal();
    route();
    toast('اتشال');
  }

  /* ---------- ميزانية البيت ---------- */
  function budgetOf() {
    var ex = masarifiData();
    var raw = ex.raw || {};
    var cats = (raw.budgetCats && typeof raw.budgetCats === 'object') ? raw.budgetCats : {};
    return { month: Number(raw.budget) || 0, cats: cats };
  }
  function spentByCat() {
    var mk = monthKey(new Date()), out = {};
    masarifiData().rows.forEach(function (r) {
      if (rowDate(r).slice(0, 7) !== mk) return;
      var k = String(r[3] || 'other');
      out[k] = (out[k] || 0) + (Number(r[2]) || 0);
    });
    return out;
  }
  function openBudget() {
    var sh = document.getElementById('budgetSheet');
    if (!sh) return;
    var b = budgetOf(), spent = spentByCat();
    var mEl = document.getElementById('bMonth');
    if (mEl) mEl.value = b.month > 0 ? String(b.month) : '';
    var grid = document.getElementById('bCats');
    if (grid) {
      grid.innerHTML = Object.keys(CATS).map(function (k) {
        var v = Number(b.cats[k]) || 0;
        var sp = spent[k] || 0;
        return '<label class="budget-cell"><span class="budget-name">' + esc(CATS[k]) + '</span>' +
          '<input class="budget-in" id="bc_' + k + '" type="text" inputmode="decimal" placeholder="0" value="' + (v > 0 ? v : '') + '">' +
          '<span class="budget-spent">' + (sp > 0 ? ('صرفت ' + money(sp)) : 'لسه مفيش صرف') + '</span></label>';
      }).join('');
    }
    sh.hidden = false;
  }
  function closeBudget() {
    var sh = document.getElementById('budgetSheet');
    if (sh) sh.hidden = true;
  }
  function saveBudget() {
    if (!normalizeAppNums()) return;
    var ex = masarifiData(), raw = ex.raw || {};
    var mEl = document.getElementById('bMonth');
    var m = mEl ? Number(mEl.value) : 0;
    raw.budget = (isFinite(m) && m > 0) ? m : 0;
    var cats = {};
    Object.keys(CATS).forEach(function (k) {
      var el = document.getElementById('bc_' + k);
      var v = el ? Number(el.value) : 0;
      if (isFinite(v) && v > 0) cats[k] = v;
    });
    raw.budgetCats = cats;
    if (!setStore('masarifi.v1', raw)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    closeBudget();
    renderDash();
    frameStale = true;
    toast('الميزانية اتحفظت');
  }

  /* ---------- بحث شامل في الهَب ---------- */
  var hubQuery = '';
  var SEARCH_GROUPS = [
    { key: 'channels', label: 'القنوات', src: function () { return D.channels || []; } },
    { key: 'apps', label: 'التطبيقات', src: function () { return D.apps || []; } },
    { key: 'archive', label: 'الأرشيف', src: function () { return D.archive || []; } },
    { key: 'courses', label: 'الكورسات', src: function () { return D.courses || []; } },
    { key: 'tasks', label: 'المهام', src: function () { return (D.tasksOpen || []).concat(D.tasksDone || []); } }
  ];
  function objText(o) {
    var out = [];
    ['name', 'title', 'label', 'detail', 'desc', 'note', 'why', 'src', 'type', 'status', 'date'].forEach(function (k) {
      if (typeof o[k] === 'string') out.push(o[k]);
    });
    return out.join(' ');
  }
  function objTitle(o) {
    return o.name || o.title || o.label || 'بدون اسم';
  }
  function objSub(o) {
    return o.detail || o.src || o.type || o.status || o.date || '';
  }
  function runSearch(q) {
    var s = String(q || '').trim().toLowerCase();
    if (!s) return [];
    var groups = [];
    SEARCH_GROUPS.forEach(function (g) {
      var hits = g.src().filter(function (o) { return objText(o).toLowerCase().indexOf(s) > -1; });
      if (hits.length) groups.push({ label: g.label, hits: hits.slice(0, 6), total: hits.length });
    });
    return groups;
  }
  function renderSearch() {
    var q = hubQuery;
    var groups = runSearch(q);
    var body;
    if (!q.trim()) {
      body = '<div class="empty empty-art"><span class="empty-icon">🔎</span>' +
        '<p class="empty-title">دوّر على أي حاجة</p>' +
        '<p class="empty-sub">قناة، تطبيق، بوست في الأرشيف، كورس، أو مهمة — كله من مكان واحد.</p></div>';
    } else if (!groups.length) {
      body = '<div class="empty empty-art"><span class="empty-icon">🤷</span>' +
        '<p class="empty-title">مفيش نتايج لـ«' + esc(q) + '»</p>' +
        '<p class="empty-sub">جرّب كلمة أقصر أو اسم تاني.</p></div>';
    } else {
      body = groups.map(function (g) {
        return '<section class="group">' + medGroupTitle(g.label, g.total) + '<div class="cards">' +
          g.hits.map(function (o) {
            var href = o.href || o.url || '';
            var ext = /^https?:/i.test(href);
            return '<a class="item" href="' + esc(href || '#') + '"' + (ext ? ' data-external data-title="' + esc(objTitle(o)) + '" target="_blank" rel="noreferrer"' : '') + '>' +
              '<span class="item-body"><span class="item-name">' + esc(objTitle(o)) + '</span>' +
              (objSub(o) ? '<span class="item-detail">' + esc(objSub(o)) + '</span>' : '') + '</span>' +
              '<span class="item-arrow">' + (ext ? '↗' : '›') + '</span></a>';
          }).join('') + '</div></section>';
      }).join('');
    }
    view.innerHTML = (q.trim()
      ? '<p class="search-label">نتايج البحث عن «' + esc(q.trim()) + '»</p>'
      : '<p class="search-label">اكتب في الصندوق فوق عشان تدوّر</p>') + body;
  }

  /* ---------- أحداث v2.1 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#fabChan')) { openChan(); return; }
    if (t.closest('#chanClose')) { closeChan(); return; }
    if (t.closest('#chanSave')) { saveChan(); return; }
    if (t.closest('#allTxBtn')) { dashShowAll = !dashShowAll; renderDash(); return; }
    if (t.closest('#aiBtn')) { location.hash = '#/ai'; return; }
    var aim = t.closest('[data-aimode]');
    if (aim) { aiMode = aim.getAttribute('data-aimode'); aiOut = ''; aiNote = ''; aiRender(); return; }
    var aik = t.closest('[data-aikind]');
    if (aik) { aiKind = aik.getAttribute('data-aikind'); aiRender(); return; }
    var ait = t.closest('[data-aitone]');
    if (ait) { aiTone = ait.getAttribute('data-aitone'); aiRender(); return; }
    if (t.closest('#aiGo')) { aiGenerate(); return; }
    if (t.closest('#aiRead')) { aiRead(); return; }
    if (t.closest('#aiCopy')) { aiCopyOut(); return; }
    if (t.closest('#aiSaveKey')) { aiSaveKey(); return; }
    if (t.closest('#aiTestKey')) { aiTestKey(); return; }
    if (t.closest('#aiClearKey')) { aiClearKey(); return; }
    if (t.closest('#invAddHolding')) { openInvestEditor(null); return; }
    if (t.closest('#invAddDebt')) { openAdd('debt'); return; }
    if (t.closest('#igGo')) { investTryUnlock(); return; }
    if (t.closest('#igSet')) { investGate(false); lockNow(); return; }
    var chst = t.closest('[data-chst]');
    if (chst) {
      var cs = document.querySelectorAll('#chStatus .chip');
      for (var ci = 0; ci < cs.length; ci++) cs[ci].setAttribute('aria-pressed', String(cs[ci] === chst));
      return;
    }
    var chdel = t.closest('[data-chandel]');
    if (chdel) { delChan(chdel.getAttribute('data-chandel')); return; }
    if (t.closest('#budgetBtn') || t.closest('#budgetEdit') || t.closest('#budgetBar')) { openBudget(); return; }
    if (t.closest('#budgetClose')) { closeBudget(); return; }
    if (t.closest('#budgetSave')) { saveBudget(); return; }
    if (t.closest('#fabAdd')) { openAdd('expense'); return; }
    if (t.closest('#emptyAdd')) { openAdd('expense'); return; }
    if (t.closest('#addClose')) { closeAdd(); return; }
    if (t.closest('#addSave')) { saveAdd(); return; }
    var seg = t.closest('[data-add]');
    if (seg) { openAdd(seg.getAttribute('data-add')); return; }
    var cat = t.closest('[data-acat]');
    if (cat) {
      var all = document.querySelectorAll('#aCats .chip');
      for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', 'false');
      cat.setAttribute('aria-pressed', 'true');
      return;
    }
    var invBtn = t.closest('#addInvest');
    if (invBtn) { openInvestEditor(null); return; }
    var ed = t.closest('[data-edit="invest"]');
    if (ed) { openInvestEditor(parseInt(ed.getAttribute('data-idx'), 10) || 0); return; }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'hubSearch') {
      hubQuery = String(t.value || '');
      var pos = t.selectionStart;
      if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search';
      else { renderSearch(); }
      var again = document.getElementById('hubSearch');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (er) {} }
    }
  });

  /* ---------- routing ---------- */

  /* ---------- ميديا: كل اللي عملناه في مكان واحد ---------- */
  var MED_ICONS = {
    apk: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6.5" width="16" height="12.5" rx="2.5"/><path d="M8.5 6.5 7 3.5M15.5 6.5 17 3.5"/><path d="M9.5 12h.02M14.5 12h.02"/></svg>',
    web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 3.5z"/><path d="M13.5 3.5v5h5M8.5 13h7M8.5 17h4.5"/></svg>',
    img: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.4" cy="9.4" r="1.6"/><path d="M4.2 17.2l4.6-4.2 3.4 3 2.8-2.4 4.8 4.2"/></svg>',
    tab: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M9 9.5v10M15 9.5v10"/></svg>'
  };
  function medExt(u) { return /^https?:/i.test(String(u || '')); }
  function medBtn(href, label, title, cls) {
    var ext = medExt(href);
    return '<a class="med-btn' + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '"' +
      (ext ? ' data-external data-title="' + esc(title) + '" target="_blank" rel="noreferrer"' : '') +
      '>' + esc(label) + '</a>';
  }
  function medActions(it) {
    var out = '';
    if (it.open) out += medBtn(it.open, it.openLabel || 'افتح', it.name);
    if (it.dl) out += medBtn(it.dl, 'نزّل', 'نزّل ' + it.name, 'is-dl');
    /* ملف لسه مش مرفوع: زرار بينسخ أمر لشات Instinct */
    if (it.cmd && !it.open && !it.dl) {
      out += '<button type="button" class="med-btn is-req sys-cmd" data-cmd="' + esc(it.cmd) + '">اطلب الملف</button>';
    }
    return out;
  }
  function medMeta(it) {
    var bits = [];
    if (it.sub) bits.push(it.sub);
    if (it.size) bits.push(it.size);
    if (it.state === 'missing') bits.push('مش مرفوع على درايف بعد');
    return bits.join(' · ');
  }
  /* عنوان قسم فيه رقم: الرقم الأول وبعده الكلمة بجمعها الصح */
  var MED_SING = {
    'تطبيقات': ['تطبيق', 'تطبيقين', 'تطبيقات', 'تطبيق'],
    'ملفات': ['ملف', 'ملفين', 'ملفات', 'ملف'],
    'مستندات': ['مستند', 'مستندين', 'مستندات', 'مستند'],
    'عقود ومستندات': ['مستند', 'مستندين', 'مستندات', 'مستند'],
    'صور': ['صورة', 'صورتين', 'صور', 'صورة']
  };
  function medGroupTitle(label, n) {
    var p = MED_SING[String(label)];
    var word = p ? plural(n, p[0], p[1], p[2], p[3]) : String(label);
    return '<h2 class="group-title"><span class="count">' + ar(n) + '</span> ' + esc(word) + '</h2>';
  }

  /* ---------- مربع توليد الصور ---------- */
  var IMGBOX_KEY = 'door.imgbox.v1';
  var IMG_STYLES = ['مساجد', 'رياضة', 'معلومة', 'أغاني أطفال'];
  function imgBoxData() {
    var o = getStore(IMGBOX_KEY);
    if (!o || typeof o !== 'object') o = {};
    return { text: String(o.text || ''), style: String(o.style || IMG_STYLES[0]) };
  }
  function imgBoxSave(patch) {
    var d = imgBoxData();
    if (patch && typeof patch.text === 'string') d.text = patch.text;
    if (patch && typeof patch.style === 'string') d.style = patch.style;
    setStore(IMGBOX_KEY, d);
    return d;
  }
  function imgBoxCmd() {
    var d = imgBoxData();
    return 'اعمل لي صورة: ' + d.text.trim() + '\nالستايل: ' + d.style + '\nوحطها في تاب «ميديا» في Door.';
  }
  function imgBoxHtml() {
    var d = imgBoxData();
    return '<section class="group" id="imgBoxSec">' +
      '<h2 class="group-title">اعمل صورة</h2>' +
      '<p class="group-note">اكتب وصف الصورة، اختار الستايل، ودوس «انسخ الأمر» — الزقه في شات إنستنكت وأنا أعملهالك وأحطها هنا في «ميديا».</p>' +
      '<div class="card-block">' +
        '<div class="field"><label for="imgBoxText">وصف الصورة</label>' +
        '<textarea id="imgBoxText" rows="3" placeholder="مثال: جامع عقبة بن نافع وقت المغرب والسما برتقالي">' + esc(d.text) + '</textarea></div>' +
        '<div class="seg" id="imgBoxStyles">' + IMG_STYLES.map(function (st) {
          return '<button type="button" data-imgstyle="' + esc(st) + '" aria-pressed="' + (d.style === st ? 'true' : 'false') + '">' + esc(st) + '</button>';
        }).join('') + '</div>' +
        '<div class="btn-row" style="margin-top:10px">' +
          '<button type="button" class="btn btn-soft btn-block" id="imgBoxCopy">انسخ الأمر</button>' +
          '<button type="button" class="btn btn-ghost btn-block" id="imgBoxClear">امسح</button>' +
        '</div>' +
        '<p class="hint" id="imgBoxMsg"></p>' +
      '</div></section>';
  }
  function imgBoxCopy() {
    var msg = document.getElementById('imgBoxMsg');
    var d = imgBoxData();
    if (!d.text.trim()) {
      if (msg) msg.textContent = 'اكتب وصف الصورة الأول.';
      toast('اكتب وصف الصورة الأول');
      return;
    }
    var txt = imgBoxCmd();
    var ok = function () {
      if (msg) msg.textContent = 'الأمر اتنسخ — الزقه في شات إنستنكت.';
      toast('الأمر اتنسخ — الصقه في شات Instinct');
    };
    var fallback = function () {
      var done = false;
      try {
        var t = document.createElement('textarea');
        t.value = txt; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.top = '-1000px'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        done = document.execCommand('copy');
        document.body.removeChild(t);
      } catch (e) { done = false; }
      if (done) ok();
      else if (msg) msg.textContent = 'مقدرتش أنسخ — الأمر: ' + txt;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback);
    else fallback();
  }
  function imgBoxWire() {
    var ta = document.getElementById('imgBoxText');
    if (ta) ta.addEventListener('input', function () { imgBoxSave({ text: ta.value }); });
    var seg = document.getElementById('imgBoxStyles');
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-imgstyle]') : null;
      if (!b) return;
      imgBoxSave({ style: b.getAttribute('data-imgstyle') });
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
    });
    var cp = document.getElementById('imgBoxCopy');
    if (cp) cp.addEventListener('click', imgBoxCopy);
    var cl = document.getElementById('imgBoxClear');
    if (cl) cl.addEventListener('click', function () {
      imgBoxSave({ text: '' });
      if (ta) { ta.value = ''; try { ta.focus(); } catch (e) {} }
      var m = document.getElementById('imgBoxMsg');
      if (m) m.textContent = 'اتمسح — اكتب وصف جديد.';
    });
  }

  function renderMedia() {
    var M = window.HUB_MEDIA || {};
    var groups = M.groups || [];
    var total = groups.reduce(function (n, g) { return n + (g.items || []).length; }, 0);
    var html = '<section class="med-hero">' +
      '<h2 class="med-hero-t">كل اللي عملناه مع بعض</h2>' +
      '<p class="med-hero-s">' + ar(total) + ' حاجة: تطبيقات وعقود وملفات وصور. أي حاجة هنا تقدر تنزّلها وتحتفظ بيها — لو ضاعت منك حاجة ترجعها من هنا.</p>' +
      (M.folder ? '<a class="btn btn-soft btn-block" href="' + esc(M.folder) + '" data-external data-title="مجلد ميديا على درايف" target="_blank" rel="noreferrer">افتح المجلد كله على درايف ↗</a>' : '') +
      '</section>';
    html += imgBoxHtml();
    groups.forEach(function (g) {
      var items = g.items || [];
      if (!items.length) return;
      html += '<section class="group">' + medGroupTitle(g.label, items.length) +
        (g.note ? '<p class="group-note">' + esc(g.note) + '</p>' : '') +
        (g.key === 'images' ? medGrid(items) : medList(items)) +
        '</section>';
    });
    view.innerHTML = html;
    imgBoxWire();
  }
  function medList(items) {
    return '<div class="med-list">' + items.map(function (it) {
      return '<div class="med-row">' +
        '<span class="med-ico med-' + esc(it.kind || 'doc') + '">' + (MED_ICONS[it.kind] || MED_ICONS.doc) + '</span>' +
        '<div class="med-body"><div class="med-name">' + esc(it.name) + '</div>' +
        '<div class="med-sub">' + esc(medMeta(it)) + '</div></div>' +
        '<div class="med-btns">' + medActions(it) + '</div></div>';
    }).join('') + '</div>';
  }
  function medGrid(items) {
    return '<div class="med-grid">' + items.map(function (it) {
      return '<div class="med-card">' +
        (it.thumb ? '<a class="med-thumb" href="' + esc(it.open || it.dl) + '" data-external data-title="' + esc(it.name) + '" target="_blank" rel="noreferrer"><img src="' + esc(it.thumb) + '" alt="' + esc(it.name) + '" loading="lazy"></a>' : '') +
        '<div class="med-card-b"><div class="med-name">' + esc(it.name) + '</div>' +
        '<div class="med-sub">' + esc(medMeta(it)) + '</div>' +
        '<div class="med-btns">' + medActions(it) + '</div></div></div>';
    }).join('') + '</div>';
  }


  /* ---------- شاشة النظام ---------- */
  var sysData = window.DOOR_SYSTEM || null;
  var sysTeam = null;
  var sysRemote = false;
  var sysLoading = false;
  var sysTried = false;

  function sysClock(iso) {
    var m = /T(\d{2}):(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    var h = +m[1], ap = h < 12 ? 'ص' : 'م', h12 = h % 12;
    if (!h12) h12 = 12;
    return ar(h12) + ':' + ar(m[2]) + ' ' + ap;
  }
  function sysStatus(s) { return s === 'working' ? 'شغال' : s === 'waiting' ? 'مستني' : 'خلّص'; }

  function sysDecision(d) {
    return '<div class="sys-dec">' +
      '<p class="sys-dec-t">' + esc(d.t) + '</p>' +
      '<p class="sys-dec-w">' + esc(d.w) + '</p>' +
      '<button type="button" class="btn btn-soft btn-block sys-cmd" data-cmd="' + esc(d.cmd) + '">انسخ الأمر</button>' +
      '</div>';
  }
  function sysLine(l) {
    var more = l.link ? ' <a class="sys-more" href="' + esc(l.link) + '" data-external data-title="' + esc(l.n) + '" target="_blank" rel="noreferrer">افتح ↗</a>' : '';
    return '<div class="sys-line">' +
      '<span class="sys-dot" data-s="' + esc(l.s) + '" aria-hidden="true"></span>' +
      '<div class="sys-line-b">' +
        '<p class="sys-line-n">' + esc(l.n) + (l.tag ? '<span class="sys-tag">' + esc(l.tag) + '</span>' : '') + '</p>' +
        '<p class="sys-line-w">' + esc(l.what) + more + '</p>' +
        '<p class="sys-line-now"><b>دلوقتي:</b> ' + esc(l.now) + '</p>' +
        '<p class="sys-line-next"><b>بعد كده:</b> ' + esc(l.next) + '</p>' +
      '</div></div>';
  }
  function sysRow(a, b, extra) {
    return '<div class="sys-row"><span>' + esc(a) + (extra ? ' <small>' + esc(extra) + '</small>' : '') + '</span><small>' + esc(b) + '</small></div>';
  }
  function sysRunning() {
    if (!sysTeam || !sysTeam.agents || !sysTeam.agents.length) return '';
    var rows = sysTeam.agents.map(function (a) {
      var st = a.status === 'working' ? 'running' : a.status === 'waiting' ? 'waiting' : 'stopped';
      return '<div class="sys-line">' +
        '<span class="sys-dot" data-s="' + st + '"></span>' +
        '<div class="sys-line-b"><p class="sys-line-n">' + esc(a.name) +
        '<span class="sys-tag">' + esc(sysStatus(a.status)) + '</span></p>' +
        '<p class="sys-line-w">' + esc(a.task || '') + '</p></div>' +
        '<small class="sys-when">' + esc(a.last || '') + '</small></div>';
    }).join('');
    return group('', '', '<div class="list">' + rows + '</div>', 'شغال دلوقتي');
  }

  function sysNote() {
    if (!sysRemote) return 'دي آخر نسخة محفوظة جوه التطبيق — التحديث محتاج نت.';
    var t = Date.parse(String((sysData && sysData.updated) || ''));
    if (isNaN(t)) return 'البيانات جاية من ملف بيتحدّث لوحده.';
    var hrs = (Date.now() - t) / 3600000;
    if (hrs > 6) return 'الملف ما اتحدّثش من ' + ar(Math.round(hrs)) + ' ساعة — البيانات ممكن تكون قديمة.';
    return 'البيانات جاية من ملف بيتحدّث لوحده.';
  }

  var SYS_CH = { mosques: 'مساجد', riyada: 'رياضة', reels: 'مكان', tiktok_reels: 'تيك توك' };
  function sysToday() {
    var D = window.HUB_DATA;
    var items = (D && Array.isArray(D.items)) ? D.items : null;
    if (!items || !items.length) return '';
    var n = new Date();
    var today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    var mine = items.filter(function (i) { return String(i.date || '') === today; });
    var done = mine.filter(function (i) { return i.status === 'منشور'; });
    var rows = mine.map(function (i) {
      var ok = i.status === 'منشور';
      return '<div class="sys-row"><span>' + esc(SYS_CH[i.ch] || i.ch) + ' · ' + esc(i.title) + '</span><small>' +
        esc(i.meta || '') + ' · ' + (ok ? 'نزل' : 'مجدول') + '</small></div>';
    }).join('');
    var head = '<div class="sys-row"><span><b>' + ar(done.length) + ' من ' + ar(mine.length) + '</b> نزلوا النهاردة</span><small>القنوات</small></div>';
    return group('', '', '<div class="list">' + head + (rows || '<div class="sys-row"><span>مفيش حاجة متجدولة النهاردة</span><small>—</small></div>') + '</div>', 'النهاردة');
  }
  function renderSystem() {
    var d = sysData;
    if (!d) { view.innerHTML = '<p class="empty">شاشة النظام لسه ما وصلتش.</p>'; return; }
    var dec = (d.decisions || []).map(sysDecision).join('');
    var lines = (d.lines || []).map(sysLine).join('');
    var chans = (d.channels || []).map(function (c) { return sysRow(c.n, c.last, c.k); }).join('');
    var recent = (d.recent || []).map(function (r) {
      if (r.u) return '<a class="sys-row" href="' + esc(r.u) + '" data-external data-title="' + esc(r.t) + '" target="_blank" rel="noreferrer"><span>' + esc(r.t) + '</span><small>' + esc(r.d) + '</small></a>';
      return sysRow(r.t, r.d);
    }).join('');
    var tools = (d.tools || []).map(function (t) { return sysRow(t.n, t.limit, t.w); }).join('');
    var nRun = (d.lines || []).filter(function (l) { return l.s === 'running'; }).length;
    view.innerHTML =
      '<div class="sys-head"><span class="sys-state"><span class="sys-dot" data-s="running"></span>' + esc(d.title || 'النظام') + '</span>' +
      '<span class="sys-upd">آخر تحديث ' + esc(sysClock(d.updated)) + ' · <button type="button" id="sysRefresh">حدّث</button></span></div>' +
      '<div class="sys-stats">' +
        '<div class="sys-stat"><b>' + ar((d.lines || []).length) + '</b><span>خط إنتاج</span></div>' +
        '<div class="sys-stat"><b>' + ar(nRun) + '</b><span>شغال دلوقتي</span></div>' +
        '<div class="sys-stat"><b>' + ar((d.decisions || []).length) + '</b><span>مستني قرارك</span></div>' +
      '</div>' +
      sysToday() +
      (dec ? group('', '', '<div class="list">' + dec + '</div>', 'مستني قرارك') : '') +
      sysRunning() +
      group('', '', '<div class="list">' + lines + '</div>', 'خطوط الإنتاج') +
      (chans ? group('', '', '<div class="list">' + chans + '</div>', 'القنوات') : '') +
      (recent ? group('', '', '<div class="list">' + recent + '</div>', 'آخر اللي نزل') : '') +
      (tools ? group('', '', '<div class="list">' + tools + '</div>', 'الأدوات') : '') +
      ((sysTeam && sysTeam.lesson && sysTeam.lesson.title) ? group('', '', '<div class="sys-dec" style="border-inline-start-color:var(--accent)"><p class="sys-dec-t">' + esc(sysTeam.lesson.title) + '</p><p class="sys-dec-w">' + esc(sysTeam.lesson.body || '') + '</p></div>', 'درس النهاردة') : '') +
      '<p class="sys-note">' + sysNote() + '</p>';
  }

  function loadSystem(force) {
    if (sysLoading) return;
    if (sysTried && !force) return;
    sysLoading = true; sysTried = true;
    var sysUrl = window.DOOR_SYSTEM_URL, teamUrl = window.DOOR_TEAM_URL;
    var jobs = [];
    if (sysUrl) jobs.push(fetch(sysUrl + '&cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { if (j && j.lines && j.lines.length && j.updated) { sysData = j; sysRemote = true; } })
      .catch(function () { sysRemote = false; }));
    if (teamUrl) jobs.push(fetch(teamUrl + '&cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.agents) sysTeam = j; })
      .catch(function () {}));
    Promise.all(jobs).then(function () {
      sysLoading = false;
      if (state.tab === 'system') renderSystem();
    }, function () { sysLoading = false; });
  }

  document.addEventListener('click', function (e) {
    var c = e.target.closest ? e.target.closest('.sys-cmd') : null;
    if (c) {
      var txt = c.getAttribute('data-cmd') || '';
      var ok = function () { toast('الأمر اتنسخ — الصقه في شات Instinct'); };
      var bad = function () { toast('مقدرتش أنسخ — الأمر: ' + txt); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, bad);
      else bad();
      return;
    }
    if (e.target.closest && e.target.closest('#sysRefresh')) { renderSystem(); loadSystem(true); return; }
  });

  var ROUTES = {
    channels: renderChannels, apps: renderApps, archive: renderArchive, upcoming: renderUpcoming, courses: renderCourses,
    tasks: renderTasks, search: renderSearch,
    settings: function () { view.innerHTML = ''; renderSettings(); try { bkRender(); } catch (e) {} },
    check: function () { view.innerHTML = ''; },
    system: function () { view.innerHTML = ''; renderSystem(); loadSystem(false); },
    media: function () { view.innerHTML = ''; renderMedia(); },
    home: function () { view.innerHTML = ''; },
    invest: function () { view.innerHTML = ''; },
    local: function () { view.innerHTML = ''; },
    store: function () { view.innerHTML = ''; },
    admin: function () { view.innerHTML = ''; },
    tools: function () { view.innerHTML = ''; }
  };
  /* ---------- وصلات ٣٫٠: النهاردة + بحث موسّع + تحديث + فتح من إشعار ---------- */
  if (window.DOOR_TODAY) {
    ROUTES.today = function () { view.innerHTML = ''; window.DOOR_TODAY.render(view); };
  }
  if (window.DOOR_STUDIO) {
    ROUTES.studio = function () { view.innerHTML = ''; window.DOOR_STUDIO.render(view); };
  }
  if (window.DOOR_SEARCH && window.DOOR_SEARCH.extend) { try { window.DOOR_SEARCH.extend(SEARCH_GROUPS); } catch (e) {} }
  window.DOOR_REFRESH = function () { try { route(); } catch (e) {} };
  window.DOOR_OPEN = function (link) {
    if (!link) return;
    if (String(link).indexOf('#/') === 0) location.hash = link;
  };
  /* حالة تحميل ظاهرة: مفيش فراغ ولا تعليق من غير رسالة */
  var localLoadTimer = null;
  function showLocalLoading() {
    var el = document.getElementById('localLoading');
    if (!el) return;
    if (frameHasContent()) { hideLocalLoading(); return; }
    el.hidden = false;
    el.textContent = 'بفتح محلّي…';
    if (localLoadTimer) clearTimeout(localLoadTimer);
    localLoadTimer = setTimeout(function () {
      var e2 = document.getElementById('localLoading');
      if (e2 && !e2.hidden) {
        e2.textContent = 'لسه بيفتح… لو فضل كده، دوس «افتح محلّي من جديد» تحت.';
      }
    }, 5000);
  }
  function hideLocalLoading() {
    var el = document.getElementById('localLoading');
    if (el) el.hidden = true;
    if (localLoadTimer) { clearTimeout(localLoadTimer); localLoadTimer = null; }
  }
  window.addEventListener('message', function (e) {
    var d = e && e.data;
    if (!d || !d.type) return;
    if (d.type === 'door-shop-ready') { stopLocalWatch(); hideLocalLoading(); frameFail(false); return; }
    if (d.type === 'door-shop-error') {
      stopLocalWatch(); hideLocalLoading();
      frameFail(true, 'محلّي وقف وهو بيفتح: ' + String(d.message || 'خطأ').slice(0, 120) + ' — دوس «افتح محلّي من جديد».');
    }
  });

  /* تاب الأسهم: الصفحة الحيّة العامة هي الأساس. مفيش أي صفحة محفظة مدفونة جوه التطبيق —
     المحفظة بتتحسب على الجهاز من بيانات المستخدم نفسه (investData) + levels.json. */
  var INVEST_REMOTE = 'https://ahmed-mahalli.github.io/egx/';
  var investLoaded = false;
  /* مفيش أي نسخة محفظة مدفونة جوه التطبيق. لو مفيش نت بنقولها بالعربي بدل ما نعرض أرقام قديمة. */
  function investOffline() {
    var f = document.getElementById('investFrame');
    if (f) { try { f.removeAttribute('src'); f.setAttribute('srcdoc', '<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:system-ui,Tahoma,sans-serif;background:#f4efec;color:#0b1a2b;text-align:center;padding:24px"><div><p style="font-size:17px;font-weight:700;margin:0 0 8px">التاب ده محتاج نت</p><p style="font-size:14px;color:#6b6459;margin:0">باقي التطبيق شغال عادي من غير نت.</p><p style="margin:14px 0 0"><a href="#" onclick="try{parent.location.reload()}catch(e){}" style="color:#0f766e;font-weight:700">حاول تاني</a></p></div></body></html>'); } catch (e) {} }
    investLine('investMine', 'محتاج نت — مفيش نسخة محفوظة');
    investLine('investLevels', '');
    investLine('investPrices', '');
  }

  function investLine(id, txt) {
    var el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function arDateFromIso(raw) {
    var m = String(raw || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    return ar(Number(m[3])) + ' ' + MONTHS_AR[Number(m[2]) - 1];
  }
  function lastCloseText(j) {
    if (!j || typeof j !== 'object') return null;
    var raw = j.last_close || j.close_date || j.date || null;
    var d = arDateFromIso(raw);
    if (!d) return null;
    var txt = 'الأسعار: آخر إغلاق ' + d;
    var pm = j.published_at ? String(j.published_at).match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/) : null;
    if (pm) {
      var hh = Number(pm[3]), mm = Number(pm[4]);
      var h12 = hh % 12; if (h12 === 0) h12 = 12;
      txt += ' · اتنشر ' + ar(Number(pm[2])) + ' ' + MONTHS_AR[Number(pm[1]) - 1] + ' ' +
        ar(h12) + ':' + (mm < 10 ? '٠' : '') + ar(mm) + (hh < 12 ? ' ص' : ' م');
    }
    var dObj = new Date(String(raw).slice(0, 10) + 'T00:00:00');
    if (!isNaN(dObj.getTime()) && Math.floor((Date.now() - dObj.getTime()) / 86400000) > 3) txt += ' (قديم)';
    return txt;
  }
  /* تاريخ المستويات الفنية من ملف الداشبورد المدفون نفسه — مفيش رقم مكتوب بإيد */
  function readLevelsDate() {
    /* اتشال: كان بيقرا تاريخ المستويات من صفحة محفظة مدفونة في التطبيق.
       دلوقتي التاريخ بييجي من levels.json في loadLevels(). */
    return;
  }
  function loadInvest(remote) {
    var f = document.getElementById('investFrame');
    if (!f) return;
    if (!navigator.onLine) { investOffline(); return; }
    try { f.removeAttribute('srcdoc'); } catch (e) {}
    f.setAttribute('src', INVEST_REMOTE);
    investLoaded = true;
  }
  function refreshPrices() {
    investLine('investPrices', 'الأسعار: بيحدّث…');
    fetch('https://ahmed-mahalli.github.io/egx/last-close.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        var t = lastCloseText(j);
        investLine('investPrices', t || 'الأسعار: الملف رجع بشكل مش معروف — سيبت اللي عندي');
      })
      .catch(function () {
        investLine('investPrices', 'الأسعار: محتاج نت');
      });
  }
  /* الأسهم: سعر ومؤشرات من levels.json، والفلترة على محفظته، والحساب على الجهاز */
  function investSummaryFrom(levels) {
    var inv = investData();
    var items = (levels && levels.items) || {};
    var skipped = {};
    ((levels && levels.skipped) || []).forEach(function (x) { if (x && x.t) skipped[x.t] = x.why || 'مؤشرات غير متاحة'; });
    var rows = [], val = 0, cost = 0, missing = [];
    inv.holdings.forEach(function (h) {
      var sym = String(h[1] || '').trim().toUpperCase();
      var qty = Number(h[3]) || 0, buy = Number(h[4]) || 0;
      var it = items[sym];
      if (!it || it.p == null) { missing.push(sym + (skipped[sym] ? ' (' + skipped[sym] + ')' : '')); return; }
      var price = Number(it.p) || 0;
      val += qty * price; cost += qty * buy;
      rows.push({ sym: sym, qty: qty, price: price, value: qty * price });
    });
    if (!rows.length) return missing.length ? ('مؤشرات غير متاحة: ' + missing.join('، ')) : null;
    var profit = val - cost;
    var txt = 'محفظتك: ' + ar(rows.length) + ' سهم · القيمة ' + money(Math.round(val)) + ' جنيه · ' +
      (profit >= 0 ? 'ربح ' : 'خسارة ') + money(Math.round(Math.abs(profit))) + ' جنيه';
    if (missing.length) txt += ' · مؤشرات غير متاحة: ' + missing.join('، ');
    return txt;
  }
  function loadLevels() {
    return fetch('https://ahmed-mahalli.github.io/egx/levels.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        var d = arDateFromIso(j && j.updated);
        if (d) investLine('investLevels', 'الأسعار: ' + d + ' · المستويات: ' + d);
        var sum = investSummaryFrom(j);
        investLine('investMine', sum || 'محفظتك: مفيش أسهم متسجلة');
        return j;
      })
      .catch(function () {
        investLine('investLevels', 'المستويات: محتاج نت');
        investLine('investMine', 'محتاج نت — الأسعار والمستويات بتيجي من النت');
      });
  }

  function mountInvest(force) {
    if (investLoaded && !force) return;
    loadInvest(false);
    fetch(INVEST_REMOTE, { method: 'GET', mode: 'no-cors', cache: 'no-store' })
      .then(function () { loadInvest(true); investLine('investPrices', 'الأسعار: النسخة الحيّة'); })
      .catch(function () { investLine('investPrices', 'الأسعار: آخر نسخة محفوظة في التطبيق (مفيش نت)'); });              /* الصفحة الحيّة العامة */
    readLevelsDate();
    loadLevels();
    refreshPrices();                /* سطر الأسعار بس بيتحدّث */
  }

  /* ---------- قفل تاب الاستثمار ---------- */
  var INVEST_UNLOCK_MS = 3 * 60 * 1000;
  var investUnlockedUntil = 0;
  function investLocked() { return Date.now() > investUnlockedUntil; }
  function investRelock() { investUnlockedUntil = 0; }
  var investPaneHTML = null;
  function investPaneClear() {
    var p = document.getElementById('investPane');
    if (!p) return;
    if (investPaneHTML === null) investPaneHTML = p.innerHTML;
    p.innerHTML = '';
    p.hidden = true;
    investLoaded = false;
  }
  function investPaneRestore() {
    var p = document.getElementById('investPane');
    if (!p || investPaneHTML === null) return;
    if (!p.innerHTML || !p.innerHTML.trim()) p.innerHTML = investPaneHTML;
    p.hidden = false;
    investLoaded = false;
  }
  function investGate(show, retry) {
    var g = document.getElementById('investGate');
    if (!g) return;
    g.hidden = !show;
    if (show) { investPaneClear(); } else { investPaneRestore(); }
    if (show && !readLock() && !retry) {
      /* أحيانًا أول قراءة بعد الإقلاع بترجع فاضية — نعيد المحاولة قبل ما نقول «مفيش رقم» */
      setTimeout(function () { if (g && !g.hidden) investGate(true, true); }, 200);
    }
    if (show) {
      var inp = document.getElementById('igPin');
      if (inp) inp.value = '';
      var msg = document.getElementById('igMsg');
      if (msg) msg.textContent = readLock() ? '' : 'مفيش رقم سري متعيّن — اضغط «حدد رقم سري» الأول.';
      var setBtn = document.getElementById('igSet');
      if (setBtn) setBtn.hidden = !!readLock();
      setTimeout(function () { if (inp) { try { inp.focus(); } catch (e) {} } }, 120);
    }
  }
  function investTryUnlock() {
    var L = readLock();
    var inp = document.getElementById('igPin');
    var msg = document.getElementById('igMsg');
    var pin = inp ? String(inp.value || '').trim() : '';
    if (!L) { if (msg) msg.textContent = 'مفيش رقم سري متعيّن — اضغط «حدد رقم سري» الأول.'; return; }
    if (!/^\d{4}$/.test(pin)) { if (msg) msg.textContent = 'الرقم ٤ أرقام.'; return; }
    if (derive(L.salt, pin) !== L.hash) {
      if (msg) msg.textContent = 'الرقم غلط. جرب تاني.';
      if (inp) { inp.value = ''; try { inp.focus(); } catch (e) {} }
      return;
    }
    investUnlockedUntil = Date.now() + INVEST_UNLOCK_MS;
    investGate(false);
    renderInvest();
    if (msg) msg.textContent = '';
  }

  /* ---------- تاب الاستثمار: كل الفلوس في مكان واحد ---------- */
  function invPriceFor(h) {
    return { p: Number(h && h[5]) || Number(h && h[4]) || 0, live: false };
  }
  function invBreakdown() {
    var inv = investData(), out = {}, total = 0, cost = 0;
    inv.holdings.forEach(function (h) {
      var q = Number(h[3]) || 0; if (!q) return;
      var buy = Number(h[4]) || 0;
      var pr = invPriceFor(h);
      var v = q * pr.p;
      var k = String(h[2] || 'other');
      if (!out[k]) out[k] = { value: 0, count: 0 };
      out[k].value += v; out[k].count++;
      total += v; cost += q * buy;
    });
    return { byType: out, value: total, cost: cost, profit: total - cost };
  }
  function investBodyHome() {
    var inv = investData(), db = debtsData();
    var b = invBreakdown();
    var oweMe = 0, iOwe = 0;
    db.rows.forEach(function (r) { var v = Number(r[3]) || 0; if (r[2] === 'li') oweMe += v; else iOwe += v; });

    var html = '';
    /* المحفظة */
    html += '<section class="card-block"><div class="block-head"><h3>محفظتي</h3>' +
      '<span class="block-sub">' + ar(inv.holdings.length) + ' أصل</span></div>';
    if (!inv.holdings.length) {
      html += '<p class="empty-sub">مفيش أصول مسجلة لسه.</p>';
    } else {
      var rows = Object.keys(b.byType).map(function (k) {
        return '<div class="row"><div class="row-main"><div class="row-title">' + esc(INV_TYPES[k] || k) + '</div>' +
          '<div class="row-sub">' + ar(b.byType[k].count) + ' أصل</div></div>' +
          '<div class="row-amt">' + money(Math.round(b.byType[k].value)) + '</div></div>';
      }).join('');
      html += '<div class="inv-sum"><div><span class="mini-k">إجمالي المحفظة</span><b class="inv-v">' + money(Math.round(b.value)) + '</b></div>' +
        '<div><span class="mini-k">الربح/الخسارة</span><b class="inv-v ' + (b.profit >= 0 ? 'accent' : 'danger') + '">' +
        (b.profit >= 0 ? '+' : '−') + money(Math.round(Math.abs(b.profit))) + '</b></div></div>' +
        '<div class="list">' + rows + '</div>';
    }
    html += '<button type="button" class="btn btn-soft btn-block" id="invAddHolding">+ أضف استثمار</button></section>';

    /* الاستثمارات بالتفصيل */
    if (inv.holdings.length) {
      html += '<section class="card-block"><div class="block-head"><h3>الأصول</h3>' +
        '<span class="block-sub">' + ar(inv.holdings.length) + '</span></div><div class="mcards">' +
        inv.holdings.map(function (h, idx) {
          var q = Number(h[3]) || 0, buy = Number(h[4]) || 0;
          var pr = invPriceFor(h);
          var val = q * pr.p, diff = val - q * buy;
          var pct = (q * buy) > 0 ? (diff / (q * buy) * 100) : 0;
          return '<div class="mcard">' +
            '<div class="mcard-top"><span class="mcard-name">' + esc(String(h[1] || '')) + '</span>' +
            '<span class="mcard-val">' + money(Math.round(val)) + '</span></div>' +
            '<div class="mcard-sub">' + esc(INV_TYPES[String(h[2])] || '') + ' · ' + money(q) + ' × ' + money(pr.p) + '</div>' +
            '<div class="mcard-foot"><span class="inv-delta ' + (diff >= 0 ? 'up' : 'down') + '">' +
            (diff >= 0 ? '+' : '−') + money(Math.round(Math.abs(diff))) + ' · ' + (diff >= 0 ? '+' : '−') + money(Math.round(Math.abs(pct) * 10) / 10) + '٪</span>' +
            '<span class="mcard-acts"><button type="button" class="icon-btn" data-edit="invest" data-idx="' + idx + '">تعديل</button>' +
            '<button type="button" class="icon-btn danger" data-del="invest" data-idx="' + idx + '" aria-label="حذف">✕</button></span></div></div>';
        }).join('') + '</div></section>';
    }

    /* المديونيات */
    html += '<section class="card-block"><div class="block-head"><h3>اللي ليا واللي عليا</h3>' +
      '<span class="block-sub">' + ar(db.rows.length) + '</span></div>' +
      '<div class="mini-grid" style="grid-template-columns:1fr 1fr">' +
      '<div class="mini"><span class="mini-k">مستحق ليا</span><b class="mini-v accent">' + money(oweMe) + '</b></div>' +
      '<div class="mini"><span class="mini-k">عليا</span><b class="mini-v danger">' + money(iOwe) + '</b></div></div>';
    if (db.rows.length) {
      html += '<div class="mcards" style="margin-top:10px">' + db.rows.map(function (r, idx) {
        var isLi = r[2] === 'li';
        return '<div class="mcard">' +
          '<div class="mcard-top"><span class="mcard-name">' + esc(String(r[1] || 'بدون اسم')) + '</span>' +
          '<span class="mcard-val ' + (isLi ? 'accent' : 'danger') + '">' + money(r[3]) + '</span></div>' +
          '<div class="mcard-sub">' + (isLi ? 'ليا (حد مديني)' : 'عليا (أنا مدين)') + (r[4] ? ' · ' + esc(String(r[4])) : '') + '</div>' +
          '<div class="mcard-foot"><span></span><span class="mcard-acts">' +
          '<button type="button" class="icon-btn" data-edit="debt" data-idx="' + idx + '">تعديل</button>' +
          '<button type="button" class="icon-btn danger" data-del="debt" data-idx="' + idx + '" aria-label="حذف">✕</button></span></div></div>';
      }).join('') + '</div>';
    } else {
      html += '<p class="empty-sub" style="margin-top:8px">مفيش مديونيات مسجلة.</p>';
    }
    html += '<button type="button" class="btn btn-soft btn-block" id="invAddDebt">+ أضف مديونية</button></section>';

    return html;
  }
  function renderInvest() {
    view.innerHTML = '<div id="investBody">' + investBodyHome() + '</div>';
  }

  /* ---------- المساعد الذكي ---------- */
  var AI_STORE = 'door.ai.v1';
  var aiMode = 'write';
  var aiKind = 'idea';
  var aiBusy = false;
  var aiOut = '';
  var aiNote = '';

  function aiCfg() { var o = getStore(AI_STORE); return (o && typeof o === 'object') ? o : {}; }
  function aiKey() { return String(aiCfg().key || '').trim(); }
  var AI_KINDS = [
    ['idea', 'فكرة حلقة'], ['script', 'سكريبت مختصر'], ['desc', 'وصف فيديو'],
    ['ad', 'إعلان للمحل'], ['reply', 'رد على عميل']
  ];

  /* --- محليًا: مسودة من غير مفتاح ولا نت --- */
  function aiLocalWrite(kind, topic, tone) {
    var t = String(topic || '').trim() || 'الفكرة';
    var warm = (tone === 'hype') ? '' : '';
    if (kind === 'idea') {
      return 'فكرة: ' + t + '\n\n' +
        '١. ابدأ بسؤال يخص المشاهد: «' + t + ' — إيه اللي محدش قاله فيها؟»\n' +
        '٢. ادّي رقم أو معلومة واحدة صادمة في أول ٣ ثواني.\n' +
        '٣. اقفل بسؤال للمشاهد يخلّيه يعلّق.\n\n' +
        'زاوية تانية: ورّي ' + t + ' من ناحية مين اللي اتأثر بيها.\n' +
        'زاوية تالتة: قارن ' + t + ' باللي الناس فاكره غلط.';
    }
    if (kind === 'script') {
      return 'سكريبت مختصر — ' + t + '\n\n' +
        '[٠–٣ ث] افتتاحية: «' + t + '… واللي حصل بعدها مش متوقع.»\n' +
        '[٣–١٥ ث] الفكرة: اشرح ' + t + ' في جملتين، بمثال واحد بس.\n' +
        '[١٥–٤٠ ث] التفصيلة: الرقم أو الحكاية اللي تخلي المعلومة تثبت.\n' +
        '[٤٠–٥٥ ث] الخلاصة: اللي المفروض المشاهد يفتكره في جملة.\n' +
        '[٥٥–٦٠ ث] قفل: «قولّي رأيك في الكومنتات.»';
    }
    if (kind === 'desc') {
      return t + '\n\n' +
        'في الفيديو ده: ' + t + ' — بشرح بسيط وأمثلة.\n\n' +
        'لو عجبك، اشترك في القناة وفعّل الجرس.\n\n' +
        '#معلومة #' + t.replace(/\s+/g, '_') + ' #shorts';
    }
    if (kind === 'ad') {
      return 'ريجينا للأحذية — قوص\n\n' +
        t + '\n\n' +
        'أحذية رجالي وحريمي وأطفال، موديلات متجددة، ومقاسات لكل الأذواق.\n' +
        'اسأل عن أي موديل، والطلب على واتساب.\n\n' +
        '📍 شارع البطحة، قوص';
    }
    return 'رد مقترح:\n\n' +
      'أهلًا بيك يا فندم 🌟\n' +
      'بخصوص ' + t + ' — تمام، بنراجعها وبقولك التفاصيل أول ما تتأكد.\n' +
      'لو محتاج حاجة تانية أنا موجود.';
  }

  /* --- أرقام حقيقية من بيانات Door بس --- */
  function aiFacts() {
    var out = [];
    var now = new Date();
    var mk = monthKey(now);
    var ex = masarifiData(), db = debtsData(), inv = investData();
    var monthRows = ex.rows.filter(function (r) { return rowDate(r).slice(0, 7) === mk; });
    var total = monthRows.reduce(function (s2, r) { return s2 + (Number(r[2]) || 0); }, 0);
    var byCat = {};
    monthRows.forEach(function (r) {
      var k = String(r[3] || 'other');
      byCat[k] = (byCat[k] || 0) + (Number(r[2]) || 0);
    });
    var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });

    if (monthRows.length) {
      out.push('صرفت ' + money(total) + ' جنيه في ' + MONTHS_AR[now.getMonth()] + ' على ' + countOps(monthRows.length) + '.');
      if (cats.length) {
        var top = cats[0];
        var share = total > 0 ? Math.round(byCat[top] / total * 100) : 0;
        out.push('أكبر باب كان «' + (CATS[top] || top) + '» بـ' + money(byCat[top]) + ' جنيه، حوالي ' + ar(share) + '٪ من الشهر.');
      }
      if (ex.budget > 0) {
        var remain = ex.budget - total;
        var day = now.getDate();
        var avg = day > 0 ? total / day : 0;
        if (remain > 0) {
          out.push('فاضل من ميزانية الشهر ' + money(remain) + ' جنيه، ومعدل صرفك ' + money(Math.round(avg)) + ' جنيه في اليوم.');
        } else {
          out.push('عدّيت الميزانية بـ' + money(Math.abs(remain)) + ' جنيه الشهر ده.');
        }
      } else {
        out.push('مفيش ميزانية محددة الشهر ده — لو حددتها أقدر أقولك فاضل كام.');
      }
    } else {
      out.push('مفيش مصاريف متسجلة في ' + MONTHS_AR[now.getMonth()] + ' لحد دلوقتي — مش هخترع أرقام.');
    }

    if (db.rows.length) {
      var oweMe = 0, iOwe = 0;
      db.rows.forEach(function (r) { var v = Number(r[3]) || 0; if (r[2] === 'li') oweMe += v; else iOwe += v; });
      var net = oweMe - iOwe;
      out.push('ليك عند الناس ' + money(oweMe) + ' جنيه، وعليك ' + money(iOwe) + ' جنيه، ' +
        (net === 0 ? 'الحساب متعادل.' : (net > 0 ? 'الصافي ليك ' + money(net) + ' جنيه.' : 'الصافي عليك ' + money(Math.abs(net)) + ' جنيه.')));
    } else {
      out.push('مفيش مديونيات مسجلة عندي.');
    }

    if (inv.holdings.length) {
      var b = invBreakdown();
      out.push('محفظتك قيمتها ' + money(Math.round(b.value)) + ' جنيه، و' + (b.profit >= 0 ? 'رابحة ' : 'خاسرة ') + money(Math.round(Math.abs(b.profit))) + ' جنيه عن التكلفة.');
      var best = null, bestV = -1;
      inv.holdings.forEach(function (h) {
        var q = Number(h[3]) || 0, p = Number(h[5]) || Number(h[4]) || 0;
        var v = q * p;
        if (v > bestV) { bestV = v; best = h; }
      });
      if (best) out.push('أكبر مركز عندك «' + String(best[1] || '') + '» بحوالي ' + money(Math.round(bestV)) + ' جنيه.');
    } else {
      out.push('مفيش أصول مسجلة في الاستثمار.');
    }
    return out;
  }

  /* موديلات: بنجرّب واحد ورا التاني — مفيش اسم ثابت بيعطّل كل حاجة لو اتغير */
  var AI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  var AI_API = 'https://generativelanguage.googleapis.com/v1beta/models/';
  var aiKeyBusy = false;

  function aiErr(code, detail) { var e = new Error(code); e.code = code; e.detail = detail || ''; return e; }

  function aiCall(key, model, prompt, maxTok) {
    var url = AI_API + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: maxTok || 900 }
      })
    }).then(function (r) {
      return r.text().then(function (raw) {
        var jd = null;
        try { jd = JSON.parse(raw); } catch (e2) {}
        if (r.ok) return jd;
        var msg = (jd && jd.error && (jd.error.message || '')) || '';
        var st = r.status;
        if (st === 400 && /API key not valid|API_KEY_INVALID/i.test(msg)) throw aiErr('badkey', msg);
        if (st === 401 || st === 403) throw aiErr('badkey', msg);
        if (st === 404 || (st === 400 && /not found|not supported|unknown model/i.test(msg))) throw aiErr('nomodel', msg);
        if (st === 429) throw aiErr('busy', msg);
        throw aiErr('down', msg || ('HTTP ' + st));
      });
    }, function () { throw aiErr('offline'); });
  }

  function aiAsk(prompt, keyOverride) {
    var key = String(keyOverride || aiKey()).trim();
    if (!key) return Promise.reject(aiErr('nokey'));
    var list = AI_MODELS.slice();
    var saved = String(aiCfg().model || '');
    if (saved && list.indexOf(saved) < 0) list.unshift(saved);
    var i = 0, lastErr = null;
    function step() {
      if (i >= list.length) return Promise.reject(lastErr || aiErr('down'));
      var m = list[i++];
      return aiCall(key, m, prompt).then(function (jd) {
        var c = jd && jd.candidates && jd.candidates[0];
        var parts = c && c.content && c.content.parts;
        var txt = parts ? parts.map(function (x) { return x.text || ''; }).join('') : '';
        txt = String(txt || '').trim();
        if (!txt) {
          var fr = (c && c.finishReason) || '';
          if (/SAFETY|BLOCK|PROHIBITED/i.test(fr)) throw aiErr('blocked');
          throw aiErr('empty');
        }
        var cfg = aiCfg();
        if (cfg.model !== m) { cfg.model = m; setStore(AI_STORE, cfg); }
        return txt;
      }).catch(function (e) {
        var code = (e && e.code) || 'down';
        if (code === 'badkey' || code === 'offline' || code === 'blocked') throw e;
        lastErr = e;
        return step();
      });
    }
    return step();
  }

  /* رسالة عربية واضحة لكل حالة — مفيش شاشة فاضية */
  function aiNoteFor(e, word) {
    var c = (e && (e.code || e.message)) || '';
    var w = word || 'مسودة';
    if (c === 'nokey') return 'مفيش مفتاح متسجل — دي ' + w + ' سريعة من غير إنترنت.';
    if (c === 'badkey') return 'المفتاح مش مقبول — شيله أو حط مفتاح صح من الإعدادات. ودي ' + w + ' سريعة.';
    if (c === 'busy') return 'الخدمة مزحومة دلوقتي — جرّب بعد شوية. ودي ' + w + ' سريعة.';
    if (c === 'blocked') return 'الخدمة رفضت الطلب ده — جرّب تكتبه بصيغة تانية. ودي ' + w + ' سريعة.';
    if (c === 'offline') return 'مفيش نت دلوقتي — دي ' + w + ' سريعة.';
    if (c === 'nomodel') return 'موديلات الخدمة مش متاحة دلوقتي — دي ' + w + ' سريعة.';
    return 'الخدمة مش متاحة دلوقتي — دي ' + w + ' سريعة.';
  }

  /* رسالة وضع «اقرا أرقامي» — القراءة المحلية هي القراءة المباشرة من بياناته */
  function aiReadNote(e) {
    var c = (e && (e.code || e.message)) || '';
    if (c === 'nokey') return 'الأرقام دي من بياناتك مباشرة، من غير مفتاح.';
    if (c === 'badkey') return 'المفتاح مش مقبول، فدي قراءة مباشرة من بياناتك. شيله أو حط مفتاح صح من الإعدادات.';
    if (c === 'busy') return 'الخدمة مزحومة دلوقتي، فدي قراءة مباشرة من بياناتك. جرّب بعد شوية.';
    if (c === 'offline') return 'مفيش نت، فدي قراءة مباشرة من بياناتك.';
    if (c === 'blocked') return 'الخدمة رفضت الطلب، فدي قراءة مباشرة من بياناتك.';
    return 'الخدمة مش متاحة دلوقتي، فدي قراءة مباشرة من بياناتك.';
  }

  function aiTestKey() {
    if (aiKeyBusy) return;
    var el = document.getElementById('aiKeyInput');
    var typed = el ? String(el.value || '').trim() : '';
    var key = typed || aiKey();
    var msg = document.getElementById('aiKeyMsg');
    var btn = document.getElementById('aiTestKey');
    if (!key) {
      aiKeyMsgReset('مفيش مفتاح — الصق المفتاح الأول.', 'bad');
      return;
    }
    aiKeyBusy = true;
    aiKeyMsgReset('بجرّب المفتاح…', '');
    if (btn) { btn.disabled = true; btn.textContent = 'بجرّب…'; }
    aiAsk('قول كلمة تمام وبس.', key).then(function () {
      aiKeyBusy = false;
      aiKeyMsgReset('المفتاح شغال ✓', 'ok');
      if (btn) { btn.disabled = false; btn.textContent = 'جرّب المفتاح'; }
    }).catch(function (e) {
      aiKeyBusy = false;
      var c = (e && e.code) || '';
      var t = (c === 'badkey') ? 'المفتاح فيه مشكلة: الخدمة رفضته.' :
        (c === 'offline') ? 'مفيش نت — مش قادر أجرّب دلوقتي.' :
        (c === 'busy') ? 'الخدمة مزحومة — جرّب تاني بعد شوية.' :
        (c === 'blocked') ? 'المفتاح شغال، بس الخدمة رفضت الطلب.' :
        (c === 'nomodel') ? 'المفتاح فيه مشكلة: مفيش موديل متاح.' :
        'المفتاح فيه مشكلة: الخدمة مش متاحة دلوقتي.';
      aiKeyMsgReset(t, 'bad');
      if (btn) { btn.disabled = false; btn.textContent = 'جرّب المفتاح'; }
    });
  }

  function aiPromptWrite(kind, topic, tone) {
    var kindAr = { idea: 'فكرة حلقة', script: 'سكريبت مختصر لفيديو', desc: 'وصف فيديو ليوتيوب', ad: 'إعلان لمحل أحذية', reply: 'رد على عميل' }[kind] || 'نص';
    var toneAr = { calm: 'هادية وواضحة', hype: 'حماسية من غير مبالغة', simple: 'بسيطة جدًا' }[tone] || 'هادية وواضحة';
    return 'إنت كاتب محتوى عربي بيشتغل مع أحمد، صاحب قنوات «مساجد الله / حكاية كل مسجد» و«معلومة × دقيقة» و«حكاية × رياضة» ومحل «ريجينا للأحذية» في قوص.\n' +
      'اكتب ' + kindAr + ' عن: ' + topic + '\n' +
      'النبرة: ' + toneAr + '.\n' +
      'قواعد: عربي مصري بسيط، جمل قصيرة، بلا مبالغة ولا كلام إنشائي، بلا إيموجي كتير، ومتكتبش أي رقم مالي أو إحصائية من عندك. ' +
      'متكتبش شرح لطريقة عملك، ادّي النص النهائي بس.';
  }

  function aiRender() {
    var cfg = aiCfg();
    var hasKey = !!String(cfg.key || '').trim();
    var html = '';
    html += '<div class="ai-head"><div><h2 class="ai-title">المساعد</h2>' +
      '<p class="ai-sub">' + (hasKey ? 'متوصل بالمساعد الذكي' : 'بيشتغل على الجهاز من غير مفتاح') + '</p></div></div>';
    html += '<div class="seg ai-seg">' +
      '<button type="button" data-aimode="write" aria-pressed="' + (aiMode === 'write') + '">اكتب معايا</button>' +
      '<button type="button" data-aimode="read" aria-pressed="' + (aiMode === 'read') + '">اقرا أرقامي</button></div>';

    if (aiMode === 'write') {
      html += '<div class="ai-form">' +
        '<div class="chips ai-kinds">' + AI_KINDS.map(function (k) {
          return '<button type="button" class="chip" data-aikind="' + k[0] + '" aria-pressed="' + (aiKind === k[0]) + '">' + k[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="field"><label for="aiTopic">الموضوع</label>' +
        '<textarea id="aiTopic" rows="3" placeholder="اكتب الفكرة بجملة أو اتنين">' + esc(aiTopicCache) + '</textarea></div>' +
        '<div class="seg ai-tone">' +
        '<button type="button" data-aitone="calm" aria-pressed="' + (aiTone === 'calm') + '">هادية</button>' +
        '<button type="button" data-aitone="hype" aria-pressed="' + (aiTone === 'hype') + '">حماسية</button>' +
        '<button type="button" data-aitone="simple" aria-pressed="' + (aiTone === 'simple') + '">بسيطة</button></div>' +
        '<button type="button" class="btn btn-block" id="aiGo">' + (aiBusy ? 'بيكتب…' : 'اكتب') + '</button></div>';
    } else {
      html += '<div class="ai-form"><p class="hint">بقرا مصاريفك ومديونياتك ومحفظتك من بيانات Door نفسها. مفيش رقم بيطلع من غير ما يكون متسجل عندك.</p>' +
        '<button type="button" class="btn btn-block" id="aiRead">' + (aiBusy ? 'بيقرا…' : 'اقرا أرقامي') + '</button></div>';
    }

    if (aiOut) {
      html += '<div class="ai-out"><p class="ai-out-txt">' + esc(aiOut) + '</p>' +
        '<div class="ai-actions"><button type="button" class="btn btn-soft" id="aiCopy">انسخ</button></div></div>';
    }
    if (aiNote) html += '<p class="hint ai-note">' + esc(aiNote) + '</p>';
    view.innerHTML = html;
  }
  var aiTopicCache = '', aiTone = 'calm';

  function aiGenerate() {
    if (aiBusy) return;
    var el = document.getElementById('aiTopic');
    var topic = el ? String(el.value || '').trim() : '';
    aiTopicCache = topic;
    if (!topic) { toast('اكتب الموضوع الأول'); return; }
    aiBusy = true; aiNote = ''; aiOut = '';
    aiRender();
    var local = aiLocalWrite(aiKind, topic, aiTone);
    aiAsk(aiPromptWrite(aiKind, topic, aiTone)).then(function (txt) {
      aiBusy = false; aiOut = txt; aiNote = 'مكتوب بالمساعد المتصل.'; aiRender();
    }).catch(function (e) {
      aiBusy = false; aiOut = local;
      aiNote = aiNoteFor(e, 'مسودة');
      aiRender();
    });
  }
  function aiRead() {
    if (aiBusy) return;
    aiBusy = true; aiNote = ''; aiOut = '';
    aiRender();
    var facts = aiFacts();
    var localTxt = facts.join('\n');
    aiAsk('إنت محلّل مالي بيقرا بيانات أحمد. عندك الأرقام دي بالحرف من تطبيقه:\n' + facts.join('\n') +
      '\nاكتب فقرة قصيرة (٤–٦ جمل) بالعربي المصري البسيط تعلّق على الشهر: أهم حاجة، وأكتر حاجة تستاهل انتباهه. ' +
      'استخدم الأرقام اللي فوق بس — ممنوع تخترع أي رقم أو نسبة جديدة. لو رقم مش موجود، متقولوش.')
      .then(function (txt) { aiBusy = false; aiOut = txt; aiNote = 'الأرقام من بيانات Door.'; aiRender(); })
      .catch(function (e) { aiBusy = false; aiOut = localTxt; aiNote = aiReadNote(e); aiRender(); });
  }
  function aiCopyOut() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(aiOut).then(function () { toast('اتنسخ'); }, function () { toast('مش قادر أنسخ'); });
      } else { toast('مش قادر أنسخ'); }
    } catch (e) { toast('مش قادر أنسخ'); }
  }
  function aiSaveKey() {
    var el = document.getElementById('aiKeyInput');
    var v = el ? String(el.value || '').trim() : '';
    var cfg = aiCfg();
    cfg.key = v;
    if (!cfg.model) cfg.model = 'gemini-2.5-flash';
    if (!setStore(AI_STORE, cfg)) { toast('مش قادر أحفظ على الجهاز ده'); return; }
    toast(v ? 'المفتاح اتحفظ' : 'المفتاح اتشال');
    var _kIn = document.getElementById('aiKeyInput'); if (_kIn) _kIn.value = '';
  }
  function aiKeyMsgReset(txt, kind) {
    var m = document.getElementById('aiKeyMsg');
    if (!m) return;
    m.hidden = !txt;
    m.className = 'hint ai-keymsg' + (kind ? ' ' + kind : '');
    m.textContent = txt || '';
  }
  function aiClearKey() {
    var cfg = aiCfg();
    cfg.key = '';
    setStore(AI_STORE, cfg);
    toast('المفتاح اتشال');
    var el = document.getElementById('aiKeyInput'); if (el) el.value = '';
    aiKeyMsgReset('', '');
  }

  function showStart(on) {
    var ss = document.getElementById('startScreen');
    var bs = document.getElementById('backStart');
    if (ss) ss.hidden = !on;
    document.body.classList.toggle('on-start', !!on);
    if (bs && on) bs.hidden = true;
  }

  var routeStack = [], routeSuppress = false, routeLast = null;
  window.__doorBack = function () {
    try {
      /* إحنا على الكروت التلاتة: زرار رجوع التليفون يخرج من التطبيق */
      if (state.tab === 'start') return false;
      var sh = document.getElementById('appSheet');
      if (sh && !sh.hidden) { closeSheet(); return true; }
      if (state.tab === 'local' && localFrame) {
        var w = null;
        try { w = localFrame.contentWindow; } catch (e) {}
        if (w && typeof w.__shopBack === 'function') {
          var r = false;
          try { r = w.__shopBack(); } catch (e) { r = false; }
          if (r) return true;
        }
      }
      if (routeStack.length) {
        var prev = routeStack.pop();
        routeSuppress = true;
        try { location.replace('#/' + prev); } catch (e) { location.hash = '#/' + prev; }
        return true;
      }
      /* مفيش خطوة ورا جوه الهب: من المحل بنرجع للرئيسية، مش بنقفل التطبيق */
      if (state.tab && state.tab !== 'today') {
        routeSuppress = true;
        try { location.replace('#/today'); } catch (e) { location.hash = '#/today'; }
        return true;
      }
    } catch (e) {}
    return false;
  };
  function route() {
    var raw = location.hash.replace('#/', '');
    if (!raw) { state.tab = 'start'; routeLast = 'start'; showStart(true); var _nv0 = document.getElementById('navBar'); if (_nv0) _nv0.hidden = true; window.scrollTo(0, 0); return; }
    var segs = raw.split('?')[0].split('/');
    var name = segs[0] || 'channels';
    if (name === 'start') { state.tab = 'start'; showStart(true); var _nv1 = document.getElementById('navBar'); if (_nv1) _nv1.hidden = true; window.scrollTo(0, 0); return; }
    showStart(false);
    var rest = segs.slice(1).filter(function (x) { return x; });
    if (name === 'ai') {
      state.tab = 'ai';
      view.innerHTML = '';
      var _hpA = document.getElementById('homePane'); if (_hpA) _hpA.hidden = true;
      var _lpA = document.getElementById('localPane'); if (_lpA) _lpA.hidden = true;
      var _stA = document.getElementById('storePane'); if (_stA) _stA.hidden = true;
      var _spA = document.getElementById('settingsPane'); if (_spA) _spA.hidden = true;
      var _faA = document.getElementById('fabAdd'); if (_faA) _faA.hidden = true;
      var _fcA = document.getElementById('fabChan'); if (_fcA) _fcA.hidden = true;
      var _tnA = document.querySelector('.topnav'); if (_tnA) _tnA.hidden = true;
      var _hdA = document.querySelector('.head'); if (_hdA) _hdA.hidden = true;
      aiRender();
      var _tabsA = document.querySelectorAll('.topnav .tab, .bottomnav .tab');
      for (var _iA = 0; _iA < _tabsA.length; _iA++) _tabsA[_iA].removeAttribute('aria-current');
      window.scrollTo(0, 0);
      return;
    }
    /* تاب الاستثمار: مقفول — مفيش أي حاجة بتترسم وراه غير شاشة القفل */
    if (name === 'invest') {
      state.tab = 'invest';
      view.innerHTML = '';
      var _hp = document.getElementById('homePane'); if (_hp) _hp.hidden = true;
      var _lp = document.getElementById('localPane'); if (_lp) _lp.hidden = true;
      var _sp = document.getElementById('settingsPane'); if (_sp) _sp.hidden = true;
      var _fa = document.getElementById('fabAdd'); if (_fa) _fa.hidden = true;
      var _fc = document.getElementById('fabChan'); if (_fc) _fc.hidden = true;
      var _tn0 = document.querySelector('.topnav'); if (_tn0) _tn0.hidden = true;
      var _hd0 = document.querySelector('.head'); if (_hd0) _hd0.hidden = true;
      if (investLocked()) { investGate(true); }
      else {
        investGate(false);
        renderInvest();
      }
      var _tabs = document.querySelectorAll('.topnav .tab, .bottomnav .tab');
      for (var _i = 0; _i < _tabs.length; _i++) {
        if (_tabs[_i].getAttribute('data-tab') === 'invest') _tabs[_i].setAttribute('aria-current', 'page');
        else _tabs[_i].removeAttribute('aria-current');
      }
      window.scrollTo(0, 0);
      return;
    }
    if (!ROUTES[name]) name = 'channels';
    state.tab = name;
    if (routeLast && routeLast !== name && !routeSuppress) {
      routeStack.push(routeLast);
      if (routeStack.length > 20) routeStack.shift();
    }
    routeSuppress = false; routeLast = name;
    ROUTES[name](rest);
    /* فتح من إشعار: نروح للحلقة نفسها ونعلّمها */
    try {
      var _qh = raw.split('?')[1] || '';
      var _mh = _qh.match(/(?:^|&)h=([^&]*)/);
      if (_mh && (name === 'upcoming' || name === 'archive')) {
        var _want = decodeURIComponent(_mh[1].replace(/\+/g, ' '));
        var _cards = view.querySelectorAll('.card');
        for (var _ci = 0; _ci < _cards.length; _ci++) {
          var _tt = _cards[_ci].querySelector('.card-title');
          if (_tt && _tt.textContent.trim() === _want) {
            _cards[_ci].classList.add('card-hit');
            try { _cards[_ci].scrollIntoView({ block: 'center' }); } catch (e2) { }
            break;
          }
        }
      }
    } catch (e3) { }
    if (name === 'check') { try { if (window.Fahs) Fahs.open(); } catch (e) {} }
    document.body.classList.toggle('tab-sub', name !== 'channels');
    var _hd1 = document.querySelector('.head'); if (_hd1) _hd1.hidden = false;
    var _tn1 = document.querySelector('.topnav');
    if (_tn1) _tn1.hidden = !(name === 'channels' || name === 'apps' || name === 'archive' || name === 'upcoming' || name === 'courses' || name === 'studio');
    var lp = document.getElementById('localPane'), sp = document.getElementById('settingsPane');
    var hp = document.getElementById('homePane');
    if (hp) hp.hidden = name !== 'home';
    var ivp = document.getElementById('investPane');
    if (ivp) ivp.hidden = name !== 'invest';
    if (lp) lp.hidden = name !== 'local';
    var stp = document.getElementById('storePane');
    if (stp) stp.hidden = !(name === 'store' || name === 'admin');
    var tpp = document.getElementById('toolsPane'); if (tpp) tpp.hidden = name !== 'tools';
    var _bs2 = document.getElementById('backStart');
    if (_bs2 && !_bs2.hidden) { /* بيظهر في المحل والقنوات بس */ }
    var _fab = document.getElementById('fabAdd');
    if (_fab) _fab.hidden = (name !== 'home');
    var _fabc = document.getElementById('fabChan');
    if (_fabc) _fabc.hidden = !(name === 'channels' || name === 'upcoming' || name === 'archive');
    if (sp) sp.hidden = name !== 'settings';
    if (name === 'invest') {
      if (investLocked()) { investGate(true); }
      else { investGate(false); mountInvest(false); }
    } else { investGate(false); }
    if (name === 'local') { localTries = 0; showLocalLoading(); ensureLocalFrame(); startLocalWatch(); checkBundle(); renderDiag(); }
    if (name === 'store') { openStore(STORE_REMOTE); }
    if (name === 'admin') { openStore(STORE_ADMIN); }
    if (name === 'home') { renderDash(); hydrateStores().then(function () { renderDash(); }); }
    var tabs = document.querySelectorAll('.topnav .tab, .bottomnav .tab');
    var activeTab = null;
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-tab') === name) { tabs[i].setAttribute('aria-current', 'page'); activeTab = tabs[i]; }
      else tabs[i].removeAttribute('aria-current');
    }
    var _nav = document.getElementById('navBar');
    if (_nav) _nav.hidden = (name === 'start');
    document.body.classList.toggle('nav-on', name !== 'start');
    var _bs = document.getElementById('backStart');
    if (_bs) {
      _bs.hidden = false;
      _bs.setAttribute('aria-label', 'رجوع خطوة');
    }
    document.body.classList.toggle('on-today', name === 'today');
    if (name !== 'search') {
      hubQuery = '';
      var _hs0 = document.getElementById('hubSearch');
      if (_hs0 && _hs0.value) _hs0.value = '';
    }
    document.body.classList.toggle('on-shop', name === 'local');
    document.body.classList.toggle('on-store', name === 'store' || name === 'admin');
    document.body.classList.toggle('has-back', !!( _bs && !_bs.hidden));
    /* خلّي التاب النشط ظاهر في الشريط الأفقي */
    if (activeTab && activeTab.scrollIntoView) {
      try { activeTab.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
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
    if (e.target.closest('#fahsOpen')) { location.hash = '#/check'; return; }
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

  (function headFact() {
    var el = document.getElementById('headFact');
    if (!el) return;
    var pub = null, next = null, todayISO = new Date().toISOString().slice(0, 10);
    (D.archive || []).concat(liveItems()).forEach(function (it) {
      if (!it || !it.date) return;
      if (it.status === 'منشور') { if (!pub || it.date > pub) pub = it.date; }
      else if (it.date >= todayISO) { if (!next || it.date < next) next = it.date; }
    });
    function fmt(iso) {
      var p = iso.split('-').map(Number);
      return ar(p[2]) + ' ' + MONTHS[p[1] - 1] + ' ' + ar(p[0]);
    }
    var bits = [];
    if (pub) bits.push('آخر منشور: ' + fmt(pub));
    if (next) bits.push('الجاي: ' + fmt(next));
    if (!bits.length) { el.hidden = true; return; }
    el.textContent = bits.join(' · ');
  })();

  mergeChanLocal();

  var statsEl = document.getElementById('stats');
  if (statsEl && D.archive) {
    var pubCount = D.archive.filter(function (it) { return it.section !== 'old' && it.status === 'منشور'; }).length;
    var schCount = liveItems().filter(function (it) { return it.status === 'مجدول'; }).length;
    var oldCount = D.archive.filter(function (it) { return it.section === 'old'; }).length;
    statsEl.innerHTML = '<span class="stat-pill"><b>' + ar(pubCount) + '</b> منشور</span>' +
      '<span class="stat-pill"><b>' + ar(schCount) + '</b> مجدول</span>' +
      '<span class="stat-pill"><b>' + ar(oldCount) + '</b> قديم</span>' +
      '<span class="stat-pill"><b>' + ar((D.courses || []).length) + '</b> كورس</span>';
  }

  (function expiryWatch() {
    var seen = liveItems().length;
    setInterval(function () {
      var n = liveItems().length;
      if (n !== seen) { seen = n; try { route(); } catch (e) {} }
    }, 60000);
  })();

  (function bindStart() {
    var shop = document.getElementById('startShop');
    var door = document.getElementById('startDoor');
    var store = document.getElementById('startStore');
    var back = document.getElementById('backStart');
    if (shop) shop.addEventListener('click', function () { location.hash = '#/local'; });
    if (door) door.addEventListener('click', function () { location.hash = '#/today'; });
    if (store) store.addEventListener('click', function () { location.hash = '#/store'; });
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-store]') : null;
      if (!b) return;
      var kind = b.getAttribute('data-store');
      location.hash = kind === 'admin' ? '#/admin' : '#/store';
    });
    if (back) back.addEventListener('click', function () {
      /* سهم الرجوع: خطوة واحدة لورا جوه التطبيق */
      if (window.__doorBack && window.__doorBack()) return;
      if (location.hash !== '#/today') location.hash = '#/today';
    });
    var homeBtn = document.getElementById('navHome');
    if (homeBtn) homeBtn.addEventListener('click', function () {
      /* البيت: الشاشة الرئيسية (الكروت التلاتة) من أي عمق في ضغطة */
      try { routeStack.length = 0; } catch (e) {}
      location.hash = '#/start';
    });
  })();

  /* ---------- النسخة الاحتياطية التلقائية (على التليفون بس) ---------- */
  var BK_MONTHS = ['\u064a\u0646\u0627\u064a\u0631', '\u0641\u0628\u0631\u0627\u064a\u0631', '\u0645\u0627\u0631\u0633', '\u0623\u0628\u0631\u064a\u0644', '\u0645\u0627\u064a\u0648', '\u064a\u0648\u0646\u064a\u0648', '\u064a\u0648\u0644\u064a\u0648', '\u0623\u063a\u0633\u0637\u0633', '\u0633\u0628\u062a\u0645\u0628\u0631', '\u0623\u0643\u062a\u0648\u0628\u0631', '\u0646\u0648\u0641\u0645\u0628\u0631', '\u062f\u064a\u0633\u0645\u0628\u0631'];
  function bkFmt(ms) {
    try {
      var d = new Date(ms);
      var h = d.getHours(), mm = d.getMinutes();
      var suf = h < 12 ? '\u0635' : '\u0645';
      var h12 = h % 12; if (h12 === 0) h12 = 12;
      return ar(d.getDate()) + ' ' + BK_MONTHS[d.getMonth()] + ' ' + ar(d.getFullYear()) +
        ' \u00b7 ' + ar(h12) + ':' + ar((mm < 10 ? '0' : '') + mm) + ' ' + suf;
    } catch (e) { return ''; }
  }
  function bkCount(n) {
    n = Number(n) || 0;
    if (n === 1) return '\u0646\u0633\u062e\u0629 \u0648\u0627\u062d\u062f\u0629 \u0645\u062d\u0641\u0648\u0638\u0629';
    if (n === 2) return '\u0646\u0633\u062e\u062a\u064a\u0646 \u0645\u062d\u0641\u0648\u0638\u062a\u064a\u0646';
    if (n >= 3 && n <= 10) return ar(n) + ' \u0646\u0633\u062e \u0645\u062d\u0641\u0648\u0638\u0629';
    return ar(n) + ' \u0646\u0633\u062e\u0629 \u0645\u062d\u0641\u0648\u0638\u0629';
  }
  function bkRender() {
    var el = document.getElementById('bkStatus');
    if (!el) return;
    if (!(window.Android && window.Android.backupInfo)) {
      el.textContent = 'النسخ التلقائي بيشتغل جوّه التطبيق على التليفون. هنا تقدر تنزّل نسخة من الإعدادات تحت.';
      return;
    }
    try {
      var info = JSON.parse(window.Android.backupInfo() || '{}');
      if (info && info.at) {
        el.textContent = 'آخر نسخة: ' + bkFmt(info.at) + ' \u00b7 عندك ' + bkCount(info.count || 1) + '.';
      } else {
        el.textContent = 'لسه مفيش نسخة محفوظة — أول تحديث للتطبيق هياخد واحدة لوحده.';
      }
    } catch (e) { el.textContent = 'مش قادر أقرا حالة النسخ.'; }
  }
  var bkConfirmUntil = 0;
  document.addEventListener('click', function (e) {
    var now = document.getElementById('bkNow');
    var res = document.getElementById('bkRestore');
    if (now && now.contains(e.target)) {
      if (!(window.Android && window.Android.backupNow)) { toast('النسخ التلقائي على التليفون بس'); return; }
      var r = String(window.Android.backupNow() || '');
      if (r.indexOf('ok') === 0) { toast('اتعملت نسخة'); bkRender(); }
      else toast('ما قدرتش أعمل نسخة');
      return;
    }
    if (res && res.contains(e.target)) {
      if (!(window.Android && window.Android.restoreLastBackup)) { toast('الاسترجاع على التليفون بس'); return; }
      if (Date.now() > bkConfirmUntil) {
        bkConfirmUntil = Date.now() + 6000;
        res.textContent = 'متأكد؟ هيكتب فوق البيانات الحالية';
        setTimeout(function () { res.textContent = 'استرجع آخر نسخة'; bkConfirmUntil = 0; }, 6000);
        return;
      }
      bkConfirmUntil = 0;
      res.textContent = 'استرجع آخر نسخة';
      var r2 = String(window.Android.restoreLastBackup() || '');
      if (r2.indexOf('ok') === 0) {
        toast('اترجعت النسخة — اقفل التطبيق وافتحه');
        bkRender();
      } else toast(r2.replace(/^err:?/, '') || 'ما قدرتش أرجّع النسخة');
      return;
    }
  }, true);
  (function lsHandover() {
    try {
      if (!(window.Android && window.Android.needsLocalStorage && window.Android.addLocalStorage)) return;
      if (window.Android.needsLocalStorage() !== '1') return;
      var dump = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k) dump[k] = localStorage.getItem(k);
      }
      window.Android.addLocalStorage(JSON.stringify(dump));
    } catch (e) {}
  })();
  if (document.getElementById('bkStatus')) bkRender();

  window.addEventListener('hashchange', route);
  route();
  try { if (window.__diag) window.__diag.markPaint('first-route'); } catch (e) {}
  hydrateStores().then(function (changed) {
    dataLoaded = true;
    if (changed) route();
    else if (state && state.tab === 'home') renderDash();
    try { if (window.__diag) window.__diag.markReady('hydrate'); } catch (e) {}
  });
  setTimeout(function () { hydrateStores().then(function () { fetchPrices(); }); }, 1200);

  /* تسخين المحل في الخلفية بعد ما الهب يخلص: أول ما يدوس «المحل» يلاقيه فاتح.
     لو الجهاز مشغول أو الشاشة مقفولة، بنستنى. */
  (function preloadLocal() {
    var run = function () {
      try {
        var lk = document.getElementById('lock');
        if (lk && !lk.hidden) return;
        if (sheetEl && !sheetEl.hidden) return;
        if (!localFrame) mountFrame();
      } catch (e) {}
    };
    setTimeout(function () {
      try {
        if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 });
        else run();
      } catch (e) { try { run(); } catch (e2) {} }
    }, 1800);
  })();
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
    investRelock();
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
      hydrateStores().then(function () { if (state.tab === 'local') renderDash(); });
    });
    ['pointerdown', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function () { if (lockEl.hidden) resetIdle(); }, { passive: true });
    });
    lockNow();
  }

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      /* جوه التطبيق الملفات جوّه الـAPK أصلًا: السيرفس وركر مالوش لازمة وبيعلق فتح المحل */
      if (window.Android) {
        try { navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {}); } catch (e) {}
        try { if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {}); } catch (e) {}
        return;
      }
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
  /* ================= تحديث المحتوى بالفرق ================= */
  var UPD_URL = 'https://raw.githubusercontent.com/ahmed-mahalli/mahalli/main/hub/updates/version.json';
  var updCur = null;

  function updAr(v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[Number(d)]; }); }
  function updKb(b) { return updAr(Math.max(1, Math.round((b || 0) / 1024))); }
  function updEsc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function updBox() {
    var el = document.getElementById('updBox');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'updBox';
    el.hidden = true;
    document.body.appendChild(el);
    return el;
  }
  function updShow(html) {
    var el = updBox();
    el.innerHTML = html;
    el.hidden = false;
    document.body.classList.add('upd-on');
  }
  function updHide() {
    var el = document.getElementById('updBox');
    if (el) el.hidden = true;
    document.body.classList.remove('upd-on');
  }

  function updCard(u) {
    updShow(
      '<div class="upd-row">' +
        '<div class="upd-txt">' +
          '<b>تحديث جديد: ' + updAr(u.version) + '</b>' +
          '<span>' + (u.notes ? updEsc(u.notes) + ' · ' : '') + 'حجم التحديث ' + updKb(u.patchBytes) + ' كيلو بس</span>' +
        '</div>' +
        '<button type="button" class="upd-go" id="updGo">نزّل التحديث</button>' +
        '<button type="button" class="upd-no" id="updNo">مش دلوقتي</button>' +
      '</div>'
    );
    var go = document.getElementById('updGo');
    var no = document.getElementById('updNo');
    if (no) no.addEventListener('click', function () { updHide(); });
    if (go) go.addEventListener('click', function () { updStart(u); });
  }

  function updFull(u) {
    updShow(
      '<div class="upd-row">' +
        '<div class="upd-txt"><b>تحديث جديد: ' + updAr(u.version) + '</b>' +
        '<span>التحديث ده محتاج النسخة الكاملة (' + updKb(u.apkBytes || 0) + ' كيلو)</span></div>' +
        (u.apk ? '<a class="upd-go" href="' + updEsc(u.apk) + '" target="_blank">نزّل النسخة</a>' : '') +
        '<button type="button" class="upd-no" id="updNo">مش دلوقتي</button>' +
      '</div>'
    );
    var no = document.getElementById('updNo');
    if (no) no.addEventListener('click', function () { updHide(); });
  }

  function updStart(u) {
    var el = updBox();
    el.innerHTML =
      '<div class="upd-row">' +
        '<div class="upd-txt"><b>بننزّل التحديث</b><span id="updPct">٠٪ من ' + updKb(u.patchBytes) + ' كيلو</span></div>' +
      '</div><div class="upd-bar"><i id="updBar" style="width:0%"></i></div>';
    el.hidden = false;
    try {
      if (!(window.Android && Android.applyPatch)) throw new Error('no-bridge');
      Android.applyPatch(u.patch, u.patchSha256, u.patchBytes, String(u.code));
    } catch (e) {
      updFail('التحديث محتاج نسخة التطبيق نفسها');
    }
  }

  function updFail(msg) {
    updShow(
      '<div class="upd-row">' +
        '<div class="upd-txt"><b>التحديث ما تمّش</b><span>' + updEsc(msg) + ' — التطبيق زي ما هو وبياناتك سليمة</span></div>' +
        '<button type="button" class="upd-no" id="updNo">تمام</button>' +
      '</div>'
    );
    var no = document.getElementById('updNo');
    if (no) no.addEventListener('click', function () { updHide(); });
  }

  window.__updProgress = function (pct) {
    var b = document.getElementById('updBar');
    var t = document.getElementById('updPct');
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    if (b) b.style.width = p + '%';
    if (t && updCur) t.textContent = updAr(p) + '٪ من ' + updKb(updCur.patchBytes) + ' كيلو';
  };
  window.__updDone = function (ok, msg) {
    if (ok) {
      updShow('<div class="upd-row"><div class="upd-txt"><b>خلص التحديث ✓</b><span>بنعيد فتح التطبيق على النسخة الجديدة…</span></div></div>');
      window.setTimeout(function () { location.reload(); }, 900);
    } else {
      updFail(msg || 'حصلت مشكلة');
    }
  };

  function updCheck() {
    try {
      if (!window.fetch) return;
      fetch(UPD_URL, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (u) {
        if (!u || !u.code) return;
        var cur = Number(window.DOOR_VC || 0);
        if (!cur || Number(u.code) <= cur) return;
        updCur = u;
        if (u.patch && Number(u.minCode || 0) <= cur) updCard(u); else updFull(u);
      }).catch(function () { });
    } catch (e) { }
  }

  /* بعد ما التطبيق يفتح: نأكد للغلاف إن النسخة دي اشتغلت (لو مشتغلتش، الغلاف بيرجع للأصلي لوحده) */
  try {
    if (window.Android && Android.updateActive && Android.markBootOk) {
      var _act = String(Android.updateActive() || '');
      if (_act) Android.markBootOk(_act.split('/').pop());
    }
  } catch (e) { }
  window.setTimeout(updCheck, 2500);

  /* ================= كارت التحديث في الإعدادات ================= */
  var updManifest = null;

  function updInstalledVer() {
    var apk = '';
    try { if (window.Android && Android.versionName) apk = String(Android.versionName() || ''); } catch (e) { }
    var content = String(window.DOOR_VER || '');
    return { show: content || apk || '', apk: apk, code: Number(window.DOOR_VC || 0) };
  }
  function updVer(v) { return updAr(v).replace(/\./g, '\u066b'); }
  function updSetLine(html) { var el = document.getElementById('updLine'); if (el) el.innerHTML = html; }
  function updSetSub(t) { var el = document.getElementById('updSub'); if (el) el.textContent = t || ''; }
  function updSetFoot(t) { var el = document.getElementById('updFoot'); if (el) el.textContent = t || ''; }
  function updSetBar(p) { var el = document.getElementById('updFill'); if (el) el.style.width = Math.max(0, Math.min(100, Number(p) || 0)) + '%'; }
  function updBtnEl() { return document.getElementById('updBtn'); }
  function updFullEl() { return document.getElementById('updFullBtn'); }

  function updCardIdle() {
    var f = updFullEl(); if (f) f.hidden = true;
    updSetBar(0);
  }

  function updCardRender() {
    var me = updInstalledVer();
    var u = updManifest;
    var b = updBtnEl(), f = updFullEl();
    if (!u || !u.code) {
      updSetLine('عندك ' + updVer(me.show) + ' · مش قادر أسأل على آخر نسخة');
      updSetSub('اتأكد إن فيه نت وجرّب تاني.');
      updSetFoot('');
      updCardIdle();
      if (b) { b.disabled = false; b.textContent = 'جرّب تاني'; }
      return;
    }
    var cur = me.code || 0, latest = Number(u.code) || 0;
    var canPatch = !!u.patch && Number(u.minCode || 0) <= cur;
    if (latest <= cur) {
      updSetLine('عندك ' + updVer(me.show) + ' · الأحدث ' + updVer(u.version) + ' · إنت على آخر نسخة');
      updSetSub('مفيش تحديث جديد دلوقتي.');
      updSetFoot('آخر نسخة على السيرفر: ' + updVer(u.version));
      updCardIdle();
      if (b) { b.disabled = false; b.textContent = 'تحقّق تاني'; }
      return;
    }
    if (canPatch) {
      updSetLine('عندك ' + updVer(me.show) + ' · الأحدث ' + updVer(u.version) + ' · التحديث ' + updKb(u.patchBytes) + ' ك.ب');
      updSetSub('بينزل الفرق بس (' + updKb(u.patchBytes) + ' ك.ب) بدل ' + updKb(u.apkBytes || 0) + ' ك.ب، وبيتأكد من البصمة قبل ما يطبّق.');
      updSetFoot(u.notes ? updEsc(u.notes) : '');
      updSetBar(0);
      if (b) { b.disabled = false; b.textContent = 'نزّل التحديث وطبّقه'; }
      if (f) f.hidden = !u.apk;
    } else {
      updSetLine('عندك ' + updVer(me.show) + ' · الأحدث ' + updVer(u.version) + ' · النسخة الكاملة ' + updKb(u.apkBytes || 0) + ' ك.ب');
      updSetSub('النسخة اللي عندك مبنية قبل نظام التحديث، فمحتاجة تثبيت النسخة الجديدة مرة واحدة. بعد كده التحديثات بتبقى فرق صغير.');
      updSetFoot(u.notes ? updEsc(u.notes) : '');
      updSetBar(0);
      if (b) { b.disabled = false; b.textContent = 'نزّل النسخة الكاملة'; }
      if (f) f.hidden = true;
    }
  }

  function updCardCheck() {
    var b = updBtnEl();
    if (!b) return;
    b.disabled = true; b.textContent = 'بيدوّر…';
    updSetSub('بيسأل على آخر نسخة…');
    updSetBar(0);
    try {
      fetch(UPD_URL + (UPD_URL.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (u) {
        updManifest = u || null;
        updCardRender();
      }).catch(function () { updManifest = null; updCardRender(); });
    } catch (e) { updManifest = null; updCardRender(); }
  }

  function updOpenFull() {
    var u = updManifest;
    if (!u || !u.apk) return;
    try { if (window.Android && Android.openExternal) { Android.openExternal(u.apk); return; } } catch (e) { }
    try { window.open(u.apk, '_blank'); } catch (e) { }
  }

  function updCardApply() {
    var me = updInstalledVer();
    var u = updManifest;
    if (!u || !u.code) { updCardCheck(); return; }
    var cur = me.code || 0, latest = Number(u.code) || 0;
    if (latest <= cur) { updCardCheck(); return; }
    var canPatch = !!u.patch && Number(u.minCode || 0) <= cur;
    if (!canPatch) { updOpenFull(); return; }
    var b = updBtnEl();
    if (b) { b.disabled = true; b.textContent = 'بننزّل…'; }
    updSetSub('بننزّل ' + updKb(u.patchBytes) + ' ك.ب وبنطبّق…');
    updSetBar(0);
    try {
      if (!(window.Android && Android.applyPatch)) throw new Error('no-bridge');
      Android.applyPatch(u.patch, u.patchSha256, u.patchBytes, String(u.code));
    } catch (e) {
      updSetSub('التحديث بالفرق محتاج نسخة التطبيق نفسها — نزّل النسخة الكاملة.');
      var f = updFullEl(); if (f) f.hidden = false;
      if (b) { b.disabled = false; b.textContent = 'جرّب تاني'; }
    }
  }

  var _updProgPrev = window.__updProgress, _updDonePrev = window.__updDone;
  window.__updProgress = function (pct) {
    if (_updProgPrev) { try { _updProgPrev(pct); } catch (e) { } }
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    updSetBar(p);
    updSetSub('بننزّل ' + updAr(p) + '٪');
  };
  window.__updDone = function (ok, msg) {
    if (_updDonePrev) { try { _updDonePrev(ok, msg); } catch (e) { } }
    if (ok) { updSetBar(100); updSetSub('خلص ✓ بنعيد فتح التطبيق على النسخة الجديدة…'); return; }
    updSetSub('التحديث ما تمّش: ' + (msg || 'حصلت مشكلة'));
    var b = updBtnEl(); if (b) { b.disabled = false; b.textContent = 'جرّب تاني'; }
    var f = updFullEl(); if (f && updManifest && updManifest.apk) f.hidden = false;
  };

  (function () {
    var gear = document.getElementById('gearBtn');
    if (gear) gear.addEventListener('click', function () {
      if (location.hash.indexOf('#/settings') === 0) updCardCheck();
      else location.hash = '#/settings';
    });
    var b = updBtnEl();
    if (b) b.addEventListener('click', updCardApply);
    var f = updFullEl();
    if (f) f.addEventListener('click', updOpenFull);
    window.addEventListener('hashchange', function () {
      if (location.hash.indexOf('#/settings') === 0) updCardCheck();
    });
    if (location.hash.indexOf('#/settings') === 0) updCardCheck();
  })();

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

/* ===== check-door.js ===== */
/* check-door.js — بنود الفحص الخاصة بـ Door. بيتحمّل بعد app.js.
   كل بند بيرجّع {ok, note} ونصه بيتحط في التقرير اللي بيتنسخ — من غير أي أرقام خاصة. */
(function () {
  if (!window.Fahs) return;
  Fahs.init({ app: 'Door', ver: function () { return window.DOOR_VER || ''; } });

  /* ١) بيانات المحتوى المدفونة */
  Fahs.add('بيانات المحتوى (القنوات والحلقات)', function () {
    var d = window.HUB_DATA;
    if (!d || !d.items || !d.items.length) return { ok: false, note: 'ملف بيانات المحتوى مش محمّل' };
    var chs = (d.channels || []).length;
    return { ok: true, note: d.items.length + ' عنصر · ' + chs + ' قنوات' };
  });

  /* ٢) بيانات المحل (محلّي) — بتتقرا من نفس المفاتيح اللي محلّي بيكتب فيها */
  var DATA_KEYS = ['masarifi.v1', 'madiniyat.v1', 'masarifi.inv.v1', 'startup.v1', 'products.v1', 'sales.v1', 'purchases.v1', 'g1q.best.v2', 'g1q.last.v1'];
  Fahs.add('بيانات المحل', function () {
    var found = 0, bad = 0;
    for (var i = 0; i < DATA_KEYS.length; i++) {
      var raw = null;
      try { raw = localStorage.getItem(DATA_KEYS[i]); } catch (e) { raw = null; }
      if (raw == null) continue;
      found++;
      try { JSON.parse(raw); } catch (e) { bad++; }
    }
    if (bad) return { ok: false, note: 'فيه ' + bad + ' قسم من بيانات المحل مش مقروء' };
    if (!found) return { ok: true, note: 'مفيش بيانات محل على الجهاز لسه' };
    return { ok: true, note: found + ' أقسام مقروءة' };
  });

  /* ٣) مخزن محلّي (IndexedDB) — محلّي بيقرا منه الأول */
  Fahs.add('مخزن المحل على الجهاز', function () {
    if (!window.indexedDB) return { ok: false, note: 'المتصفح مش مدّي صلاحية تخزين قاعدة بيانات' };
    return new Promise(function (res) {
      var done = false;
      function finish(v) { if (!done) { done = true; res(v); } }
      setTimeout(function () { finish({ ok: false, note: 'المخزن ما فتحش في الوقت المتوقع' }); }, 2500);
      try {
        var q = indexedDB.open('mahalli-store');
        q.onsuccess = function () {
          var db = q.result;
          var has = !!(db.objectStoreNames && db.objectStoreNames.contains('kv'));
          try { db.close(); } catch (e) {}
          finish(has ? { ok: true } : { ok: false, note: 'جدول البيانات جوه المخزن ناقص' });
        };
        q.onerror = function () { finish({ ok: false, note: 'المخزن ما فتحش' }); };
        q.onblocked = function () { finish({ ok: false, note: 'المخزن مقفول في نافذة تانية' }); };
      } catch (e) { finish({ ok: false, note: 'المخزن ما فتحش' }); }
    });
  });

  /* ٤) صور التطبيق الأساسية */
  Fahs.add('صور التطبيق', function () {
    var srcs = ['./icons/icon-192.png', './icons/door-arch-192.png', './icons/icon-512.png'];
    var loads = srcs.map(function (s) {
      return new Promise(function (res) {
        var im = new Image(), done = false;
        function fin(ok) { if (!done) { done = true; res(ok); } }
        im.onload = function () { fin(true); };
        im.onerror = function () { fin(false); };
        setTimeout(function () { fin(true); }, 3000); /* بطيء مش معناه ناقص */
        im.src = s;
      });
    });
    return Promise.all(loads).then(function (r) {
      var bad = r.filter(function (x) { return !x; }).length;
      return bad ? { ok: false, note: bad + ' صور مش موجودة جوه التطبيق' } : { ok: true };
    });
  });

  /* ٥) أسعار الأسهم — قدمت ولا لأ (من غير أي أرقام أسعار) */
  Fahs.add('أسعار الأسهم', function () {
    var p = null;
    try { p = JSON.parse(localStorage.getItem('hub.prices.v1') || 'null'); } catch (e) { p = null; }
    if (!p || !p.updated) return { ok: true, note: 'الأسعار لسه ما نزلتش على الجهاز' };
    var d = new Date(p.updated);
    if (isNaN(d)) return { ok: false, note: 'تاريخ تحديث الأسعار مش مقروء' };
    var days = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (days > 4) return { ok: false, note: 'آخر تحديث للأسعار بقاله ' + days + ' يوم' };
    return { ok: true };
  });

  /* ٦) ملفات الميديا المهمة (اللوجو/البانر) */
  Fahs.add('ملفات الميديا', function () {
    var srcs = ['./media/logo-circle.jpg', './media/banner.jpg'];
    return Promise.all(srcs.map(function (s) {
      return new Promise(function (res) {
        var im = new Image(), done = false;
        function fin(ok) { if (!done) { done = true; res(ok); } }
        im.onload = function () { fin(true); };
        im.onerror = function () { fin(false); };
        setTimeout(function () { fin(true); }, 3000);
        im.src = s;
      });
    })).then(function (r) {
      var bad = r.filter(function (x) { return !x; }).length;
      return bad ? { ok: false, note: bad + ' ملف مش موجود' } : { ok: true };
    });
  });

  /* ٧) فيد التحديث — وصل ولا لسه */
  Fahs.add('تحديث البيانات من النت', function () {
    var f = window.DOOR_FEED || null;
    if (!f || !f.updated) return { ok: true, note: 'لسه بيستخدم النسخة المدفونة' };
    var d = new Date(f.updated);
    if (isNaN(d)) return { ok: false, note: 'تاريخ التحديث مش مقروء' };
    var hrs = Math.floor((Date.now() - d.getTime()) / 3600000);
    if (hrs > 48) return { ok: false, note: 'آخر تحديث للبيانات بقاله ' + hrs + ' ساعة' };
    return { ok: true, note: 'آخر تحديث قبل ' + (hrs < 1 ? 'أقل من ساعة' : hrs + ' ساعة') };
  });

  /* ٨) الإشعارات — صلاحية وعدد متظبط */
  Fahs.add('إشعارات مواعيد النشر', function () {
    var list = (window.DOOR_NOTIF_LIST ? window.DOOR_NOTIF_LIST() : []) || [];
    var perm = '1';
    try { if (window.Android && window.Android.notifPermission) perm = String(window.Android.notifPermission()); } catch (e) {}
    if (perm === '0') return { ok: false, note: 'صلاحية الإشعارات مقفولة من إعدادات التليفون' };
    if (!list.length) return { ok: true, note: 'مفيش مواعيد نشر جاية عشان تتظبط' };
    return { ok: true, note: list.length + ' إشعار متظبط' };
  });

  /* ٩) المتجر ولوحة التحكم — الوصول من الشبكة */
  Fahs.add('المتجر ولوحة التحكم', function () {
    if (!navigator.onLine) return { ok: false, note: 'مفيش نت — المتجر واللوحة محتاجين نت' };
    return { ok: true, note: 'النت موجود — المتجر واللوحة بيفتحوا' };
  });

  /* سطر الحالة في الإعدادات */
  function paintStatus() {
    var el = document.getElementById('fahsStatus');
    if (el) el.textContent = Fahs.statusLine();
  }
  window.Fahs.onRun = paintStatus;
  document.addEventListener('hashchange', function () {
    if (location.hash !== '#/check') { try { Fahs.close(); } catch (e) {} }
    paintStatus();
  });
  function boot() {
    paintStatus();
    setTimeout(function () { Fahs.ready().then(paintStatus); }, 1200);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 400);
  else document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); });
})();
