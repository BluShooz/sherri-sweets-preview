/* SHERRI SWEETS — main.js
   Page-level wiring: header scroll state, mobile menu, scroll-spy, inquiry + newsletter demo forms,
   hero sync, chat launcher. */
(function () {
  'use strict';

  const SS = window.SS; const { $, $$, esc } = SS;

  /* ---------- Header scroll state ---------- */
  const header = $('#siteHeader');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuToggle = $('#menuToggle'), mobileMenu = $('#mobileMenu');
  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      mobileMenu.hidden = false;
      mobileMenu.style.animation = 'none'; void mobileMenu.offsetWidth; mobileMenu.style.animation = '';
    } else {
      mobileMenu.hidden = true;
    }
  }
  function closeMobileMenu() { if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') setMobileMenu(false); }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));
    mobileMenu.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t && t.closest('a, button')) closeMobileMenu();
    });
    document.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t || mobileMenu.hidden) return;
      if (!t.closest('#siteHeader')) closeMobileMenu();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mobileMenu.hidden && !SS.state.overlay) { closeMobileMenu(); menuToggle.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 1040) closeMobileMenu(); });
  }

  /* ---------- Openers: chat (and close menu for studio) ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (t.closest('[data-open-chat]')) {
      closeMobileMenu();
      if (SS.state.overlay) SS.closeOverlay(SS.state.overlay);
      // If opened from inside a modal, wait a beat so the overlay swaps cleanly.
      if (e.target.closest('.modal')) setTimeout(() => SS.openChat(), 60); else SS.openChat();
      return;
    }
    if (t.closest('[data-open-studio]')) closeMobileMenu();
  }, true);

  /* ---------- Scroll-spy for nav links ---------- */
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    navLinks.forEach((a) => { const sec = document.querySelector(a.getAttribute('href')); if (sec) map.set(sec, a); });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove('is-active'));
        const link = map.get(en.target); if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    map.forEach((_, sec) => spy.observe(sec));
  }

  /* ---------- Inquiry form (demo) ---------- */
  const inquiry = $('#inquiryForm'), inquirySuccess = $('#inquirySuccess');
  function errHost(input) { return input.closest('.field') || input.closest('.newsletter') || input.parentElement; }
  function fieldErr(input, msg) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    const field = errHost(input); if (!field) return;
    let err = field.querySelector('.field__error');
    if (!err) {
      err = document.createElement('span'); err.className = 'field__error'; err.id = input.id + 'Error';
      const row = field.classList.contains('newsletter') ? field.querySelector('.newsletter__row') : null;
      if (row) row.insertAdjacentElement('afterend', err); else field.appendChild(err);
    }
    err.textContent = msg;
  }
  function clearErr(input) {
    input.classList.remove('is-invalid'); input.removeAttribute('aria-invalid');
    const field = errHost(input); if (!field) return;
    const err = field.querySelector('.field__error'); if (err) err.remove();
  }
  if (inquiry && inquirySuccess) {
    ['#inqName', '#inqEmail', '#inqMessage'].forEach((sel) => {
      const el = $(sel); if (el) el.addEventListener('input', () => clearErr(el));
    });
    inquiry.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#inqName'), email = $('#inqEmail'), msg = $('#inqMessage');
      [name, email, msg].forEach(clearErr);
      let firstBad = null;
      if (name.value.trim().length < 2) { fieldErr(name, 'Please tell us your name.'); firstBad = firstBad || name; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { fieldErr(email, 'Enter an email so the team can reply.'); firstBad = firstBad || email; }
      if (msg.value.trim().length < 8) { fieldErr(msg, 'Tell us a little about your celebration (a few words is fine).'); firstBad = firstBad || msg; }
      if (firstBad) { firstBad.focus(); return; }
      const occasion = $('#inqOccasion').value.toLowerCase();
      const guests = $('#inqGuests').value;
      const first = name.value.trim().split(/\s+/)[0];
      $('#inqSuccessName').textContent = ', ' + first;
      $('#inqSuccessSummary').textContent = `We've noted a ${occasion} for about ${guests} guests. On the live site, Sherri's team would follow up at ${email.value.trim()} with options and a quote.`;
      inquiry.hidden = true; inquirySuccess.hidden = false;
      const reset = $('#inquiryReset'); if (reset) reset.focus();
    });
    const resetBtn = $('#inquiryReset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      inquiry.reset(); inquirySuccess.hidden = true; inquiry.hidden = false;
      const n = $('#inqName'); if (n) n.focus();
    });
  }

  /* ---------- Newsletter (demo) ---------- */
  const news = $('#newsletterForm');
  if (news) {
    const input = $('#newsEmail');
    if (input) input.addEventListener('input', () => clearErr(input));
    news.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErr(input);
      const v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { fieldErr(input, 'Enter a valid email to join the list.'); input.focus(); return; }
      input.value = '';
      SS.toast('You’re on the Sweet List — preview only, nothing was stored', '✦');
    });
  }

  /* ---------- Storefront sync (hero photo + builder price callout) ---------- */
  const heroImg = $('.hero__frame img');
  const heroTag = document.querySelector('[data-illus-for="sp-pie"]');
  SS.syncStorefrontExtras = function () {
    const pie = SS.getProduct('sp-pie');
    if (pie && heroImg && heroTag) {
      const real = !SS.isPlaceholder(pie);
      const want = real ? SS.imageOf(pie) : 'images/hero-pie.webp';
      if (heroImg.getAttribute('src') !== want) heroImg.setAttribute('src', want);
      heroImg.alt = real ? 'Sherri’s Sweet Potato Pie — a real photo from SHERRI SWEETS' : 'A golden, freshly sliced sweet potato pie with a flaky crust (illustrative image)';
      heroTag.hidden = real;
    }
    const from = $('#heroBoxFrom');
    if (from) from.textContent = `Mix & match · from ${SS.fmt(SS.boxPrice('half'))}`;
  };
  SS.syncStorefrontExtras();

  /* ---------- Boot ---------- */
  SS.initCore();
  SS.initIntro();
  SS.initCommerce();
  SS.initChat();
  SS.initStudio();
  SS.syncStorefrontExtras();
})();
