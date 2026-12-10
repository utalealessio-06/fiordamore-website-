/* ═══════════════════════════════════════
   FIOR D'AMORE — main.js
   ═══════════════════════════════════════ */

const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (REDUCE) document.documentElement.classList.add('reduce');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const ease  = t => 1 - Math.pow(1 - t, 3);            // easeOutCubic
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ── Nav scroll state ──────────────────
const nav = document.getElementById('nav');

// ── Mobile burger (show/hide links) ──
const burger = document.getElementById('navBurger');
const navLinks = document.querySelector('.nav__links');
if (burger && navLinks) {
  burger.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex';
    navLinks.style.display = open ? '' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'fixed';
    navLinks.style.top = '0';
    navLinks.style.left = '0';
    navLinks.style.right = '0';
    navLinks.style.bottom = '0';
    navLinks.style.background = 'rgba(250,248,244,.98)';
    navLinks.style.alignItems = 'center';
    navLinks.style.justifyContent = 'center';
    navLinks.style.gap = '2.5rem';
    navLinks.style.zIndex = '99';
    if (!open) {
      navLinks.querySelectorAll('a').forEach(a => {
        a.style.color = 'var(--deep)';
        a.style.fontSize = '1.1rem';
        a.addEventListener('click', closeMobileMenu, { once: true });
      });
    }
  });
}
function closeMobileMenu() {
  if (navLinks) navLinks.style.display = '';
}

// ── Testi: fade-up una tantum ─────────
const revealObserver = new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));

/* ═══════════════════════════════════════
   MOTORE DI SCROLL — un solo rAF per tutto
   ═══════════════════════════════════════ */
const heroImg   = document.querySelector('.hero__img');
const ghost1    = document.querySelector('.chapter__ghost');
const frames    = [...document.querySelectorAll('.frame')].map(el => ({
  el,
  inner: el.querySelector('.frame__inner'),
  mask:  el.querySelector('.frame__mask'),
  img:   el.querySelector('img'),
  dir:   el.dataset.reveal || 'up',
  speed: parseFloat(el.dataset.speed || 0),
  crop:  parseFloat(el.dataset.crop || 1.1),   // rifila i bordi degli screenshot
}));

const proposta  = document.getElementById('proposta');
const pMedia    = proposta?.querySelector('.proposta__media');
const pImg      = pMedia?.querySelector('img');
const pWordL    = proposta?.querySelector('.proposta__w--l');
const pWordR    = proposta?.querySelector('.proposta__w--r');
const pCap      = proposta?.querySelector('.proposta__cap');

const roma      = document.getElementById('roma');
const rTrack    = roma?.querySelector('.roma__track');
const rHead     = roma?.querySelector('.roma__head');
const rGhost    = roma?.querySelector('.roma__ghost');
const rBar      = document.getElementById('romaBar');
const rNow      = document.getElementById('romaNow');
const rTot      = document.getElementById('romaTot');
const slides    = roma ? [...roma.querySelectorAll('.slide')] : [];
const photoSlides = slides.filter(s => s.querySelector('img'));
if (rTot) rTot.textContent = String(photoSlides.length).padStart(2, '0');

let vw = innerWidth, vh = innerHeight, romaDist = 0;

// clip-path per la tendina: r=0 chiuso, r=1 aperto
function curtain(dir, r) {
  const h = ((1 - r) * 100).toFixed(2) + '%';
  const q = ((1 - r) * 50).toFixed(2) + '%';
  switch (dir) {
    case 'down':  return `inset(0 0 ${h} 0)`;
    case 'left':  return `inset(0 ${h} 0 0)`;
    case 'right': return `inset(0 0 0 ${h})`;
    case 'iris':  return `inset(${q} ${q} ${q} ${q})`;
    default:      return `inset(${h} 0 0 0)`;
  }
}

function measure() {
  vw = innerWidth;
  vh = innerHeight;
  if (roma && rTrack && !REDUCE) {
    romaDist = Math.max(0, rTrack.scrollWidth - vw);
    roma.style.height = (romaDist + vh) + 'px';
  }
}

function frame() {
  const y = scrollY;
  nav.classList.toggle('nav--scrolled', y > 70);
  if (REDUCE) return;

  // Hero: leggera parallasse in uscita
  if (heroImg && y < vh * 1.2) {
    heroImg.style.transform = `translate3d(0, ${y * 0.3}px, 0) scale(${1.1 + y / vh * 0.08})`;
  }

  // Capitolo 1: parola fantasma che scivola
  if (ghost1) {
    const r = ghost1.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) ghost1.style.transform = `translate3d(${(r.top) * 0.25}px, 0, 0)`;
  }

  // Collage: comparsa in entrata, scomparsa in uscita
  for (const f of frames) {
    const r = f.el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const enter = clamp((vh - r.top) / (vh * 0.55));
    const exit  = clamp(r.bottom / (vh * 0.45));
    const t = ease(Math.min(enter, exit));
    f.mask.style.clipPath = curtain(f.dir, t);
    f.img.style.transform = `scale(${lerp(f.crop + .2, f.crop, t)})`;
    const center = r.top + r.height / 2 - vh / 2;
    f.inner.style.transform = `translate3d(0, ${center * f.speed}px, 0)`;
    const cap = f.el.querySelector('.frame__cap');
    if (cap) { cap.style.opacity = clamp(t * 1.6 - .6); }
  }

  // La Proposta: l'arco si apre fino a tutto schermo
  if (proposta) {
    const r = proposta.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) {
      const p = clamp(-r.top / (r.height - vh));
      const o = easeIO(clamp(p / 0.62));
      const mw = pMedia.offsetWidth;
      const w0 = Math.min(vw * (vw < 768 ? 0.62 : 0.3), 440, mw);
      const h0 = Math.min(w0 * 1.34, vh * 0.7);
      const ix = (mw - lerp(w0, mw, o)) / 2;
      const iy = (vh - lerp(h0, vh, o)) / 2;
      const rad = lerp(w0 / 2, 0, o);
      pMedia.style.clipPath = `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${rad}px ${rad}px 0 0)`;
      pImg.style.transform = `scale(${lerp(1.35, 1.12, o)})`;
      pMedia.style.setProperty('--shade', clamp((p - .55) / .2).toFixed(3));
      const spread = vw * 0.18 * o;
      const fade = 1 - clamp((p - .35) / .25);
      pWordL.style.transform = `translate3d(${-spread}px, 0, 0)`;
      pWordR.style.transform = `translate3d(${spread}px, 0, 0)`;
      pWordL.style.opacity = pWordR.style.opacity = fade;
      const c = clamp((p - .68) / .18);
      pCap.style.opacity = c;
      pCap.style.transform = `translateY(${lerp(20, 0, c)}px)`;
    }
  }

  // Roma: scorrimento orizzontale "pinnato"
  if (roma && rTrack) {
    const r = roma.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) {
      const p = clamp(-r.top / (r.height - vh || 1));
      const x = -p * romaDist;
      rTrack.style.transform = `translate3d(${x}px, 0, 0)`;
      rGhost.style.transform = `translate3d(${-p * vw * 0.4}px, 0, 0)`;
      rBar.style.transform = `scaleX(${p})`;
      const headFade = clamp(1 - p * 9);
      rHead.style.opacity = headFade;
      rHead.style.transform = (vw < 768 ? '' : 'translateY(-50%) ') + `translate3d(${-p * vw * 0.6}px,0,0)`;

      let best = 0, bestD = Infinity;
      photoSlides.forEach((s, i) => {
        const sr = s.getBoundingClientRect();
        const d = (sr.left + sr.width / 2 - vw / 2) / vw;   // -…0…+
        const ad = Math.abs(d);
        if (ad < bestD) { bestD = ad; best = i; }
        const k = clamp(ad * 1.6);
        const baseY = vw < 768 ? 0 : (s.classList.contains('slide--up') ? -7 : s.classList.contains('slide--down') ? 7 : 0);
        s.style.transform = `translate3d(0, ${baseY}vh, 0) scale(${lerp(1, .84, k)}) rotate(${d * 3}deg)`;
        s.style.opacity = lerp(1, .4, k);
        const img = s.querySelector('img');
        const c = parseFloat(s.dataset.crop || 1.2);
        img.style.transform = `translate3d(${-d * (c > 1.2 ? 4 : 6)}%, 0, 0) scale(${c})`;
      });
      rNow.textContent = String(best + 1).padStart(2, '0');
    }
  }
}

let ticking = false;
const requestFrame = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; frame(); });
};
addEventListener('scroll', requestFrame, { passive: true });
addEventListener('resize', () => { measure(); requestFrame(); });
addEventListener('load', () => { measure(); frame(); });
measure();
frame();

// ── Cursore "Apri" sulle foto ─────────
const cursor = document.getElementById('cursor');
if (cursor && matchMedia('(pointer: fine)').matches && !REDUCE) {
  document.documentElement.classList.add('has-cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0, running = false;
  const follow = () => {
    cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2);
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    if (Math.abs(cx - tx) > .1 || Math.abs(cy - ty) > .1) requestAnimationFrame(follow);
    else running = false;
  };
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    if (!running) { running = true; requestAnimationFrame(follow); }
  }, { passive: true });
  document.querySelectorAll('[data-lb]').forEach(el => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-on'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  });
}

// ── Lightbox ─────────────────────────
const lightbox = document.getElementById('lightbox');
const lbImg    = document.createElement('img');   // creata qui per non avere <img src=""> vuoto nell'HTML
lbImg.className = 'lightbox__img';
lbImg.id = 'lbImg';
lightbox.querySelector('.lightbox__stage').appendChild(lbImg);
const lbClose  = document.getElementById('lbClose');
const lbPrev   = document.getElementById('lbPrev');
const lbNext   = document.getElementById('lbNext');

const galleryItems = [...document.querySelectorAll('[data-lb]')];
const imageSrcs = galleryItems.map(el => el.querySelector('img').src);
const imageAlts = galleryItems.map(el => el.querySelector('img').alt);
let currentIdx = 0;

function openLightbox(idx) {
  currentIdx = idx;
  lbImg.src = imageSrcs[idx];
  lbImg.alt = imageAlts[idx];
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  cursor?.classList.remove('is-on');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showImage(idx) {
  currentIdx = (idx + imageSrcs.length) % imageSrcs.length;
  lbImg.style.opacity = '0';
  lbImg.style.transition = 'opacity .2s';
  setTimeout(() => {
    lbImg.src = imageSrcs[currentIdx];
    lbImg.alt = imageAlts[currentIdx];
    lbImg.style.opacity = '1';
  }, 180);
}

galleryItems.forEach((item, i) => {
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  item.setAttribute('aria-label', 'Apri foto: ' + imageAlts[i]);
  item.addEventListener('click', () => openLightbox(i));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showImage(currentIdx - 1));
lbNext.addEventListener('click', () => showImage(currentIdx + 1));

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   showImage(currentIdx - 1);
  if (e.key === 'ArrowRight')  showImage(currentIdx + 1);
});

// Touch swipe in lightbox
let touchStartX = 0;
lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) showImage(currentIdx + (dx < 0 ? 1 : -1));
}, { passive: true });

// ── Contact form ──────────────────────
const form    = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Invio in corso…';
    btn.disabled = true;
    // Simulate send (replace with Formspree/Netlify action on deploy)
    setTimeout(() => {
      form.reset();
      btn.textContent = 'Invia il messaggio';
      btn.disabled = false;
      success.classList.add('show');
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1200);
  });
}
