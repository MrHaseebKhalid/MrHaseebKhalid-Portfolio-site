/**
 * Small effects that sit on top of the scroll choreography in motion.js.
 * Every effect is wrapped in safe() so one failure never stops the rest,
 * all of them are skipped for reduced motion, and the page reads the same
 * if this file never loads.
 */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function safe(name, fn) {
    try { fn(); } catch (err) { if (window.console) console.warn('[effects] ' + name, err); }
  }

  /* ---------- Decode: letters settle from random glyphs to the real text ---------- */
  var GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+/<>=';
  var DIGITS = '0123456789';

  function decode(el, opts) {
    opts = opts || {};
    var final = el.dataset.decodeText || el.textContent;
    el.dataset.decodeText = final;
    if (el._decodeRaf) cancelAnimationFrame(el._decodeRaf);
    var duration = opts.duration || 700;
    var start = performance.now();
    // Random glyphs are wider or narrower than the real letters; pin the width
    // so nothing around the element (like the sliding nav pill) jumps.
    if (opts.lockWidth) el.style.width = el.getBoundingClientRect().width + 'px';
    var pool = /^[\d:]+$/.test(final) ? DIGITS : GLYPHS;

    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var out = '';
      for (var i = 0; i < final.length; i++) {
        var ch = final[i];
        // each letter locks in a little after the one before it
        var lockAt = (i / final.length) * 0.7 + 0.3;
        if (p >= lockAt || ch === ' ' || ch === ':' || ch === '.' || ch === ',') out += ch;
        else out += pool[(Math.random() * pool.length) | 0];
      }
      el.textContent = out;
      if (p < 1) el._decodeRaf = requestAnimationFrame(frame);
      else {
        el.textContent = final;
        el._decodeRaf = null;
        if (opts.lockWidth) el.style.width = '';
      }
    }
    el._decodeRaf = requestAnimationFrame(frame);
  }

  function textNodesOf(el) {
    // decode only the visible words, keep child elements (like the clock pill) intact
    var parts = [];
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        var span = document.createElement('span');
        span.className = 'decode';
        span.textContent = n.textContent;
        n.replaceWith(span);
        parts.push(span);
      } else if (n.nodeType === 1) {
        parts.push(n);
      }
    });
    return parts;
  }

  safe('section-clocks', function () {
    if (reduced || !('IntersectionObserver' in window)) return;
    var heads = document.querySelectorAll('.section-head__time');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        entry.target._decodeParts.forEach(function (part, i) {
          setTimeout(function () { decode(part, { duration: i === 0 ? 650 : 900 }); }, i * 120);
        });
      });
    }, { rootMargin: '0px 0px -12% 0px' });

    heads.forEach(function (head) {
      // The scramble lasts under a second and ends on the real text, so screen
      // readers are left alone here (an aria-label on a <p> would be ignored anyway).
      head._decodeParts = textNodesOf(head);
      io.observe(head);
    });
  });

  safe('nav-decode', function () {
    if (reduced || !fine) return;
    document.querySelectorAll('.nav-link, .footer a[href^="#"]').forEach(function (link) {
      if (!link.children.length) {
        // links do honour aria-label, so assistive tech always hears the real word
        link.setAttribute('aria-label', link.textContent.trim());
        link.addEventListener('pointerenter', function () { decode(link, { duration: 420, lockWidth: true }); });
      }
    });
  });

  /* ---------- Scroll progress line ---------- */
  safe('progress', function () {
    var bar = document.createElement('div');
    bar.className = 'progress-line';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
