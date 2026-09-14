/* ================================================
   PROJECT SUB-ITEM SWITCHER
   Supports: data-type="image" | "gif" | "video"
             data-src="path/to/file"
   ================================================ */
document.querySelectorAll('.proj').forEach((proj) => {
  const items      = proj.querySelectorAll('.proj__item');
  const img        = proj.querySelector('.proj__img');
  const video      = proj.querySelector('.proj__video');
  const imgWrap    = proj.querySelector('.proj__img-wrap');
  const label      = proj.querySelector('.proj__img-title');
  const tags       = proj.querySelector('.proj__img-tags');
  const videoScale = parseFloat(proj.dataset.videoScale || '1');

  function showMedia(src, type) {
    const isVideo = type === 'video';

    // Fade out current
    if (img)   { img.style.opacity   = '0'; img.style.transform   = 'scale(1.03)'; }
    if (video) { video.style.opacity = '0'; video.style.transform = `scale(${videoScale + 0.03})`; }

    setTimeout(() => {
      if (isVideo && video) {
        img.style.display   = 'none';
        video.style.display = 'block';
        video.src = src;
        video.load();
        video.play();
        video.style.opacity   = '1';
        video.style.transform = `scale(${videoScale})`;
      } else if (img) {
        video.style.display = 'none';
        img.style.display   = 'block';
        img.src = src;
        img.onload = () => {
          img.style.opacity   = '1';
          img.style.transform = 'scale(1)';
        };
        img.onerror = () => {
          img.style.opacity   = '1';
          img.style.transform = 'scale(1)';
        };
      }
    }, 200);
  }

  items.forEach((item) => {
    item.addEventListener('click', () => {
      items.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');

      const src  = item.dataset.src  || item.dataset.img || '';
      const type = item.dataset.type || 'image';

      showMedia(src, type);

      if (label) label.textContent = item.querySelector('strong')?.textContent || item.dataset.label || '';
      if (tags)  tags.textContent  = item.dataset.tags || '';
    });
  });

  // Inicializa o item ativo na carga da página (sem delay de fade)
  const active = proj.querySelector('.proj__item.active');
  if (active) {
    const src  = active.dataset.src  || active.dataset.img || '';
    const type = active.dataset.type || 'image';
    if (type === 'video' && video) {
      if (img) img.style.display = 'none';
      video.style.display = 'block';
      video.src = src;
      video.load();
      video.play().catch(() => {});
      video.style.opacity   = '1';
      video.style.transform = `scale(${videoScale})`;
    }
    if (label) label.textContent = active.querySelector('strong')?.textContent || active.dataset.label || '';
    if (tags)  tags.textContent  = active.dataset.tags || '';
  }
});

/* ================================================
   PROJECT IMAGE — click to open project page
   ================================================ */
document.querySelectorAll('.proj__img-wrap').forEach((wrap) => {
  const link = wrap.closest('.proj')?.querySelector('a.proj__corner-btn');
  if (!link) return;
  wrap.style.cursor = 'pointer';
  wrap.addEventListener('click', () => { window.location.href = link.href; });
});

/* ================================================
   SCROLL ANIMATIONS — Intersection Observer
   ================================================ */
const animatedEls = document.querySelectorAll('.fade-up, .fade-in');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

animatedEls.forEach((el) => observer.observe(el));

/* ================================================
   NAV — Scrolled state + hide/show on scroll direction
   ================================================ */
const nav = document.getElementById('nav');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 60);

  if (y > 100) {
    nav.classList.toggle('nav--hidden', y > lastScrollY);
  } else {
    nav.classList.remove('nav--hidden');
  }
  lastScrollY = y;
}, { passive: true });

/* ================================================
   NAV — Active link based on current section
   ================================================ */
const navLinks = document.querySelectorAll('.nav__links .nav__link[href^="#"]');
const sections = document.querySelectorAll('section[id]');

if (sections.length && navLinks.length) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '0px 0px -55% 0px', threshold: 0 });

  sections.forEach((s) => activeObserver.observe(s));
}

/* ================================================
   MOBILE MENU
   ================================================ */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

burger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  document.body.style.overflow = isOpen ? 'hidden' : '';
  burger.setAttribute('aria-expanded', isOpen);
});

// Close on link click
mobileMenu.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ================================================
   CONTACT FORM — Web3Forms submission
   ================================================ */
const form = document.getElementById('contactForm');
const successMsg = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('[type="submit"]');
    const original = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    try {
      const data = new FormData(form);
      const res  = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: data,
      });
      const json = await res.json();

      if (json.success) {
        form.reset();
        successMsg.classList.add('show');
        setTimeout(() => successMsg.classList.remove('show'), 5000);
      } else {
        alert('Something went wrong. Please try again or email me directly.');
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      submitBtn.textContent = original;
      submitBtn.disabled = false;
    }
  });
}

/* ================================================
   SMOOTH SCROLL — offset for fixed nav
   ================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#') return; // bare hash — let browser scroll to top naturally
    let target;
    try { target = document.querySelector(href); } catch { return; }
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ================================================
   HERO — trigger animations on load
   ================================================ */
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hero .fade-up, .hero .fade-in').forEach((el) => {
    requestAnimationFrame(() => {
      setTimeout(() => el.classList.add('visible'), 100);
    });
  });

  const phoneVideo = document.querySelector('.phone-video');
  if (phoneVideo) {
    phoneVideo.muted = true;
    let retries = 0;
    const tryPlay = () => phoneVideo.play().catch(() => {
      if (retries++ < 8) setTimeout(tryPlay, 500);
    });
    phoneVideo.addEventListener('canplay', tryPlay, { once: true });
    tryPlay();

    // Fallback: Opera pode bloquear autoplay — tenta de novo na 1ª interação
    const unlockPlay = () => {
      if (phoneVideo.paused) phoneVideo.play().catch(() => {});
    };
    document.addEventListener('click',      unlockPlay, { once: true, passive: true });
    document.addEventListener('touchstart', unlockPlay, { once: true, passive: true });
    document.addEventListener('scroll',     unlockPlay, { once: true, passive: true });
  }
});

/* ================================================
   HERO — mouse parallax on the desk objects
   (cutting mat, pen, phone — each moves by its own
   data-depth in px, following the cursor)
   ================================================ */
(() => {
  const scene = document.getElementById('heroScene');
  if (!scene) return;

  const layers = scene.querySelectorAll('.hero__layer[data-depth]');
  if (!layers.length) return;

  let targetX = 0;
  let targetY = 0;
  let rafId = null;

  function render() {
    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth) || 0;
      layer.style.transform = `translate3d(${targetX * depth}px, ${targetY * depth}px, 0)`;
    });
    rafId = null;
  }

  function queueRender() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  scene.addEventListener('mousemove', (e) => {
    const rect = scene.getBoundingClientRect();
    targetX = (e.clientX - rect.left) / rect.width - 0.5;
    targetY = (e.clientY - rect.top) / rect.height - 0.5;
    queueRender();
  });

  scene.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
    queueRender();
  });
})();

/* ================================================
   CARD STACKING EFFECT — projects page + home work section
   ================================================ */
function initStackCards(cards) {
  if (!cards.length) return;
  const NAV_H = (nav ? nav.offsetHeight : 80) + 8;
  const STACK_GAP = 10;

  cards.forEach((card, i) => {
    card.style.top = `${NAV_H + i * STACK_GAP}px`;
    card.style.zIndex = i + 1;
  });

  const updateStack = () => {
    cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const stickyTop = NAV_H + i * STACK_GAP;
      const isStuck = rect.top <= stickyTop + 2;
      const nextCard = cards[i + 1];

      if (!isStuck || !nextCard) {
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';
        return;
      }

      const nextRect = nextCard.getBoundingClientRect();
      const nextStickyTop = NAV_H + (i + 1) * STACK_GAP;
      const fadeStart = stickyTop + card.offsetHeight * 0.6;
      const progress = Math.max(0, Math.min(1,
        (fadeStart - nextRect.top) / (fadeStart - nextStickyTop)
      ));

      card.style.opacity = String(1 - progress);
      card.style.transform = `scale(${1 - progress * 0.03})`;
    });
  };

  window.addEventListener('scroll', updateStack, { passive: true });
  requestAnimationFrame(updateStack);
}

if (document.body.classList.contains('projects-page')) {
  initStackCards([...document.querySelectorAll('.proj')]);
}

/* ================================================
   HERO STATS — count-up animation
   ================================================ */
function runCountUp(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const isDecimal = target % 1 !== 0;
  const duration = 1600;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = (isDecimal ? value.toFixed(1) : Math.floor(value)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.hero__stat-num').forEach(runCountUp);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.hero__stats, .about__stats').forEach((el) => {
  if (el) statsObserver.observe(el);
});
