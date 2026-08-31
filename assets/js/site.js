/* ==========================================================================
   VideoGiri — Site behaviour
   Sticky header, mobile nav, template filtering, scroll reveal, forms.
   No dependencies. Progressive enhancement only.
   ========================================================================== */
(function () {
  'use strict';
  window.__vgReady = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.setAttribute('data-open', String(!open));
    });
    // Close after tapping a link
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-open', 'false');
      }
    });
    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-open', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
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
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealables.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Stagger helper: [data-stagger] children get delays ---------- */
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = parseInt(group.getAttribute('data-stagger'), 10) || 70;
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--delay', (i * step) + 'ms');
    });
  });

  /* ---------- Template category filter ---------- */
  var filterBar = document.querySelector('[data-filters]');
  if (filterBar) {
    var grid = document.querySelector('[data-tpl-grid]');
    var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('[data-cats]')) : [];
    var empty = grid ? grid.querySelector('.tpl-empty') : null;

    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;

      filterBar.querySelectorAll('.filter').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });

      var want = btn.getAttribute('data-cat');
      var shown = 0;

      cards.forEach(function (card) {
        var cats = card.getAttribute('data-cats').split(/\s+/);
        var match = want === 'all' || cats.indexOf(want) !== -1;
        card.hidden = !match;
        if (match) shown++;
      });

      if (empty) empty.hidden = shown !== 0;
    });
  }

  /* ---------- Current year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Demo form handling ----------
     These forms are front-end only. Wire the action to your backend,
     Formspree, or the Shopify contact endpoint before going live.       */
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      if (!status) return;
      var name = (form.querySelector('[name="name"]') || {}).value || 'there';
      status.textContent = 'Thank you, ' + name.split(' ')[0] +
        '. We have your details and will reply within 24 working hours.';
      status.hidden = false;
      form.reset();
      status.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    });
  });
})();
