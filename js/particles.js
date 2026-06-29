/* ============================================================
   NEXUS // particles.js — Cinematic particle + nebula system
   ============================================================ */

(function() {
  'use strict';

  const canvas = document.getElementById('cosmos-canvas');
  const ctx = canvas.getContext('2d');

  let W, H, particles, nebulae, connections, animId;
  let mouse = { x: -1000, y: -1000 };
  let time = 0;

  // ── Resize ──────────────────────────────────────────────
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // ── Colour helpers ───────────────────────────────────────
  const PALETTE = [
    [0, 212, 255],   // cyan
    [123, 47, 255],  // violet
    [255, 45, 123],  // pink
    [0, 255, 136],   // green
    [255, 107, 53],  // orange
  ];

  function randColour(alpha) {
    const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
  }

  function colourAt(index, alpha) {
    const c = PALETTE[index % PALETTE.length];
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
  }

  // ── Particles ────────────────────────────────────────────
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.z  = Math.random() * 2 + 0.2; // depth
      this.vx = (Math.random() - 0.5) * 0.4 * this.z;
      this.vy = (Math.random() - 0.5) * 0.3 * this.z - 0.1 * this.z;
      this.r  = Math.random() * 1.5 * this.z + 0.3;
      this.colIdx = Math.floor(Math.random() * PALETTE.length);
      this.baseAlpha = Math.random() * 0.5 + 0.1;
      this.alpha = this.baseAlpha;
      this.twinkleSpeed = Math.random() * 0.02 + 0.005;
      this.twinkleOffset = Math.random() * Math.PI * 2;
      this.life = 0;
      this.maxLife = 600 + Math.random() * 400;
      this.glow = Math.random() > 0.85;
    }

    update(t) {
      this.life++;

      // mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        this.vx += (dx / dist) * force * 0.5;
        this.vy += (dy / dist) * force * 0.5;
      }

      // velocity damping
      this.vx *= 0.98;
      this.vy *= 0.98;

      this.x += this.vx;
      this.y += this.vy;

      // twinkle
      this.alpha = this.baseAlpha * (0.6 + 0.4 * Math.sin(t * this.twinkleSpeed + this.twinkleOffset));

      // fade in / out
      if (this.life < 60)  this.alpha *= this.life / 60;
      if (this.life > this.maxLife - 60) this.alpha *= (this.maxLife - this.life) / 60;

      // wrap
      if (this.x < -10)    this.x = W + 10;
      if (this.x > W + 10) this.x = -10;
      if (this.y < -10)    this.y = H + 10;
      if (this.y > H + 10) this.y = -10;

      if (this.life >= this.maxLife) this.reset();
    }

    draw() {
      const c = PALETTE[this.colIdx];
      ctx.save();

      if (this.glow) {
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 8);
        g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${this.alpha * 0.8})`);
        g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 8, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${this.alpha})`;
      ctx.fill();

      ctx.restore();
    }
  }

  // ── Nebula blobs ─────────────────────────────────────────
  class Nebula {
    constructor() {
      this.reset();
    }

    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = Math.random() * 300 + 150;
      this.colIdx = Math.floor(Math.random() * PALETTE.length);
      this.alpha  = Math.random() * 0.06 + 0.01;
      this.vx = (Math.random() - 0.5) * 0.08;
      this.vy = (Math.random() - 0.5) * 0.06;
      this.pulse = Math.random() * 0.003 + 0.001;
      this.offset = Math.random() * Math.PI * 2;
    }

    update(t) {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < -this.r * 2) this.x = W + this.r * 2;
      if (this.x > W + this.r * 2) this.x = -this.r * 2;
      if (this.y < -this.r * 2) this.y = H + this.r * 2;
      if (this.y > H + this.r * 2) this.y = -this.r * 2;
    }

    draw(t) {
      const c = PALETTE[this.colIdx];
      const pulse = 1 + 0.08 * Math.sin(t * this.pulse + this.offset);
      const r = this.r * pulse;

      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r);
      g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${this.alpha * 2.5})`);
      g.addColorStop(0.4, `rgba(${c[0]},${c[1]},${c[2]},${this.alpha})`);
      g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);

      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Data-stream "shooting stars" ─────────────────────────
  class DataStream {
    constructor() {
      this.reset();
    }

    reset() {
      const edge = Math.floor(Math.random() * 2);
      if (edge === 0) {
        this.x = Math.random() * W;
        this.y = -10;
        this.angle = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
      } else {
        this.x = -10;
        this.y = Math.random() * H;
        this.angle = (Math.random() - 0.5) * 0.5;
      }
      this.speed = Math.random() * 6 + 3;
      this.len = Math.random() * 120 + 40;
      this.colIdx = Math.floor(Math.random() * 2); // cyan/violet only
      this.alpha = Math.random() * 0.6 + 0.3;
      this.active = true;
    }

    update() {
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
      if (this.x > W + 200 || this.y > H + 200) this.active = false;
    }

    draw() {
      if (!this.active) return;
      const c = PALETTE[this.colIdx];
      const ex = this.x - Math.cos(this.angle) * this.len;
      const ey = this.y - Math.sin(this.angle) * this.len;

      const g = ctx.createLinearGradient(ex, ey, this.x, this.y);
      g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},${this.alpha})`);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(this.x, this.y);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  // ── Connection lines (proximity) ─────────────────────────
  function drawConnections(particles, t) {
    const limit = 120;
    const bright = particles.filter(p => p.glow).slice(0, 60);
    for (let i = 0; i < bright.length; i++) {
      for (let j = i + 1; j < bright.length; j++) {
        const dx = bright[i].x - bright[j].x;
        const dy = bright[i].y - bright[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < limit) {
          const a = (1 - d / limit) * 0.12;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(bright[i].x, bright[i].y);
          ctx.lineTo(bright[j].x, bright[j].y);
          ctx.strokeStyle = `rgba(0,212,255,${a})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // ── Hex grid overlay ─────────────────────────────────────
  function drawHexGrid(t) {
    const size = 60;
    const scroll = window.scrollY;
    const offsetY = (scroll * 0.05) % (size * 1.73);
    ctx.save();
    ctx.globalAlpha = 0.025 + 0.01 * Math.sin(t * 0.002);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 0.5;
    for (let x = -size; x < W + size * 2; x += size * 1.5) {
      for (let y = -size - offsetY; y < H + size * 2; y += size * 0.866 * 2) {
        const shift = (Math.floor(x / (size * 1.5)) % 2) * size * 0.866;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3 - Math.PI / 6;
          const px = x + size * 0.5 * Math.cos(angle);
          const py = y + shift + size * 0.5 * Math.sin(angle);
          if (i === 0) ctx.moveTo(px, py);
          else         ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── Scan-line sweep ──────────────────────────────────────
  function drawScanSweep(t) {
    const y = (t * 0.3) % (H + 100) - 50;
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    g.addColorStop(0, 'rgba(0,212,255,0)');
    g.addColorStop(0.5, 'rgba(0,212,255,0.03)');
    g.addColorStop(1, 'rgba(0,212,255,0)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 40, W, 80);
    ctx.restore();
  }

  // ── Init ─────────────────────────────────────────────────
  function init() {
    const count = Math.min(Math.floor(W * H / 6000), 250);
    particles = Array.from({ length: count }, () => new Particle());
    nebulae   = Array.from({ length: 6 }, () => new Nebula());
    connections = [];
  }

  // ── Streams pool ─────────────────────────────────────────
  let streams = [];
  let nextStream = 0;

  function spawnStream(t) {
    if (t > nextStream) {
      streams.push(new DataStream());
      nextStream = t + Math.random() * 180 + 60;
    }
    streams = streams.filter(s => s.active);
  }

  // ── Main Loop ────────────────────────────────────────────
  function loop() {
    animId = requestAnimationFrame(loop);
    time++;

    ctx.clearRect(0, 0, W, H);

    // Hex grid
    drawHexGrid(time);

    // Nebulae
    nebulae.forEach(n => { n.update(time); n.draw(time); });

    // Scan sweep
    drawScanSweep(time);

    // Streams
    spawnStream(time);
    streams.forEach(s => { s.update(); s.draw(); });

    // Connections
    drawConnections(particles, time);

    // Particles
    particles.forEach(p => { p.update(time); p.draw(); });
  }

  // ── Mouse ────────────────────────────────────────────────
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // ── Boot ─────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    resize();
    init();
  });

  resize();
  init();
  loop();

  // Dim canvas below hero
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const fade = Math.max(0, Math.min(1, 1 - scrolled / 600));
    canvas.style.opacity = 0.4 + 0.6 * fade;
  });

})();
