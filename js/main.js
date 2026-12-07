/* ═══════════════════════════════════════
   FIOR D'AMORE — main.js
   ═══════════════════════════════════════ */

// ── Nav scroll state ──────────────────
const nav = document.getElementById('nav');
const onScroll = () =>
  nav.classList.toggle('nav--scrolled', window.scrollY > 70);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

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

// ── Scroll-reveal (IntersectionObserver) ──
const fadeEls = document.querySelectorAll('.fade-up');
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  }),
  { threshold: 0.12 }
);
fadeEls.forEach(el => revealObserver.observe(el));

// Also reveal gallery items as they enter view
document.querySelectorAll('.gallery-item').forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = `opacity .7s ease ${(i % 4) * 80}ms, transform .7s ease ${(i % 4) * 80}ms`;
  revealObserver.observe(el);
  el.addEventListener('intersecting', () => {});
});

// Patch observer to handle gallery items (they don't have .fade-up class)
const galleryObserver = new IntersectionObserver(
  (entries) => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
      galleryObserver.unobserve(e.target);
    }
  }),
  { threshold: 0.08 }
);
document.querySelectorAll('.gallery-item').forEach(el => galleryObserver.observe(el));

// ── Lightbox ─────────────────────────
const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lbImg');
const lbClose  = document.getElementById('lbClose');
const lbPrev   = document.getElementById('lbPrev');
const lbNext   = document.getElementById('lbNext');

const galleryItems = [...document.querySelectorAll('.gallery-item[data-index]')];
const imageSrcs = galleryItems.map(el => el.querySelector('img').src);
const imageAlts = galleryItems.map(el => el.querySelector('img').alt);
let currentIdx = 0;

function openLightbox(idx) {
  currentIdx = idx;
  lbImg.src = imageSrcs[idx];
  lbImg.alt = imageAlts[idx];
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  lbImg.style.transform = 'scale(.96)';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    lbImg.style.transform = 'scale(1)';
  }));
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
  item.addEventListener('click', () => openLightbox(i));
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
