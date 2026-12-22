/**
 * Hero orchestration map.
 * Haseeb sits in the middle, the agents on a ring around him.
 * Briefs travel out in amber, results come back in periwinkle, and agents
 * hand work to each other. Driven by the console's "agent:work" events.
 * Plain canvas 2D, paused when off screen, a single still frame for
 * reduced motion.
 */
(function () {
  'use strict';

  var orbit = document.getElementById('orbit');
  var canvas = document.getElementById('orbit-canvas');
  if (!orbit || !canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  var AMBER = [255, 181, 71];
  var PERI = [142, 155, 255];
  var OK = [111, 227, 168];

  var agentEls = Array.prototype.slice.call(orbit.querySelectorAll('.agent'));
  var agents = agentEls.map(function (el, i) {
    var a = parseFloat(getComputedStyle(el).getPropertyValue('--a')) || (i * 60 - 90);
    return {
      el: el,
      name: el.dataset.agent,
      angle: a * Math.PI / 180,
      phase: Math.random() * Math.PI * 2,
      x: 0, y: 0, dx: 0, dy: 0,
      busy: 0,
    };
  });
  var byName = {};
  agents.forEach(function (a) { byName[a.name] = a; });

  var W = 0, H = 0, cx = 0, cy = 0, R = 0, coreR = 0, dpr = 1;
  var packets = [];
  var ripples = [];
  var motes = [];
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var running = false;
  var visible = true;
  var t0 = performance.now();
  var lastHandoff = 0;

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H / 2;
    var size = orbit.getBoundingClientRect().width;
    R = size * 0.44;
    coreR = size * 0.17;
    if (!motes.length) {
      for (var i = 0; i < 46; i++) {
        motes.push({
          r: R * (0.25 + Math.random() * 1.05),
          a: Math.random() * Math.PI * 2,
          s: (Math.random() * 0.5 + 0.15) * (Math.random() < 0.5 ? -1 : 1),
          z: Math.random(),
        });
      }
    }
    if (!running) draw(performance.now());
  }

  function place(time) {
    var t = (time - t0) / 1000;
    agents.forEach(function (a) {
      // a gentle float, plus a little parallax from the pointer
      a.dx = Math.sin(t * 0.8 + a.phase) * 6 + mouse.x * 10;
      a.dy = Math.cos(t * 0.6 + a.phase * 1.3) * 6 + mouse.y * 10;
      a.x = cx + Math.cos(a.angle) * R + a.dx;
      a.y = cy + Math.sin(a.angle) * R + a.dy;
      if (!reduced) {
        a.el.style.setProperty('--dx', a.dx.toFixed(1) + 'px');
        a.el.style.setProperty('--dy', a.dy.toFixed(1) + 'px');
      }
      var live = a.busy > 0;
      if (live !== a.el.classList.contains('is-live')) a.el.classList.toggle('is-live', live);
    });
  }

  // A packet travels a gentle curve between two points
  function send(from, to, color, opts) {
    opts = opts || {};
    packets.push({
      from: from, to: to, color: color,
      t: 0, speed: opts.speed || (0.9 + Math.random() * 0.3),
      bend: (Math.random() - 0.5) * 0.5,
      onArrive: opts.onArrive,
      trail: [],
    });
  }

  function coreAnchor() { return { x: cx + mouse.x * 4, y: cy + mouse.y * 4 }; }
  function agentAnchor(a) { return { get x() { return a.x; }, get y() { return a.y; } }; }

  function ripple(x, y, color, max) {
    ripples.push({ x: x, y: y, r: coreR * 0.9, max: max || R * 1.25, color: color, a: 0.5 });
  }

  window.addEventListener('agent:work', function (e) {
    var d = e.detail || {};
    if (d.agent === 'haseeb') {
      if (d.phase === 'start') ripple(cx, cy, AMBER, R * 1.3);
      return;
    }
    var a = byName[d.agent];
    if (!a) return;
    if (d.phase === 'start') {
      a.busy += 1;
      send(coreAnchor(), agentAnchor(a), AMBER);
    } else {
      send(agentAnchor(a), coreAnchor(), PERI, {
        onArrive: function () {
          a.busy = Math.max(0, a.busy - 1);
          ripple(cx, cy, PERI, coreR * 2.2);
        },
      });
    }
  });

  function point(p) {
    var t = p.t;
    var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    var fx = p.from.x, fy = p.from.y, tx = p.to.x, ty = p.to.y;
    var mx = (fx + tx) / 2, my = (fy + ty) / 2;
    // perpendicular offset for the curve
    var nx = -(ty - fy), ny = tx - fx;
    var qx = mx + nx * p.bend, qy = my + ny * p.bend;
    var u = 1 - e;
    return {
      x: u * u * fx + 2 * u * e * qx + e * e * tx,
      y: u * u * fy + 2 * u * e * qy + e * e * ty,
    };
  }

  function draw(time) {
    var t = (time - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    place(time);

    ctx.clearRect(0, 0, W, H);

    // Rings
    ctx.save();
    ctx.translate(cx + mouse.x * 4, cy + mouse.y * 4);
    [1, 0.66, 1.32].forEach(function (k, i) {
      ctx.beginPath();
      ctx.setLineDash(i === 0 ? [2, 7] : [1, 10]);
      ctx.lineDashOffset = -t * (i === 1 ? 14 : 8) * (i % 2 ? -1 : 1);
      ctx.arc(0, 0, R * k, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(PERI, i === 0 ? 0.32 : 0.14);
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // A slow sweep, like a radar looking for work
    if (!reduced) {
      var sweep = t * 0.6;
      var g = ctx.createConicGradient ? ctx.createConicGradient(sweep, 0, 0) : null;
      if (g) {
        g.addColorStop(0, rgba(AMBER, 0.07));
        g.addColorStop(0.08, rgba(AMBER, 0));
        g.addColorStop(1, rgba(AMBER, 0));
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.32, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    }
    ctx.restore();

    // Motes drifting around the ring
    motes.forEach(function (m) {
      if (!reduced) m.a += m.s * 0.004;
      var x = cx + Math.cos(m.a) * m.r + mouse.x * 14 * m.z;
      var y = cy + Math.sin(m.a) * m.r * 0.98 + mouse.y * 14 * m.z;
      ctx.beginPath();
      ctx.arc(x, y, 0.6 + m.z * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = rgba(m.z > 0.7 ? AMBER : PERI, 0.25 + m.z * 0.35);
      ctx.fill();
    });

    // Spokes: core to each agent
    var core = coreAnchor();
    agents.forEach(function (a) {
      var grad = ctx.createLinearGradient(core.x, core.y, a.x, a.y);
      var hot = a.busy > 0;
      grad.addColorStop(0, rgba(AMBER, hot ? 0.55 : 0.22));
      grad.addColorStop(1, rgba(PERI, hot ? 0.7 : 0.18));
      ctx.beginPath();
      ctx.moveTo(core.x, core.y);
      ctx.lineTo(a.x, a.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = hot ? 1.6 : 1;
      ctx.stroke();
      if (hot) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, 24 + Math.sin(t * 6) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(OK, 0.18);
        ctx.stroke();
      }
    });

    // Ripples
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.r += (rp.max - rp.r) * 0.045 + 0.4;
      rp.a *= 0.955;
      ctx.beginPath();
      ctx.arc(rp.x + mouse.x * 4, rp.y + mouse.y * 4, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(rp.color, rp.a);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (rp.a < 0.02) ripples.splice(r, 1);
    }

    // Packets with short trails
    for (var i = packets.length - 1; i >= 0; i--) {
      var p = packets[i];
      p.t = Math.min(1, p.t + 0.012 * p.speed);
      var pt = point(p);
      p.trail.push(pt);
      if (p.trail.length > 14) p.trail.shift();
      for (var k = 1; k < p.trail.length; k++) {
        ctx.beginPath();
        ctx.moveTo(p.trail[k - 1].x, p.trail[k - 1].y);
        ctx.lineTo(p.trail[k].x, p.trail[k].y);
        ctx.strokeStyle = rgba(p.color, (k / p.trail.length) * 0.7);
        ctx.lineWidth = 2.4 * (k / p.trail.length);
        ctx.stroke();
      }
      var glow = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 12);
      glow.addColorStop(0, rgba(p.color, 0.9));
      glow.addColorStop(1, rgba(p.color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      if (p.t >= 1) {
        if (p.onArrive) p.onArrive();
        packets.splice(i, 1);
      }
    }

    // Now and then, one agent hands work to another
    if (!reduced && time - lastHandoff > 2600 && packets.length < 4) {
      lastHandoff = time;
      var A = agents[Math.floor(Math.random() * agents.length)];
      var B = agents[(agents.indexOf(A) + 1 + Math.floor(Math.random() * (agents.length - 1))) % agents.length];
      send(agentAnchor(A), agentAnchor(B), PERI, { speed: 0.7 });
    }
  }

  function loop(time) {
    if (!running) return;
    draw(time);
    requestAnimationFrame(loop);
  }

  function setRunning(on) {
    if (reduced) return;
    if (on && !running) { running = true; requestAnimationFrame(loop); }
    if (!on) running = false;
  }

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(orbit);
  else window.addEventListener('resize', resize);

  if (reduced) {
    // one still frame with a single agent "working" so the idea reads
    if (agents[1]) agents[1].busy = 1;
    draw(performance.now());
    return;
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      setRunning(visible && !document.hidden);
    }).observe(orbit);
  }
  document.addEventListener('visibilitychange', function () {
    setRunning(visible && !document.hidden);
  });

  if (finePointer) {
    window.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  setRunning(true);
})();
