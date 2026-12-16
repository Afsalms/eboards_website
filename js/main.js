/* e-boards site script */
(function () {
  'use strict';

  /* =========================================================
     1. CONTACT FORM ENDPOINT
     Paste the Google Apps Script "Web app" URL here after you
     deploy apps-script/Code.gs (see README.md, step 3).
     ========================================================= */
  var FORM_ENDPOINT = '';

  var WHATSAPP = 'https://wa.me/918086000307';
  var PHONE = '+91 80860 00307';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rupees = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  }
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024) setMenu(false); });

  /* ---------- 3D boards: add the six faces ---------- */
  $$('.board').forEach(function (b) {
    ['top', 'bot', 'front', 'back', 'right', 'left'].forEach(function (f) {
      var d = document.createElement('div'); d.className = 'f f-' + f; b.appendChild(d);
    });
  });

  /* ---------- hero stack: tilt with the pointer, lift on hover/tap ---------- */
  var stage = $('#heroStage'), tilt = $('#heroTilt');
  var heroBoards = $$('.board', stage);
  var base = [66, 44, 22, 0];
  function lift(on) {
    heroBoards.forEach(function (b, i) {
      b.style.setProperty('--y', (on ? 66 - i * 52 : base[i]) + 'px');
      b.style.setProperty('--r', (on ? (i % 2 ? -7 : 7) : 0) + 'deg');
    });
  }
  /* Drag / swipe to spin (touch and pen). Horizontal swipes spin the stack;
     vertical swipes still scroll the page (touch-action: pan-y in the CSS).
     A short tap calls onTap. Mouse keeps the hover tilt on the hero. */
  function spinnable(area, el, baseRx, baseRy, onTap) {
    var ry = baseRy, startX = 0, startY = 0, startRy = 0, lastX = 0, lastT = 0, vel = 0;
    var down = false, moved = false, spinRaf = null;
    function apply() { el.style.setProperty('--ry', ry.toFixed(1) + 'deg'); el.style.setProperty('--rx', baseRx + 'deg'); }
    function stopSpin() { if (spinRaf) { cancelAnimationFrame(spinRaf); spinRaf = null; } }
    area.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && area === stage) return;   // hero: mouse uses hover tilt
      stopSpin(); down = true; moved = false;
      startX = lastX = e.clientX; startY = e.clientY; startRy = ry; lastT = e.timeStamp; vel = 0;
      el.classList.add('dragging');
    });
    area.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { moved = true; try { area.setPointerCapture(e.pointerId); } catch (x) {} }
      if (!moved) return;
      ry = startRy + dx * 0.6;
      var dt = Math.max(1, e.timeStamp - lastT); vel = (e.clientX - lastX) * 0.6 / dt; lastX = e.clientX; lastT = e.timeStamp;
      apply();
    });
    function end(e) {
      if (!down) return; down = false; el.classList.remove('dragging');
      if (!moved) { if (e.type === 'pointerup' && onTap) onTap(); return; }
      if (reduceMotion) return;
      var last = performance.now();
      (function coast(now) {
        var dt = Math.min(32, now - last); last = now;
        ry += vel * dt; vel *= Math.pow(0.94, dt / 16);
        apply();
        if (Math.abs(vel) > 0.005) spinRaf = requestAnimationFrame(coast); else spinRaf = null;
      })(last);
    }
    area.addEventListener('pointerup', end);
    area.addEventListener('pointercancel', end);
  }

  if (stage) {
    var raf = null, lifted = false;
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = stage.getBoundingClientRect();
      var mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        tilt.style.setProperty('--rx', (-22 - my * 18).toFixed(1) + 'deg');
        tilt.style.setProperty('--ry', (-34 + mx * 40).toFixed(1) + 'deg');
      });
    });
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') lift(true); });
    stage.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      tilt.style.removeProperty('--rx'); tilt.style.removeProperty('--ry'); lift(false);
    });
    stage.addEventListener('click', function (e) { if (e.pointerType === 'mouse' || e.detail && !('ontouchstart' in window)) { lifted = !lifted; lift(lifted); } });
    spinnable(stage, tilt, -22, -34, function () { lifted = !lifted; lift(lifted); });
  }
  var pVisual = $('.product-visual'), pTilt = $('.p-tilt');
  if (pVisual && pTilt) spinnable(pVisual, pTilt, -28, -36, null);

  /* ---------- product variants ---------- */
  var variants = [
    { mm: '12 mm', kg: '25 kg', tag: 'Standard', t: 12, w: 25, feats: ['ISI 4990 BWP grade', '15+ repetitions', 'High load bearing', 'Termite resistant'] },
    { mm: '18 mm', kg: '30 kg', tag: 'Popular', t: 18, w: 30, feats: ['ISI 4990 BWP grade', '15+ repetitions', 'High load bearing', 'Termite resistant'] },
    { mm: '18 mm', kg: '34 kg', tag: 'Heavy', t: 18, w: 34, feats: ['ISI 4990 BWP grade', '15+ repetitions', 'Water resistant', 'Termite resistant'] },
    { mm: '18 mm', kg: '45 kg', tag: 'Premium', t: 18, w: 45, feats: ['ISI 4990 BWP grade', '15+ repetitions', 'Water resistant', 'Termite resistant'] }
  ];
  var variantSelect = $('#f-variant');
  function pickVariant(i) {
    var v = variants[i];
    $$('.variant').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === i)); });
    $('#pGhost').textContent = v.mm;
    $('#pMm').textContent = v.mm;
    $('#pTag').textContent = v.tag + ' grade';
    $('#pKg').textContent = v.kg;
    $('#pBar').style.width = Math.round(v.w / 45 * 100) + '%';
    $('#pScale').textContent = 'Shown to scale: ' + v.mm;
    $('#pCta').textContent = 'Get price for ' + v.mm + ' ' + v.kg;
    $('#pFeats').innerHTML = v.feats.map(function (f) { return '<li>' + f + '</li>'; }).join('');
    $('#pBoard').style.setProperty('--t', Math.round(v.t * 2 + (v.w - 25) * 0.6) + 'px');
    if (variantSelect) variantSelect.selectedIndex = i + 1;
  }
  $$('.variant').forEach(function (b) { b.addEventListener('click', function () { pickVariant(+b.dataset.i); }); });
  $$('[data-v]').forEach(function (a) { a.addEventListener('click', function () { pickVariant(+a.dataset.v); }); });
  $('#pCta').addEventListener('click', function () { setTopic('Bulk order'); });

  /* ---------- cost per pour calculator ---------- */
  var op = $('#op'), ou = $('#ou'), ep = $('#ep'), eu = $('#eu');
  function calc() {
    var o = +op.value / Math.max(1, +ou.value), e = +ep.value / Math.max(1, +eu.value), mx = Math.max(o, e);
    $('#opOut').textContent = rupees(+op.value); $('#ouOut').textContent = ou.value;
    $('#epOut').textContent = rupees(+ep.value); $('#euOut').textContent = eu.value;
    $('#oCpp').textContent = rupees(o); $('#eCpp').textContent = rupees(e);
    $('#oBar').style.width = Math.round(o / mx * 100) + '%';
    $('#eBar').style.width = Math.round(e / mx * 100) + '%';
    var save = Math.round((1 - e / o) * 100);
    $('#vPct').textContent = Math.abs(save) + '%';
    $('#vLabel').textContent = save >= 0 ? 'You save per pour' : 'Costs more per pour';
    $('#vLine').textContent = save >= 0 ? 'Over 100 pours, that is ' + rupees((o - e) * 100) + ' back in your pocket.' : 'Try the reuse count you actually get on site.';
  }
  [op, ou, ep, eu].forEach(function (el) { el.addEventListener('input', calc); });
  calc();

  /* ---------- journey timeline ---------- */
  var journey = [
    { year: '2009', title: 'National Plywood Industries', text: 'The journey began as National Plywood Industries, with a vision to manufacture quality plywood products.' },
    { year: '2016', title: 'Usmaniya Wood Products', text: 'Expanded operations with Usmaniya Wood Products to serve a growing market with better reach and capabilities.' },
    { year: '2022', title: 'e-boards launched', text: 'Launched our own brand, e-boards: a premium engineered wood panel brand for construction and infrastructure.' },
    { year: '2026', title: 'Registered brand', text: 'e-boards is a registered trademark brand under National Plywood Industries, ensuring trust, quality and authenticity.' }
  ];
  function pickYear(i) {
    $$('.tl-step').forEach(function (b) {
      var k = +b.dataset.i;
      b.setAttribute('aria-pressed', String(k === i));
      b.classList.toggle('done', k <= i);
    });
    $('#tlFill').style.width = Math.round((i + 0.5) / 4 * 100) + '%';
    $('#tlYear').textContent = journey[i].year;
    $('#tlTitle').textContent = journey[i].title;
    $('#tlText').textContent = journey[i].text;
  }
  $$('.tl-step').forEach(function (b) { b.addEventListener('click', function () { pickYear(+b.dataset.i); }); });
  pickYear(0);

  /* ---------- video: load YouTube only when asked ---------- */
  var videoBtn = $('#videoBtn');
  if (videoBtn) videoBtn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/8tzL8Pn9sHM?autoplay=1&rel=0&playsinline=1';
    f.title = 'Usmaniya Group corporate film';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    $('#video').innerHTML = ''; $('#video').appendChild(f);
  });

  /* ---------- enquiry form → Google Sheet ---------- */
  var form = $('#enquiry'), F = form ? form.elements : null, errorBox = $('#formError'), done = $('#formDone'), submitBtn = $('#submitBtn');
  function setTopic(t) {
    var r = $('input[name="enquiry_type"][value="' + t + '"]', form);
    if (r) r.checked = true;
  }
  $$('[data-topic]').forEach(function (a) { a.addEventListener('click', function () { setTopic(a.dataset.topic); }); });

  function showError(html) { errorBox.innerHTML = html; errorBox.hidden = false; }
  function fallbackMsg(lead) {
    return lead + ' Please call <a href="tel:+918086000307">' + PHONE + '</a> or <a href="' + WHATSAPP + '" target="_blank" rel="noopener">message us on WhatsApp</a>.';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;
    var name = F.name.value.trim(), phone = F.phone.value.trim(), email = F.email.value.trim();
    var bad = [];
    F.name.setAttribute('aria-invalid', String(!name)); if (!name) bad.push('your name');
    var phoneOk = /^[0-9+\-\s()]{8,20}$/.test(phone) && phone.replace(/\D/g, '').length >= 8;
    F.phone.setAttribute('aria-invalid', String(!phoneOk)); if (!phoneOk) bad.push('a valid phone number');
    var emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    F.email.setAttribute('aria-invalid', String(!emailOk)); if (!emailOk) bad.push('a valid email (or leave it empty)');
    if (bad.length) { showError('Please enter ' + bad.join(', ') + '.'); return; }

    if (F.website.value) { form.hidden = true; done.hidden = false; return; } // bot

    if (!FORM_ENDPOINT) { showError(fallbackMsg('The online form is not connected yet.')); return; }

    var data = new URLSearchParams();
    ['enquiry_type', 'name', 'phone', 'email', 'city', 'variant', 'message'].forEach(function (k) {
      var v = k === 'enquiry_type' ? ($('input[name="enquiry_type"]:checked', form) || {}).value : F[k].value;
      data.append(k, (v || '').trim());
    });
    data.append('page', location.href);
    data.append('user_agent', navigator.userAgent.slice(0, 200));

    submitBtn.disabled = true; submitBtn.textContent = 'Sending…';
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);

    // Apps Script does not send CORS headers, so the browser cannot read its
    // reply. "no-cors" still delivers the row; a network failure still throws.
    fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data, signal: ctrl ? ctrl.signal : undefined })
      .then(function () {
        form.reset(); setTopic('Bulk order');
        form.hidden = true; done.hidden = false; done.focus();
        if (window.dataLayer) window.dataLayer.push({ event: 'enquiry_submit', enquiry_type: data.get('enquiry_type') });
      })
      .catch(function () { showError(fallbackMsg('Sorry, your enquiry could not be sent. Check your connection and try again.')); })
      .finally(function () { clearTimeout(timer); submitBtn.disabled = false; submitBtn.textContent = 'Send enquiry'; });
  });
  $('#againBtn').addEventListener('click', function () { done.hidden = true; form.hidden = false; F.name.focus(); });

  /* ---------- misc ---------- */
  $('#year').textContent = new Date().getFullYear();
  if (reduceMotion) lift(false);
})();
