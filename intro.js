/* SHERRI SWEETS — intro.js
   Branded audio intro curtain + compact "Sherri Sweets Jingle" player.
   Browsers block sound until a gesture, so the curtain invites a tap on
   "Play the jingle & step inside" (or enters quietly). After that, the
   jingle keeps playing while the visitor browses, with play / pause / replay
   and a visible progress ring. Shown once per browser session; force a
   repeat with ?intro=1, or skip with ?intro=0. */
(function () {
  'use strict';

  const SS = window.SS;

  SS.initIntro = function () {
    const intro = SS.$('#intro');
    const playBtn = SS.$('#introPlay');
    const quietBtn = SS.$('#introQuiet');
    const player = SS.$('#jinglePlayer');
    const audio = SS.$('#jingleAudio');
    if (!intro || !playBtn || !quietBtn || !player || !audio) return;

    const STORE_KEY = 'sherri-jingle-intro-v1';
    const FALLBACK_DURATION = 18.08;
    const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const statusEl = SS.$('#jingleStatus', player);

    let introOpen = false;
    let closeTimer = 0;
    let rafId = 0;
    let pendingNotice = '';
    let lastStatus = '';

    function readFlag() { try { return sessionStorage.getItem(STORE_KEY); } catch (e) { return null; } }
    function writeFlag(v) { try { sessionStorage.setItem(STORE_KEY, v); } catch (e) { /* private mode */ } }
    function duration() { return (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : FALLBACK_DURATION; }
    function fmt(sec) { sec = Math.max(0, Math.floor(sec || 0)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }

    function stateName() {
      if (audio.error) return 'error';
      if (audio.ended) return 'ended';
      if (!audio.paused) return 'playing';
      if (audio.currentTime > 0.05) return 'paused';
      return 'idle';
    }

    /* One function keeps the player's state, labels, progress ring and
       progress bar in sync with the <audio> element. */
    function syncPlayer(force) {
      const st = stateName();
      const dur = duration();
      const cur = Math.min(Math.max(audio.currentTime || 0, 0), dur);
      const p = dur > 0 ? Math.min(1, cur / dur) : 0;

      player.style.setProperty('--p', p.toFixed(4));
      player.style.setProperty('--deg', (p * 360).toFixed(1) + 'deg');
      if (player.dataset.state !== st) player.dataset.state = st;
      const expanded = (st === 'playing' || st === 'paused' || st === 'error') ? 'true' : 'false';
      if (player.dataset.expanded !== expanded) player.dataset.expanded = expanded;

      let status = '', label = '', title = '';
      if (st === 'playing') {
        status = 'Playing · ' + fmt(cur); label = 'Pause the SHERRI SWEETS jingle'; title = 'Pause the jingle';
      } else if (st === 'paused') {
        status = 'Paused · ' + fmt(cur) + ' / ' + fmt(dur); label = 'Resume the SHERRI SWEETS jingle'; title = 'Resume the jingle';
      } else if (st === 'ended') {
        status = 'Tap to replay · ' + fmt(dur); label = 'Replay the SHERRI SWEETS jingle'; title = 'Replay the jingle';
      } else if (st === 'error') {
        status = 'Jingle unavailable — tap to retry'; label = 'Retry the SHERRI SWEETS jingle'; title = 'Retry the jingle';
      } else {
        status = 'Tap to play · ' + fmt(dur); label = 'Play the SHERRI SWEETS jingle (' + fmt(dur) + ')'; title = 'Play the jingle';
      }

      if (force || player.getAttribute('aria-label') !== label) player.setAttribute('aria-label', label);
      if (player.getAttribute('title') !== title) player.setAttribute('title', title);
      if (statusEl && (force || status !== lastStatus)) { statusEl.textContent = status; lastStatus = status; }
    }

    /* Smooth progress while playing; timeupdate still covers pauses / seeking / throttled tabs. */
    function loop() {
      syncPlayer(false);
      if (!audio.paused && !audio.ended && !audio.error) rafId = requestAnimationFrame(loop);
      else rafId = 0;
    }
    function startLoop() { if (!rafId) rafId = requestAnimationFrame(loop); }

    ['play', 'playing', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange', 'seeked', 'error'].forEach((ev) => {
      audio.addEventListener(ev, () => { syncPlayer(ev === 'error' || ev === 'loadedmetadata'); if (!audio.paused) startLoop(); });
    });

    function failNotice() {
      if (!audio.error) pendingNotice = 'The jingle was blocked by your browser — tap the gold music button anytime to play it.';
      else pendingNotice = 'The jingle could not start right now — tap the gold music button to try again.';
    }

    /* Intro curtain */
    function showPlayer() {
      syncPlayer(true);
      if (player.hidden) {
        player.hidden = false;
        requestAnimationFrame(() => player.classList.add('is-visible'));
      } else {
        player.classList.add('is-visible');
      }
    }

    function finishEnter() {
      intro.hidden = true;
      intro.classList.remove('is-leaving');
      intro.removeAttribute('inert');
      if (!SS.state.overlay) document.body.classList.remove('is-locked');
      showPlayer();
      const main = SS.$('#main');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
        main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
      }
      if (pendingNotice) { SS.toast(pendingNotice); pendingNotice = ''; }
    }

    function enter(withSound) {
      if (!introOpen) return;
      introOpen = false;
      clearTimeout(closeTimer);

      if (withSound) {
        writeFlag('played');
        try { audio.currentTime = 0; } catch (e) { /* noop */ }
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {
          writeFlag('skipped'); failNotice(); syncPlayer(true);
          if (intro.hidden) { SS.toast(pendingNotice); pendingNotice = ''; }
        });
      } else {
        writeFlag('skipped');
      }

      intro.classList.add('is-leaving');
      intro.setAttribute('inert', '');
      playBtn.disabled = true; quietBtn.disabled = true;
      closeTimer = setTimeout(() => {
        playBtn.disabled = false; quietBtn.disabled = false;
        finishEnter();
      }, reduceMotion ? 0 : 660);
    }

    function showIntro() {
      introOpen = true;
      player.hidden = true;
      player.classList.remove('is-visible');
      intro.hidden = false;
      document.body.classList.add('is-locked');
      syncPlayer(true);
      requestAnimationFrame(() => {
        try { playBtn.focus({ preventScroll: true }); } catch (e) { playBtn.focus(); }
      });
    }

    /* Persistent jingle player */
    function togglePlayback() {
      if (!audio.paused) { audio.pause(); return; }
      if (audio.error) { try { audio.load(); } catch (e) { /* noop */ } }
      if (audio.ended || audio.currentTime >= duration() - 0.05) { try { audio.currentTime = 0; } catch (e) { /* noop */ } }
      let p;
      try { p = audio.play(); } catch (e) { p = null; syncPlayer(true); return; }
      if (p && typeof p.catch === 'function') p.catch(() => {
        syncPlayer(true);
        SS.toast('The jingle could not start. Tap the gold music button to try again.');
      });
    }

    playBtn.addEventListener('click', () => enter(true));
    quietBtn.addEventListener('click', () => enter(false));
    player.addEventListener('click', togglePlayback);

    document.addEventListener('keydown', (e) => {
      if (!introOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); enter(false); return; }
      if (e.key === 'Tab') {
        const items = [playBtn, quietBtn];
        const active = document.activeElement;
        if (e.shiftKey && (active === items[0] || !intro.contains(active))) { e.preventDefault(); quietBtn.focus(); }
        else if (!e.shiftKey && (active === items[1] || !intro.contains(active))) { e.preventDefault(); playBtn.focus(); }
      }
    });

    /* Decide whether to show the welcome curtain this visit */
    const params = new URLSearchParams(location.search);
    const introParam = params.get('intro');
    if (introParam === '0') { writeFlag('skipped'); }
    const shouldShow = introParam === '1' || (!introParam && !readFlag());
    if (shouldShow) showIntro(); else showPlayer();
  };
})();
