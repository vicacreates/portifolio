/* ================================================
   VIDEO MODAL — opened by the About section's folder (#videoTrigger)
   ================================================ */
(() => {
  // Replace with your real YouTube video ID (the part after "v=" or
  // after "youtu.be/" in the video's URL).
  const YOUTUBE_VIDEO_ID = 'STOt7VhoQQM';

  const trigger = document.getElementById('videoTrigger');
  const modal = document.getElementById('videoModal');
  const backdrop = document.getElementById('videoModalBackdrop');
  const closeBtn = document.getElementById('videoModalClose');
  const iframe = document.getElementById('videoModalIframe');
  if (!trigger || !modal || !iframe) return;

  function openModal() {
    iframe.src = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.hidden = true;
    iframe.src = ''; // stops playback instead of just hiding it behind the scenes
    document.body.style.overflow = '';
  }

  trigger.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
})();

/* ================================================
   GALLERY LIGHTBOX — hover-to-expand + click-to-open for every project
   gallery photo/video and performance screenshot (.proj__gallery-item-wrap
   / .proj__performance-shot-wrap in index.html). The hover fade + expand
   icon are pure CSS (see .proj__gallery-expand in styles.css); this just
   wires the click to open/close the shared lightbox and builds an
   <img> or <video> for it based on each wrapper's data-lightbox-type.
   ================================================ */
(() => {
  const modal = document.getElementById('galleryLightbox');
  const backdrop = document.getElementById('galleryLightboxBackdrop');
  const closeBtn = document.getElementById('galleryLightboxClose');
  const frame = document.getElementById('galleryLightboxFrame');
  const triggers = document.querySelectorAll('[data-lightbox-src]');
  if (!modal || !frame || !triggers.length) return;

  function openLightbox(src, type) {
    frame.innerHTML = '';
    let el;
    if (type === 'video') {
      el = document.createElement('video');
      el.src = src;
      el.controls = true;
      el.autoplay = true;
      el.loop = true;
      el.playsInline = true;
      el.volume = 0.1; // opens quiet — full volume was startling, viewer can raise it with the controls
    } else {
      el = document.createElement('img');
      el.src = src;
      el.alt = '';
    }
    frame.appendChild(el);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.hidden = true;
    frame.innerHTML = ''; // stops video playback instead of just hiding it behind the scenes
    document.body.style.overflow = '';
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxType);
    });
  });
  closeBtn.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeLightbox();
  });
})();

/* ================================================
   SCROLL PROGRESS BAR
   Width of #scrollProgress's ::before (see styles.css) is driven by the
   --scroll-progress custom property, 0-100, set here. rAF-throttled so
   the percentage is recalculated at most once per frame during scroll,
   not on every single scroll event.
   ================================================ */
(() => {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  let ticking = false;

  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    bar.style.setProperty('--scroll-progress', Math.min(100, Math.max(0, pct)));
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateProgress);

  updateProgress();
})();

/* ================================================
   BACK TO TOP (homepage) — fades the small floating button in once
   you've scrolled a bit, so it's not shown (uselessly) right at the top.
   ================================================ */
(() => {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  let ticking = false;

  function updateVisibility() {
    btn.classList.toggle('is-visible', window.scrollY > 500);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateVisibility);
      ticking = true;
    }
  }, { passive: true });

  updateVisibility();
})();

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
  // One .proj__gallery per tab (same order as .proj__item) — empty on
  // pages/projects that don't have any, so this is a harmless no-op there.
  const galleries  = proj.querySelectorAll('.proj__gallery');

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

  items.forEach((item, idx) => {
    item.addEventListener('click', () => {
      items.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      galleries.forEach((g, gi) => g.classList.toggle('active', gi === idx));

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
    const activeIdx = [...items].indexOf(active);
    galleries.forEach((g, gi) => g.classList.toggle('active', gi === activeIdx));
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

// rootMargin's bottom value is positive here (extends the viewport 200px
// past its real bottom edge) so elements start revealing while still
// below the fold — by the time the user actually scrolls them into view
// they're already visible. The old negative margin required scrolling
// well past the fold first, which read as a big empty gap before each
// section's content appeared.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0, rootMargin: '0px 0px 200px 0px' }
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
   MOBILE MENU — slide-in drawer with a dimmed backdrop
   ================================================ */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
const mobileMenuClose = document.getElementById('mobileMenuClose');

function openMobileMenu() {
  mobileMenu.classList.add('open');
  mobileMenuBackdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
  burger.setAttribute('aria-expanded', 'true');
}

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  mobileMenuBackdrop.classList.remove('open');
  document.body.style.overflow = '';
  burger.setAttribute('aria-expanded', 'false');
}

burger.addEventListener('click', () => {
  if (mobileMenu.classList.contains('open')) closeMobileMenu();
  else openMobileMenu();
});

mobileMenuClose.addEventListener('click', closeMobileMenu);
mobileMenuBackdrop.addEventListener('click', closeMobileMenu);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMobileMenu();
});

// Close on link click
mobileMenu.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', closeMobileMenu);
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
   MOUSE PARALLAX — reusable for any "scene" of layered objects (each
   moves by its own data-depth in px, following the cursor within that
   scene's own box). Used by the hero desk scene and the About section's
   paper/photo/polaroid.
   ================================================ */
function initParallaxScene(scene, layerSelector) {
  if (!scene) return;

  const layers = scene.querySelectorAll(layerSelector);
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

  // Touch equivalent — same math, driven by the finger instead of the
  // cursor. `passive: true` on both so this never blocks/fights the
  // page's normal vertical scroll; it just rides along with it.
  scene.addEventListener('touchmove', (e) => {
    if (!e.touches.length) return;
    const touch = e.touches[0];
    const rect = scene.getBoundingClientRect();
    targetX = (touch.clientX - rect.left) / rect.width - 0.5;
    targetY = (touch.clientY - rect.top) / rect.height - 0.5;
    queueRender();
  }, { passive: true });

  scene.addEventListener('touchend', () => {
    targetX = 0;
    targetY = 0;
    queueRender();
  }, { passive: true });
}

initParallaxScene(document.getElementById('heroScene'), '.hero__layer[data-depth]');
initParallaxScene(
  document.getElementById('aboutScene'),
  '.about__title-polaroid-photo-layer[data-depth], .about__title-polaroid-shadow[data-depth]'
);

/* ================================================
   CARD STACKING EFFECT — projects page + home work section
   `gap` is the sticky offset each card stacks by. `fade` fades/scales a
   covered card as the next one arrives.
   ================================================ */
function initStackCards(cards, { gap = 10, fade = true } = {}) {
  if (!cards.length) return;
  const NAV_H = (nav ? nav.offsetHeight : 80) + 8;

  cards.forEach((card, i) => {
    card.style.top = `${NAV_H + i * gap}px`;
    card.style.zIndex = i + 1;
  });

  if (!fade) return;

  const updateStack = () => {
    cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const stickyTop = NAV_H + i * gap;
      const isStuck = rect.top <= stickyTop + 2;
      const nextCard = cards[i + 1];

      if (!isStuck || !nextCard) {
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';
        return;
      }

      const nextRect = nextCard.getBoundingClientRect();
      const nextStickyTop = NAV_H + (i + 1) * gap;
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

initStackCards([...document.querySelectorAll('.work .proj:not(.proj--plain)')], { gap: 10, fade: true });

/* ================================================
   TESTIMONIALS — draggable card stack
   Edit this array to change what shows: quote, name, role. Cards are
   built from it in stack order (index 0 = front/draggable card).
   ================================================ */
const TESTIMONIALS = [
  { headline: 'Your authenticity and engagement with the audience had a positive impact!', quote: 'The partnership was a success! Your authenticity and engagement with the audience had a positive impact on our store, increasing visibility and interest in our products. We appreciate the collaboration and look forward to future partnership opportunities!', name: 'Aurea Cardoso', role: 'Communication Lead, Brazil & Co. Multistore', photo: 'assets/testimonial-aurea.jpg' },
  { headline: 'Always communicative, professional, and responsive!', quote: 'Vick has been an outstanding affiliate partner—always communicative, professional, and responsive. Her high-quality content aligns perfectly with our brand, and her recent video showcased TokyoCatch authentically while boosting our visibility and audience connection. We’re grateful for the collaboration and look forward to more.', name: 'Michelle', role: 'Brand Partnerships Lead, TokyoCatch', photo: 'assets/testimonial-michelle.jpg' },
  { headline: 'She knows how to elaborate a perfect copy and edit video with much professionalism.', quote: "Working with Victoria was an incredible experience. She is very charismatic and creative. She knows how to elaborate a perfect copy and edit video with much professionalism. Besides, she holds an amazing personality, and it's easy to communicate. I strongly recommend her with wherever endeavor she's up to.", name: 'Anna Patire', role: 'Writer, "A Borboleta e o Lampião"', photo: 'assets/testimonial-anna.jpg' },
  { headline: "We're truly impressed by her professionalism.", quote: "It's been a pleasure working with Victoria, and we're truly impressed by her professionalism. We appreciate for her taking our collaboration seriously and could feel the effort she had put in through her high-quality videos.", name: 'Mechlands', role: 'Brand Partnerships Communication', photo: 'assets/testimonial-mechlands.jpg' },
  { headline: "We highly appreciate Victoria's work!", quote: "We are very grateful for your support and trust in our brand, and we highly appreciate Victoria's work! We look forward to our continued efforts and progress together in the future.", name: 'Lucas', role: 'Brand Partnerships Lead, Rolife', photo: 'assets/testimonial-lucas.jpg' },
];

(() => {
  const deck = document.getElementById('testimonialDeck');
  const nameEl = document.getElementById('testimonialName');
  const roleEl = document.getElementById('testimonialRole');
  if (!deck || !nameEl || !roleEl) return;

  const SNAP_TRANSITION = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';

  // "records" is the stack in front-to-back order — records[0] is always the
  // draggable one. Reordering this array (instead of touching z-index by
  // hand, and instead of removing/re-adding cards) is what "which card is
  // on top" means throughout this component: the same 7 records just keep
  // circulating from front to back, forever — nothing is ever discarded.
  const records = TESTIMONIALS.map((data) => {
    const el = document.createElement('div');
    el.className = 'testimonial-stack__card';
    // data.photo is optional — leave it unset and the avatar falls back to
    // the plain gray circle below, so a missing/renamed file never shows
    // a broken image, just the placeholder.
    const avatarStyle = data.photo ? ` style="background-image:url('${data.photo}')"` : '';
    const headline = data.headline ? `<p class="testimonial-stack__headline">${data.headline}</p>` : '';
    el.innerHTML = `
      ${headline}
      <p class="testimonial-stack__quote">"${data.quote}"</p>
      <div class="testimonial-stack__avatar"${avatarStyle}></div>
    `;
    deck.appendChild(el);
    return { data, el };
  });

  // Every stack index needs its own, unmistakably different offset — no
  // two cards may ever land on the identical transform. That used to
  // happen here: depth was capped at 4, so with more than 5 cards two
  // different indices (e.g. i=4 and i=6, same "side" parity) computed the
  // exact same translate/rotate and one sat perfectly hidden behind the
  // other, indistinguishable from having been discarded. Depth now grows
  // with `i` uncapped, so every card in the stack is visually distinct.
  function transformFor(i) {
    const side = i % 2 === 0 ? 1 : -1;
    const rotate = i === 0 ? 0 : side * (2.5 + i * 1.1);
    const x = i === 0 ? 0 : side * i * 5;
    const y = i * 7;
    return `translate(${x}px, ${y}px) rotate(${rotate}deg)`;
  }

  function layout(animate) {
    records.forEach((r, i) => {
      r.el.style.zIndex = String(records.length - i);
      r.el.classList.toggle('is-front', i === 0);
      r.el.style.transition = animate ? SNAP_TRANSITION : 'none';
      r.el.style.transform = transformFor(i);
    });
    nameEl.textContent = records[0].data.name;
    roleEl.textContent = records[0].data.role;
  }

  layout(false);

  // Pointer events (not separate mouse/touch handlers) so the same code
  // drives drag on desktop and mobile. Only records[0].el has
  // pointer-events:auto (see .testimonial-stack__card.is-front in
  // styles.css), so a pointerdown inside the deck always targets the
  // current front card.
  let drag = null; // { el, startX, startY, width, pointerId }

  deck.addEventListener('pointerdown', (e) => {
    const front = records[0].el;
    if (!front.contains(e.target)) return;
    drag = { el: front, startX: e.clientX, startY: e.clientY, width: front.offsetWidth, pointerId: e.pointerId };
    front.setPointerCapture(e.pointerId);
    front.style.transition = 'none';
    front.classList.add('is-dragging');
  });

  deck.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    drag.el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.06}deg)`;
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.pointerId)) return;
    const dx = e ? e.clientX - drag.startX : 0;
    const threshold = Math.max(100, drag.width * 0.3);
    const el = drag.el;
    el.classList.remove('is-dragging');

    if (Math.abs(dx) > threshold) {
      // Past the threshold: reorder the data immediately (the dragged card
      // moves from the front of the array to the back), then let layout()
      // animate every card — including this one — straight from wherever
      // it was dropped to its new slot. The card slides behind the deck,
      // it never leaves the viewport and is never invisible.
      records.push(records.shift());
      layout(true);
    } else {
      // Short drag: spring back to the top of the stack.
      layout(true);
    }

    drag = null;
  }

  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);
})();

/* ================================================
   HERO STATS — count-up animation
   ================================================ */
function runCountUp(el) {
  const target = parseFloat(el.dataset.target);
  if (isNaN(target)) return; // e.g. a "[Number]" placeholder that hasn't been filled in yet — leave its text alone
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const useCommas = el.dataset.commas === 'true';
  const isDecimal = target % 1 !== 0;
  const duration = 1600;
  const start = performance.now();

  function format(value) {
    if (isDecimal) return value.toFixed(1);
    const rounded = Math.floor(value);
    return useCommas ? rounded.toLocaleString('en-US') : String(rounded);
  }

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = prefix + format(value) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.hero__stat-num, .proj__performance-num').forEach(runCountUp);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.hero__stats, .about__stats, .proj__performance-stats').forEach((el) => {
  if (el) statsObserver.observe(el);
});
