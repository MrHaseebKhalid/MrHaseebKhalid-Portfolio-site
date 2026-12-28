/**
 * mrhaseebkhalid.com — core site script
 * Navigation, the live console, clock, GitHub feed, lightbox, forms and
 * the scroll-driven "night shift" progress. Works without GSAP.
 * Animation lives in js/motion.js, the hero map in js/orbit.js and
 * pointer effects in js/interaction.js.
 */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('reduced');

  // Run each part on its own so one failure can never take the page down.
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.warn('[site] ' + name + ' failed', e); }
  }

  // Two-digit clock parts: 5 -> "05".
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Navbar: scrolled state, hide on scroll down ---------- */
  safe('navbar', function () {
    var navbar = document.getElementById('navbar');
    var lastY = window.scrollY;
    var ticking = false;

    // Runs at most once per frame (see the scroll listener below).
    function update() {
      var y = window.scrollY;
      // Glass background once the page has moved off the very top
      navbar.classList.toggle('navbar--scrolled', y > 40);
      // Tuck the bar away while reading downward, bring it back on any
      // upward scroll; the 4px slack ignores trackpad jitter.
      var menuOpen = document.body.classList.contains('menu-open');
      navbar.classList.toggle('is-hidden', !menuOpen && y > 600 && y > lastY + 4);
      if (y < lastY - 4 || y < 600) navbar.classList.remove('is-hidden');
      lastY = y;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  });

  /* ---------- Mobile menu ---------- */
  safe('menu', function () {
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');

    function setOpen(open) {
      menu.classList.toggle('navbar__nav--open', open);
      toggle.classList.toggle('navbar__toggle--active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
      // Lock page scroll behind the full-screen menu
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('navbar__nav--open'));
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('navbar__nav--open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    // 880px is the breakpoint where the inline desktop links come back
    window.addEventListener('resize', function () {
      if (window.innerWidth > 880) setOpen(false);
    });
  });

  /* ---------- Active section: nav link + sliding pill ---------- */
  safe('active-nav', function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var pill = document.querySelector('.navbar__pill');
    var list = document.querySelector('.navbar__links');
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    // Newsletter sits between Method and Contact; light up Contact for it.
    map.newsletter = map.contact;

    function movePill(link) {
      if (!pill || !list) return;
      if (!link || window.innerWidth <= 880) { pill.style.opacity = '0'; return; }
      var lr = list.getBoundingClientRect();
      var r = link.getBoundingClientRect();
      pill.style.width = r.width + 'px';
      pill.style.transform = 'translateX(' + (r.left - lr.left) + 'px)';
      pill.style.opacity = '1';
    }

    var current = null;
    function setActive(id) {
      var link = map[id] || null;
      if (link === current) return;
      current = link;
      links.forEach(function (l) { l.classList.toggle('active', l === link); });
      movePill(link);
    }

    if (!('IntersectionObserver' in window)) return;
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var hero = document.getElementById('hero');
    var visible = {};
    // The root margin shrinks the viewport to a thin band around its middle,
    // so a section counts as "current" while it crosses the center line.
    // The last visible section in page order wins; the hero clears the pill.
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var pick = null;
      sections.forEach(function (s) { if (visible[s.id]) pick = s.id; });
      if (visible.hero) pick = null;
      setActive(pick);
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
    if (hero) io.observe(hero);

    links.forEach(function (l) {
      l.addEventListener('mouseenter', function () { movePill(l); });
    });
    if (list) list.addEventListener('mouseleave', function () { movePill(current); });
    window.addEventListener('resize', function () { movePill(current); });
  });

  /* ---------- Night shift: scroll progress → 18:00…05:00 + dawn ---------- */
  safe('shift', function () {
    var shift = document.getElementById('shift');
    var timeEl = document.getElementById('shift-time');
    var START = 18 * 60;            // 18:00
    var LENGTH = 11 * 60;           // to 05:00
    var ticking = false;

    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (shift) shift.style.setProperty('--p', p.toFixed(4));
      // Same number drives the ember progress line at the top (style.css)
      root.style.setProperty('--scroll-p', p.toFixed(4));
      // Dawn only starts to show in the last third of the page
      root.style.setProperty('--dawn-p', Math.max(0, (p - 0.62) / 0.38).toFixed(3));
      if (timeEl) {
        var mins = Math.round(START + p * LENGTH) % (24 * 60);
        timeEl.textContent = pad(Math.floor(mins / 60)) + ':' + pad(mins % 60);
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Ticker: duplicate the run so the loop is seamless ---------- */
  safe('ticker', function () {
    var track = document.querySelector('.ticker__track');
    if (!track || reduced) return;
    var items = Array.prototype.slice.call(track.children);
    items.forEach(function (n) { track.appendChild(n.cloneNode(true)); });
  });

  /* ---------- Live PKT clock ---------- */
  safe('clock', function () {
    var clock = document.getElementById('pkt-clock');
    if (!clock) return;
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      });
      fmt.format(new Date());
    } catch (e) { fmt = null; } // very old browsers: fall back to UTC+5 maths below
    function tick() {
      var now = new Date();
      if (fmt) {
        clock.textContent = fmt.format(now) + ' PKT';
      } else {
        var pkt = new Date(now.getTime() + (now.getTimezoneOffset() + 300) * 60000);
        clock.textContent = pad(pkt.getHours()) + ':' + pad(pkt.getMinutes()) + ':' + pad(pkt.getSeconds()) + ' PKT';
      }
    }
    tick();
    setInterval(tick, 1000);
  });

  /* ---------- Orchestration console ----------
     Types an example run line by line. Each line fires an "agent:work"
     event, which js/orbit.js turns into a packet on the hero map. */
  safe('console', function () {
    var log = document.getElementById('console-log');
    if (!log) return;

    // One example run, in order: Haseeb briefs, agents work, Haseeb ships.
    // "agent" must match a data-agent on the hero map for the packet to fly.
    var LINES = [
      { agent: 'haseeb', text: 'brief: CRM follow-ups slipping, automate them' },
      { agent: 'claude', text: 'reading the repo… risks flagged first' },
      { agent: 'cursor', text: 'scaffolding the CRM… 4 files changed' },
      { agent: 'muse', text: 'plan checks out, 1 edge case to fix' },
      { agent: 'cursor', text: 'edge case fixed in a small commit' },
      { agent: 'n8n', text: 'wiring triggers… webhook live' },
      { agent: 'docker', text: 'compose up… CRM and automations running' },
      { agent: 'grokbot', text: 'testing end to end… all green' },
      { agent: 'haseeb', text: 'checked on real screens. shipped.' },
      { agent: 'haseeb', text: 'logging it in public' },
    ];
    var MAX = 5; // lines kept on screen before the oldest scrolls off

    function line(agent, text) {
      var p = document.createElement('p');
      p.className = 'console__line';
      var tag = document.createElement('span');
      tag.className = 'console__tag';
      tag.dataset.agent = agent;
      tag.textContent = agent;
      var t = document.createElement('span');
      t.className = 'console__text';
      t.textContent = text || '';
      p.append(tag, t);
      return p;
    }

    function emit(agent, phase) {
      window.dispatchEvent(new CustomEvent('agent:work', { detail: { agent: agent, phase: phase } }));
    }

    if (reduced) return; // the static HTML log stays

    var i = 0;
    function next() {
      if (document.hidden) { setTimeout(next, 600); return; }
      var L = LINES[i];
      var p = line(L.agent, '');
      var textEl = p.lastChild;
      var cur = document.createElement('span');
      cur.className = 'console__cursor';
      p.appendChild(cur);
      log.appendChild(p);
      while (log.children.length > MAX) log.removeChild(log.firstChild);
      emit(L.agent, 'start');

      // Type one character at a time with a little human jitter
      var c = 0;
      (function type() {
        if (c <= L.text.length) {
          textEl.textContent = L.text.slice(0, c);
          c += 1;
          setTimeout(type, 16 + Math.random() * 18);
        } else {
          cur.remove();
          emit(L.agent, 'done');
          i += 1;
          if (i >= LINES.length) {
            i = 0;
            setTimeout(function () { log.innerHTML = ''; next(); }, 3000);
          } else {
            setTimeout(next, 520);
          }
        }
      })();
    }

    var started = false;
    function start() {
      if (started) return;
      started = true;
      log.innerHTML = '';
      setTimeout(next, 600);
    }
    // Start after the intro; never wait more than ~3s for it
    window.addEventListener('intro:done', start);
    setTimeout(start, 3200);
  });

  /* ---------- Count-up numbers (fallback when GSAP is not around) ---------- */
  safe('counters', function () {
    if (typeof window.gsap !== 'undefined' && !reduced) return; // motion.js handles them
    document.querySelectorAll('.count').forEach(function (el) {
      el.textContent = el.dataset.count + (el.dataset.suffix || '');
    });
  });

  /* ---------- GitHub: refresh repo dates and commits ----------
     The HTML ships with a saved copy. If GitHub is slow, blocked or rate
     limited (60 requests an hour per visitor), that copy stays. */
  /* ---------- Services links pre-pick the project type in the form ---------- */
  safe('need', function () {
    document.querySelectorAll('a[data-need]').forEach(function (link) {
      link.addEventListener('click', function () {
        var want = link.getAttribute('data-need');
        if (!want) return; // "Start a project" leaves the choice to the visitor
        var radio = document.querySelector('.need input[value="' + want + '"]');
        if (radio) radio.checked = true;
      });
    });
  });

  safe('github', function () {
    var list = document.getElementById('gh-commits');
    var status = document.getElementById('gh-status');
    if (!list || !status || !window.fetch) return;

    var USER = 'MrHaseebKhalid';
    var SITE = USER + '-Portfolio-site';
    var API = 'https://api.github.com/';
    var TTL = 30 * 60 * 1000; // reuse answers for 30 minutes to stay under the rate limit

    // GET a GitHub API path, caching the JSON in sessionStorage.
    // Storage can throw (private mode, quota), so every access is guarded.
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
      // Ask for a few extra so merge commits ("Merge pull request #…") can be
      // dropped and the log still shows five real changes.
      load('repos/' + USER + '/' + SITE + '/commits?per_page=15').then(function (commits) {
        if (!Array.isArray(commits)) return;
        commits = commits.filter(function (c) {
          return !(c.parents && c.parents.length > 1) && !/^Merge /.test(c.commit.message);
        }).slice(0, 5);
        if (!commits.length) return;
        var frag = document.createDocumentFragment();
        commits.forEach(function (c, n) {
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
          li.style.animation = 'line-in 0.4s ' + (n * 0.07) + 's both cubic-bezier(0.22,1,0.36,1)';
          frag.append(li);
        });
        list.replaceChildren(frag);
        status.textContent = 'live from GitHub';
        status.classList.add('is-live');
      }).catch(function () {});

      load('users/' + USER + '/repos?per_page=100').then(function (repos) {
        if (!Array.isArray(repos)) return;
        repos.forEach(function (r) {
          var card = document.querySelector('[data-repo="' + r.name + '"] [data-pushed]');
          if (card) card.textContent = day(r.pushed_at);
        });
      }).catch(function () {});
    }

    // Only call GitHub when the visitor gets near the section (600px ahead)
    var section = document.getElementById('github');
    if ('IntersectionObserver' in window && section) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); refresh(); }
      }, { rootMargin: '600px' });
      io.observe(section);
    } else {
      refresh();
    }
  });

  /* ---------- Forms: show that the send is in progress ---------- */
  safe('forms', function () {
    document.querySelectorAll('.contact-form, .newsletter-form').forEach(function (form) {
      // The form still posts normally to Formspree; this only gives feedback
      // and stops a double send while the request is in flight.
      form.addEventListener('submit', function () {
        var btn = form.querySelector('button[type="submit"]');
        if (!btn) return;
        btn.disabled = true;
        btn.textContent = form.classList.contains('newsletter-form') ? 'Subscribing…' : 'Sending…';
      });
    });
  });

  /* ---------- Lightbox for app screenshots ---------- */
  safe('lightbox', function () {
    var box = document.getElementById('lightbox');
    if (!box) return;
    var img = document.getElementById('lightbox-img');
    var btnClose = document.getElementById('lightbox-close');
    var backdrop = document.getElementById('lightbox-backdrop');
    var prev = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var counter = document.getElementById('lightbox-counter');

    var gallery = [];   // image URLs of the project that was opened
    var index = 0;
    var opener = null;  // the button that opened the lightbox, to return focus
    // Zoom and drag-to-pan state: scale, current pan, and where a drag started
    var scale = 1, panX = 0, panY = 0, dragging = false, sx = 0, sy = 0, spx = 0, spy = 0;

    function apply() {
      img.style.transform = 'scale(' + scale + ') translate(' + panX + 'px, ' + panY + 'px)';
      img.style.cursor = scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in';
    }
    function resetZoom() { scale = 1; panX = 0; panY = 0; dragging = false; apply(); }

    function show() {
      img.src = gallery[index];
      resetZoom();
      var many = gallery.length > 1;
      prev.style.display = many ? 'flex' : 'none';
      nextBtn.style.display = many ? 'flex' : 'none';
      counter.textContent = many ? (index + 1) + ' / ' + gallery.length : '';
    }

    // Move through the gallery, wrapping at both ends
    function step(dir) {
      if (gallery.length < 2) return;
      index = (index + dir + gallery.length) % gallery.length;
      show();
    }

    function open(images, from) {
      gallery = images;
      index = 0;
      opener = from;
      show();
      img.alt = from && from.querySelector('img') ? from.querySelector('img').alt : 'App preview';
      box.classList.add('lightbox--open');
      box.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      btnClose.focus();
    }

    function close() {
      box.classList.remove('lightbox--open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      resetZoom();
      if (opener) opener.focus();
    }

    document.querySelectorAll('[data-gallery]').forEach(function (el) {
      el.addEventListener('click', function () {
        var images = [];
        try { images = JSON.parse(el.dataset.gallery || '[]'); } catch (e) {}
        if (images.length) open(images, el);
      });
    });

    // Pinch on a trackpad arrives as ctrl+wheel; plain wheel keeps scrolling
    img.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      scale = Math.min(4, Math.max(1, scale * (e.deltaY > 0 ? 0.85 : 1.15)));
      if (scale === 1) { panX = 0; panY = 0; }
      apply();
    }, { passive: false });

    img.addEventListener('dblclick', function () {
      if (scale > 1) resetZoom(); else { scale = 2; apply(); }
    });
    img.addEventListener('mousedown', function (e) {
      if (scale <= 1) return;
      dragging = true; sx = e.clientX; sy = e.clientY; spx = panX; spy = panY;
      e.preventDefault(); apply();
    });
    document.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      panX = spx + (e.clientX - sx) / scale;
      panY = spy + (e.clientY - sy) / scale;
      apply();
    });
    document.addEventListener('mouseup', function () { if (dragging) { dragging = false; apply(); } });

    btnClose.addEventListener('click', close);
    backdrop.addEventListener('click', close);
    prev.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('lightbox--open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        var f = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  });
})();
