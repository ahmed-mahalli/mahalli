/* update.js — تحديث صغير من جوه التطبيق: يفحص ملف إصدار صغير، ينزّل الفرق بس،
   ويتحقق من البصمة قبل ما يطبّق. كل حاجة محلية بعد كده، وتقدّم المستخدم ما بيتلمسش. */
(function () {
  var LS = 'tafreeg.v1.bundle';
  var LS_LAST = 'tafreeg.v1.updcheck';
  var URLS = [
    'updates/version.json',
    'https://ahmed-mahalli.github.io/mahalli/transcribe/updates/version.json'
  ];

  /* ---------- SHA-256 (من غير أي مكتبة، بيشتغل على file:// كمان) ---------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  function utf8(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff) {
        var c2 = str.charCodeAt(++i);
        var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function sha256(str) {
    var bytes = utf8(str);
    var l = bytes.length;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var bits = l * 8;
    for (var i = 7; i >= 0; i--) bytes.push((bits / Math.pow(2, i * 8)) & 0xff);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var off = 0; off < bytes.length; off += 64) {
      var w = new Array(64);
      for (var t = 0; t < 16; t++) {
        w[t] = (bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  function cmpVer(a, b) {
    var x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number);
    for (var i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); }
    return 0;
  }
  // النسخة الحالية = التحديث المطبّق لو أحدث، وإلا النسخة المضمّنة.
  function currentVersion() {
    var bundled = '';
    try { bundled = window.__TAFREEG_VERSION__ || document.documentElement.getAttribute('data-app-version') || '0'; }
    catch (e) { bundled = document.documentElement.getAttribute('data-app-version') || '0'; }
    var ov = overlayInfo();
    if (ov && ov.version && cmpVer(ov.version, bundled) > 0) return ov.version;
    return bundled;
  }
  function overlayInfo() {
    try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; }
  }
  function lastCheck() {
    try { return Number(localStorage.getItem(LS_LAST) || 0); } catch (e) { return 0; }
  }
  function kb(n) { return Math.max(1, Math.round((Number(n) || 0) / 1024)); }

  async function fetchVersion() {
    var err = null;
    for (var i = 0; i < URLS.length; i++) {
      try {
        var r = await fetch(URLS[i] + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) { err = 'http ' + r.status; continue; }
        var j = await r.json();
        if (j && j.version) {
          j._base = URLS[i].replace('version.json', '');
          try { localStorage.setItem(LS_LAST, String(Date.now())); } catch (e) { }
          return j;
        }
      } catch (e) { err = String(e && e.message || e); }
    }
    throw new Error(err || 'مش قادر أوصل لملف الإصدار');
  }

  /* ينزّل الفرق ويحفظه. بيرجع {ok, version, files, kb} */
  async function downloadAndApply(info) {
    if (!info || !info.content || !info.content.url) throw new Error('مفيش ملف تحديث صغير');
    var url = info.content.url.indexOf('http') === 0 ? info.content.url : (info._base || '') + info.content.url;
    var r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('التحميل فشل (' + r.status + ')');
    var text = await r.text();
    if (info.content.sha256 && sha256(text) !== info.content.sha256) throw new Error('البصمة مش مطابقة — التحديث اترفض');
    var bundle = JSON.parse(text);
    if (!bundle || !bundle.files || !bundle.version) throw new Error('ملف التحديث شكله غلط');
    bundle.base = currentVersion();
    localStorage.setItem(LS, JSON.stringify(bundle));
    return { ok: true, version: bundle.version, files: Object.keys(bundle.files).length, kb: kb(text.length) };
  }

  function rollback() {
    try {
      localStorage.removeItem(LS);
      localStorage.setItem('tafreeg.v1.bundle.rolledback', String(Date.now()));
    } catch (e) { }
  }

  window.TafreegUpdate = {
    version: '1.0.0',
    sha256: sha256, cmpVer: cmpVer, currentVersion: currentVersion,
    overlayInfo: overlayInfo, lastCheck: lastCheck, kb: kb,
    fetchVersion: fetchVersion, downloadAndApply: downloadAndApply, rollback: rollback
  };
})();
