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

    // Read the clock ourselves instead of trusting the rAF timestamp: some
    // browsers (and headless ones) hand rAF a frame time that lags
    // performance.now(), which could leave the label scrambled.
    function frame() {
      var p = Math.min(1, (performance.now() - start) / duration);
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

    // Safety net: if frames stall (background tab, throttled renderer), still
    // land on the real text shortly after the animation should have ended.
    clearTimeout(el._decodeDone);
    el._decodeDone = setTimeout(function () {
      if (el._decodeRaf) cancelAnimationFrame(el._decodeRaf);
      el._decodeRaf = null;
      el.textContent = final;
      if (opts.lockWidth) el.style.width = '';
    }, duration + 150);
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

  /* ---------- Scroll progress line ----------
     Only the element lives here; its width comes from --scroll-p, which
     the shift clock in script.js already updates on every scroll frame. */
  safe('progress', function () {
    var bar = document.createElement('div');
    bar.className = 'progress-line';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  });

  /* ---------- Embers rising behind Contact ---------- */
  safe('embers', function () {
    if (reduced) return;
    var section = document.getElementById('contact');
    if (!section) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'embers';
    canvas.setAttribute('aria-hidden', 'true');
    section.prepend(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var css = getComputedStyle(document.documentElement);
    function rgb(name, fb) {
      var v = css.getPropertyValue(name).split(',').map(function (n) { return parseInt(n, 10); });
      return v.length === 3 && v.every(function (n) { return !isNaN(n); }) ? v : fb;
    }
    var COLORS = [rgb('--ember-rgb', [255, 138, 61]), rgb('--dawn-rgb', [255, 94, 43]), [255, 200, 150]];

    var W = 0, H = 0, dpr = 1, sparks = [], running = false, last = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var target = Math.round(Math.min(90, Math.max(28, W / 18)));
      while (sparks.length < target) sparks.push(spawn(true));
      sparks.length = target;
    }

    function spawn(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.8,
        vy: 14 + Math.random() * 34,
        sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      };
    }

    function tick(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < sparks.length; i++) {
        var s = sparks[i];
        s.life += dt;
        s.y -= s.vy * dt;
        var x = s.x + Math.sin(s.phase + s.life * 1.3) * s.sway;
        // fade in from the bottom, fade out toward the top
        var h = s.y / H;
        var a = Math.max(0, Math.min(1, (1 - h) * 3)) * Math.max(0, Math.min(1, h * 1.6));
        a *= 0.55 + 0.45 * Math.sin(s.life * 9 + s.phase); // flicker
        if (s.y < -10) { sparks[i] = spawn(false); continue; }
        var g = ctx.createRadialGradient(x, s.y, 0, x, s.y, s.r * 5);
        g.addColorStop(0, 'rgba(' + s.c[0] + ',' + s.c[1] + ',' + s.c[2] + ',' + (0.9 * a).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + s.c[0] + ',' + s.c[1] + ',' + s.c[2] + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, s.y, s.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(tick);
    }

    function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(tick); }
    function stop() { running = false; }

    resize();
    window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting && !document.hidden) start(); else stop();
      }, { rootMargin: '120px 0px' }).observe(section);
    } else {
      start();
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  });
})();
