/* SHERRI SWEETS — core.js
   Shared state, Studio overrides, rendering (menu, FAQ, credits), overlays, product modal. */
(function () {
  'use strict';

  const D = window.SS_DATA;
  const STORE_STUDIO = 'sherri-studio-v1';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const round2 = (n) => Math.round(Number(n) * 100) / 100;
  const fmt = (n) => { const v = round2(n); return '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2)); };
  const money = (n) => '$' + round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const defaultOverrides = () => ({ prices: {}, soldOut: {}, images: {}, boxPrices: {}, portrait: null });
  function loadOverrides() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_STUDIO) || '{}') || {};
      return Object.assign(defaultOverrides(), raw, {
        prices: raw.prices || {}, soldOut: raw.soldOut || {}, images: raw.images || {}, boxPrices: raw.boxPrices || {}
      });
    } catch (e) { return defaultOverrides(); }
  }

  const CAT_LABEL = { pies: 'Pie', cheesecakes: 'Cheesecake', cups: 'Cups', boxes: 'Box' };

  const SS = window.SS = {
    D, $, $$, esc, fmt, money, round2, CAT_LABEL,
    state: {
      overrides: loadOverrides(),
      filter: 'all',
      overlay: null,
      overlayPrevFocus: null,
      pm: { product: null, variantId: null, qty: 1 }
    },
    onClosed: {}
  };

  /* ---------- Content helpers (respect Studio overrides) ---------- */
  SS.saveOverrides = function () {
    try { localStorage.setItem(STORE_STUDIO, JSON.stringify(SS.state.overrides)); return true; }
    catch (e) { return false; }
  };
  SS.getProduct = (id) => D.products.find((p) => p.id === id) || null;
  SS.priceOf = (p) => {
    if (p.id === 'sweet-box') return SS.boxPrice('dozen'); // the signature box always follows the Dozen builder price
    const o = SS.state.overrides.prices[p.id]; return (typeof o === 'number' && isFinite(o)) ? o : p.price;
  };
  SS.variantDelta = (p) => SS.priceOf(p) - p.price;
  SS.variantPrice = (p, v) => round2(v.price + SS.variantDelta(p));
  SS.unitPrice = (p, variantId) => {
    if (!p.variants) return SS.priceOf(p);
    const v = p.variants.find((x) => x.id === variantId) || p.variants[0];
    return SS.variantPrice(p, v);
  };
  SS.isSoldOut = (p) => !!SS.state.overrides.soldOut[p.id];
  SS.imageOf = (p) => SS.state.overrides.images[p.id] || p.image;
  SS.isPlaceholder = (p) => !SS.state.overrides.images[p.id];
  SS.altFor = (p) => SS.isPlaceholder(p) ? p.alt : (p.name + ' — a real photo from SHERRI SWEETS');
  SS.getBox = (sizeId) => D.boxSizes.find((b) => b.id === sizeId) || D.boxSizes[1];
  SS.boxPrice = (sizeId) => { const o = SS.state.overrides.boxPrices[sizeId]; const b = SS.getBox(sizeId); return (typeof o === 'number' && isFinite(o)) ? o : b.price; };
  SS.hasStudioEdits = () => {
    const o = SS.state.overrides;
    return !!(o.portrait || Object.keys(o.prices).length || Object.keys(o.soldOut).length || Object.keys(o.images).length || Object.keys(o.boxPrices).length);
  };

  /* ---------- Toast ---------- */
  SS.toast = function (msg, icon = '✦') {
    const stack = $('#toastStack'); if (!stack) return;
    while (stack.children.length >= 3) stack.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span aria-hidden="true">${esc(icon)}</span><div>${esc(msg)}</div>`;
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 340); }, 3300);
  };

  /* ---------- Reveal on scroll ---------- */
  let revealObserver = null;
  SS.observeReveals = function (root = document) {
    const els = $$('.reveal, .reveal-scale', root).filter((el) => !el.classList.contains('is-visible'));
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-visible')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); revealObserver.unobserve(en.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    }
    els.forEach((el, i) => { if (!el.style.getPropertyValue('--rd')) el.style.setProperty('--rd', (Math.min(i, 3) * 0.07).toFixed(2) + 's'); revealObserver.observe(el); });
  };

  /* ---------- Overlay manager ---------- */
  let overlayTimers = new WeakMap();
  SS.openOverlay = function (el, opts = {}) {
    if (!el) return;
    const prev = SS.state.overlay;
    if (prev && prev !== el) SS.closeOverlay(prev);
    if (overlayTimers.has(el)) { clearTimeout(overlayTimers.get(el)); overlayTimers.delete(el); }
    if (!SS.state.overlay) {
      const ae = document.activeElement;
      const insideClosing = ae && ae.closest && ae.closest('.drawer, .modal') && !el.contains(ae);
      if (!insideClosing) SS.state.overlayPrevFocus = ae;
    }
    SS.state.overlay = el;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    const scrim = $('#scrim');
    scrim.hidden = false; el.hidden = false;
    void el.offsetWidth;
    requestAnimationFrame(() => { el.classList.add('is-open'); scrim.classList.add('is-open'); });
    document.body.classList.add('is-locked');
    if (el.id === 'chatDrawer') { const l = $('#chatLauncher'); if (l) l.classList.add('is-hidden'); }
    const target = opts.focus || el.querySelector('[data-autofocus]') || el.querySelector('button:not([disabled]), a[href], input:not([disabled]), select, textarea') || el;
    setTimeout(() => { if (SS.state.overlay === el) { try { target.focus({ preventScroll: true }); } catch (e) { /* noop */ } } }, 80);
  };

  SS.closeOverlay = function (el) {
    el = el || SS.state.overlay; if (!el) return;
    el.classList.remove('is-open');
    const wasActive = SS.state.overlay === el;
    if (wasActive) {
      SS.state.overlay = null;
      const scrim = $('#scrim'); scrim.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      setTimeout(() => { if (!SS.state.overlay) scrim.hidden = true; }, 340);
    }
    if (overlayTimers.has(el)) clearTimeout(overlayTimers.get(el));
    overlayTimers.set(el, setTimeout(() => {
      if (SS.state.overlay === el) return;
      el.hidden = true;
      if (el.id === 'chatDrawer') { const l = $('#chatLauncher'); if (l) l.classList.remove('is-hidden'); }
      if (SS.onClosed[el.id]) SS.onClosed[el.id]();
      overlayTimers.delete(el);
    }, 460));
    if (wasActive) {
      const prev = SS.state.overlayPrevFocus; SS.state.overlayPrevFocus = null;
      if (prev && prev.focus && document.contains(prev)) setTimeout(() => { if (SS.state.overlay) return; try { prev.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 90);
    }
  };

  document.addEventListener('keydown', (e) => {
    const ov = SS.state.overlay; if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); SS.closeOverlay(ov); return; }
    if (e.key === 'Tab') {
      const sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const items = Array.from(ov.querySelectorAll(sel)).filter((el) => el.offsetParent !== null && !el.closest('[hidden]') && !el.closest('[inert]'));
      const list = items;
      if (!list.length) { e.preventDefault(); return; }
      const first = list[0], last = list[list.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) { if (active === first || !ov.contains(active)) { e.preventDefault(); last.focus(); } }
      else if (active === last || !active || !ov.contains(active)) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Menu rendering ---------- */
  let lastGridRects = null;
  SS.renderTabs = function () {
    const wrap = $('#menuTabs'); if (!wrap) return;
    wrap.innerHTML = D.categories.map((c) => `<button class="tab${c.id === SS.state.filter ? ' is-active' : ''}" type="button" data-filter="${c.id}" aria-pressed="${c.id === SS.state.filter}">${esc(c.label)}</button>`).join('');
  };

  function cardHTML(p) {
    const sold = SS.isSoldOut(p);
    const img = SS.imageOf(p);
    const hasVariants = !!(p.variants && p.variants.length);
    const priceHtml = hasVariants
      ? `<span class="product-card__price"><small>from</small>${fmt(SS.variantPrice(p, p.variants[0]))}</span>`
      : `<span class="product-card__price">${fmt(SS.priceOf(p))}</span>`;
    return `
      <article class="product-card${sold ? ' is-soldout' : ''} reveal" data-id="${p.id}">
        <div class="product-card__media">
          <button class="product-card__open" type="button" data-open-product="${p.id}" aria-label="View ${esc(p.name)} details" ${sold ? '' : ''}>
            <img src="${esc(img)}" alt="${esc(SS.altFor(p))}" width="1000" height="1250" loading="lazy" decoding="async">
          </button>
          <span class="product-card__badge">${esc(p.badge)}</span>
          ${SS.isPlaceholder(p) ? '<span class="tag-pill tag-pill--on-image">Illustrative image</span>' : ''}
          ${sold
            ? '<span class="sold-out-veil"><span>Sold out</span></span>'
            : `<button class="product-card__quick" type="button" data-quick-add="${p.id}" aria-label="Quick add ${esc(p.name)} to cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`}
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <h3 class="product-card__name">${esc(p.name)}</h3>
            ${priceHtml}
          </div>
          <p class="product-card__unit">${esc(p.unit)}</p>
          <p class="product-card__desc">${esc(p.short)}</p>
          <div class="product-card__foot">
            <button class="btn btn--outline btn--sm" type="button" data-open-product="${p.id}" ${sold ? 'disabled' : ''}>${sold ? 'Sold out' : (p.isBuilder ? 'Make your mix' : 'Choose options')}</button>
            ${p.isBuilder ? '<span class="product-card__hint">Half dozen or dozen</span>' : ''}
          </div>
        </div>
      </article>`;
  }

  SS.renderProducts = function ({ keepFocus } = {}) {
    const grid = $('#productGrid'); if (!grid) return;
    const active = document.activeElement;
    const activeId = active && active.getAttribute ? active.getAttribute('data-open-product') : null;
    const list = D.products.filter((p) => SS.state.filter === 'all' || p.category === SS.state.filter);
    grid.innerHTML = list.map(cardHTML).join('');
    const count = $('#menuCount');
    if (count) count.textContent = `${list.length} ${list.length === 1 ? 'item' : 'items'}`;
    SS.observeReveals(grid);
    // If an item sold out while its modal is open, refresh the modal too.
    const pm = SS.state.pm;
    if (pm.product && !$('#productModal').hidden && SS.state.overlay === $('#productModal')) SS.renderProductModal();
    if (keepFocus && activeId) { const again = grid.querySelector(`[data-open-product="${activeId}"]`); if (again) { try { again.focus({ preventScroll: true }); } catch (e) { /* noop */ } } }
  };

  SS.setFilter = function (id) {
    if (SS.state.filter === id) return;
    SS.state.filter = id;
    SS.renderTabs();
    SS.renderProducts();
  };

  /* ---------- Product modal ---------- */
  SS.openProduct = function (id) {
    const p = SS.getProduct(id); if (!p) return;
    SS.state.pm = { product: p, variantId: p.variants ? p.variants[0].id : null, qty: 1 };
    SS.renderProductModal();
    const modal = $('#productModal');
    modal.hidden = false;
    // make sure the dialog scroll position resets to top each time
    const body = modal.querySelector('.product-modal__body') || modal.querySelector('.product-modal');
    if (body) body.scrollTop = 0;
    SS.openOverlay(modal);
  };

  SS.renderProductModal = function () {
    const pm = SS.state.pm; const p = pm.product; if (!p) return;
    const sold = SS.isSoldOut(p);
    const img = $('#pmImg');
    img.src = SS.imageOf(p); img.alt = SS.altFor(p);
    const media = img.closest('.product-modal__media');
    if (media) media.classList.toggle('is-composite', !!p.composite);
    $('#pmIllus').hidden = !SS.isPlaceholder(p);
    $('#pmEyebrow').textContent = CAT_LABEL[p.category] + ' · ' + p.badge;
    $('#pmTitle').textContent = p.name;
    $('#pmShort').textContent = p.short;
    $('#pmDesc').textContent = p.description;
    const vb = $('#pmVariantBlock'); vb.hidden = !p.variants;
    if (p.variants) {
      $('#pmVariants').innerHTML = p.variants.map((v) => `<button type="button" class="variant-pill${v.id === pm.variantId ? ' is-active' : ''}" role="radio" aria-checked="${v.id === pm.variantId}" data-variant="${v.id}">${esc(v.label)} · ${fmt(SS.variantPrice(p, v))}</button>`).join('');
    }
    $('#pmQty').textContent = pm.qty;
    $('#pmMinus').disabled = pm.qty <= 1;
    const unit = SS.unitPrice(p, pm.variantId);
    const add = $('#pmAdd');
    add.disabled = sold;
    add.textContent = sold ? 'Sold out — back soon' : `Add to cart · ${fmt(unit * pm.qty)}`;
    const cust = $('#pmCustomize');
    cust.hidden = !p.isBuilder;
    cust.disabled = sold;
    cust.textContent = 'Customize your mix in the builder';
    $('#pmFacts').innerHTML = p.facts.map((f) => `<li>${esc(f)}</li>`).join('');
  };

  /* ---------- FAQ ---------- */
  SS.renderFAQ = function () {
    const list = $('#faqList'); if (!list) return;
    list.innerHTML = D.faqs.map((f, i) => `
      <div class="faq-item${i === 0 ? ' is-open' : ''}">
        <h3><button class="faq-item__q" type="button" id="faq-q-${i}" aria-expanded="${i === 0}" aria-controls="faq-a-${i}">
          <span>${esc(f.q)}</span><span class="faq-item__icon" aria-hidden="true"></span>
        </button></h3>
        <div class="faq-item__a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}" ${i === 0 ? '' : 'inert'}>
          <div class="faq-item__a-inner"><p>${esc(f.a)}</p></div>
        </div>
      </div>`).join('');
  };

  /* ---------- Credits ---------- */
  SS.renderCredits = function () {
    const ul = $('#creditList'); if (!ul) return;
    const extra = [
      { file: 'sweet-box', note: 'Illustrative composite built from the “sweet-potato-cups” + “toffee-cups” photos — not a photo of an actual SHERRI SWEETS gift box' },
      { file: 'dessert-table', note: 'Illustrative composite built from the “hero-pie” + “cheesecake-slice” + “sweet-potato-cups” photos — not a photo of an actual SHERRI SWEETS bundle' }
    ];
    const rows = D.imageCredits.concat(extra).map((c) => {
      const link = c.url ? ` · <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label || 'Source')}</a>` : '';
      const lic = c.license ? ` (${esc(c.license)})` : '';
      return `<li><strong>${esc(c.file)}</strong> — ${esc(c.note)}${link}${lic}</li>`;
    });
    ul.innerHTML = rows.join('');
  };

  /* ---------- Global bindings ---------- */
  function bindCore() {
    document.addEventListener('click', (e) => {
      const t = e.target; if (!(t instanceof Element)) return;

      const scrollBtn = t.closest('[data-scroll]');
      if (scrollBtn) {
        const sel = scrollBtn.getAttribute('data-scroll');
        const target = sel ? document.querySelector(sel) : null;
        if (target) {
          const close = scrollBtn.closest('[data-close-overlay]');
          if (close && SS.state.overlay) {
            SS.closeOverlay(SS.state.overlay);
            setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }
      }

      const closer = t.closest('[data-close-overlay]');
      if (closer && !closer.hasAttribute('data-open-chat') && !closer.hasAttribute('data-open-studio')) {
        e.preventDefault();
        SS.closeOverlay(SS.state.overlay);
        return;
      }

      const filterBtn = t.closest('[data-filter]');
      if (filterBtn) { SS.setFilter(filterBtn.getAttribute('data-filter')); return; }

      const quick = t.closest('[data-quick-add]');
      if (quick) {
        const id = quick.getAttribute('data-quick-add');
        if (SS.quickAdd) SS.quickAdd(id);
        return;
      }

      const openP = t.closest('[data-open-product]');
      if (openP) {
        const card = openP.closest('.product-card');
        if (card && card.classList.contains('is-soldout')) return;
        SS.openProduct(openP.getAttribute('data-open-product'));
        return;
      }

      const variant = t.closest('[data-variant]');
      if (variant) {
        SS.state.pm.variantId = variant.getAttribute('data-variant');
        SS.renderProductModal();
        const again = $('#pmVariants [data-variant="' + SS.state.pm.variantId + '"]');
        if (again) again.focus();
        return;
      }

      const faqQ = t.closest('.faq-item__q');
      if (faqQ) {
        const item = faqQ.closest('.faq-item');
        const panel = item.querySelector('.faq-item__a');
        const isOpen = item.classList.contains('is-open');
        $$('#faqList .faq-item').forEach((it) => {
          const btn = it.querySelector('.faq-item__q'); const pnl = it.querySelector('.faq-item__a');
          if (it === item && !isOpen) { it.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); pnl.removeAttribute('inert'); }
          else { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); pnl.setAttribute('inert', ''); }
        });
        return;
      }
    });

    const pmQty = $('#pmQty');
    $('#pmMinus').addEventListener('click', () => { const pm = SS.state.pm; pm.qty = Math.max(1, pm.qty - 1); SS.renderProductModal(); const b = $('#pmMinus'); if (b && b.disabled) { const plus = $('#pmPlus'); if (plus) plus.focus(); } });
    $('#pmPlus').addEventListener('click', () => { const pm = SS.state.pm; pm.qty = Math.min(12, pm.qty + 1); SS.renderProductModal(); const b = $('#pmPlus'); if (b && b.disabled) { const minus = $('#pmMinus'); if (minus) minus.focus(); } });
    $('#pmAdd').addEventListener('click', () => {
      const pm = SS.state.pm; const p = pm.product; if (!p || SS.isSoldOut(p)) return;
      if (SS.addFromModal) SS.addFromModal(p, pm.variantId, pm.qty);
      SS.closeOverlay(SS.state.overlay);
    });
    $('#pmCustomize').addEventListener('click', () => {
      const pm = SS.state.pm; const p = pm.product; if (!p) return;
      SS.closeOverlay(SS.state.overlay);
      if (SS.startBuilderFromProduct) SS.startBuilderFromProduct(p);
    });
    $('#scrim').addEventListener('click', () => SS.closeOverlay(SS.state.overlay));
  }

  SS.initCore = function () {
    SS.renderTabs();
    SS.renderProducts();
    SS.renderFAQ();
    SS.renderCredits();
    bindCore();
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    SS.observeReveals(document);
  };
})();
