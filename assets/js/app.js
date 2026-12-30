(function () {
  var C = window.PRINKA || {};
  document.documentElement.classList.add('js');

  /* ---------- analytics (optional: set ga4Id / metaPixelId in config.js) ---------- */
  var GA = C.ga4Id || '';
  var PIX = C.metaPixelId || '';
  if (GA) {
    var gs = document.createElement('script');
    gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA);
  }
  if (PIX) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIX);
    window.fbq('track', 'PageView');
  }
  function track(name, params) {
    if (GA && window.gtag) window.gtag('event', name, params || {});
    if (PIX && window.fbq) {
      var map = { view_item: 'ViewContent', begin_checkout: 'InitiateCheckout', generate_lead: 'Lead' };
      window.fbq('track', map[name] || name, params || {});
    }
  }

  if (!document.getElementById('order-form')) {
    track('view_item', { item_name: 'PRINKA Pocket', value: 199, currency: 'ILS' });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- seven light modes explorer ---------- */
  var stage = document.querySelector('.orb-stage');
  var orb = document.getElementById('orb');
  if (orb && stage) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
    function selectMode(btn) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      stage.style.setProperty('--orb-color', btn.dataset.color);
      stage.style.setProperty('--orb-edge', btn.dataset.edge);
      stage.style.setProperty('--orb-glow', btn.dataset.glow);
      var cap = document.getElementById('orb-caption');
      var spans = btn.querySelectorAll('span');
      var label = spans.length ? spans[spans.length - 1] : null;
      if (cap && label) cap.textContent = label.textContent;
    }
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectMode(btn);
        if (btn.scrollIntoView) {
          try { btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {}
        }
      });
    });
    var initial = buttons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || buttons[0];
    if (initial) selectMode(initial);
  }

  /* ---------- product gallery ---------- */
  var gmain = document.getElementById('gallery-main');
  if (gmain) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.thumb'));
    function showThumb(t) {
      if (!t) return;
      gmain.src = t.dataset.src;
      gmain.alt = t.getAttribute('data-alt') || '';
      thumbs.forEach(function (x) { x.setAttribute('aria-current', x === t ? 'true' : 'false'); });
    }
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { showThumb(t); });
    });
    /* swipe on the main image (mobile) */
    var swipeBox = gmain.parentNode;
    if (swipeBox && swipeBox.addEventListener) {
      var sx = null, sy = null;
      swipeBox.addEventListener('touchstart', function (e) {
        var t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      }, { passive: true });
      swipeBox.addEventListener('touchend', function (e) {
        if (sx === null) return;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        sx = null;
        if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
        var cur = 0;
        thumbs.forEach(function (x, i) { if (x.getAttribute('aria-current') === 'true') cur = i; });
        var next = dx < 0 ? cur + 1 : cur - 1;
        if (next < 0) next = thumbs.length - 1;
        if (next >= thumbs.length) next = 0;
        showThumb(thumbs[next]);
      }, { passive: true });
    }
  }

  /* ---------- mobile order bar: only after the hero CTA scrolls away ---------- */
  var mbar = document.querySelector('.mobile-bar');
  var heroCtas = document.querySelector('.hero-ctas');
  if (mbar && heroCtas && 'IntersectionObserver' in window) {
    var barIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var past = !e.isIntersecting && e.boundingClientRect.top < 0;
        mbar.classList.toggle('show', past);
      });
    }, { threshold: 0 });
    barIO.observe(heroCtas);
  } else if (mbar) {
    mbar.classList.add('show');
  }

  /* ---------- color quiz ---------- */
  var quizOpts = Array.prototype.slice.call(document.querySelectorAll('.quiz-opt'));
  if (quizOpts.length) {
    var qres = document.getElementById('quiz-result');
    quizOpts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        quizOpts.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        var dot = document.getElementById('qz-dot');
        var nm = document.getElementById('qz-name');
        var rs = document.getElementById('qz-reason');
        if (dot) dot.style.setProperty('--dot', btn.dataset.dot);
        if (nm) nm.textContent = btn.dataset.name;
        if (rs) rs.textContent = btn.dataset.reason;
        if (qres) qres.classList.add('show');
      });
    });
  }

  /* ---------- footer contact (config driven) ---------- */
  document.querySelectorAll('[data-contact]').forEach(function (el) {
    var kind = el.getAttribute('data-contact');
    if (kind === 'whatsapp' && C.whatsapp) {
      el.href = 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, '');
      el.textContent = 'וואטסאפ';
      el.hidden = false;
    } else if (kind === 'email' && C.email) {
      el.href = 'mailto:' + C.email;
      el.textContent = C.email;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  /* ---------- order page ---------- */
  var form = document.getElementById('order-form');
  if (!form) return;

  var plans = C.plans || {};
  var money = function (n) { return '₪' + Number(n).toLocaleString('en-US'); };
  var params = new URLSearchParams(location.search);
  var wanted = params.get('plan');
  if (wanted && plans[wanted]) {
    var radio = form.querySelector('input[name="plan"][value="' + wanted + '"]');
    if (radio) radio.checked = true;
  }

  var sumPlan = document.getElementById('sum-plan');
  var sumUnits = document.getElementById('sum-units');
  var sumShip = document.getElementById('sum-ship');
  var sumTotal = document.getElementById('sum-total');

  function currentPlanKey() {
    var checked = form.querySelector('input[name="plan"]:checked');
    return checked ? checked.value : 'single';
  }

  var sumSave = document.getElementById('sum-save');

  function renderSummary() {
    var plan = plans[currentPlanKey()] || plans.single;
    if (!plan) return;
    if (sumPlan) sumPlan.textContent = plan.name;
    if (sumUnits) sumUnits.textContent = String(plan.units);
    if (sumShip) sumShip.textContent = C.shipping ? money(C.shipping) : (C.shippingLabel || '');
    if (sumTotal) sumTotal.textContent = money(plan.price + (C.shipping || 0));
    if (sumSave) {
      var diff = plan.compare && plan.compare > plan.price ? plan.compare - plan.price : 0;
      sumSave.textContent = diff ? money(diff) : '';
      var saveRow = sumSave.closest('.sum-row');
      if (saveRow) saveRow.hidden = !diff;
    }
  }

  var deliveryNote = document.getElementById('delivery-note');
  if (deliveryNote) {
    var d = new Date();
    var added = 0;
    while (added < 5) { d.setDate(d.getDate() + 1); var wd = d.getDay(); if (wd !== 5 && wd !== 6) added++; }
    var fmt = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long' });
    deliveryNote.textContent = 'אספקה משוערת עד ' + fmt.format(d) + ', 3 עד 7 ימי עסקים.';
  }

  form.querySelectorAll('input[name="plan"]').forEach(function (r) {
    r.addEventListener('change', renderSummary);
  });
  renderSummary();
  track('begin_checkout', { item_name: 'PRINKA Pocket', value: (plans.single || {}).price || 199, currency: 'ILS' });

  function digits(v) { return String(v || '').replace(/\D/g, ''); }

  function validPhone(v) {
    var d = digits(v);
    if (/^0\d{8,9}$/.test(d)) return true;
    if (/^972\d{8,9}$/.test(d)) return true;
    return false;
  }

  function setError(name, msg) {
    var wrap = form.querySelector('[data-field="' + name + '"]');
    if (!wrap) return;
    wrap.classList.toggle('invalid', !!msg);
    var err = wrap.querySelector('.err');
    if (err) err.textContent = msg || '';
    var input = wrap.querySelector('input,textarea');
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validate() {
    var ok = true;
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };

    if (get('fullname').length < 2) { setError('fullname', 'נא להזין שם מלא'); ok = false; } else setError('fullname', '');

    if (!validPhone(get('phone'))) { setError('phone', 'נא להזין מספר טלפון ישראלי תקין'); ok = false; } else setError('phone', '');

    var email = get('email');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError('email', 'כתובת הדוא״ל אינה תקינה'); ok = false; } else setError('email', '');

    if (get('city').length < 2) { setError('city', 'נא להזין עיר או יישוב'); ok = false; } else setError('city', '');

    if (get('street').length < 3) { setError('street', 'נא להזין רחוב ומספר בית'); ok = false; } else setError('street', '');

    if (get('zip') && !/^\d{5,7}$/.test(digits(get('zip')))) { setError('zip', 'מיקוד צריך להכיל 5 עד 7 ספרות'); ok = false; } else setError('zip', '');

    var consent = form.elements['consent'];
    if (consent && !consent.checked) { setError('consent', 'צריך לאשר את התקנון כדי להשלים הזמנה'); ok = false; } else setError('consent', '');

    if (!ok) {
      var firstBad = form.querySelector('.invalid input, .invalid textarea');
      if (firstBad) firstBad.focus();
    }
    return ok;
  }

  function orderNumber() {
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    var rand = String(Math.floor(1000 + Math.random() * 9000));
    return 'PR-' + stamp + '-' + rand;
  }

  function buildOrder(key) {
    var plan = plans[key] || plans.single;
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    return {
      id: orderNumber(),
      createdAt: new Date().toISOString(),
      plan: key,
      planName: plan.name,
      units: plan.units,
      price: plan.price,
      shipping: C.shipping || 0,
      total: plan.price + (C.shipping || 0),
      customer: {
        fullname: get('fullname'),
        phone: get('phone'),
        email: get('email'),
        city: get('city'),
        street: get('street'),
        zip: get('zip'),
        notes: get('notes')
      }
    };
  }

  function saveLocal(order) {
    try {
      var key = 'lumora_orders';
      var list = JSON.parse(localStorage.getItem(key) || '[]');
      list.push(order);
      localStorage.setItem(key, JSON.stringify(list.slice(-25)));
    } catch (e) { /* storage unavailable */ }
  }

  function showDone(order) {
    var done = document.getElementById('order-done');
    var grid = document.getElementById('order-main');
    if (grid) grid.hidden = true;
    if (!done) return;
    done.classList.add('show');
    var idEl = document.getElementById('done-id');
    if (idEl) idEl.textContent = order.id;
    var totalEl = document.getElementById('done-total');
    if (totalEl) {
      totalEl.textContent = order.planName + ' · ' + money(order.total);
      totalEl.dir = 'rtl';
    }
    var wa = document.getElementById('done-wa');
    if (wa) {
      if (C.whatsapp) {
        var lines = [
          'הזמנה חדשה ' + order.id,
          order.planName + ' — ' + money(order.total),
          'שם: ' + order.customer.fullname,
          'טלפון: ' + order.customer.phone,
          'כתובת: ' + order.customer.street + ', ' + order.customer.city
        ];
        wa.href = 'https://wa.me/' + digits(C.whatsapp) + '?text=' + encodeURIComponent(lines.join('\n'));
        wa.hidden = false;
      } else {
        wa.hidden = true;
      }
    }
    if (done.scrollIntoView) done.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!validate()) return;
    var order = buildOrder(currentPlanKey());
    saveLocal(order);

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'שולח...'; }

    var finish = function () {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'אישור הזמנה'; }
      track('generate_lead', { value: order.total, currency: 'ILS' });
      showDone(order);
    };

    if (C.orderEndpoint) {
      fetch(C.orderEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      }).then(finish).catch(finish);
      return;
    }

    if (C.paymentUrl) {
      var sep = C.paymentUrl.indexOf('?') > -1 ? '&' : '?';
      var base = C.paymentUrl.replace(/\/$/, '');
      location.href = base + sep + 'ref=' + encodeURIComponent(order.id);
      return;
    }

    setTimeout(finish, 300);
  });
})();
