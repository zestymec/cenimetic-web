/* ============================================================
   NEXUS // main.js — Interactions, loader, cursor, animations
   ============================================================ */

'use strict';

// ── Custom Cursor ───────────────────────────────────────────
(function initCursor() {
  const ring = document.getElementById('cursorRing');
  const dot  = document.getElementById('cursorDot');
  if (!ring || !dot) return;

  let mx = 0, my = 0;
  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  function animateCursor() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }

  animateCursor();

  // Scale ring on interactive elements
  document.querySelectorAll('a, button, .dim-card, .feature-card, .social-link, .footer-link').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.transform = 'translate(-50%,-50%) scale(1.5)';
      ring.style.borderColor = 'rgba(123,47,255,0.8)';
      ring.style.mixBlendMode = 'normal';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.transform = 'translate(-50%,-50%) scale(1)';
      ring.style.borderColor = '';
      ring.style.mixBlendMode = 'difference';
    });
  });
})();

// ── Loader ──────────────────────────────────────────────────
(function initLoader() {
  const loader   = document.getElementById('loader');
  const bar      = document.getElementById('loaderBar');
  const statusEl = document.getElementById('loaderStatus');

  const steps = [
    [0,   'INITIALIZING CORE SYSTEMS...'],
    [20,  'LOADING PARTICLE GRID...'],
    [40,  'CALIBRATING NEURAL MESH...'],
    [60,  'ESTABLISHING QUANTUM LINKS...'],
    [80,  'SYNCING DIMENSIONAL MATRIX...'],
    [95,  'FINALIZING ENVIRONMENT...'],
    [100, 'NEXUS ONLINE ✓'],
  ];

  let i = 0;

  function nextStep() {
    if (i >= steps.length) {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        startCounters();
      }, 400);
      return;
    }
    const [pct, msg] = steps[i++];
    bar.style.width = pct + '%';
    statusEl.textContent = msg;
    const delay = i === steps.length ? 600 : 250 + Math.random() * 300;
    setTimeout(nextStep, delay);
  }

  document.body.style.overflow = 'hidden';
  setTimeout(nextStep, 300);
})();

// ── Nav scroll state ─────────────────────────────────────────
(function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();

// ── Scroll reveal ────────────────────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll(
    '.feature-card, .dim-card, .section-header, .sys-stat-row, .systems-terminal, .contact-inner, .hud-stats, .holo-card'
  );

  els.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 6) * 80 + 'ms';
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => obs.observe(el));
})();

// ── Stat bars animate ────────────────────────────────────────
(function initStatBars() {
  const bars = document.querySelectorAll('.sys-bar-fill');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('animate');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  bars.forEach(b => obs.observe(b));
})();

// ── Counter animation ────────────────────────────────────────
function startCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target.toLocaleString();
    }

    // Only start when visible
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(update);
        obs.disconnect();
      }
    });
    obs.observe(el);
  });
}

// ── Hero button → modal ──────────────────────────────────────
(function initModal() {
  const btn     = document.getElementById('enterBtn');
  const overlay = document.getElementById('modalOverlay');
  if (!btn || !overlay) return;

  btn.addEventListener('click', () => {
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  });

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });
})();

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (!overlay) return;
  overlay.classList.remove('visible');
  document.body.style.overflow = '';
}

// ── Terminal typewriter ──────────────────────────────────────
(function initTerminal() {
  const terminal = document.querySelector('.systems-terminal');
  if (!terminal) return;

  let typed = false;
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !typed) {
      typed = true;
      runTypewriter();
    }
  }, { threshold: 0.3 });

  obs.observe(terminal);
})();

function runTypewriter() {
  const body = document.getElementById('terminalBody');
  if (!body) return;
  const lines = body.querySelectorAll('.term-line');
  lines.forEach(l => { l.style.opacity = '0'; });

  let i = 0;
  function showLine() {
    if (i >= lines.length) return;
    lines[i].style.opacity = '1';
    lines[i].style.animation = 'fade-in 0.3s ease forwards';
    i++;
    setTimeout(showLine, 180 + Math.random() * 100);
  }

  setTimeout(showLine, 200);
}

// ── Dimension card mini-particles ───────────────────────────
(function initDimParticles() {
  document.querySelectorAll('.dim-card').forEach(card => {
    const container = card.querySelector('.dim-particles');
    if (!container) return;

    const bgEl = card.querySelector('.dim-bg');
    const colours = getBgColours(bgEl);

    function spawnParticle() {
      if (!document.body.contains(card)) return;

      const p = document.createElement('div');
      const size = Math.random() * 4 + 1;
      const x = Math.random() * 100;
      const dur = Math.random() * 3000 + 2000;

      p.style.cssText = `
        position: absolute;
        bottom: 0;
        left: ${x}%;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${colours[Math.floor(Math.random() * colours.length)]};
        opacity: 0;
        pointer-events: none;
        box-shadow: 0 0 ${size * 3}px currentColor;
        animation: rise-particle ${dur}ms ease-out forwards;
      `;

      container.appendChild(p);
      setTimeout(() => p.remove(), dur + 100);
    }

    // Inject keyframes once
    if (!document.getElementById('rise-kf')) {
      const style = document.createElement('style');
      style.id = 'rise-kf';
      style.textContent = `
        @keyframes rise-particle {
          0%   { transform: translateY(0) scale(1); opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 0.4; }
          100% { transform: translateY(-300px) scale(0.2); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    setInterval(spawnParticle, 300);
  });

  function getBgColours(el) {
    if (!el) return ['rgba(0,212,255,0.7)'];
    if (el.classList.contains('dim-bg-1')) return ['rgba(123,47,255,0.8)', 'rgba(0,212,255,0.6)'];
    if (el.classList.contains('dim-bg-2')) return ['rgba(0,212,255,0.8)', 'rgba(255,255,255,0.6)'];
    if (el.classList.contains('dim-bg-3')) return ['rgba(255,107,53,0.8)', 'rgba(255,45,123,0.6)'];
    return ['rgba(0,255,136,0.8)', 'rgba(0,212,255,0.6)'];
  }
})();

// ── Parallax orbs ────────────────────────────────────────────
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  if (!orbs.length) return;

  window.addEventListener('mousemove', e => {
    const cx = e.clientX / window.innerWidth  - 0.5;
    const cy = e.clientY / window.innerHeight - 0.5;
    orbs.forEach((orb, i) => {
      const depth = (i + 1) * 15;
      orb.style.transform = `translate(${cx * depth}px, ${cy * depth}px)`;
    });
  }, { passive: true });
})();

// ── Glitch effect on logo ────────────────────────────────────
(function initGlitch() {
  const logoText = document.querySelector('.nav-logo .logo-text');
  if (!logoText) return;

  const orig = logoText.textContent;

  function glitch() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
    let count = 0;
    const maxIterations = 8;

    const interval = setInterval(() => {
      logoText.textContent = orig
        .split('')
        .map((c, i) => {
          if (i < count / maxIterations * orig.length) return c;
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');

      count++;
      if (count > maxIterations) {
        clearInterval(interval);
        logoText.textContent = orig;
      }
    }, 40);
  }

  const logo = document.querySelector('.nav-logo');
  if (logo) {
    logo.addEventListener('mouseenter', glitch);
    setInterval(glitch, 8000);
  }
})();

// ── Tilt on feature cards ────────────────────────────────────
(function initTilt() {
  document.querySelectorAll('.feature-card, .dim-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(800px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg) translateY(-4px) scale(1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1)';
      setTimeout(() => { card.style.transition = ''; }, 600);
    });
  });
})();

// ── Nav smooth scroll ────────────────────────────────────────
(function initSmoothNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
})();

// ── Form submission ──────────────────────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (!btn) return;

  const origText = btn.querySelector('.btn-text').textContent;
  btn.querySelector('.btn-text').textContent = 'TRANSMITTING...';
  btn.disabled = true;

  setTimeout(() => {
    btn.querySelector('.btn-text').textContent = 'SIGNAL RECEIVED ✓';
    btn.style.color = '#00ff88';
    setTimeout(() => {
      btn.querySelector('.btn-text').textContent = origText;
      btn.disabled = false;
      btn.style.color = '';
      e.target.reset();
    }, 3000);
  }, 1500);
}

// ── Keyboard nav ─────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── HUD Clock ────────────────────────────────────────────────
(function initClock() {
  const status = document.querySelector('.status-text');
  if (!status) return;

  function tick() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    status.textContent = `${h}:${m}:${s} // ONLINE`;
  }

  tick();
  setInterval(tick, 1000);
})();

// ── Section active link highlight ────────────────────────────
(function initActiveLinks() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY + 200 >= s.offsetTop) current = s.id;
    });
    links.forEach(l => {
      l.style.color = l.getAttribute('href') === `#${current}`
        ? 'var(--c-cyan)'
        : '';
    });
  }, { passive: true });
})();

// Expose helpers
window.closeModal = closeModal;
window.handleFormSubmit = handleFormSubmit;
