/* Get Offer: instant renovation estimate (English + Arabic).
   Prices and package contents are the company's existing ones from the v4.0 site. */
(function () {
  var AR = document.documentElement.lang === 'ar';

  // AED per square foot, plus an amount per bathroom
  var PRICES = {
    apartment: { basic: 15, standard: 28, premium: 55 },
    villa:     { basic: 18, standard: 33, premium: 65 },
    office:    { standard: 33, premium: 65 }
  };
  var PER_BATHROOM = { basic: 3500, standard: 7000, premium: 7000 };

  var T = AR ? {
    types: { apartment: 'شقة', villa: 'فيلا', office: 'مكتب' },
    levels: { basic: 'أساسي', standard: 'قياسي', premium: 'متميز' },
    levelNotes: { basic: 'تجهيز للسكن أو الإخلاء', standard: 'تجديد محدود', premium: 'تجديد كامل' },
    officePremium: 'تجديد كامل للمكتب',
    empty: 'اختر نوع العقار والمستوى، وأدخل المساحة لترى التقدير.',
    missing: 'يرجى إدخال المساحة وعدد الحمامات.',
    estimate: 'التقدير المبدئي',
    currency: 'درهم',
    included: 'ما يشمله',
    wa: 'مرحباً بست هوم بلس، أود الحصول على عرض سعر:',
    waArea: 'المساحة', waBath: 'الحمامات', waEst: 'التقدير', sqft: 'قدم²',
    locale: 'ar-AE'
  } : {
    types: { apartment: 'Apartment', villa: 'Villa', office: 'Office' },
    levels: { basic: 'Basic', standard: 'Standard', premium: 'Premium' },
    levelNotes: { basic: 'Move in / move out', standard: 'Limited renovation', premium: 'Full renovation' },
    officePremium: 'Full office refit',
    empty: 'Choose a property type and level, and enter the area to see your estimate.',
    missing: 'Please enter the area and the number of bathrooms.',
    estimate: 'Estimated cost',
    currency: 'AED',
    included: "What's included",
    wa: 'Hello Best Home Plus, I would like a quotation:',
    waArea: 'Area', waBath: 'Bathrooms', waEst: 'Estimate', sqft: 'sq ft',
    locale: 'en-AE'
  };

  var I = AR ? {
    lights: 'الإضاءة', sockets: 'المقابس الكهربائية', silicon: 'السليكون والحشو', ac: 'صيانة التكييف', paint: 'أعمال الدهان',
    bathFull: 'استبدال الحمام بالكامل (البلاط، الأدوات الصحية، تحويل حوض الاستحمام إلى دش)',
    kitchenRepair: 'إصلاح خزائن المطبخ', doorRepair: 'إصلاح الأبواب وتلميعها',
    kitchenReplace: 'استبدال المطبخ (البلاط، الخزائن المغلفة وسطح العمل)',
    aptTiles: 'استبدال بلاط الشقة بالكامل', villaTiles: 'استبدال بلاط الفيلا بالكامل', doorPaint: 'دهان الأبواب',
    officeBath: 'إصلاح الحمامات (الأدوات الصحية)', pantryRepair: 'إصلاح خزائن المطبخ الصغير (البانتري)', furniture: 'استبدال الأثاث',
    partition: 'استبدال القواطع', ceiling: 'استبدال السقف', flooring: 'استبدال الأرضيات', bathReplace: 'استبدال الحمامات بالكامل', pantryReplace: 'استبدال خزائن البانتري'
  } : {
    lights: 'Lights', sockets: 'Sockets', silicon: 'Silicone and grouting', ac: 'AC service', paint: 'Paint works',
    bathFull: 'Full bathroom replacement (tiles, sanitary ware, bathtub to shower)',
    kitchenRepair: 'Kitchen cabinet repair', doorRepair: 'Door repair and touch-up',
    kitchenReplace: 'Kitchen replacement (tiles, laminated cabinets and counter)',
    aptTiles: 'Full apartment tile replacement', villaTiles: 'Full villa tile replacement', doorPaint: 'Door painting',
    officeBath: 'Full bathroom repair (sanitary ware)', pantryRepair: 'Pantry cabinet repair', furniture: 'Furniture replacement',
    partition: 'Partition replacement', ceiling: 'Ceiling replacement', flooring: 'Flooring replacement', bathReplace: 'Full bathroom replacement', pantryReplace: 'Pantry cabinet replacement'
  };

  var PACKAGES = {
    apartment: {
      basic: ['lights', 'sockets', 'silicon', 'ac', 'paint'],
      standard: ['lights', 'sockets', 'silicon', 'bathFull', 'kitchenRepair', 'doorRepair', 'ac', 'paint'],
      premium: ['lights', 'sockets', 'bathFull', 'kitchenReplace', 'aptTiles', 'doorPaint', 'ac', 'paint']
    },
    villa: {
      basic: ['lights', 'sockets', 'silicon', 'ac', 'paint'],
      standard: ['lights', 'sockets', 'silicon', 'bathFull', 'kitchenRepair', 'doorRepair', 'ac', 'paint'],
      premium: ['lights', 'sockets', 'bathFull', 'kitchenReplace', 'villaTiles', 'doorPaint', 'ac', 'paint']
    },
    office: {
      standard: ['lights', 'sockets', 'silicon', 'officeBath', 'pantryRepair', 'furniture', 'ac', 'paint'],
      premium: ['lights', 'sockets', 'partition', 'ceiling', 'flooring', 'furniture', 'bathReplace', 'pantryReplace', 'ac', 'paint']
    }
  };

  var form = document.getElementById('offer-form');
  if (!form) return;
  var levelsBox = document.getElementById('levels');
  var amount = document.getElementById('estimate-amount');
  var hint = document.getElementById('estimate-hint');
  var list = document.getElementById('included-list');
  var includedBox = document.getElementById('included');
  var waBtn = document.getElementById('send-wa');

  function val(name) { var el = form.querySelector('[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function num(id) { return Math.max(0, parseInt(document.getElementById(id).value, 10) || 0); }

  function renderLevels() {
    var type = val('type') || 'apartment';
    var current = val('level');
    var levels = Object.keys(PRICES[type]);
    levelsBox.innerHTML = levels.map(function (l) {
      var note = (type === 'office' && l === 'premium') ? T.officePremium : T.levelNotes[l];
      return '<label class="choice"><input type="radio" name="level" value="' + l + '"' + (l === current ? ' checked' : '') + '>' +
        '<span><strong>' + T.levels[l] + '</strong><small>' + note + '</small></span></label>';
    }).join('');
  }

  function update() {
    var type = val('type'), level = val('level');
    var area = num('area'), baths = num('bathrooms');
    var price = type && level && PRICES[type][level];
    if (!price) {
      amount.textContent = '—'; hint.textContent = T.empty; includedBox.hidden = true; waBtn.hidden = true; return;
    }
    list.innerHTML = PACKAGES[type][level].map(function (k) { return '<li>' + I[k] + '</li>'; }).join('');
    includedBox.hidden = false;
    if (!area) {
      amount.textContent = '—'; hint.textContent = T.missing; waBtn.hidden = true; return;
    }
    var total = area * price + baths * PER_BATHROOM[level];
    var shown = total.toLocaleString(T.locale);
    amount.innerHTML = AR ? shown + ' <small>' + T.currency + '</small>' : '<small>' + T.currency + '</small> ' + shown;
    hint.textContent = '';
    var msg = T.wa + '\n' + T.types[type] + ' · ' + T.levels[level] + ' (' + T.levelNotes[level] + ')\n' +
      T.waArea + ': ' + area.toLocaleString(T.locale) + ' ' + T.sqft + '\n' + T.waBath + ': ' + baths + '\n' +
      T.waEst + ': ' + T.currency + ' ' + shown;
    waBtn.href = 'https://wa.me/971566616168?text=' + encodeURIComponent(msg);
    waBtn.hidden = false;
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'type') renderLevels();
    update();
  });
  form.addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); update(); });

  // Bathroom stepper buttons
  form.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var input = document.getElementById('bathrooms');
      input.value = Math.max(0, (parseInt(input.value, 10) || 0) + (+b.getAttribute('data-step')));
      update();
    });
  });

  renderLevels();
  update();
})();
