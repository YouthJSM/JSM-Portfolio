// Motion settings
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;
if (!reduce) document.documentElement.classList.add('js');
function tween(el, to) {
  if (reduce) { el.textContent = Math.round(to).toLocaleString('en-ZA'); return; }
  const from = parseFloat(el.dataset.v || '0'); el.dataset.v = to;
  const t0 = performance.now(); cancelAnimationFrame(el._r);
  const step = now => {
    const k = Math.min((now - t0) / 450, 1), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(from + (to - from) * e).toLocaleString('en-ZA');
    if (k < 1) el._r = requestAnimationFrame(step);
  };
  el._r = requestAnimationFrame(step);
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const siteNav = document.getElementById('siteNav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

// Ruler: scroll-depth fill + active section
const rulerFill = document.getElementById('rulerFill');
const rulerLinks = document.querySelectorAll('.ruler-list a');
const sections = Array.from(document.querySelectorAll('main .stratum[id]'));
function updateRulerFill() {
  if (!rulerFill) return;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  rulerFill.style.height = Math.min(100, Math.max(0, percent)) + '%';
}
window.addEventListener('scroll', updateRulerFill, { passive: true });
window.addEventListener('resize', updateRulerFill);
updateRulerFill();
if ('IntersectionObserver' in window && sections.length) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        rulerLinks.forEach(l => l.classList.toggle('is-active', l.dataset.section === id));
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
  sections.forEach(s => io.observe(s));
}

// Orebody tonnage calculator
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('en-ZA');
function calculate() {
  const l = Math.max(parseFloat($('len').value) || 0, 0);
  const w = Math.max(parseFloat($('wid').value) || 0, 0);
  const t = Math.max(parseFloat($('thk').value) || 0, 0);
  const d = parseFloat($('mat').value) || 0;
  const volume = l * w * t;
  tween($('vol'), volume);
  tween($('tonnes'), volume * d);
}
['len', 'wid', 'thk', 'mat'].forEach(id => $(id).addEventListener('input', calculate));
calculate();

// Contact form: submits to Formspree without leaving the page
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
if (contactForm) {
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    formStatus.classList.remove('is-error');
    formStatus.textContent = 'Sending…';
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        formStatus.textContent = 'Message sent. Thank you, I’ll reply as soon as I can.';
        contactForm.reset();
      } else { throw new Error('bad response'); }
    } catch (error) {
      formStatus.textContent = 'Something went wrong sending that. Try again, or email me directly.';
      formStatus.classList.add('is-error');
    } finally {
      submitButton.disabled = false;
    }
  });
}


// ==========================================================================
// LIVE EFFECTS (all switched off when the visitor prefers reduced motion)
// ==========================================================================
if (!reduce) {
  // Scroll progress bar
  const progress = document.getElementById('progress');
  let ticking = false;
  const hero = document.querySelector('.hero');
  const fig = document.querySelector('.hero figure');
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    if (fig && window.scrollY < 900) fig.style.setProperty('--py', (window.scrollY * 0.07) + 'px');
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Headline: words rise in one by one
  const h1 = document.querySelector('.hero h1');
  if (h1) {
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = h1.textContent.trim().split(/\s+/)
      .map((w, i) => '<span class="w" aria-hidden="true" style="animation-delay:' + (i * 70 + 150) + 'ms">' + w + '</span>').join(' ');
  }

  // Typing line: "I build ..."
  const rot = document.getElementById('rotator');
  if (rot) {
    const phrases = ['AI chatbots', 'mining tools', 'maths models', 'websites people use'];
    let p = 0, c = 0, del = false;
    (function type() {
      const word = phrases[p];
      c += del ? -1 : 1;
      rot.textContent = word.slice(0, c);
      let wait = del ? 40 : 85;
      if (!del && c === word.length) { del = true; wait = 1400; }
      else if (del && c === 0) { del = false; p = (p + 1) % phrases.length; wait = 350; }
      setTimeout(type, wait);
    })();
  }

  // Scroll reveal with stagger, then clean up so hover effects stay snappy
  const targets = document.querySelectorAll('.stratum:not(.hero) :is(.level,.h2,.card,.skill,.cert,.job,.math-item,.calc,.step,.shot-col,.project-text,.contact-form,.links)');
  targets.forEach(el => {
    el.classList.add('reveal');
    const idx = Array.from(el.parentElement.children).indexOf(el);
    el.style.transitionDelay = (Math.min(idx, 5) * 70) + 'ms';
  });
  const rio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add('is-visible'); rio.unobserve(el);
      setTimeout(() => { el.classList.remove('reveal', 'is-visible'); el.style.transitionDelay = ''; }, 1100);
    });
  }, { threshold: 0.12 });
  targets.forEach(el => rio.observe(el));

  // Count-up numbers
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = parseInt(el.dataset.count, 10); el.textContent = '0';
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { tween(el, end); o.disconnect(); } }).observe(el);
  });

  // Pointer effects: desktop and laptops only
  if (canHover) {
    // Spotlight on hero + helmet tilt + headlamp glow
    if (hero) hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    if (fig) {
      const lamp = document.createElement('div');
      lamp.className = 'lamp'; lamp.setAttribute('aria-hidden', 'true');
      fig.insertBefore(lamp, fig.querySelector('figcaption'));
      fig.addEventListener('pointermove', e => {
        const r = fig.querySelector('img').getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        fig.style.setProperty('--ry', ((x - 0.5) * 10) + 'deg');
        fig.style.setProperty('--rx', ((0.5 - y) * 8) + 'deg');
        fig.style.setProperty('--lx', (x * 100) + '%');
        fig.style.setProperty('--ly', (y * 100) + '%');
        fig.classList.add('is-aiming');
      });
      fig.addEventListener('pointerleave', () => {
        ['--rx', '--ry', '--lx', '--ly'].forEach(v => fig.style.removeProperty(v));
        fig.classList.remove('is-aiming');
      });
    }
    // 3D tilt on phone screenshots and the calculator
    document.querySelectorAll('.shot, .calc').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(800px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    // Magnetic buttons
    document.querySelectorAll('.btn-primary, .btn-ghost, .btn-light, .btn-outline-light').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
}


// Theme switch: crimson (default) or white
const themeBtn = document.getElementById('themeBtn');
function syncTheme() {
  const on = document.body.classList.contains('theme-crimson');
  themeBtn.textContent = on ? 'White theme' : 'Crimson theme';
  themeBtn.setAttribute('aria-label', on ? 'Switch to white theme' : 'Switch to crimson theme');
}
themeBtn.addEventListener('click', () => {
  const on = document.body.classList.toggle('theme-crimson');
  try { localStorage.setItem('theme', on ? 'crimson' : 'white'); } catch (e) {}
  syncTheme();
});
syncTheme();
