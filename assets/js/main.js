/* AD TEAM – minimal vanilla JS (no dependencies) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── Header: solid background after scrolling ─────────── */
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 40); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Mobile menu ──────────────────────────────────────── */
  var menuBtn = $('.menu-btn');
  var menu = $('#mobile-menu');
  var setMenu = function (open) {
    menu.classList.toggle('hidden', !open);
    header.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Zapri meni' : 'Odpri meni');
    $('.icon-open', menuBtn).classList.toggle('hidden', open);
    $('.icon-close', menuBtn).classList.toggle('hidden', !open);
  };
  menuBtn.addEventListener('click', function () { setMenu(menu.classList.contains('hidden')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setMenu(false); menuBtn.focus(); } });

  /* ── Scroll reveal ────────────────────────────────────── */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── Service links pre-select the form dropdown ───────── */
  var select = $('#f-storitev');
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () { if (select) select.value = a.getAttribute('data-service'); });
  });

  /* ── FAQ: only one open at a time ─────────────────────── */
  var faqs = $$('.faq-item');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* ── Lightbox ─────────────────────────────────────────── */
  var lb = $('#lightbox');
  var items = $$('[data-lightbox]');
  var idx = 0;
  var show = function (i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    var img = $('[data-lb-img]', lb);
    img.src = it.getAttribute('data-full');
    img.alt = (it.querySelector('img') || {}).alt || '';
    $('[data-lb-caption]', lb).textContent = it.getAttribute('data-caption') || '';
  };
  if (lb && items.length && typeof lb.showModal === 'function') {
    items.forEach(function (it, i) { it.addEventListener('click', function () { show(i); lb.showModal(); }); });
    $('[data-lb-close]', lb).addEventListener('click', function () { lb.close(); });
    $('[data-lb-prev]', lb).addEventListener('click', function () { show(idx - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { show(idx + 1); });
    var single = items.length < 2;
    $('[data-lb-prev]', lb).hidden = single; $('[data-lb-next]', lb).hidden = single;
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lb.firstElementChild) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ── Before / after slider ────────────────────────────── */
  $$('[data-ba]').forEach(function (ba) {
    var range = $('input[type=range]', ba);
    var set = function () { ba.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set); set();
  });

  /* ── Map: load iframe only on request ─────────────────── */
  var mapBtn = $('[data-map-load]');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var wrap = $('[data-map]');
    var f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=Polje,%20Ljubljana&z=13&output=embed';
    f.title = 'Zemljevid: Ljubljana – Polje';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.className = 'absolute inset-0 h-full w-full border-0';
    wrap.innerHTML = '';
    wrap.appendChild(f);
  });

  /* ── Quote form: Formspree, with mailto fallback ──────── */
  var form = $('#quote-form');
  var status = $('#form-status');
  var fileInput = $('#f-foto');
  var fileLabel = $('#f-foto-label');
  var MAX_BYTES = 10 * 1024 * 1024;
  var EMAIL = 'info.adteam4@gmail.com';

  var say = function (msg, ok) {
    status.className = 'mt-5 rounded-xl p-4 text-[0.95rem] ' + (ok ? 'bg-sage-100 text-graphite' : 'bg-terracotta-100 text-graphite');
    status.innerHTML = msg;
  };

  if (fileInput) fileInput.addEventListener('change', function () {
    var files = Array.prototype.slice.call(fileInput.files || []);
    var total = files.reduce(function (s, f) { return s + f.size; }, 0);
    if (total > MAX_BYTES) {
      fileInput.value = '';
      fileLabel.textContent = 'Dodajte fotografije prostora';
      say('Izbrane fotografije so skupaj večje od 10 MB. Izberite manj fotografij ali manjše datoteke.', false);
      return;
    }
    fileLabel.textContent = files.length ? (files.length === 1 ? files[0].name : files.length + ' izbranih fotografij') : 'Dodajte fotografije prostora';
  });

  var mailtoFallback = function (data) {
    var body = [
      'Ime: ' + data.get('ime'),
      'Telefon: ' + data.get('telefon'),
      'E-pošta: ' + (data.get('email') || '-'),
      'Storitev: ' + data.get('storitev'),
      'Lokacija: ' + (data.get('lokacija') || '-'),
      '',
      'Opis dela:',
      data.get('opis'),
      '',
      '(Fotografije lahko priložite temu sporočilu.)'
    ].join('\n');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Povpraševanje s spletne strani') + '&body=' + encodeURIComponent(body);
    say('Odprl se je vaš e-poštni program s pripravljenim sporočilom – samo ga še pošljite. Če se ni odprl, nam pišite na <a class="font-semibold underline" href="mailto:' + EMAIL + '">' + EMAIL + '</a> ali pokličite <a class="font-semibold underline" href="tel:+38668620989">068 620 989</a>.', true);
  };

  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    // validation
    var firstInvalid = null;
    $$('[required]', form).forEach(function (el) {
      var bad = !el.value.trim() || (el.type === 'email' && el.value && !el.checkValidity());
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      el.classList.toggle('!border-terracotta-700', bad);
      if (bad && !firstInvalid) firstInvalid = el;
    });
    var email = $('#f-email');
    if (email.value && !email.checkValidity()) { firstInvalid = firstInvalid || email; email.classList.add('!border-terracotta-700'); }
    if (firstInvalid) {
      say('Prosimo, izpolnite označena polja (ime, telefon, storitev in opis dela).', false);
      firstInvalid.focus();
      return;
    }

    var data = new FormData(form);
    if (form.action.indexOf('FORM_ENDPOINT') !== -1) { mailtoFallback(data); return; }

    var btn = $('button[type=submit]', form);
    btn.disabled = true; btn.classList.add('opacity-70');
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        fileLabel.textContent = 'Dodajte fotografije prostora';
        say('<strong>Hvala za povpraševanje!</strong> Prejeli smo ga in se vam oglasimo v najkrajšem možnem času.', true);
      })
      .catch(function () { mailtoFallback(data); })
      .then(function () { btn.disabled = false; btn.classList.remove('opacity-70'); });
  });

  /* ── Footer year ──────────────────────────────────────── */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
