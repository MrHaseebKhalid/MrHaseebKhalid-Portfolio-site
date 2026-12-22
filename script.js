/**
 * mrhaseebkhalid.com — Portfolio Scripts
 * GSAP animations, navbar, mobile menu, smooth scroll
 */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  // ---------- Navbar scroll state ----------
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  function handleNavbarScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  }

  // ---------- Mobile menu ----------
  function toggleMobileMenu(forceClose) {
    const isOpen = navMenu.classList.contains('navbar__nav--open');
    const shouldOpen = forceClose === true ? false : !isOpen;

    navMenu.classList.toggle('navbar__nav--open', shouldOpen);
    navToggle.classList.toggle('navbar__toggle--active', shouldOpen);
    navToggle.setAttribute('aria-expanded', shouldOpen);
    document.body.style.overflow = shouldOpen ? 'hidden' : '';
  }

  navToggle.addEventListener('click', () => toggleMobileMenu());

  navMenu.querySelectorAll('.nav-link, .navbar__cta-mobile').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(true));
  });

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    const scrollY = window.scrollY + navbar.offsetHeight + 40;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  handleNavbarScroll();

  // ---------- Smooth scroll offset for fixed navbar ----------
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ---------- GSAP Animations ----------
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fallback: show everything if GSAP is missing, reduced motion is on,
  // or any animation step throws — content must never stay hidden.
  function showAllAnimated() {
    document.querySelectorAll('.reveal, .hero__eyebrow, .hero__trust, .hero__headline, .hero__subheadline, .hero__ctas, .hero__availability, .hero__visual, .hero__stats').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  // ScrollTrigger is a separate CDN file: it can fail while GSAP loads.
  // Registering an undefined plugin used to throw here and abort the whole
  // script (clock, counters, console, progress all dead). Guard it, and
  // isolate any animation failure so it can never kill the rest of the page.
  const hasGSAP = typeof gsap !== 'undefined' && !prefersReducedMotion;
  const hasScrollTrigger = hasGSAP && typeof ScrollTrigger !== 'undefined';

  if (hasGSAP) {
    try {
      if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });


    // Set initial state FIRST before any animation runs
    gsap.set(
      ['.hero__eyebrow', '.hero__trust', '.hero__headline', '.hero__subheadline', '.hero__ctas', '.hero__availability', '.hero__visual', '.hero__stats'],
      { y: 28 }
    );

    heroTl
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.6, delay: 0.2 })
      .to('.hero__trust', { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
      .to('.hero__headline', { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
      .to('.hero__subheadline', { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
      .to('.hero__visual', { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
      .to('.hero__ctas', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
      .to('.hero__availability', { opacity: 1, y: 0, duration: 0.5 }, '-=0.2')
      .to('.hero__stats', { opacity: 1, y: 0, duration: 0.6 }, '-=0.2');



    // Section reveals — ScrollTrigger only. Without it, show the sections
    // at once instead of leaving them hidden at opacity 0.
    if (hasScrollTrigger) {
    gsap.utils.toArray('.reveal').forEach((el) => {
      if (
        el.closest('.services__grid') ||
        el.classList.contains('process-step') ||
        el.classList.contains('portfolio-card')
      ) {
        return;
      }
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
      });
    });

    // Stagger service cards
    ScrollTrigger.batch('.services__grid .reveal', {
      start: 'top 85%',
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          overwrite: true,
        });
      },
    });

    // Stagger process steps
    ScrollTrigger.batch('.process-step.reveal', {
      start: 'top 88%',
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          overwrite: true,
        });
      },
    });

    // Portfolio cards stagger
    ScrollTrigger.batch('.portfolio-card.reveal', {
      start: 'top 85%',
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.15,
          ease: 'power3.out',
          overwrite: true,
        });
      },
    });

    // Method steps light up as you scroll past them
    gsap.utils.toArray('.process-step').forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 70%',
        onEnter: () => step.classList.add('is-active'),
        onLeaveBack: () => step.classList.remove('is-active'),
      });
    });
    } else {
      document.querySelectorAll('.reveal').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
    } catch (e) {
      showAllAnimated();
    }
  } else {
    // No GSAP or reduced motion — show everything
    showAllAnimated();
  }

  // ---------- Form submit feedback (optional UX) ----------
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function () {
      const btn = this.querySelector('button[type="submit"]');
      if (btn) {
        btn.textContent = 'Sending...';
        btn.disabled = true;
      }
    });
  }




})();


// ---------- Service card contact form prefill ----------
function prefillForm(message) {
  setTimeout(() => {
    const textarea = document.querySelector('#message');
    if (textarea) {
      textarea.value = message;
      textarea.focus();
      textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 600);
}



// ---------- Lightbox ----------
(function () {
  try {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxCounter = document.getElementById('lightbox-counter');

  let gallery = [];
  let index = 0;

  // --- Zoom / pan state ---
  let zoomScale = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartPanX = 0;
  let dragStartPanY = 0;
  const MIN_SCALE = 1;
  const MAX_SCALE = 4;

  function applyTransform() {
    lightboxImg.style.transform =
      'scale(' + zoomScale + ') translate(' + panX + 'px, ' + panY + 'px)';
    lightboxImg.style.cursor =
      zoomScale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default';
  }

  function resetZoom() {
    zoomScale = 1;
    panX = 0;
    panY = 0;
    isDragging = false;
    applyTransform();
  }

  // Ctrl + mouse scroll to zoom
  lightboxImg.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.85 : 1.15;
    zoomScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, zoomScale * delta));
    if (zoomScale === MIN_SCALE) { panX = 0; panY = 0; }
    applyTransform();
  }, { passive: false });

  // Double-click to toggle zoom
  lightboxImg.addEventListener('dblclick', function () {
    if (zoomScale > 1) {
      resetZoom();
    } else {
      zoomScale = 2;
      applyTransform();
    }
  });

  // Mouse drag to pan
  lightboxImg.addEventListener('mousedown', function (e) {
    if (zoomScale <= 1) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartPanX = panX;
    dragStartPanY = panY;
    lightboxImg.style.cursor = 'grabbing';
    e.preventDefault();
  });

  document.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    const dx = (e.clientX - dragStartX) / zoomScale;
    const dy = (e.clientY - dragStartY) / zoomScale;
    panX = dragStartPanX + dx;
    panY = dragStartPanY + dy;
    applyTransform();
  });

  document.addEventListener('mouseup', function () {
    if (!isDragging) return;
    isDragging = false;
    applyTransform();
  });

  // --- Open / close / navigate ---
  function open(images, i) {
    gallery = images;
    index = i;
    resetZoom();
    update();
    lightbox.classList.add('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    resetZoom();
  }

  function update() {
    lightboxImg.src = gallery[index];
    resetZoom();
    const multiple = gallery.length > 1;
    lightboxPrev.style.display = multiple ? 'flex' : 'none';
    lightboxNext.style.display = multiple ? 'flex' : 'none';
    lightboxCounter.textContent = multiple ? (index + 1) + ' / ' + gallery.length : '';
  }

  document.querySelectorAll('.portfolio-card__mockup--clickable').forEach(function (el) {
    var show = function () {
      var images = JSON.parse(el.dataset.gallery || '[]');
      if (images.length) open(images, 0);
    };
    var img = el.querySelector('img');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Enlarge screenshot: ' + (img ? img.alt : 'app'));
    el.addEventListener('click', show);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
    });
  });

  lightboxClose.addEventListener('click', close);
  lightboxBackdrop.addEventListener('click', close);

  lightboxPrev.addEventListener('click', function (e) {
    e.stopPropagation();
    index = (index - 1 + gallery.length) % gallery.length;
    update();
  });

  lightboxNext.addEventListener('click', function (e) {
    e.stopPropagation();
    index = (index + 1) % gallery.length;
    update();
  });

  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('lightbox--open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') { index = (index - 1 + gallery.length) % gallery.length; update(); }
    if (e.key === 'ArrowRight') { index = (index + 1) % gallery.length; update(); }
  });
  } catch (e) { /* lightbox is optional — never block the rest of the page */ }
})();

// ---------- Orchestration console (live build log) ----------
// Types the agent log line by line, in a loop. The agent chips
// above the log light up while their agent is "working".
// Reduced motion: the whole log is shown statically, no typing.
(function () {
  try {
  var log = document.getElementById('console-log');
  var chips = document.querySelectorAll('#console-agents .console__agent');
  if (!log) return;

  var LINES = [
    { agent: 'haseeb', text: 'brief: CRM follow-ups slipping — automate them' },
    { agent: 'claude', text: 'reading the repo… risks flagged first' },
    { agent: 'cursor', text: 'scaffolding the CRM… 4 files changed' },
    { agent: 'muse', text: 'plan checks out — 1 edge case to fix' },
    { agent: 'n8n', text: 'wiring triggers… webhook live' },
    { agent: 'haseeb', text: 'docker up — CRM and automations running' },
    { agent: 'grokbot', text: 'testing end to end… all green' },
    { agent: 'haseeb', text: 'shipped. logging it in public →' },
  ];
  var MAX_LINES = 5;
  var TYPE_MS = 18;
  var LINE_PAUSE_MS = 450;
  var LOOP_PAUSE_MS = 3200;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tagHtml(agent) {
    return '<span class="console__tag" data-agent="' + agent + '">' + agent + '</span>';
  }

  function setChip(agent, state) {
    chips.forEach(function (chip) {
      if (chip.dataset.agent !== agent) return;
      chip.classList.toggle('is-live', state === 'live');
      chip.classList.toggle('is-done', state === 'done');
    });
  }

  function setAllChipsDone() {
    chips.forEach(function (chip) {
      chip.classList.remove('is-live');
      chip.classList.add('is-done');
    });
  }

  function clearChips() {
    chips.forEach(function (chip) {
      chip.classList.remove('is-live', 'is-done');
    });
  }

  // Reduced motion: show the whole log, no typing.
  if (reduced) {
    log.innerHTML = LINES.map(function (line) {
      return '<p class="console__line">' + tagHtml(line.agent) + '<span class="console__text">' + line.text + '</span></p>';
    }).join('');
    setAllChipsDone();
    return;
  }

  var lineIndex = 0;

  function typeLine() {
    if (document.hidden) {
      setTimeout(typeLine, 500);
      return;
    }
    var line = LINES[lineIndex];
    var p = document.createElement('p');
    p.className = 'console__line';
    p.innerHTML = tagHtml(line.agent) + '<span class="console__text"></span><span class="console__cursor"></span>';
    log.appendChild(p);
    while (log.children.length > MAX_LINES) {
      log.removeChild(log.firstChild);
    }
    setChip(line.agent, 'live');
    var textEl = p.querySelector('.console__text');
    var i = 0;
    (function typeChar() {
      if (document.hidden) {
        setTimeout(typeChar, 500);
        return;
      }
      if (i <= line.text.length) {
        textEl.textContent = line.text.slice(0, i);
        i += 1;
        setTimeout(typeChar, TYPE_MS);
      } else {
        var cursor = p.querySelector('.console__cursor');
        if (cursor) cursor.remove();
        setChip(line.agent, 'done');
        lineIndex += 1;
        if (lineIndex < LINES.length) {
          setTimeout(typeLine, LINE_PAUSE_MS);
        } else {
          setTimeout(function () {
            log.innerHTML = '';
            clearChips();
            lineIndex = 0;
            setTimeout(typeLine, 600);
          }, LOOP_PAUSE_MS);
        }
      }
    })();
  }

  // Start once the console is near the viewport so the typing is seen.
  // rootMargin: the log sits just below the fold at laptop height
  // (y ~860 at 794px tall), so a plain threshold never fires on load and
  // the console sat empty until the visitor scrolled.
  log.innerHTML = '';
  if ('IntersectionObserver' in window) {
    var started = false;
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !started) {
        started = true;
        observer.disconnect();
        setTimeout(typeLine, 800);
      }
    }, { threshold: 0.2, rootMargin: '0px 0px 300px 0px' });
    observer.observe(log);
  } else {
    setTimeout(typeLine, 800);
  }
  } catch (e) { /* console stays as the static HTML log — never block the rest */ }
})();

// ---------- Live bits: scroll progress, animated counters, PKT clock ----------
// Scroll progress bar, count-up stats, and a live Liaquat Pur clock so the
// page keeps moving. Reduced motion: final values shown, no animation.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress — isolated: a failure here must not kill counters/clock.
  try {
  var progress = document.getElementById('scroll-progress');
  function updateProgress() {
    if (!progress) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var scrolled = h.scrollTop || window.scrollY || 0;
    var ratio = max > 0 ? scrolled / max : 0;
    if (ratio < 0) ratio = 0;
    if (ratio > 1) ratio = 1;
    // Drive rendered width directly (not scaleX): the painted width is the
    // progress, so it is visible even if transforms are ignored, and a
    // cached old stylesheet's scaleX(0) cannot hide it.
    progress.style.width = (ratio * 100).toFixed(2) + '%';
    progress.style.transform = 'scaleX(1)';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  window.addEventListener('load', updateProgress);
  updateProgress();
  } catch (e) {}

  // Animated counters (.count elements with data-count + optional data-suffix)
  try {
  var counters = document.querySelectorAll('.count');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduced) {
      el.textContent = target + suffix;
      return;
    }
    var start = null;
    var duration = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  // Hero stats sit below the fold at laptop height (y ~1050 at 794px tall),
  // so an IntersectionObserver alone never fires on load and the count-up is
  // never seen. Start those on load, after a beat so the motion is visible;
  // every other counter still animates when scrolled into view.
  var seen = new WeakSet();
  var heroCounters = document.querySelectorAll('.hero__stats .count');
  heroCounters.forEach(function (el) {
    seen.add(el);
    setTimeout(function () { runCounter(el); }, 600);
  });
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !seen.has(entry.target)) {
          seen.add(entry.target);
          runCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { if (!seen.has(el)) observer.observe(el); });
  } else {
    counters.forEach(function (el) { if (!seen.has(el)) runCounter(el); });
  }
  } catch (e) {}

  // Live PKT clock (Asia/Karachi) — isolated, with a manual UTC+5 fallback:
  // some browsers (minimal-ICU builds) throw on the timeZone option, which
  // used to leave the clock stuck at "--:--:--" forever.
  try {
  var clock = document.getElementById('pkt-clock');
  if (clock) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      });
      fmt.format(new Date());
    } catch (e) { fmt = null; }
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var now = new Date();
      if (fmt) {
        clock.textContent = fmt.format(now) + ' PKT';
      } else {
        var pkt = new Date(now.getTime() + (now.getTimezoneOffset() + 300) * 60000);
        clock.textContent = pad2(pkt.getHours()) + ':' + pad2(pkt.getMinutes()) + ':' + pad2(pkt.getSeconds()) + ' PKT';
      }
    };
    tick();
    setInterval(tick, 1000);
  }
  } catch (e) {}
})();

// ---------- GitHub: refresh repo dates and commits from the public API ----------
// The HTML ships with a saved copy. If GitHub is slow, blocked, or rate limited
// (60 requests an hour per visitor), that copy simply stays on the page.
(function () {
  var list = document.getElementById('gh-commits');
  var status = document.getElementById('gh-status');
  if (!list || !status || !window.fetch) return;

  var USER = 'MrHaseebKhalid';
  var SITE = USER + '-Portfolio-site';
  var API = 'https://api.github.com/';
  var TTL = 30 * 60 * 1000;

  function load(path) {
    var key = 'gh:' + path;
    try {
      var hit = JSON.parse(sessionStorage.getItem(key));
      if (hit && Date.now() - hit.t < TTL) return Promise.resolve(hit.d);
    } catch (e) {}
    return fetch(API + path).then(function (r) {
      if (!r.ok) throw new Error('GitHub ' + r.status);
      return r.json();
    }).then(function (d) {
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      return d;
    });
  }

  function day(iso) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' });
  }

  function refresh() {
    load('repos/' + USER + '/' + SITE + '/commits?per_page=5').then(function (commits) {
      if (!Array.isArray(commits) || !commits.length) return;
      var frag = document.createDocumentFragment();
      commits.forEach(function (c) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        var code = document.createElement('code');
        var text = document.createElement('span');
        var time = document.createElement('time');
        a.href = 'https://github.com/' + USER + '/' + SITE + '/commit/' + encodeURIComponent(c.sha);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        code.textContent = c.sha.slice(0, 7);
        text.textContent = c.commit.message.split('\n')[0];
        time.textContent = day(c.commit.committer.date);
        a.append(code, text, time);
        li.append(a);
        frag.append(li);
      });
      list.replaceChildren(frag);
      status.textContent = 'LIVE FROM GITHUB';
      status.classList.add('is-live');
    }).catch(function () {});

    load('users/' + USER + '/repos?per_page=100').then(function (repos) {
      repos.forEach(function (r) {
        var card = document.querySelector('[data-repo="' + r.name + '"] [data-pushed]');
        if (card) card.textContent = day(r.pushed_at);
      });
    }).catch(function () {});
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); refresh(); }
    }, { rootMargin: '600px' });
    io.observe(document.getElementById('github'));
  } else {
    refresh();
  }
})();
