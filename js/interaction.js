/**
 * Pointer effects for mouse and trackpad users only:
 * a two-part cursor, magnetic buttons, ghost buttons that fill from the
 * side the pointer came in, a spotlight that follows the pointer across
 * cards, a light 3D tilt on the Now panels and project screenshots.
 * Touch screens and reduced motion get none of this.
 */
(function () {
  'use strict';

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine) return;

  /* ---------- Spotlight (also fine with reduced motion: it's not movement) ---------- */
  document.querySelectorAll('.spotlight').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--sx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--sy', (e.clientY - r.top) + 'px');
    });
  });

  if (reduced) return;

  var root = document.documentElement;

  /* ---------- Cursor ---------- */
  var cursor = document.querySelector('.cursor');
  if (cursor) {
    root.classList.add('has-cursor');
    var dot = cursor.querySelector('.cursor__dot');
    var ring = cursor.querySelector('.cursor__ring');
    var x = -100, y = -100, rx = -100, ry = -100;
    var shown = false;

    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!shown) { rx = x; ry = y; shown = true; cursor.style.opacity = '1'; }
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    }, { passive: true });

    (function follow() {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(follow);
    })();

    document.addEventListener('pointerleave', function () { cursor.style.opacity = '0'; shown = false; });
    window.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });

    var hoverSel = 'a, button, [role="button"], input, textarea, label';
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      cursor.classList.toggle('is-hover', !!(t.closest && t.closest(hoverSel)));
      cursor.classList.toggle('is-agent', !!(t.closest && t.closest('.agent, .repo, .terminal')));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.magnetic').forEach(function (btn) {
    var strength = 0.32;
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var mx = (e.clientX - (r.left + r.width / 2)) * strength;
      var my = (e.clientY - (r.top + r.height / 2)) * strength;
      btn.style.setProperty('--mx', mx.toFixed(1) + 'px');
      btn.style.setProperty('--my', my.toFixed(1) + 'px');
    });
    btn.addEventListener('pointerleave', function () {
      btn.style.setProperty('--mx', '0px');
      btn.style.setProperty('--my', '0px');
    });
  });

  /* ---------- Ghost buttons fill from where the pointer enters ---------- */
  // The CSS grows an ember circle from --fx/--fy; recording the entry and
  // exit points makes the fill open toward and drain away from the pointer.
  document.querySelectorAll('.btn--ghost').forEach(function (btn) {
    function mark(e) {
      var r = btn.getBoundingClientRect();
      btn.style.setProperty('--fx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      btn.style.setProperty('--fy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }
    btn.addEventListener('pointerenter', mark);
    btn.addEventListener('pointerleave', mark);
  });

  /* ---------- Tilt on the Now panels ---------- */
  document.querySelectorAll('.now .panel').forEach(function (panel) {
    panel.addEventListener('pointermove', function (e) {
      var r = panel.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      panel.style.transform = 'perspective(900px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg) translateY(-4px)';
    });
    panel.addEventListener('pointerleave', function () {
      panel.style.transform = '';
    });
  });

  /* ---------- Project screenshots: 3D tilt with an ember glare ----------
     The screenshot <img> already carries GSAP's parallax transform, so the
     tilt goes on its frame (.project__shot) instead; the two never touch.
     quickTo eases toward each new pointer position instead of snapping. */
  if (window.gsap) {
    document.querySelectorAll('.project__shot').forEach(function (shot) {
      var rx = window.gsap.quickTo(shot, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = window.gsap.quickTo(shot, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      window.gsap.set(shot, { transformPerspective: 900 });
      shot.addEventListener('pointermove', function (e) {
        var r = shot.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;   // 0 at the left edge, 1 at the right
        var py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 10);                        // at most 5deg either way
        rx((0.5 - py) * 8);
        shot.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        shot.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      shot.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  /* ---------- Footer wordmark: letters lift around the pointer ---------- */
  var mark = document.querySelector('.footer__wordmark');
  if (mark) {
    mark.addEventListener('pointermove', function (e) {
      var chars = mark.querySelectorAll('.ch');
      chars.forEach(function (c) {
        var r = c.getBoundingClientRect();
        var d = Math.abs(e.clientX - (r.left + r.width / 2));
        var lift = Math.max(0, 1 - d / 160);
        c.style.transform = 'translateY(' + (-lift * 14).toFixed(1) + 'px)';
        c.style.transition = 'transform 0.25s cubic-bezier(0.22,1,0.36,1)';
      });
    });
    mark.addEventListener('pointerleave', function () {
      mark.querySelectorAll('.ch').forEach(function (c) { c.style.transform = ''; });
    });
  }
})();
