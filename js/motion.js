/**
 * Scroll choreography (GSAP 3.13 + ScrollTrigger + SplitText).
 * One orchestrated opening (intro, then the hero), then the page reacts
 * to scrolling: titles rise line by line, the About story lights up as
 * you read, the build pipeline wires itself, the project reel scrolls
 * sideways on desktop, Method steps take focus one at a time, and dawn
 * breaks at Contact. Without GSAP or with reduced motion, nothing here
 * runs and every element is already visible.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function introDone() {
    try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
    root.classList.remove('intro-on');
    window.dispatchEvent(new CustomEvent('intro:done'));
  }

  if (typeof window.gsap === 'undefined' || reduced) {
    root.classList.remove('motion', 'intro-on');
    introDone();
    return;
  }

  var gsap = window.gsap;
  var hasST = typeof window.ScrollTrigger !== 'undefined';
  var hasSplit = typeof window.SplitText !== 'undefined';
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(window.SplitText);
  var ST = window.ScrollTrigger;

  // If the boot fallback already gave up on motion, skip the hidden-start
  // entrances but keep the scroll effects.
  var entrances = root.classList.contains('motion');

  function safe(name, fn) {
    try { fn(); } catch (e) {
      if (window.console) console.warn('[motion] ' + name + ' failed', e);
    }
  }

  // SplitText wrapper so every caller handles a missing plugin the same way
  function split(el, opts) {
    if (!hasSplit) return null;
    return window.SplitText.create(el, opts);
  }

  /* ---------- Opening: intro, then hero ---------- */
  function heroIn() {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    var headNew = document.querySelector('.hero__line--new');
    var headOld = document.querySelector('.hero__line--old');

    tl.to('.hero__status', { opacity: 1, y: 0, duration: 0.8 }, 0)
      .from('.hero__status', { y: 16, duration: 0.8 }, 0);

    if (headOld) {
      tl.to(headOld, { opacity: 1, duration: 0.8 }, 0.1)
        .from(headOld, { y: 24, duration: 0.8 }, 0.1)
        .to(headOld, { '--strike': 1, duration: 0.7, ease: 'power2.inOut' }, 0.75);
    }

    if (headNew && hasSplit) {
      split(headNew, {
        type: 'lines, words',
        mask: 'lines',
        linesClass: 'ln',
        autoSplit: true,
        onSplit: function (self) {
          gsap.set(headNew, { visibility: 'visible' });
          return gsap.from(self.words, {
            yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.06, ease: 'expo.out', delay: 1.0,
          });
        },
      });
    } else if (headNew) {
      gsap.set(headNew, { visibility: 'visible' });
      tl.from(headNew, { opacity: 0, y: 30, duration: 0.9 }, 1.0);
    }

    tl.to('.hero__sub', { opacity: 1, duration: 0.9 }, 1.35)
      .from('.hero__sub', { y: 20, duration: 0.9 }, 1.35)
      .to('.hero__ctas', { opacity: 1, duration: 0.8 }, 1.5)
      .from('.hero__ctas > *', { y: 22, stagger: 0.08, duration: 0.8 }, 1.5)
      .to('.hero__stage', { opacity: 1, duration: 1.2 }, 0.3)
      .from('.hero__stage', { scale: 0.86, rotate: -6, duration: 1.6, ease: 'expo.out' }, 0.3)
      .from('.agent', { opacity: 0, scale: 0.4, stagger: 0.07, duration: 0.8, ease: 'back.out(2)' }, 0.8)
      .from('.console', { y: 40, opacity: 0, duration: 1 }, 1.1)
      .to('.hero__stats', { opacity: 1, duration: 0.8 }, 1.6)
      .from('.hero__stat', { y: 24, opacity: 0, stagger: 0.08, duration: 0.8 }, 1.6);

    // hero numbers count up as part of the opening, not on scroll
    gsap.utils.toArray('.hero__stats .count').forEach(function (el, i) {
      var end = parseFloat(el.dataset.count) || 0;
      var suffix = el.dataset.suffix || '';
      var o = { v: 0 };
      el.dataset.done = '1';
      el.textContent = '0' + suffix;
      tl.to(o, {
        v: end, duration: 1.4, ease: 'power3.out',
        onUpdate: function () { el.textContent = Math.round(o.v) + suffix; },
      }, 1.7 + i * 0.08);
    });

    return tl;
  }

  safe('opening', function () {
    var intro = document.getElementById('intro');
    if (!entrances) { introDone(); return; }

    if (root.classList.contains('intro-on') && intro) {
      var tl = gsap.timeline();
      tl.to('.intro__line', { opacity: 1, y: 0, stagger: 0.22, duration: 0.35, ease: 'power2.out' })
        .to('.intro__bar span', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0.1)
        .to(intro, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' }, '+=0.15')
        .add(function () { introDone(); heroIn(); }, '-=0.45');
      // Let people skip it
      intro.addEventListener('click', function () { tl.progress(1); });
      window.addEventListener('keydown', function onKey() { tl.progress(1); window.removeEventListener('keydown', onKey); });
    } else {
      introDone();
      heroIn();
    }
  });

  if (!hasST) return;

  /* ---------- Hero drifts away as you scroll ---------- */
  safe('hero-parallax', function () {
    gsap.to('.hero__stage', {
      yPercent: -10, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero__copy', {
      yPercent: -14, opacity: 0.2, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true },
    });
  });

  /* ---------- Count-ups ----------
     Real numbers only, read from data-count. The hero's stats count inside
     the opening timeline instead, so they're skipped here. */
  safe('counters', function () {
    gsap.utils.toArray('.count').forEach(function (el) {
      if (el.closest('.hero__stats')) return;
      var end = parseFloat(el.dataset.count) || 0;
      var suffix = el.dataset.suffix || '';
      var obj = { v: 0 };
      el.textContent = '0' + suffix;
      gsap.to(obj, {
        v: end, duration: 1.6, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.v) + suffix; },
      });
    });
  });

  /* ---------- Ticker: speed and lean follow the scroll ---------- */
  safe('ticker', function () {
    var track = document.querySelector('.ticker__track');
    if (!track) return;
    var loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    var items = track.querySelectorAll('.ticker__item');
    var skew = gsap.quickTo(items, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ST.create({
      onUpdate: function (self) {
        // Velocity is in px/s. Faster scrolling speeds the loop up (capped at
        // 7x), scrolling up runs it backwards, and the items lean into it.
        var v = self.getVelocity();
        var boost = gsap.utils.clamp(-6, 6, v / 400);
        gsap.to(loop, { timeScale: (self.direction === -1 ? -1 : 1) * (1 + Math.abs(boost)), duration: 0.3, overwrite: true });
        skew(gsap.utils.clamp(-10, 10, -v / 300));
      },
    });
    // Ease the speed back to 1x by 3% a frame once scrolling stops
    gsap.ticker.add(function () {
      if (Math.abs(loop.timeScale()) > 1.01) loop.timeScale(loop.timeScale() * 0.97);
    });
  });

  /* ---------- Section titles rise line by line ---------- */
  safe('titles', function () {
    gsap.utils.toArray('.section-title.split').forEach(function (el) {
      if (hasSplit) {
        split(el, {
          type: 'lines, words',
          mask: 'lines',
          linesClass: 'ln',
          autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, {
              yPercent: 105, duration: 1.1, stagger: 0.1, ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            });
          },
        });
      } else {
        gsap.from(el, { y: 40, opacity: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      }
    });

    gsap.utils.toArray('.section-head__time, .section-sub').forEach(function (el) {
      gsap.from(el, {
        y: 18, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
  });

  /* ---------- About: the story lights up word by word ---------- */
  safe('scrub', function () {
    var paras = gsap.utils.toArray('.scrub');
    if (!paras.length || !hasSplit) return;
    var words = [];
    paras.forEach(function (p) {
      var s = split(p, { type: 'words', wordsClass: 'w' });
      words = words.concat(s.words);
    });
    var lit = 0;
    ST.create({
      trigger: '.about__story',
      start: 'top 75%',
      end: 'bottom 55%',
      scrub: true,
      onUpdate: function (self) {
        // Light the first n words; only toggle the ones that changed since
        // the last frame, so long paragraphs stay cheap to scrub.
        var n = Math.round(self.progress * words.length);
        if (n === lit) return;
        for (var i = Math.min(n, lit); i < Math.max(n, lit); i++) {
          words[i].classList.toggle('is-lit', i < n);
        }
        lit = n;
      },
    });

    gsap.from('.stack li', {
      y: 16, opacity: 0, stagger: 0.04, duration: 0.6, ease: 'power3.out',
      scrollTrigger: { trigger: '.stack', start: 'top 92%', once: true },
    });
    gsap.from('.fact', {
      x: 30, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'expo.out',
      scrollTrigger: { trigger: '.about__facts', start: 'top 85%', once: true },
    });
  });

  /* ---------- Pipeline: the wire draws, steps switch on in order ---------- */
  safe('pipeline', function () {
    var pipe = document.getElementById('pipeline');
    if (!pipe) return;
    var steps = gsap.utils.toArray('.step', pipe);
    var wire = pipe.querySelector('.pipeline__wire');

    function placeWire() {
      var n = steps[0] && steps[0].querySelector('.step__n');
      var list = pipe.querySelector('.pipeline__steps');
      if (!n || !wire || !list) return;
      // layout offsets ignore transforms, so entrance animations can't skew this
      var y = list.offsetTop + steps[0].offsetTop + n.offsetTop + n.offsetHeight / 2 - 1;
      pipe.style.setProperty('--wire-y', y + 'px');
    }
    placeWire();
    ST.addEventListener('refreshInit', placeWire);

    gsap.from(steps, {
      y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'expo.out',
      scrollTrigger: { trigger: pipe, start: 'top 80%', once: true },
    });

    var state = { p: 0 };
    gsap.fromTo(state, { p: 0 }, {
      p: 1, ease: 'none',
      scrollTrigger: { trigger: pipe, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
      onUpdate: function () {
        pipe.style.setProperty('--wire-p', state.p.toFixed(3));
        // A step switches on just after the wire's light passes its number
        steps.forEach(function (s, i) {
          s.classList.toggle('is-on', state.p >= i / steps.length + 0.02);
        });
      },
    });
    pipe.style.setProperty('--wire-p', '0');
  });

  /* ---------- Now: panels deal in with depth ---------- */
  safe('now', function () {
    gsap.from('.now .panel', {
      y: 80, opacity: 0, rotateX: -12, transformOrigin: '50% 100%',
      stagger: 0.12, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.now__grid', start: 'top 82%', once: true },
    });
  });

  /* ---------- Services: offers rise in, then the how-it-runs strip ---------- */
  safe('services', function () {
    gsap.from('.services .offer', {
      y: 60, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.services__grid', start: 'top 85%', once: true },
    });
    gsap.from('.services__how', {
      y: 40, opacity: 0, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.services__how', start: 'top 88%', once: true },
    });
  });

  /* ---------- Work: case study opens, reel goes sideways on desktop ---------- */
  safe('case', function () {
    gsap.fromTo('.case', { clipPath: 'inset(12% 12% 12% 12% round 24px)', opacity: 0.3 }, {
      clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: '.case', start: 'top 82%', once: true },
    });
    gsap.from('.case__item', {
      y: 24, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.case__grid', start: 'top 85%', once: true },
    });
  });

  safe('reel', function () {
    var reel = document.getElementById('reel');
    var track = document.getElementById('reel-track');
    var bar = document.getElementById('reel-progress');
    if (!reel || !track) return;

    var mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', function () {
      reel.classList.add('is-reel');
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };

      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: reel,
          start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: function (self) { if (bar) gsap.set(bar, { scaleX: self.progress }); },
          onToggle: function (self) { document.body.classList.toggle('in-reel', self.isActive); },
        },
      });

      // inside the reel: screenshots drift against the scroll, cards tilt in
      gsap.utils.toArray('.project', track).forEach(function (card) {
        var img = card.querySelector('.project__shot img');
        if (img) {
          gsap.fromTo(img, { xPercent: -5, scale: 1.14 }, {
            xPercent: 5, scale: 1.14, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          });
        }
        var body = card.querySelector('.project__body');
        if (body) {
          gsap.fromTo(body.children, { x: 50 }, {
            x: 0, stagger: 0.04, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'left 35%', scrub: true },
          });
        }
      });

      return function () {
        reel.classList.remove('is-reel');
        document.body.classList.remove('in-reel');
        gsap.set([track].concat(gsap.utils.toArray('.project__body > *, .project__shot img', track)), { clearProps: 'transform' });
      };
    });

    mm.add('(max-width: 1023px)', function () {
      gsap.utils.toArray('.project', track).forEach(function (card) {
        var shot = card.querySelector('.project__shot');
        var tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
        tl.from(card, { y: 60, opacity: 0, duration: 1, ease: 'expo.out' });
        // the screenshot wipes open from the bottom, a beat after its card
        if (shot) {
          tl.fromTo(shot, { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, {
            clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.3, ease: 'expo.out',
            clearProps: 'clipPath',
          }, 0.1);
        }
      });
    });
  });

  /* ---------- GitHub ---------- */
  safe('github', function () {
    gsap.from('.repo', {
      x: -40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'expo.out',
      scrollTrigger: { trigger: '.gh', start: 'top 82%', once: true },
    });
    gsap.from('.terminal', {
      y: 40, opacity: 0, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.gh', start: 'top 82%', once: true },
    });
    gsap.from('.gh__commits li', {
      opacity: 0, x: 12, stagger: 0.09, duration: 0.5, ease: 'power2.out', delay: 0.3,
      scrollTrigger: { trigger: '.gh', start: 'top 82%', once: true },
    });
  });

  /* ---------- Method: one rule in focus at a time ---------- */
  safe('method', function () {
    var rules = gsap.utils.toArray('.rule');
    var big = document.getElementById('method-n');
    rules.forEach(function (rule, i) {
      ST.create({
        trigger: rule,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: function (self) {
          rule.classList.toggle('is-active', self.isActive);
          if (self.isActive && big && big.textContent !== String(i + 1)) {
            gsap.fromTo(big, { yPercent: self.direction > 0 ? 40 : -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
            big.textContent = String(i + 1);
          }
        },
      });
    });
  });

  /* ---------- Dawn ---------- */
  safe('newsletter', function () {
    gsap.from('.newsletter-form', {
      y: 60, opacity: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.newsletter', start: 'top 80%', once: true },
    });
  });

  safe('contact', function () {
    var title = document.querySelector('.contact__title');
    if (!title) return;
    var words = title.querySelectorAll('.contact__word');
    words.forEach(function (w) {
      if (!hasSplit) return;
      var s = split(w, { type: 'chars' });
      gsap.from(s.chars, {
        yPercent: 110, rotate: 8, opacity: 0, stagger: 0.035, duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: title, start: 'top 85%', once: true },
      });
    });
    // Letters pull together and the ember bar draws under the title on the
    // same stretch of scroll, so both land at the same moment.
    var draw = { p: 0 };
    title.style.setProperty('--line-p', '0');
    gsap.timeline({
      scrollTrigger: { trigger: title, start: 'top 95%', end: 'top 35%', scrub: true },
    })
      .fromTo(title, { letterSpacing: '0.02em' }, { letterSpacing: '-0.04em', ease: 'none' }, 0)
      .to(draw, {
        p: 1, ease: 'none',
        onUpdate: function () { title.style.setProperty('--line-p', draw.p.toFixed(3)); },
      }, 0);
    gsap.from('.contact-form, .contact__panel', {
      y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.contact__grid', start: 'top 85%', once: true },
    });
    gsap.from('.social-link', {
      x: 30, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: '.social-links', start: 'top 92%', once: true },
    });
  });

  /* ---------- Footer wordmark ---------- */
  safe('footer', function () {
    var mark = document.querySelector('.footer__wordmark span');
    if (!mark) return;
    var text = mark.textContent;
    mark.textContent = '';
    text.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      mark.appendChild(s);
    });
    gsap.from(mark.children, {
      yPercent: 100, opacity: 0, stagger: 0.03, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.footer', start: 'top 95%', once: true },
    });
    // Kinetic type: the wordmark gains weight as you reach the end of the page.
    // Only the weight axis moves, so the width stays inside the viewport
    // (a wider 'wdth' would push this nowrap line off screen).
    gsap.fromTo(mark, {
      fontVariationSettings: "'wdth' 75, 'opsz' 96, 'wght' 400",
    }, {
      fontVariationSettings: "'wdth' 75, 'opsz' 96, 'wght' 800",
      ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    });
  });

  // Fonts change line breaks and heights; measure again once they land.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ST.refresh(); });
  }
  window.addEventListener('load', function () { ST.refresh(); });
})();
