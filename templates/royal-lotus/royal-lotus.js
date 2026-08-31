/* ==========================================================================
   Royal Lotus — invitation behaviour
   Gate sequence (rope -> diyas -> lotus -> doors), countdown, music, RSVP.
   ========================================================================== */
(function () {
  'use strict';
  window.__vgReady = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var root    = document.querySelector('.rl');
  var gate    = document.querySelector('.gate');
  var rope    = document.querySelector('.rope');
  var lotus   = document.querySelector('.lotus-btn');
  var prompt  = document.querySelector('.gate__prompt');
  var audio   = document.getElementById('rl-music');

  var isLit  = false;
  var isOpen = false;

  /* ---------- Prompt copy swap ---------- */
  function setPrompt(text) {
    if (!prompt) return;
    prompt.classList.add('is-swapping');
    window.setTimeout(function () {
      prompt.textContent = text;
      prompt.classList.remove('is-swapping');
    }, 420);
  }

  /* ---------- Step 1: light the diyas ---------- */
  function lightUp() {
    if (isLit || !gate) return;
    isLit = true;
    gate.classList.add('is-lit');
    if (rope) {
      rope.classList.add('is-done');
      rope.setAttribute('tabindex', '-1');
      rope.setAttribute('aria-hidden', 'true');
    }
    setPrompt('Tap the lotus to join us');
    if (lotus) {
      lotus.disabled = false;
      // Move focus onward for keyboard users once the lotus becomes live.
      window.setTimeout(function () { lotus.focus({ preventScroll: true }); }, 700);
    }
  }

  /* ---------- Step 2: open the gate ---------- */
  function openGate() {
    if (isOpen || !isLit || !gate || !root) return;
    isOpen = true;
    gate.classList.add('is-open');
    root.classList.add('is-open');
    root.classList.remove('is-locked');

    window.setTimeout(function () {
      gate.setAttribute('aria-hidden', 'true');
      var main = document.getElementById('rl-main');
      if (main) main.removeAttribute('aria-hidden');
    }, 1600);

    playMusic();
  }

  /* ---------- Rope: drag or click ---------- */
  if (rope) {
    var startY = 0, pulling = false, moved = 0;
    var MAX = 92, TRIGGER = 58;

    rope.addEventListener('pointerdown', function (e) {
      if (isLit) return;
      pulling = true; moved = 0;
      startY = e.clientY;
      rope.classList.add('is-pulling');
      try { rope.setPointerCapture(e.pointerId); } catch (err) { /* no capture available */ }
    });

    rope.addEventListener('pointermove', function (e) {
      if (!pulling || isLit) return;
      var dy = Math.max(0, Math.min(MAX, e.clientY - startY));
      moved = dy;
      rope.style.setProperty('--pull', dy);
      if (dy >= TRIGGER) {
        release();
        lightUp();
      }
    });

    function release() {
      if (!pulling) return;
      pulling = false;
      rope.classList.remove('is-pulling');
      rope.style.setProperty('--pull', 0);
    }

    rope.addEventListener('pointerup', release);
    rope.addEventListener('pointercancel', release);

    // A plain tap or an Enter/Space press works just as well as a full drag.
    rope.addEventListener('click', function () {
      if (moved < TRIGGER) lightUp();
    });
  }

  /* ---------- Lotus ---------- */
  if (lotus) {
    lotus.disabled = true;
    lotus.addEventListener('click', openGate);
  }

  /* ---------- Music ---------- */
  var wantsMusic = true;
  function playMusic() {
    if (!audio || !wantsMusic) return;
    audio.volume = 0.42;
    var p = audio.play();
    // No audio file dropped in yet, or the browser blocked it — fail quietly.
    if (p && typeof p.catch === 'function') {
      p.catch(function () { setMusicButton(false); });
    }
  }
  function setMusicButton(on) {
    var btn = document.querySelector('[data-music]');
    if (btn) btn.setAttribute('aria-pressed', String(on));
  }
  var musicBtn = document.querySelector('[data-music]');
  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (!audio) return;
      if (audio.paused) {
        wantsMusic = true;
        playMusic();
        setMusicButton(true);
      } else {
        audio.pause();
        wantsMusic = false;
        setMusicButton(false);
      }
    });
    if (audio) {
      audio.addEventListener('playing', function () { setMusicButton(true); });
      audio.addEventListener('pause',   function () { setMusicButton(false); });
    }
  }

  /* ---------- Countdown ---------- */
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var target = new Date(cd.getAttribute('data-countdown')).getTime();
    var out = {
      d: cd.querySelector('[data-d]'),
      h: cd.querySelector('[data-h]'),
      m: cd.querySelector('[data-m]'),
      s: cd.querySelector('[data-s]')
    };
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };

    var tick = function () {
      var diff = target - Date.now();
      if (isNaN(target)) return;

      if (diff <= 0) {
        cd.innerHTML = '<p class="rl-countdown__done">Today we become one. Thank you for being here.</p>';
        window.clearInterval(timer);
        return;
      }
      var s = Math.floor(diff / 1000);
      if (out.d) out.d.textContent = Math.floor(s / 86400);
      if (out.h) out.h.textContent = pad(Math.floor(s % 86400 / 3600));
      if (out.m) out.m.textContent = pad(Math.floor(s % 3600 / 60));
      if (out.s) out.s.textContent = pad(s % 60);
    };
    tick();
    var timer = window.setInterval(tick, 1000);
  }

  /* ---------- Scroll progress ---------- */
  var bar = document.querySelector('.rl-progress');
  if (bar) {
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (revealables.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      revealables.forEach(function (el) { io.observe(el); });
    }
  }
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = parseInt(group.getAttribute('data-stagger'), 10) || 70;
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--delay', (i * step) + 'ms');
    });
  });

  /* ---------- Smooth in-page links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- RSVP ----------
     Front-end only. Point `action` at your endpoint (Google Apps Script,
     Formspree, or the VideoGiri backend) to start collecting real responses. */
  var form = document.querySelector('[data-rsvp]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var attending = (form.querySelector('[name="attending"]') || {}).value || 'yes';
      var first = name.trim().split(/\s+/)[0] || 'friend';

      if (status) {
        status.textContent = attending === 'yes'
          ? 'Thank you, ' + first + '. Your seat is saved — we cannot wait to celebrate with you.'
          : 'Thank you for letting us know, ' + first + '. You will be dearly missed.';
        status.hidden = false;
      }
      form.reset();
      if (status) status.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
