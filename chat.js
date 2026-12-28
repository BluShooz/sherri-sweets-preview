/* SHERRI SWEETS — chat.js
   "Ask Sherri" AI assistant preview. Answers come from a built-in, Sherri-approved FAQ knowledge base
   with explicit guardrails: never guesses on allergens, hands off to a human when unsure, clearly labeled AI. */
(function () {
  'use strict';

  const SS = window.SS; const D = SS.D;
  const { $, $$, esc } = SS;

  const GREETING = "Hi there — I'm **Ask Sherri**, your AI dessert guide. ✦\n\nI can help you pick something delicious, explain the menu, or walk you through building a Sweet Box. What are you in the mood for?";
  const HANDOFF_LABEL = 'Leave this with Sherri’s team';

  let seeded = false;
  let busy = false;
  let lastUserText = '';

  function formatReply(text) {
    return esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function scrollBottom() {
    const log = $('#chatLog'); if (!log) return;
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }

  function bubbleHTML(msg) {
    const who = msg.role === 'user' ? 'user' : 'bot';
    const avatar = who === 'bot' ? '<span class="msg__avatar" aria-hidden="true">S</span>' : '';
    const acts = (msg.actions || []).map((a) => {
      if (a.href) return `<a class="msg__action" href="${esc(a.href)}" data-chat-action>${esc(a.label)} <span aria-hidden="true">→</span></a>`;
      return `<button type="button" class="msg__action msg__action--handoff" data-chat-handoff data-handoff-question="${esc(a.question || 'Customer question')}">${esc(a.label)}</button>`;
    }).join('');
    return `<div class="msg msg--${who}">${avatar}<div class="msg__bubble">${formatReply(msg.text)}${acts ? `<div class="msg__actions">${acts}</div>` : ''}</div></div>`;
  }

  function push(msg) {
    const log = $('#chatLog'); if (!log) return;
    log.insertAdjacentHTML('beforeend', bubbleHTML(msg));
    scrollBottom();
  }

  function showTyping() {
    const log = $('#chatLog'); if (!log) return;
    log.insertAdjacentHTML('beforeend', '<div class="msg msg--bot msg--typing" id="chatTyping"><span class="msg__avatar" aria-hidden="true">S</span><div class="msg__bubble" aria-label="Ask Sherri is typing"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div></div>');
    scrollBottom();
  }
  function hideTyping() { const t = $('#chatTyping'); if (t) t.remove(); }

  function matchReply(text) {
    const t = text.trim();
    for (const entry of D.chatKB) {
      if (entry.test.test(t)) return entry;
    }
    return null;
  }

  function ask(text) {
    const clean = String(text || '').trim();
    if (!clean || busy) return;
    busy = true; lastUserText = clean;
    closeHandoff();
    push({ role: 'user', text: clean });
    const input = $('#chatInput'); if (input) input.value = '';
    showTyping();
    const entry = matchReply(clean);
    const reply = entry ? entry.reply : D.chatFallback;
    const actions = entry ? (entry.actions ? entry.actions.slice() : []) : [];
    if (!entry || entry.handoff) {
      actions.push({ label: HANDOFF_LABEL, question: (entry && entry.handoffQuestion) || 'Customer question', handoff: true });
    }
    const delay = 520 + Math.floor(Math.random() * 420);
    setTimeout(() => {
      hideTyping();
      push({ role: 'bot', text: reply, actions });
      busy = false;
      if (SS.state.overlay === $('#chatDrawer') && window.innerWidth >= 900) { const inp = $('#chatInput'); if (inp) inp.focus({ preventScroll: true }); }
    }, delay);
  }

  /* ---------- Human handoff card ---------- */
  function openHandoff(question) {
    const wrap = $('#chatHandoff'); if (!wrap) return;
    const original = lastUserText ? `\n\n(They asked: “${lastUserText.slice(0, 140)}”)` : '';
    const value = (question || 'Customer question') + original;
    wrap.innerHTML = `<div class="chat-handoff__card">
      <p class="chat-handoff__title"><span aria-hidden="true">✎</span> Leave it with Sherri’s team</p>
      <label class="sr-only" for="handoffQuestion">Your question for the team</label>
      <textarea class="input" id="handoffQuestion" rows="3" maxlength="400" placeholder="Tell us what you need and we’ll confirm directly.">${esc(value)}</textarea>
      <label class="sr-only" for="handoffEmail">Your email, optional</label>
      <input class="input" id="handoffEmail" type="email" placeholder="Email (optional — so the team can reply)" autocomplete="email">
      <div class="chat-handoff__actions">
        <button class="btn btn--primary btn--sm" type="button" id="handoffSend">Send to the team</button>
        <button class="chat-handoff__cancel" type="button" id="handoffCancel">Cancel</button>
      </div>
    </div>`;
    wrap.hidden = false;
    scrollBottom();
    const ta = $('#handoffQuestion'); if (ta) setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 60);
  }

  function closeHandoff() {
    const wrap = $('#chatHandoff'); if (!wrap) return;
    wrap.hidden = true; wrap.innerHTML = '';
  }

  function sendHandoff() {
    const ta = $('#handoffQuestion'), em = $('#handoffEmail');
    if (!ta) return;
    const q = ta.value.trim();
    if (!q) { ta.focus(); return; }
    const email = em ? em.value.trim() : '';
    closeHandoff();
    push({
      role: 'bot',
      text: `Noted — thank you. On the live site, this would go straight to Sherri’s team inbox${email ? ` and they’d reply to ${email}` : ''}, with a confirmation that it was received.\n\nThis preview runs entirely in your browser, so nothing has actually been sent. Is there anything else I can help with while you’re here?`
    });
    SS.toast('Question flagged for the team — preview only, nothing was sent');
    const inp = $('#chatInput'); if (inp && window.innerWidth >= 900) inp.focus({ preventScroll: true });
  }

  SS.openChat = function () {
    const drawer = $('#chatDrawer'); if (!drawer) return;
    SS.openOverlay(drawer, { focus: drawer });
    if (!seeded) {
      seeded = true;
      const log = $('#chatLog');
      if (log) log.insertAdjacentHTML('beforeend', `<div class="msg msg--bot"><span class="msg__avatar" aria-hidden="true">S</span><div class="msg__bubble">${formatReply(GREETING)}</div></div>`);
    }
    scrollBottom();
    if (window.innerWidth >= 900) setTimeout(() => { if (SS.state.overlay === drawer) { const inp = $('#chatInput'); if (inp) try { inp.focus({ preventScroll: true }); } catch (e) { /* noop */ } } }, 520);
  };

  SS.initChat = function () {
    const chips = $('#chatChips');
    if (chips) chips.innerHTML = D.chatChips.map((c) => `<button class="chip" type="button" data-chip="${esc(c)}">${esc(c)}</button>`).join('');

    const form = $('#chatForm');
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); ask($('#chatInput').value); });

    const drawer = $('#chatDrawer');
    if (drawer) {
      drawer.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? e.target : null; if (!t) return;
        const chip = t.closest('[data-chip]');
        if (chip) { ask(chip.getAttribute('data-chip')); return; }
        const handoffBtn = t.closest('[data-chat-handoff]');
        if (handoffBtn) { openHandoff(handoffBtn.getAttribute('data-handoff-question')); return; }
        const action = t.closest('[data-chat-action]');
        if (action) {
          e.preventDefault();
          const href = action.getAttribute('href');
          SS.closeOverlay(drawer);
          if (href) { const target = document.querySelector(href); if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180); }
          return;
        }
        if (t.closest('#handoffSend')) { sendHandoff(); return; }
        if (t.closest('#handoffCancel')) { closeHandoff(); if (window.innerWidth >= 900) { const inp = $('#chatInput'); if (inp) inp.focus({ preventScroll: true }); } return; }
      });
    }
  };
})();
