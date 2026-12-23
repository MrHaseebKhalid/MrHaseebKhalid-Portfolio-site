/**
 * Smooth, weighted scrolling with Lenis, desktop only.
 *
 * Why: wheel scrolling on desktop moves in hard steps, which makes the
 * scrubbed animations (About words, pipeline wire, project reel) feel jumpy.
 * Lenis eases the page between wheel steps so every scrubbed effect glides.
 *
 * Who gets it: mouse and trackpad users without reduced motion. Touch
 * screens already scroll with momentum, and fighting native touch scrolling
 * feels worse, so phones and tablets keep it.
 *
 * The page still scrolls natively underneath (window.scrollY stays real),
 * so ScrollTrigger, the shift clock and the progress line need no changes.
 */
(function () {
  'use strict';

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduced || typeof window.Lenis === 'undefined') return;

  var lenis = new window.Lenis({
    autoRaf: !window.gsap,   // without GSAP, Lenis runs its own frame loop
    anchors: true,           // in-page links glide too; honours scroll-padding-top
    lerp: 0.1,               // how much of the gap to close each frame (lower = floatier)
    wheelMultiplier: 1,
  });
  window.lenis = lenis; // handy from the console when tuning

  // One frame loop for everything: GSAP's ticker drives Lenis, and every
  // Lenis scroll tells ScrollTrigger to update in the same frame.
  if (window.gsap) {
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); }); // seconds -> ms
    window.gsap.ticker.lagSmoothing(0); // no catch-up jumps after a slow frame
  }

  // The lightbox and the mobile menu lock the page with body overflow:hidden.
  // Lenis would keep easing underneath, so pause it while the body is locked.
  new MutationObserver(function () {
    if (document.body.style.overflow === 'hidden') lenis.stop();
    else lenis.start();
  }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
})();
