/* SHERRI SWEETS — studio.js
   Owner Studio (preview): upload Sherri's real portrait with focal-point framing, swap placeholder
   product photos for real ones, edit sample prices, and toggle sold-out. Saves to this browser only. */
(function () {
  'use strict';

  const SS = window.SS; const D = SS.D;
  const { $, $$, esc, fmt } = SS;
  const { round2 } = SS;
  const $drawer = () => $('#studioDrawer');

  /* ---------- Image helpers ---------- */
  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//i.test(file.type)) { reject(new Error('type')); return; }
      if (file.size > 25 * 1024 * 1024) { reject(new Error('size')); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  function resizeToDataURL(img, maxW, maxH, quality) {
    const ratio = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * ratio));
    const h = Math.max(1, Math.round(img.naturalHeight * ratio));
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#f3e6d2'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  }
  function uploadErrorMessage(err) {
    if (err && (err.message === 'size')) return 'That photo is over 25 MB — try a smaller one.';
    if (err && err.message === 'type') return 'Please choose an image file (JPG or PNG works best).';
    return 'That photo couldn’t be opened in this browser. Try a JPG or PNG.';
  }

  /* ---------- Portrait ---------- */
  function applyPortraitToPage() {
    const pt = SS.state.overrides.portrait;
    const card = $('#portraitCard'), img = $('#portraitImg'), ph = $('#portraitPlaceholder');
    if (!card || !img) return;
    if (pt && pt.data) {
      img.src = pt.data; img.hidden = false;
      img.style.objectPosition = `${pt.x}% ${pt.y}%`;
      img.style.transformOrigin = `${pt.x}% ${pt.y}%`;
      img.style.transform = `scale(${pt.zoom || 1})`;
      card.classList.add('has-photo');
      if (ph) ph.hidden = true;
    } else {
      img.hidden = true; img.removeAttribute('src'); img.style.cssText = '';
      card.classList.remove('has-photo');
      if (ph) ph.hidden = false;
    }
  }

  function renderPortraitStudio() {
    const pt = SS.state.overrides.portrait;
    const img = $('#studioPortraitImg'), empty = $('#studioPortraitEmpty'), sliders = $('#portraitSliders'), label = $('#portraitUploadLabel');
    if (!img) return;
    if (pt && pt.data) {
      img.src = pt.data; img.hidden = false; empty.hidden = true; sliders.hidden = false; label.textContent = 'Replace photo';
      img.style.objectPosition = `${pt.x}% ${pt.y}%`;
      img.style.transformOrigin = `${pt.x}% ${pt.y}%`;
      img.style.transform = `scale(${pt.zoom || 1})`;
      $('#portraitX').value = String(pt.x); $('#portraitY').value = String(pt.y); $('#portraitZoom').value = String(Math.round((pt.zoom || 1) * 100));
      $('#posXOut').textContent = pt.x + '%'; $('#posYOut').textContent = pt.y + '%'; $('#zoomOut').textContent = (pt.zoom || 1).toFixed(2).replace(/0$/, '') + '×';
    } else {
      img.hidden = true; img.removeAttribute('src'); img.style.cssText = '';
      empty.hidden = false; sliders.hidden = true; label.textContent = 'Upload Sherri’s photo';
    }
  }

  function applyPortraitLive() {
    const pt = SS.state.overrides.portrait; if (!pt) return;
    const pos = `${pt.x}% ${pt.y}%`;
    ['#portraitImg', '#studioPortraitImg'].forEach((sel) => { const el = $(sel); if (el) { el.style.objectPosition = pos; el.style.transformOrigin = pos; el.style.transform = `scale(${pt.zoom || 1})`; } });
  }

  function persistOrWarn() {
    const ok = SS.saveOverrides();
    if (!ok) SS.toast('Browser storage is full — try a smaller photo or remove an older one.', '!');
    return ok;
  }

  async function handlePortraitFile(file) {
    try {
      const img = await loadImageFile(file);
      const data = resizeToDataURL(img, 1100, 1400, 0.85);
      const prev = SS.state.overrides.portrait;
      SS.state.overrides.portrait = { data, x: 50, y: 30, zoom: 1 };
      if (!SS.saveOverrides()) {
        SS.state.overrides.portrait = prev; SS.toast('Couldn’t save that photo — browser storage is full. Try a smaller image.', '!'); return;
      }
      applyPortraitToPage(); renderPortraitStudio();
      SS.toast('Portrait saved — Sherri’s photo is now live in “Meet Sherri”', '✦');
    } catch (err) { SS.toast(uploadErrorMessage(err), '!'); }
  }

  /* ---------- Product photos ---------- */
  function renderPhotoList() {
    const ul = $('#studioPhotoList'); if (!ul) return;
    ul.innerHTML = D.products.map((p) => {
      const real = !SS.isPlaceholder(p); const sold = SS.isSoldOut(p);
      return `<li class="studio-row" data-photo-row="${p.id}">
        <span class="studio-row__thumb"><img src="${esc(SS.imageOf(p))}" alt="" width="62" height="62"></span>
        <div class="studio-row__info">
          <strong>${esc(p.name)}</strong>
          <small>${esc(p.unit)}</small>
          <span class="studio-row__status">
            ${real ? '<span class="status-pill status-pill--real">✓ Real photo</span>' : '<span class="status-pill status-pill--illus">Illustrative image</span>'}
            ${sold ? '<span class="status-pill status-pill--out">Sold out</span>' : ''}
          </span>
        </div>
        <div class="studio-row__actions">
          <label class="btn btn--outline btn--xs studio-upload-row">${real ? 'Change photo' : 'Replace photo'}
            <input class="sr-only" type="file" accept="image/*" data-photo-input="${p.id}" aria-label="Upload a real photo for ${esc(p.name)}">
          </label>
          ${real ? `<button class="btn btn--ghost btn--xs" type="button" data-photo-reset="${p.id}">Use placeholder</button>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  async function handlePhotoFile(id, file) {
    const p = SS.getProduct(id); if (!p) return;
    try {
      const img = await loadImageFile(file);
      const data = resizeToDataURL(img, 1200, 1500, 0.82);
      const prev = SS.state.overrides.images[id];
      SS.state.overrides.images[id] = data;
      if (!SS.saveOverrides()) {
        if (prev === undefined) delete SS.state.overrides.images[id]; else SS.state.overrides.images[id] = prev;
        SS.toast('Couldn’t save that photo — browser storage is full. Try a smaller image.', '!'); return;
      }
      SS.renderProducts({ keepFocus: true }); SS.renderBuilder(); SS.renderCart(); renderPhotoList(); renderPriceList();
      if (SS.syncStorefrontExtras) SS.syncStorefrontExtras();
      SS.toast(`${p.name} now shows a real photo — the label is gone`, '✦');
    } catch (err) { SS.toast(uploadErrorMessage(err), '!'); }
  }

  /* ---------- Pricing & availability ---------- */
  function renderPriceList() {
    const ul = $('#studioPriceList'); if (!ul) return;
    const priced = D.products.filter((p) => !p.isBuilder);
    ul.innerHTML = priced.map((p) => {
      const sold = SS.isSoldOut(p); const price = SS.priceOf(p);
      const variantNote = p.variants ? p.variants.map((v) => `${v.label} ${fmt(SS.variantPrice(p, v))}`).join(' · ') + ' — both shift with the base price' : '';
      return `<li class="studio-row studio-row--price" data-price-row="${p.id}">
        <div class="studio-row__info"><strong>${esc(p.name)}</strong><small>${esc(p.unit)}</small></div>
        <label class="studio-price-field"><span>$</span><input type="number" inputmode="decimal" min="1" max="999" step="1" value="${price}" data-price-input="${p.id}" aria-label="Price for ${esc(p.name)} in US dollars"></label>
        <label class="switch"><input type="checkbox" data-soldout-toggle="${p.id}" ${sold ? 'checked' : ''}><span class="switch__track" aria-hidden="true"></span><span class="switch__text">${sold ? 'Sold out' : 'Available'}</span></label>
        ${variantNote ? `<span class="studio-row__price-note">${esc(variantNote)}</span>` : ''}
      </li>`;
    }).join('');

    const boxUl = $('#studioBoxPriceList'); if (!boxUl) return;
    boxUl.innerHTML = D.boxSizes.map((b) => `<li class="studio-row studio-row--price">
      <div class="studio-row__info"><strong>${esc(b.name)}</strong><small>Sweet Box builder · ${b.count} cups</small></div>
      <label class="studio-price-field"><span>$</span><input type="number" inputmode="decimal" min="1" max="999" step="1" value="${SS.boxPrice(b.id)}" data-boxprice-input="${b.id}" aria-label="Price for ${esc(b.name)} in US dollars"></label>
    </li>`).join('');
  }

  function refreshStorefront() {
    SS.renderProducts({ keepFocus: false }); SS.renderBuilder(); SS.renderCart();
    applyPortraitToPage();
    if (SS.syncStorefrontExtras) SS.syncStorefrontExtras();
  }

  /* ---------- Tabs / open ---------- */
  function setStudioTab(name) {
    const tabs = $$('.studio-tab'); const panels = $$('[data-studio-panel]');
    if (!tabs.some((t) => t.getAttribute('data-studio-tab') === name)) name = 'portrait';
    tabs.forEach((t) => { const on = t.getAttribute('data-studio-tab') === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
    panels.forEach((p) => { p.hidden = p.getAttribute('data-studio-panel') !== name; });
    const body = $('.studio-body'); if (body) body.scrollTop = 0;
  }
  SS.setStudioTab = setStudioTab;

  SS.openStudio = function (tab) {
    const drawer = $drawer(); if (!drawer) return;
    renderPortraitStudio(); renderPhotoList(); renderPriceList();
    SS.openOverlay(drawer);
    setStudioTab(tab || 'portrait');
  };

  /* ---------- Wiring ---------- */
  SS.initStudio = function () {
    applyPortraitToPage();
    renderPortraitStudio();
    renderPhotoList();
    renderPriceList();

    document.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null; if (!t) return;
      const opener = t.closest('[data-open-studio]');
      if (opener) {
        e.preventDefault();
        const tab = opener.getAttribute('data-studio-tab') || 'portrait';
        SS.openStudio(tab);
      }
    });

    const drawer = $drawer(); if (!drawer) return;

    drawer.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null; if (!t) return;
      const tab = t.closest('.studio-tab');
      if (tab) { setStudioTab(tab.getAttribute('data-studio-tab')); return; }
      if (t.closest('#portraitRemove')) {
        SS.state.overrides.portrait = null; persistOrWarn();
        applyPortraitToPage(); renderPortraitStudio();
        SS.toast('Portrait removed — the placeholder is back');
        return;
      }
      const resetPhoto = t.closest('[data-photo-reset]');
      if (resetPhoto) {
        const id = resetPhoto.getAttribute('data-photo-reset'); const p = SS.getProduct(id);
        delete SS.state.overrides.images[id]; persistOrWarn();
        refreshStorefront(); renderPhotoList();
        SS.toast(`${p ? p.name : 'Photo'} is back to the illustrative placeholder`);
        return;
      }
      if (t.closest('#studioResetAll')) {
        const ok = window.confirm('Reset all Owner Studio edits in this browser? This removes uploaded photos, price changes, and sold-out toggles.');
        if (!ok) return;
        SS.state.overrides = { prices: {}, soldOut: {}, images: {}, boxPrices: {}, portrait: null };
        persistOrWarn();
        refreshStorefront(); renderPortraitStudio(); renderPhotoList(); renderPriceList();
        SS.toast('Studio reset — back to the original preview', '✦');
      }
    });

    drawer.addEventListener('change', (e) => {
      const t = e.target; if (!(t instanceof HTMLInputElement)) return;
      if (t.id === 'portraitInput') {
        const f = t.files && t.files[0]; t.value = '';
        if (f) handlePortraitFile(f);
        return;
      }
      const photoId = t.getAttribute('data-photo-input');
      if (photoId) {
        const f = t.files && t.files[0]; t.value = '';
        if (f) handlePhotoFile(photoId, f);
        return;
      }
      const priceId = t.getAttribute('data-price-input');
      if (priceId) {
        const p = SS.getProduct(priceId); const val = round2(parseFloat(t.value));
        if (!isFinite(val) || val < 1 || val > 999) { t.value = String(SS.priceOf(p)); SS.toast('Enter a price between $1 and $999.', '!'); return; }
        SS.state.overrides.prices[priceId] = val; persistOrWarn();
        refreshStorefront(); renderPhotoList();
        SS.toast(`${p.name} is now ${fmt(val)}`);
        return;
      }
      const boxId = t.getAttribute('data-boxprice-input');
      if (boxId) {
        const b = SS.getBox(boxId); const val = round2(parseFloat(t.value));
        if (!isFinite(val) || val < 1 || val > 999) { t.value = String(SS.boxPrice(boxId)); SS.toast('Enter a price between $1 and $999.', '!'); return; }
        SS.state.overrides.boxPrices[boxId] = val; persistOrWarn();
        refreshStorefront();
        SS.toast(`${b.name} is now ${fmt(val)}`);
        return;
      }
      const soldId = t.getAttribute('data-soldout-toggle');
      if (soldId) {
        const p = SS.getProduct(soldId);
        if (t.checked) SS.state.overrides.soldOut[soldId] = true; else delete SS.state.overrides.soldOut[soldId];
        const txt = t.closest('.switch') ? t.closest('.switch').querySelector('.switch__text') : null;
        if (txt) txt.textContent = t.checked ? 'Sold out' : 'Available';
        persistOrWarn();
        refreshStorefront(); renderPhotoList();
        SS.toast(t.checked ? `${p.name} marked sold out — add buttons are hidden` : `${p.name} is available again`);
      }
    });

    drawer.addEventListener('input', (e) => {
      const t = e.target; if (!(t instanceof HTMLInputElement)) return;
      if (t.id === 'portraitX' || t.id === 'portraitY' || t.id === 'portraitZoom') {
        const pt = SS.state.overrides.portrait; if (!pt) return;
        pt.x = Number($('#portraitX').value); pt.y = Number($('#portraitY').value); pt.zoom = Number($('#portraitZoom').value) / 100;
        $('#posXOut').textContent = pt.x + '%'; $('#posYOut').textContent = pt.y + '%'; $('#zoomOut').textContent = pt.zoom.toFixed(2).replace(/0$/, '') + '×';
        applyPortraitLive(); SS.saveOverrides();
      }
    });
  };
})();
