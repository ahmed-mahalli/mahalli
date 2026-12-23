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
 * Tafreeg Coach — مدرّب قواعد محلي بدون نت.
 * قاموس قواعد عربي + بحث بالكلمات المفتاحية + أمثلة من تمرين المستخدم نفسه.
 * (c) Ahmed Taha — Tafreeg
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.TafreegCoach = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function norm(s) {
    return String(s || '')
      .replace(DIAC, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(RX.run, ' ')
      .toLowerCase()
      .trim();
  }

  function rawNorm(s) {
    return String(s || '')
      .replace(DIAC, '')
      .replace(RX.run, ' ')
      .toLowerCase()
      .trim();
  }

  /* ------------------------------------------------------------------ *
   * قاموس القواعد
   * ------------------------------------------------------------------ */
  var RULES = [
    {
      id: 'hamza-qat',
      title: 'همزة القطع (أ)',
      keys: ['همزه', 'همزة', 'قطع', 'الف', 'أعلن', 'إلى', 'أنا'],
      summary: 'همزة القطع بتتكتب وتتنطق: «أعلن، أكتر، إلى، أن».',
      detail: 'همزة القطع بتتكتب ألف وعليها همزة (أ/إ) في أول الكلمة، وبتتنطق دايمًا. القاعدة السريعة: لو تقدر تحط «و» قبل الكلمة وتنطق الهمزة، يبقى قطع.',
      examples: ['أعلن البنك المركزي ✓', 'أكثر من 40 ورشة ✓', 'إلى الأقصر ✓'],
      trap: 'اللي بيكتب «اعلن» بدل «أعلن» بيفقد همزة القطع.'
    },
    {
      id: 'hamza-wasl',
      title: 'همزة الوصل (ا)',
      keys: ['همزه وصل', 'ال', 'استقبال', 'انطلاق', 'اكتب'],
      summary: 'همزة الوصل بتتنطق في أول الكلام بس، وبتتكتب ألف من غير همزة.',
      detail: 'زي «استقبال، انطلاق، افتتحت، اكتب». لو حطيت «و» قبلها بتختفي في النطق: «وافتتحت». كمان «ال» التعريف همزتها وصل.',
      examples: ['افتتحت المحافظة المعرض ✓', 'الاستقبال ✓', 'الاجتماع ✓'],
      trap: 'كتابة «إفتتحت» أو «أفتتحت» غلط؛ الصح «افتتحت».'
    },
    {
      id: 'ta-marbuta',
      title: 'التاء المربوطة (ة)',
      keys: ['تاء', 'مربوطه', 'هاء', 'محافظه', 'ورشه', 'مدينه', 'ة ولا ه', 'تاء مربوطة ولا هاء'],
      summary: 'آخر الاسم المفرد بتتكتب تاء مربوطة (ة) وتتنطق هاء في الوقف.',
      detail: 'لو الكلمة اسم مفرد، اقف عليها: لو سمعت «ه» في الوقف، اكتبها «ة». ولو جمع مؤنث سالم بتتكتب «ات»: محافظات.',
      examples: ['محافظة ✓ / محافظه ✗', 'ورشة ✓ / ورشه ✗', 'الفاتورة ✓ / الفاتوره ✗'],
      trap: 'التاء المفتوحة (ت) بتيجي في أفعال ومصادر: «كتبت، بيت، بنت».'
    },
    {
      id: 'alif-maqsura',
      title: 'الألف المقصورة (ى)',
      keys: ['الف مقصوره', 'ياء', 'على', 'الى', 'مصطفى', 'هدى', 'ى ولا ي', 'الف مقصورة ولا ياء'],
      summary: 'آخر بعض الكلمات بيتكتب بألف مقصورة (ى) مش ياء (ي).',
      detail: 'أشهرها: على، إلى، حتى، متى، مصطفى، هدى، مستشفى. القاعدة: لو الكلمة اسم أو حرف وسمعت آخرها ألف ممالة، اكتبها «ى».',
      examples: ['على الكورنيش ✓ / علي الكورنيش ✗', 'إلى أسوان ✓', 'حتى الآن ✓'],
      trap: '«علي» بالياء اسم علم، و«على» بالقصورة حرف جر — الفرق بيغيّر المعنى.'
    },
    {
      id: 'comma',
      title: 'الفاصلة (،)',
      keys: ['فاصله', 'ترقيم', 'وقفه'],
      summary: 'الفاصلة بين الجُمل القصيرة المرتبطة، أو بعد الظرف في أول الجملة.',
      detail: 'لو الصوت وقف وقفة قصيرة وسط الجملة، فيه فاصلة. مثال شائع في التفريغ: «النهاردة الصبح، افتتحت المحافظة…» — الظرف في الأول وبعده فاصلة.',
      examples: ['في صباح اليوم، افتتحت المحافظة معرضًا ✓', 'البنك المركزي، اليوم، أعلن… ✓'],
      trap: 'الفاصلة مش بديل عن النقطة؛ الجملة الكاملة بتنتهي بنقطة.'
    },
    {
      id: 'period',
      title: 'النقطة (.) آخر الجملة',
      keys: ['نقطه', 'جمله', 'ترقيم'],
      summary: 'النقطة في آخر الجملة الكاملة، وأي جملة جديدة تبدأ بعدها.',
      detail: 'كل جملة ليها معنى مستقل لازم تنتهي بنقطة. في التفريغ الاحترافي النقطة بتفرّق بين الجمل، وبتحسب في التقييم.',
      examples: ['وصلنا عند الفجر. أخذت سيارة أجرة… ✓'],
      trap: 'نسيان النقطة بيخلي النص كتلة واحدة ويقلل درجة الترقيم.'
    },
    {
      id: 'question',
      title: 'علامة الاستفهام (؟)',
      keys: ['استفهام', 'سؤال', 'علامه'],
      summary: 'أي سؤال لازم ينتهي بعلامة استفهام.',
      detail: 'لو الصوت فيه سؤال (نبرة صاعدة أو أداة استفهام: هل، إيه، ليه، كيف، متى)، لازم تنتهي الجملة بـ«؟».',
      examples: ['هل تبحث عن شيء معين؟ ✓'],
      trap: 'كتابة السؤال بنقطة غلطة ترقيم واضحة في الاختبار.'
    },
    {
      id: 'colon-speaker',
      title: 'أسماء المتحدثين والنقطتين',
      keys: ['متحدث', 'حوار', 'نقطتين', 'اسم'],
      summary: 'اسم المتحدث في بداية الدور، وبعده نقطتان (:) قبل كلامه.',
      detail: 'في المقاطع الحوارية اكتب اسم المتحدث زي ما اتقال: «المتحدث:» أو «المتحدثة:» أو «Speaker 1:». النقطتين جزء من الترقيم المطلوب.',
      examples: ['المتحدث: بصراحة أبحث عن حذاء… ✓', 'Speaker 1: Thanks for calling ✓'],
      trap: 'نسيان اسم المتحدث بيخلي النص مش مطابق للصوت، وبيتحسب ناقص.'
    },
    {
      id: 'numbers',
      title: 'الأرقام والنسب',
      keys: ['رقم', 'ارقام', 'نسبه', 'مئه', 'بالمئه', 'تاريخ'],
      summary: 'اكتب الرقم زي ما سمعته، والتطبيق بيسامح بين الأرقام والكلمات.',
      detail: '«40» و«أربعين» و«تلاتين» بيتحسبوا صح. كمان النسب والكسور: «12.4%» = «اتناشر فاصلة أربعة في المية»، والعملات: «1,250 جنيه» = «ألف ومئتين وخمسين جنيه». في الاختبار الحقيقي اكتب الشكل اللي اتقال.',
      examples: ['أكثر من 40 ورشة ✓', 'الخصم 15% ✓', 'في عام 1914 ✓'],
      trap: 'اللي بيتحسب غلط هو رقم مختلف، مش شكل كتابته: «1250» مقابل «1520».'
    },
    {
      id: 'filler',
      title: 'الحشو والكلام الزيادة',
      keys: ['حشو', 'زياده', 'كلام زياده', 'يعني', 'اه', 'امم'],
      summary: 'في التفريغ النظيف، الحشو بيتشال — وفي التفريغ الحرفي بيتكتب.',
      detail: 'اتفق على نوع التفريغ الأول: «نظيف» (بدون حشو وأصوات تردد) أو «حرفي». في مقاطع التطبيق بنتبع اللي اتقال بالظبط، فأي كلمة مش في الصوت بتتحسب زيادة.',
      examples: ['الصوت: «وصلنا الفجر» — كتابتك: «وصلنا إحنا الفجر» ✗'],
      trap: 'إكمال الجملة من عندك أخطر من نسيان كلمة.'
    },
    {
      id: 'repetition',
      title: 'التكرار والتصحيح الذاتي',
      keys: ['تكرار', 'تصحيح', 'غلطه في الكلام', 'اعاده'],
      summary: 'لو المتحدث كرر كلمة أو صحّح نفسه، اكتب اللي اتقال فعلًا مش اللي كان يقصده.',
      detail: 'مثال: «الموظف قال، يعني، الموظف أفاد» — بتكتب الكلام زي ما خرج من المتحدث، مش نسخة منقّحة.',
      examples: ['«رحت، قصدي سافرت أسوان» ✓'],
      trap: 'تنضيف الكلام بيغيّر النص وبيقلل الدقة.'
    },
    {
      id: 'inaudible',
      title: 'الكلام غير المسموع [غير مسموع]',
      keys: ['غير مسموع', 'مش مسموع', 'توقيت', 'placeholder'],
      summary: 'لو فيه جزء مش مفهوم، اكتب [غير مسموع] وحدد توقيته — مش تخمّن.',
      detail: 'في اختبار GoTranscript، التخمين أخطر من الاعتراف إن الكلمة مش مسموعة. اكتب [غير مسموع] وبعدها التوقيت بالشكل 00:00:00.',
      examples: ['[غير مسموع] 00:00:12'],
      trap: 'الملاحظة دي موجودة في مدقق القواعد جوه التطبيق كمان.'
    },
    {
      id: 'proper-nouns',
      title: 'أسماء الأعلام والأماكن',
      keys: ['اسم', 'اعلام', 'مكان', 'قوص', 'اسوان', 'فيله', 'مدينه'],
      summary: 'اسم العلم بيتكتب زي ما اتقال بالظبط، وبتتشكّل لو فيها احتمال قراءة غلط.',
      detail: 'الأسماء المحلية زي «قوص، أسوان، فيلة، النوبة» بتتشكّل أو تتكتب بحروف واضحة في المرجع، عشان ما تتحسبش غلطة على المستخدم.',
      examples: ['سافرت من قوص إلى أسوان ✓', 'بجوار معبد فيلة ✓'],
      trap: 'كتابة الاسم بشكل مختلف (أسوان/اسوان) مش غلطة إملائية لو التطبيع موحّد، بس الهمزة في «الأقصر» بتفرق.'
    },
    {
      id: 'english-words',
      title: 'الكلمات الإنجليزية داخل نص عربي',
      keys: ['انجليزي', 'english', 'كلمه اجنبيه', 'لانج'],
      summary: 'الكلمة الإنجليزية بتتكتب بحروفها اللاتينية وباتجاه LTR جوه النص العربي.',
      detail: 'مثال: «اختبار GoTranscript»، «كلمة speaker». في التطبيق، أي كتلة نص أغلبها لاتيني بتتعرض LTR عشان تترتب صح.',
      examples: ['إزاي تعدّي اختبار GoTranscript ✓'],
      trap: 'تعريب الاسم (جوترانسكريبت) بيغيّر النص الأصلي.'
    },
    {
      id: 'speed',
      title: 'السرعة والدقة في التفريغ',
      keys: ['سرعه', 'دقه', 'wpm', 'بطيء', 'سريع'],
      summary: 'هدف البداية 40 كلمة/دقيقة بدقة 95% في العربي، و50 في الإنجليزي.',
      detail: 'لو دقتك عالية وسرعتك قليلة، زوّد السرعة شوية. لو السرعة عالية والدقة بتنزل، ارجع لمقاطع أقصر الأول. الإيقاف والتكرار بيقللوا السرعة الفعلية.',
      examples: ['دقة 97% + سرعة 28 → كبّر السرعة', 'دقة 78% → راجع أنواع الغلط في التقرير'],
      trap: 'السرعة من غير دقة مش بتفيد في الاختبار.'
    },
    {
      id: 'tashkeel',
      title: 'التشكيل (الحركات)',
      keys: ['تشكيل', 'حركات', 'فتحه', 'ضمه', 'كسره', 'شده', 'تنوين'],
      summary: 'التطبيق بيعرض النص المرجعي بالتشكيل الكامل عشان تشوف الحركات، ومش لازم تكتبها.',
      detail: 'التشكيل مش مطلوب في اختبار التفريغ، لكنه بيفرق في كلمات زي «مُحَافَظَة» و«الْأَقْصُر». في التطبيق التشكيل بيتحسب «معلومة» مش غلطة، فمتقلقش منه — ركّز على الحروف والترقيم.',
      examples: ['مُحَافَظَةُ الْأَقْصُرِ ← محافظة الأقصر ✓'],
      trap: 'الحركة الغلط في الكلمة بتغيّر النطق، فلو سمعت فتحة اكتب ألف: «قال» مش «قول».'
    },
    {
      id: 'missing-words',
      title: 'كلمة ناقصة',
      keys: ['ناقصه', 'نسيت', 'فوّت', 'كلمه ناقصه', 'missing'],
      summary: 'الكلمة الناقصة معناها إن ودنك عدّت كلمة من غير ما تنتبه — مش مشكلة إملاء.',
      detail: 'العلاج: استخدم زر «أ» و«ب» في المشغّل وسمّع الجملة مرتين أو تلاتة، واكتب اللي سمعته بالراحة. في التقرير، الكلمة الناقصة بتظهر بخط أحمر في «النص الصح».',
      examples: ['الصوت: «يضم المعرض أكثر من 40 ورشة» — كتبت: «يضم المعرض 40 ورشة» ← ناقصة «أكثر من»'],
      trap: 'لو فوّتت كلمة، متكملش وتنسى؛ ارجع للنقطة اللي قبلها وشغّل تاني.'
    },
    {
      id: 'extra-words',
      title: 'كلمة زيادة',
      keys: ['زياده', 'كلمه زياده', 'زودت', 'extra'],
      summary: 'الكلمة الزيادة كلمة كتبتها ومش موجودة في الصوت — غالبًا إكمال من عندك.',
      detail: 'أشهر سبب: إنك بتكتب المعنى بدل اللي اتقال، أو بتعيد كلمة سمعتها مرتين. لو المتحدث قال كلمة واحدة، اكتب واحدة.',
      examples: ['الصوت: «وصلنا الفجر» — كتبت: «وصلنا إحنا الفجر» ← «إحنا» زيادة'],
      trap: 'الزيادة بتنزّل دقة الكلمات أكتر من النقصان في التقييم، لأنها بتغيّر النص.'
    },
    {
      id: 'wrong-word',
      title: 'كلمة غلط (تشابه سمعي)',
      keys: ['كلمه غلط', 'تشابه', 'سمعت غلط', 'wrong'],
      summary: 'كلمتين قريبين في النطق: «قُل» و«كُل»، «سار» و«صار». الصح هو اللي يناسب المعنى.',
      detail: 'لو الكلمة مش واضحة، اسمع الجملة كاملة مش الكلمة لوحدها — المعنى بيحدد الحرف. ولو لسه مش واضح، اكتب [غير مسموع] بالتوقيت بدل التخمين.',
      examples: ['الصوت: «قال إن الهدف…» — كتبت: «كال إن الهدف» ✗'],
      trap: 'التخمين بيغيّر المعنى، والاختبار بيحاسب على الكلمة بالحرف.'
    },
    {
      id: 'spelling',
      title: 'الإملاء العام',
      keys: ['املاء', 'حروف', 'ترتيب الحروف', 'spelling'],
      summary: 'الحروف نفسها أو ترتيبها مختلف: «معرض» بدل «معروض»، أو حرف ناقص.',
      detail: 'اقرا الكلمة اللي كتبتها بصوت عالي وقارنها باللي سمعته. لو الفرق حرف واحد بس، غالبًا سمعت الحرف غلط — أعِد سماع الكلمة وحدها.',
      examples: ['الصوت: «معرضًا» — كتبت: «معروضًا» ✗'],
      trap: 'الكلمات اللي فيها حرف مش واضح (ض/ظ، س/ص) بتحتاج سماع تاني.'
    }
  ];

  var QUICK = [
    { t: 'إمتى أكتب ة ولا ه؟', rule: 'ta-marbuta' },
    { t: 'الفرق بين همزة القطع والوصل', rule: 'hamza-qat' },
    { t: 'على ولا علي؟', rule: 'alif-maqsura' },
    { t: 'إمتى أحط فاصلة؟', rule: 'comma' },
    { t: 'أكتب الأرقام إزاي؟', rule: 'numbers' },
    { t: 'إزاي أكتب اسم المتحدث؟', rule: 'colon-speaker' },
    { t: 'الكلام غير المسموع أعمل فيه إيه؟', rule: 'inaudible' },
    { t: 'إزاي أسرّع من غير ما الدقة تنزل؟', rule: 'speed' }
  ];

  /* ------------------------------------------------------------------ *
   * بحث
   * ------------------------------------------------------------------ */
  // كلمات وظيفية مش بتدل على قاعدة — استبعادها بيخلي النتايج أدق
  var STOP = {};
  ('من في على عن مع ولا او و اللي انا انت هو هي ما لا ان إن ازاي إزاي ايه إيه اعمل أعمل فيه بتاع يعني امتى إمتى هل يا كده برضه كمان لو عشان ازاى').split(' ')
    .forEach(function (w) { STOP[w] = 1; });

  function bare(w) { return String(w).replace(/^\u0627\u0644/, ''); }
  function flat(s) { return String(s).split(' ').map(bare).join(' '); }

  function search(query, limit) {
    var q = norm(query);
    var rq = rawNorm(query);
    if (!q && !rq) return [];
    var words = q.split(' ').filter(function (w) { return w.length > 1 && !STOP[w]; }).map(bare);
    var hays = RULES.map(function (r) {
      return flat(norm(r.title + ' ' + r.summary + ' ' + r.detail + ' ' + (r.keys || []).join(' ') + ' ' + (r.examples || []).join(' ')));
    });
    // كلمة موجودة في نص معظم القواعد مش بتدل على حاجة — وزنها بيقل كل ما تنتشر
    var dfs = {};
    words.forEach(function (w) {
      dfs[w] = hays.reduce(function (n, h) { return n + (h.indexOf(w) > -1 ? 1 : 0); }, 0);
    });
    var scored = RULES.map(function (r, i) {
      var hay = hays[i];
      var ntitle = flat(norm(r.title));
      var rhay = rawNorm(r.title + ' ' + (r.keys || []).join(' ') + ' ' + r.summary);
      var s = 0;
      if (q && ntitle.indexOf(flat(q)) > -1) s += 10;
      if (q && hay.indexOf(flat(q)) > -1) s += 6;
      if (rq && rhay.indexOf(rq) > -1) s += 9;
      var rtoks = rhay.split(' ');
      rq.split(' ').forEach(function (w) {
        if (!w || STOP[w]) return;
        if (w.length === 1) { if (rtoks.indexOf(w) > -1) s += 5; }
        else if (w.length > 1 && rtoks.indexOf(w) > -1) s += 3;
      });
      words.forEach(function (w) {
        var df = dfs[w] || 0;
        if (!df) return;
        if (df <= 2) s += 6; else if (df <= 5) s += 4; else if (df <= 9) s += 2;
        if (ntitle.indexOf(w) > -1) s += 6;
        (r.keys || []).forEach(function (k) { if (bare(norm(k)) === w) s += 4; });
      });
      return { rule: r, score: s };
    }).filter(function (x) { return x.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score; });
    var top = scored[0] ? scored[0].score : 0;
    var cap = top >= 9 ? 2 : 3;
    return scored.slice(0, Math.min(limit || 3, cap)).map(function (x) { return x.rule; });
  }



  function byId(id) {
    return RULES.filter(function (r) { return r.id === id; })[0] || null;
  }

  // ربط قواعد التقرير الذكي بقاموس المدرّب
  var REPORT_MAP = {
    hamza: 'hamza-qat',
    ta_marbuta: 'ta-marbuta',
    alif_maqsura: 'alif-maqsura',
    digits: 'numbers',
    diacritics: 'tashkeel',
    missing: 'missing-words',
    extra: 'extra-words',
    wrong_word: 'wrong-word',
    spelling: 'spelling',
    comma: 'comma',
    period: 'period',
    question: 'question',
    colon: 'colon-speaker'
  };

  function forReportRule(rule) {
    return byId(REPORT_MAP[rule] || '') || null;
  }

  /**
   * إجابة على سؤال: بيرجع قائمة قواعد مع أمثلة، ولو فيه كلمة من تمرين المستخدم
   * مطابقة للقاعدة بيحطها كمثال حقيقي.
   */
  function answer(query, context) {
    var hits = search(query, 3);
    var ctx = context || {};
    if (!hits.length) {
      return {
        text: 'مفيش قاعدة مطابقة لسؤالك. جرّب كلمة أقصر: «همزة»، «تاء»، «فاصلة»، «أرقام»، «ترقيم»، «متحدث».',
        rules: []
      };
    }
    return {
      text: hits.length > 1 ? 'لقيت ' + hits.length + ' قواعد قريبة من سؤالك:' : 'دي القاعدة اللي تخص سؤالك:',
      rules: hits.map(function (r) {
        var own = ownExample(r, ctx);
        return {
          id: r.id,
          title: r.title,
          summary: r.summary,
          detail: r.detail,
          examples: r.examples.slice(0, 2),
          ownExample: own,
          trap: r.trap
        };
      })
    };
  }

  // مثال من تمرين المستخدم نفسه لو فيه كلمة بتخص القاعدة
  var OWN_TEST = {
    'ta-marbuta': function (w) { return /\u0629$/.test(w); },
    'alif-maqsura': function (w) { return /\u0649$/.test(w); },
    'hamza-qat': function (w) { return /[\u0623\u0625\u0622]/.test(w); },
    'numbers': function (w) { return /[0-9\u0660-\u0669]/.test(w); }
  };
  function ownExample(rule, ctx) {
    var test = OWN_TEST[rule.id];
    if (!test) return '';
    var ref = String((ctx && ctx.reference) || '');
    var typed = String((ctx && ctx.typed) || '');
    if (!ref) return '';
    var words = ref.split(/\s+/).filter(Boolean);
    var word = null;
    for (var i = 0; i < words.length; i++) {
      var clean = words[i].replace(DIAC, '').replace(RX.edge, '');
      if (clean && test(clean)) { word = clean; break; }
    }
    if (!word) return '';
    var typedWords = String(typed || '').split(/\s+/)
      .map(function (w) { return w.replace(RX.edge, ''); })
      .filter(Boolean);
    var hit = typedWords.indexOf(word) > -1;
    return 'من تمرينك: «' + word + '»' + (typed ? (hit ? ' — كتبتها صح ✓' : ' — راجعها في النص اللي كتبته') : '');
  }

  function answerRule(ruleId, context) {
    var r = byId(ruleId);
    if (!r) return null;
    return {
      id: r.id, title: r.title, summary: r.summary, detail: r.detail,
      examples: r.examples.slice(0, 2), ownExample: ownExample(r, context || {}), trap: r.trap
    };
  }

  return {
    rules: RULES,
    quick: QUICK,
    search: search,
    byId: byId,
    forReportRule: forReportRule,
    answerRule: answerRule,
    answer: answer,
    version: '1.0.0'
  };
});
