/* SHERRI SWEETS — commerce.js
   Cart, Build Your Sweet Box, and the simulated Stripe-style checkout. */
(function () {
  'use strict';

  const SS = window.SS; const D = SS.D;
  const { $, $$, esc, fmt, money } = SS;
  const STORE_CART = 'sherri-cart-v1';

  /* =========================================================
     CART
     ========================================================= */
  let cart = loadCart();
  function loadCart() {
    try { const raw = JSON.parse(localStorage.getItem(STORE_CART) || '[]'); return Array.isArray(raw) ? raw.filter((i) => i && i.key && i.qty > 0) : []; }
    catch (e) { return []; }
  }
  function saveCart() { try { localStorage.setItem(STORE_CART, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } }

  SS.cartCount = () => cart.reduce((n, i) => n + i.qty, 0);

  SS.describeItem = function (item) {
    if (item.type === 'box') {
      const b = SS.getBox(item.size);
      const bits = [];
      if (item.sp) bits.push(`${item.sp} Sweet Potato`);
      if (item.tc) bits.push(`${item.tc} Toffee Crunch`);
      return {
        name: 'The Sweet Box',
        detail: `${b.short} · ${bits.join(' + ')} cups`,
        note: item.note || '',
        image: 'images/sweet-box.webp',
        unitPrice: SS.boxPrice(item.size)
      };
    }
    const p = SS.getProduct(item.id);
    if (!p) return { name: 'Item', detail: '', note: '', image: 'images/hero-pie.webp', unitPrice: 0, missing: true };
    const v = p.variants ? (p.variants.find((x) => x.id === item.variantId) || p.variants[0]) : null;
    return {
      name: p.name,
      detail: v ? v.label : p.unit,
      note: '',
      image: SS.imageOf(p),
      unitPrice: SS.unitPrice(p, item.variantId)
    };
  };

  SS.cartSubtotal = () => SS.round2(cart.reduce((sum, it) => { const d = SS.describeItem(it); return sum + (d.missing ? 0 : d.unitPrice * it.qty); }, 0));

  function addItem(item) {
    const existing = cart.find((i) => i.key === item.key);
    if (existing) existing.qty = Math.min(30, existing.qty + (item.qty || 1));
    else cart.push(Object.assign({ qty: 1 }, item));
    saveCart(); SS.renderCart(); bumpCart();
  }

  function bumpCart() {
    const btn = $('#cartBtn'); if (!btn) return;
    btn.classList.remove('is-bump'); void btn.offsetWidth; btn.classList.add('is-bump');
    setTimeout(() => btn.classList.remove('is-bump'), 500);
  }

  SS.addProduct = function (id, variantId, qty = 1, openAfter) {
    const p = SS.getProduct(id); if (!p) return;
    if (SS.isSoldOut(p)) { SS.toast(`${p.name} is sold out right now.`); return; }
    const v = p.variants ? (p.variants.find((x) => x.id === variantId) || p.variants[0]) : null;
    addItem({ key: `p:${p.id}:${v ? v.id : ''}`, type: 'product', id: p.id, variantId: v ? v.id : null, qty });
    SS.toast(`${p.name}${v ? ' (' + v.label + ')' : ''} added to your cart`);
    if (openAfter) SS.openCart();
  };

  SS.quickAdd = function (id) {
    const p = SS.getProduct(id); if (!p) return;
    if (p.isBuilder) {
      const pre = p.preset;
      addItem({ key: `box:${pre.size}:${pre.sp}:${pre.tc}:`, type: 'box', size: pre.size, sp: pre.sp, tc: pre.tc, note: '', qty: 1 });
      SS.toast(`The Sweet Box (6 of each) added to your cart`);
      return;
    }
    SS.addProduct(id, p.variants ? p.variants[0].id : null, 1);
  };

  SS.addFromModal = function (p, variantId, qty) {
    if (p.isBuilder) {
      const pre = p.preset;
      addItem({ key: `box:${pre.size}:${pre.sp}:${pre.tc}:`, type: 'box', size: pre.size, sp: pre.sp, tc: pre.tc, note: '', qty });
      SS.toast(`The Sweet Box added to your cart`);
      return;
    }
    SS.addProduct(p.id, variantId, qty);
  };

  SS.renderCart = function () {
    const itemsEl = $('#cartItems'), emptyEl = $('#cartEmpty'), footEl = $('#cartFoot');
    if (!itemsEl) return;
    const count = SS.cartCount();
    if (emptyEl) emptyEl.hidden = cart.length > 0;
    if (footEl) footEl.hidden = cart.length === 0;
    const badge = $('#cartCount'); if (badge) badge.textContent = count > 99 ? '99+' : String(count);
    const btn = $('#cartBtn');
    if (btn) { btn.classList.toggle('is-empty', count === 0); btn.setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`); }

    itemsEl.innerHTML = cart.map((it) => {
      const d = SS.describeItem(it);
      const key = esc(it.key);
      return `<li class="cart-item" data-key="${key}">
        <div class="cart-item__thumb"><img src="${esc(d.image)}" alt="" width="78" height="88"></div>
        <div class="cart-item__info">
          <h3>${esc(d.name)}</h3>
          <p class="cart-item__detail">${esc(d.detail)}${d.note ? `<span class="cart-item__note">Gift note: “${esc(d.note)}”</span>` : ''}</p>
          <div class="cart-item__controls">
            <div class="stepper stepper--sm">
              <button type="button" data-cart-dec aria-label="Decrease quantity of ${esc(d.name)}">−</button>
              <output aria-label="Quantity">${it.qty}</output>
              <button type="button" data-cart-inc aria-label="Increase quantity of ${esc(d.name)}" ${it.qty >= 30 ? 'disabled' : ''}>+</button>
            </div>
            <button type="button" class="cart-item__remove" data-cart-remove>Remove</button>
          </div>
        </div>
        <div class="cart-item__price">${money(d.unitPrice * it.qty)}${it.qty > 1 ? `<small>${money(d.unitPrice)} each</small>` : ''}</div>
      </li>`;
    }).join('');

    const sub = $('#cartSubtotal'); if (sub) sub.textContent = money(SS.cartSubtotal());
  };

  SS.openCart = function () {
    SS.renderCart();
    SS.openOverlay($('#cartDrawer'));
  };

  /* =========================================================
     BUILD YOUR SWEET BOX
     ========================================================= */
  const builder = { size: 'dozen', mix: { sp: 6, tc: 6 }, note: '', newIndex: -1 };

  function cupSVG(flavor) {
    return `<svg viewBox="0 0 48 58" aria-hidden="true" focusable="false">
      <path class="cup-body" d="M11 15h26l-3.4 33.2a5.6 5.6 0 0 1-5.6 5.1h-8a5.6 5.6 0 0 1-5.6-5.1L11 15Z"/>
      <path class="cup-layer cup-layer--bottom" d="M14.2 42.5h19.6l-1.6 7.6a4 4 0 0 1-3.9 3.2h-8.6a4 4 0 0 1-3.9-3.2l-1.6-7.6Z"/>
      <path class="cup-layer cup-layer--mid" d="M13.2 33h21.6l-1.2 8.2H14.4L13.2 33Z"/>
      <path class="cup-layer cup-layer--top" d="M12.2 24h23.6l-1 7.7H13.2L12.2 24Z"/>
      <path class="cup-cream" d="M8.5 16.5c1.3-6.3 6.7-10 15.5-10s14.2 3.7 15.5 10c-2.6 3.9-8.2 6.2-15.5 6.2S11.1 20.4 8.5 16.5Z"/>
      ${flavor === 'sp'
        ? `<path class="cup-drizzle" d="M13 17.5c3 2 6.5.2 9.5 1.6s6 1.3 9.5-.6"/><circle class="cup-crunch" cx="19" cy="10.4" r="1.5"/><circle class="cup-crunch" cx="26.5" cy="11.6" r="1.1"/><circle class="cup-crunch" cx="31" cy="9" r="1.3"/><circle class="cup-crunch" cx="23" cy="8" r="1"/><circle class="cup-crunch" cx="34" cy="11.4" r=".9"/>`
        : `<path class="cup-drizzle" d="M12.5 15.5c3.5-1.8 6.5 1.8 10.5.4s6.8-.4 11 1.2"/><path class="cup-crunch" d="M17 6.6l4.6-3 1 4.4-4.2 1.8z"/><path class="cup-crunch" d="M26.4 9.4l4-3.6.8 4.4-3.8 1.4z"/><circle class="cup-crunch" cx="23.4" cy="11" r="1.1"/><circle class="cup-crunch" cx="34" cy="10.4" r="1"/>`}
    </svg>`;
  }

  SS.renderBuilder = function () {
    const sizesEl = $('#boxSizes'); if (!sizesEl) return;
    const b = SS.getBox(builder.size);
    const sp = builder.mix.sp, tc = builder.mix.tc, total = sp + tc;
    const boxPrice = SS.boxPrice(builder.size);

    sizesEl.innerHTML = D.boxSizes.map((s) => {
      const active = s.id === builder.size;
      return `<button type="button" class="box-size${active ? ' is-active' : ''}" role="radio" aria-checked="${active}" data-box-size="${s.id}">
        <strong>${esc(s.name)}</strong>
        <span>${s.count} cups · ${esc(s.note)}</span>
        <b>${fmt(SS.boxPrice(s.id))}</b>
        <span class="box-size__check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17l9-10"/></svg></span>
      </button>`;
    }).join('');

    // slots: Sweet Potato first, then Toffee Crunch, then empties
    const grid = $('#boxGrid'); const cells = [];
    for (let i = 0; i < b.count; i++) {
      const flavor = i < sp ? 'sp' : (i < sp + tc ? 'tc' : null);
      if (flavor) {
        const f = D.flavors[flavor];
        const idx = flavor === 'sp' ? i : i - sp;
        const isNew = i === builder.newIndex ? ' is-new' : '';
        cells.push(`<button type="button" class="slot slot--${flavor} is-filled${isNew}" data-slot="${i}" data-slot-flavor="${flavor}" aria-label="${esc(f.full)} cup ${idx + 1}${flavor === 'tc' ? ' (cup ' + (i + 1) + ' of box)' : ''}. Tap to remove.">${cupSVG(flavor)}</button>`);
      } else {
        cells.push(`<button type="button" class="slot slot--empty" data-slot="${i}" aria-label="Empty spot ${i + 1} of ${b.count}. Tap to add a cup.">${cupSVG(null)}<span class="slot__plus" aria-hidden="true">+</span></button>`);
      }
    }
    grid.innerHTML = cells.join('');
    grid.style.gridTemplateColumns = `repeat(${b.count === 6 ? 3 : 6}, minmax(0, 1fr))`;

    $('#boxName').textContent = b.name;
    $('#boxTotal').textContent = String(b.count);
    $('#boxFilled').textContent = String(total);
    $('#spCount').textContent = String(sp);
    $('#tcCount').textContent = String(tc);
    $('#boxPrice').textContent = fmt(boxPrice);

    const regular = sp * D.flavors.sp.perCup + tc * D.flavors.tc.perCup;
    const saving = SS.round2(regular - boxPrice);
    const saveEl = $('#boxSave');
    if (total === b.count && saving > 0) saveEl.textContent = `You save ${fmt(saving)} vs. 4-packs`;
    else if (total === b.count && saving === 0) saveEl.textContent = 'A full box of joy';
    else saveEl.textContent = '';

    const full = total === b.count;
    const hint = $('#builderHint');
    if (full) { hint.textContent = 'Your box is full'; hint.classList.add('is-full'); }
    else { hint.textContent = `${b.count - total} ${b.count - total === 1 ? 'spot' : 'spots'} to go`; hint.classList.remove('is-full'); }

    const msg = $('#boxMsg'), addBtn = $('#boxAddBtn');
    addBtn.disabled = !full;
    if (full) {
      addBtn.textContent = `Add to cart · ${fmt(boxPrice)}`;
      msg.textContent = 'Your box is complete — add it to your cart whenever you are ready.';
      msg.classList.add('is-full');
    } else if (total === 0) {
      addBtn.textContent = `Add to cart · ${fmt(boxPrice)}`;
      msg.textContent = `Pick your favorites — add ${b.count} cups to fill ${b.name}. Tap an empty spot or use +.`;
      msg.classList.remove('is-full');
    } else {
      addBtn.textContent = `Add to cart · ${fmt(boxPrice)}`;
      msg.textContent = `${b.count - total} more ${b.count - total === 1 ? 'cup' : 'cups'} to fill ${b.name}. Tap an empty spot or use +.`;
      msg.classList.remove('is-full');
    }
    builder.newIndex = -1;
  };

  function pulseFlavor(flavor) {
    const row = document.querySelector(`[data-flavor-row="${flavor}"]`);
    if (!row) return;
    row.classList.remove('is-pulsing'); void row.offsetWidth; row.classList.add('is-pulsing');
    setTimeout(() => row.classList.remove('is-pulsing'), 450);
  }

  function addMix(flavor, delta) {
    const b = SS.getBox(builder.size); const total = builder.mix.sp + builder.mix.tc;
    if (delta > 0) {
      if (total >= b.count) {
        const hint = $('#builderHint'); if (hint) { hint.textContent = 'Box is full — tap a cup to remove it first'; hint.classList.remove('is-full'); }
        pulseFlavor(flavor);
        return;
      }
      builder.mix[flavor] += 1;
      builder.newIndex = flavor === 'sp' ? builder.mix.sp - 1 : builder.mix.sp + builder.mix.tc - 1;
      SS.renderBuilder();
      const msg = $('#boxMsg'); if (msg && $('.slot.is-new')) { /* keep message */ }
    } else {
      if (builder.mix[flavor] <= 0) return;
      builder.mix[flavor] -= 1;
      SS.renderBuilder();
    }
  }

  SS.startBuilderFromProduct = function (p) {
    const pre = p.preset || { size: 'dozen', sp: 6, tc: 6 };
    builder.size = pre.size; builder.mix = { sp: pre.sp, tc: pre.tc }; builder.newIndex = -1;
    SS.renderBuilder();
    const target = $('#builder'); if (!target) return;
    setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const card = $('#boxCard');
      if (card && card.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { card.animate([{ boxShadow: '0 0 0 0 rgba(235,197,143,0)' }, { boxShadow: '0 0 0 6px rgba(235,197,143,.55)' }, { boxShadow: '0 0 0 0 rgba(235,197,143,0)' }], { duration: 1300, easing: 'ease-out' }); }
      SS.toast('6 Sweet Potato + 6 Toffee Crunch preloaded — make it yours', '✦');
    }, 140);
  };

  /* =========================================================
     CHECKOUT (simulation)
     ========================================================= */
  let payTimer = null;
  let wallet = 'card';
  const DEMO = { email: 'guest@example.com', name: 'Sherri Fan', card: '4242 4242 4242 4242', exp: '12 / 28', cvc: '123' };

  SS.onClosed.checkoutModal = function () { if (payTimer) { clearTimeout(payTimer); payTimer = null; } resetCheckout(); };
  SS.onClosed.cartDrawer = function () { /* keep cart as-is */ };

  function resetCheckout() {
    const fw = $('#coFormWrap'), pr = $('#coProcessing'), su = $('#coSuccess');
    if (!fw) return;
    fw.hidden = false; pr.hidden = true; su.hidden = true;
    setWallet('card', true);
    ['#coEmail', '#coName', '#coCard', '#coExp', '#coCvc'].forEach((s) => { const el = $(s); if (el) { el.classList.remove('is-invalid'); const err = el.parentElement.parentElement.querySelector('.field__error'); if (err) err.remove(); } });
  }

  function setWallet(method, silent) {
    wallet = method;
    $$('.wallet').forEach((b) => {
      const on = b.getAttribute('data-wallet') === method;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const hint = $('#walletHint');
    if (hint) {
      const labels = { apple: 'Apple Pay selected — the live site would open Apple Pay’s secure sheet here.', cashapp: 'Cash App Pay selected — the live site would hand off to Cash App for approval.', link: 'Link selected — the live site would open Link’s one-click wallet.' };
      hint.textContent = (!silent && labels[method]) ? labels[method] : 'Apple Pay, Cash App Pay (eligible US accounts), and Link are selectable in this demo. At launch they open on Stripe’s secure page.';
    }
  }

  function renderCheckoutSummary() {
    const lines = $('#coLines'); if (!lines) return;
    lines.innerHTML = cart.map((it) => {
      const d = SS.describeItem(it);
      return `<li class="co-line">
        <div><strong>${esc(d.name)} <span style="font-weight:500;color:var(--muted)">× ${it.qty}</span></strong><small>${esc(d.detail)}</small>${d.note ? `<small class="co-line__note">Gift note: “${esc(d.note)}”</small>` : ''}</div>
        <b>${money(d.unitPrice * it.qty)}</b>
      </li>`;
    }).join('');
    const sub = SS.cartSubtotal();
    $('#coSubtotal').textContent = money(sub);
    $('#coTotal').textContent = money(sub);
    $('#coPayAmount').textContent = money(sub);
  }

  SS.openCheckout = function () {
    if (!cart.length) { SS.toast('Your cart is empty — add something sweet first.'); return; }
    resetCheckout();
    renderCheckoutSummary();
    // demo details pre-filled so the preview can be clicked through in seconds
    if (!$('#coEmail').value) $('#coEmail').value = DEMO.email;
    if (!$('#coName').value) $('#coName').value = DEMO.name;
    if (!$('#coCard').value) $('#coCard').value = DEMO.card;
    if (!$('#coExp').value) $('#coExp').value = DEMO.exp;
    if (!$('#coCvc').value) $('#coCvc').value = DEMO.cvc;
    SS.closeOverlay($('#cartDrawer'));
    const modal = $('#checkoutModal'); modal.hidden = false;
    SS.openOverlay(modal);
    const wrap = $('.checkout__form-wrap'); if (wrap) wrap.scrollTop = 0;
    const main = $('.checkout__main'); if (main) main.scrollTop = 0;
    const summary = $('.checkout__summary'); if (summary) summary.scrollTop = 0;
  };

  function fieldError(input, msg) {
    input.classList.add('is-invalid');
    const field = input.closest('.field'); if (!field) return;
    let err = field.querySelector('.field__error');
    if (!err) { err = document.createElement('span'); err.className = 'field__error'; field.appendChild(err); }
    err.textContent = msg;
  }
  function clearError(input) {
    input.classList.remove('is-invalid');
    const field = input.closest('.field'); if (!field) return;
    const err = field.querySelector('.field__error'); if (err) err.remove();
  }
  function validateCardFields() {
    let firstBad = null;
    const email = $('#coEmail'), name = $('#coName'), card = $('#coCard'), exp = $('#coExp'), cvc = $('#coCvc');
    [email, name, card, exp, cvc].forEach(clearError);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { fieldError(email, 'Enter an email for the demo receipt.'); firstBad = firstBad || email; }
    if (name.value.trim().length < 2) { fieldError(name, 'Enter the name for this order.'); firstBad = firstBad || name; }
    if (card.value.replace(/\D/g, '').length < 15) { fieldError(card, 'Enter a 16-digit demo card number.'); firstBad = firstBad || card; }
    if (exp.value.replace(/\D/g, '').length !== 4) { fieldError(exp, 'Use MM / YY.'); firstBad = firstBad || exp; }
    if (cvc.value.replace(/\D/g, '').length < 3) { fieldError(cvc, '3 or 4 digits.'); firstBad = firstBad || cvc; }
    if (firstBad) { firstBad.focus(); return false; }
    return true;
  }

  function payMethodLabel() {
    if (wallet === 'apple') return 'Apple Pay (simulated)';
    if (wallet === 'cashapp') return 'Cash App Pay (simulated)';
    if (wallet === 'link') return 'Link (simulated)';
    const digits = ($('#coCard').value || '').replace(/\D/g, '');
    return 'Card ending ' + (digits.slice(-4) || '4242') + ' (demo)';
  }

  function payNow() {
    if (!cart.length) return;
    if (wallet === 'card' && !validateCardFields()) return;
    const snapshot = {
      items: cart.map((it) => Object.assign({ qty: it.qty }, SS.describeItem(it))),
      subtotal: SS.cartSubtotal(),
      name: ($('#coName').value || 'friend').trim(),
      email: ($('#coEmail').value || DEMO.email).trim(),
      fulfil: (document.querySelector('input[name="fulfil"]:checked') || {}).value || 'Pickup',
      method: payMethodLabel()
    };
    const fw = $('#coFormWrap'), pr = $('#coProcessing'), su = $('#coSuccess');
    fw.hidden = true; su.hidden = true; pr.hidden = false;
    const dialog = $('.checkout'); if (dialog) dialog.scrollTop = 0;
    const payBtn = $('#coPayBtn'); payBtn.disabled = true;
    if (payTimer) clearTimeout(payTimer);
    payTimer = setTimeout(() => {
      payTimer = null; payBtn.disabled = false;
      pr.hidden = true;
      const orderNo = 'SS-' + String(Math.floor(10000 + Math.random() * 89999));
      const first = snapshot.name.split(/\s+/)[0] || 'friend';
      $('#coSuccessName').textContent = ', ' + first;
      $('#coOrderNo').textContent = orderNo;
      const count = snapshot.items.reduce((n, i) => n + i.qty, 0);
      $('#coReceipt').innerHTML = `
        <div class="co-receipt__row"><span>Order</span><strong>${esc(orderNo)}</strong></div>
        <div class="co-receipt__row"><span>Items</span><strong>${count} ${count === 1 ? 'item' : 'items'} · ${money(snapshot.subtotal)}</strong></div>
        ${snapshot.items.map((i) => `<div class="co-receipt__row"><span>${esc(i.name)}${i.qty > 1 ? ' × ' + i.qty : ''}</span><strong>${money(i.unitPrice * i.qty)}</strong></div>`).join('')}
        <div class="co-receipt__rule"></div>
        <div class="co-receipt__row"><span>Fulfillment</span><strong>${esc(snapshot.fulfil)} (to be confirmed)</strong></div>
        <div class="co-receipt__row"><span>Payment</span><strong>${esc(snapshot.method)}</strong></div>
        <div class="co-receipt__row"><span>Receipt to</span><strong>${esc(snapshot.email)}</strong></div>`;
      su.hidden = false;
      const done = $('#coDoneBtn'); if (done) setTimeout(() => { try { done.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 60);
      // The demo order is "placed": clear the cart now that we've captured the snapshot.
      cart = []; saveCart(); SS.renderCart();
      const body = $('.checkout__success'); if (body) body.scrollTop = 0;
    }, 1500);
  }

  /* =========================================================
     WIRING
     ========================================================= */
  SS.initCommerce = function () {
    if (SS.hasStudioEdits && SS.hasStudioEdits()) { /* no-op: overrides already loaded in core */ }
    SS.renderCart();
    SS.renderBuilder();

    $('#cartBtn').addEventListener('click', SS.openCart);
    $('#checkoutBtn').addEventListener('click', SS.openCheckout);

    $('#cartItems').addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null; if (!t) return;
      const li = t.closest('.cart-item'); if (!li) return;
      const key = li.getAttribute('data-key');
      const item = cart.find((i) => i.key === key); if (!item) return;
      if (t.closest('[data-cart-inc]')) { item.qty = Math.min(30, item.qty + 1); saveCart(); SS.renderCart(); const again = $(`#cartItems .cart-item[data-key="${CSS.escape(key)}"] [data-cart-inc]`); if (again) again.focus(); }
      else if (t.closest('[data-cart-dec]')) {
        if (item.qty > 1) { item.qty -= 1; } else { cart = cart.filter((i) => i.key !== key); }
        saveCart(); SS.renderCart();
        const again = $(`#cartItems .cart-item[data-key="${CSS.escape(key)}"] [data-cart-dec]`); if (again) again.focus(); else { const cb = $('#cartBtn'); if (cb) { try { cb.focus({ preventScroll: true }); } catch (e) { /* noop */ } } }
      }
      else if (t.closest('[data-cart-remove]')) {
        cart = cart.filter((i) => i.key !== key); saveCart(); SS.renderCart();
        SS.toast('Removed from your cart');
        const first = $('#cartDrawer [data-close-overlay]'); if (first) { try { first.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
      }
    });

    /* Builder events */
    const builderRoot = $('#builder');
    if (builderRoot) {
      builderRoot.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? e.target : null; if (!t) return;
        const sizeBtn = t.closest('[data-box-size]');
        if (sizeBtn) {
          const id = sizeBtn.getAttribute('data-box-size'); if (id === builder.size) return;
          builder.size = id; builder.newIndex = -1;
          const b = SS.getBox(id);
          // trim the mix proportionally (remove from the larger flavor, ties → toffee) if it no longer fits
          while (builder.mix.sp + builder.mix.tc > b.count) {
            if (builder.mix.tc >= builder.mix.sp && builder.mix.tc > 0) builder.mix.tc -= 1; else builder.mix.sp -= 1;
          }
          SS.renderBuilder();
          const again = document.querySelector(`[data-box-size="${id}"]`); if (again) again.focus();
          return;
        }
        const stepper = t.closest('[data-mix]');
        if (stepper) { addMix(stepper.getAttribute('data-flavor'), Number(stepper.getAttribute('data-mix'))); return; }
        const preset = t.closest('[data-preset]');
        if (preset) {
          const b = SS.getBox(builder.size); const kind = preset.getAttribute('data-preset');
          if (kind === 'even') builder.mix = { sp: Math.ceil(b.count / 2), tc: Math.floor(b.count / 2) };
          else if (kind === 'sp') builder.mix = { sp: b.count, tc: 0 };
          else builder.mix = { sp: 0, tc: b.count };
          builder.newIndex = -1; SS.renderBuilder();
          return;
        }
        const slot = t.closest('[data-slot]');
        if (slot) {
          const flavor = slot.getAttribute('data-slot-flavor');
          const b = SS.getBox(builder.size);
          if (flavor) { addMix(flavor, -1); return; }
          if (builder.mix.sp + builder.mix.tc >= b.count) return;
          const pick = builder.mix.sp <= builder.mix.tc ? 'sp' : 'tc';
          addMix(pick, 1);
          return;
        }
        if (t.closest('#boxAddBtn')) {
          const b = SS.getBox(builder.size); const total = builder.mix.sp + builder.mix.tc;
          if (total !== b.count) return;
          const note = (builder.note || '').trim().slice(0, 90);
          const item = { key: `box:${builder.size}:${builder.mix.sp}:${builder.mix.tc}:${note}`, type: 'box', size: builder.size, sp: builder.mix.sp, tc: builder.mix.tc, note, qty: 1 };
          addItem(item);
          SS.toast(`${b.name} added to your cart`, '✦');
          SS.openCart();
        }
      });
      const noteInput = $('#giftNote');
      if (noteInput) noteInput.addEventListener('input', () => { builder.note = noteInput.value; });
    }

    /* Checkout events */
    $$('.wallet').forEach((b) => b.addEventListener('click', () => {
      const m = b.getAttribute('data-wallet');
      setWallet(m);
      const btn = $('#coPayBtn'); if (btn) btn.focus({ preventScroll: true });
    }));
    ['#coCard', '#coExp', '#coCvc'].forEach((sel) => { const el = $(sel); if (el) el.addEventListener('focus', () => { if (wallet !== 'card') setWallet('card', true); }); });
    $('#coCard').addEventListener('input', (e) => {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
      e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
      clearError(e.target);
    });
    $('#coExp').addEventListener('input', (e) => {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
      e.target.value = digits.length > 2 ? digits.slice(0, 2) + ' / ' + digits.slice(2) : digits;
      clearError(e.target);
    });
    $('#coCvc').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); clearError(e.target); });
    $('#coEmail').addEventListener('input', (e) => clearError(e.target));
    $('#coName').addEventListener('input', (e) => clearError(e.target));
    $('#coPayBtn').addEventListener('click', payNow);
    // Enter inside checkout form triggers pay
    $('#coFormWrap').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) { e.preventDefault(); payNow(); } });
  };
})();
