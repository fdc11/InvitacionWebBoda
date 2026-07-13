/* Lauren & Matthew — interacciones ligeras, sin dependencias */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Nav scroll state ---------- */
  const nav = $('#siteNav');
  const progress = $('#scrollProgress');
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('is-scrolled', y > 24);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (y / h) * 100 : 0;
      progress.style.width = pct + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const toggle = $('#navToggle');
  const mobileMenu = $('#mobileMenu');
  const setMenu = (open) => {
    if (!toggle || !mobileMenu) return;
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle?.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  $$('.mm-link').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Countdown ---------- */
  const target = new Date('2025-11-30T14:00:00+11:00').getTime();
  const cdEls = {
    days:    $('[data-cd="days"]'),
    hours:   $('[data-cd="hours"]'),
    minutes: $('[data-cd="minutes"]'),
    seconds: $('[data-cd="seconds"]'),
  };
  const cdGrid = $('#countdown-grid');
  const cdNote = $('#countdown-note');
  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');
  const tick = () => {
    if (!cdEls.days) return false;
    const diff = target - Date.now();
    if (diff <= 0) {
      cdEls.days.textContent = '00';
      cdEls.hours.textContent = '00';
      cdEls.minutes.textContent = '00';
      cdEls.seconds.textContent = '00';
      cdGrid?.classList.add('is-done');
      if (cdNote) cdNote.textContent = '¡Hoy es el gran día!';
      return true;
    }
    cdEls.days.textContent    = pad(Math.floor(diff / 86400000));
    cdEls.hours.textContent   = pad(Math.floor((diff % 86400000) / 3600000));
    cdEls.minutes.textContent = pad(Math.floor((diff % 3600000) / 60000));
    cdEls.seconds.textContent = pad(Math.floor((diff % 60000) / 1000));
    return false;
  };
  if (cdEls.days && !tick()) {
    const cdTimer = setInterval(() => { if (tick()) clearInterval(cdTimer); }, 1000);
  }

  /* ---------- RSVP toggle ---------- */
  const toggleBtns = $$('.toggle-btn');
  const assistInput = $('#assistInput');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');
      if (assistInput) assistInput.value = btn.dataset.assist || 'yes';
    });
  });

  /* ---------- RSVP guardado en localStorage ---------- */
  const RSVP_KEY = 'rsvp_responses';
  const getRsvps = () => {
    try { return JSON.parse(localStorage.getItem(RSVP_KEY)) || []; }
    catch { return []; }
  };
  const saveRsvp = (data) => {
    const rsvps = getRsvps();
    rsvps.push({ ...data, timestamp: new Date().toISOString() });
    localStorage.setItem(RSVP_KEY, JSON.stringify(rsvps));
  };

  /* ---------- Form submit ---------- */
  const form = $('#rsvpForm');
  const status = $('#formStatus');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.email) {
      if (status) status.textContent = 'Por favor completa nombre y correo.';
      return;
    }

    saveRsvp(data);

    if (status) status.textContent = '¡Gracias, ' + data.name.split(' ')[0] + '! Tu confirmación fue registrada.';
    form.reset();
    toggleBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === 0);
      b.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
    });
    if (assistInput) assistInput.value = 'yes';
  });

  /* ---------- Gallery Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxClose = $('#lightboxClose');
  const lightboxPrev = $('#lightboxPrev');
  const lightboxNext = $('#lightboxNext');
  const galleryImages = $$('.g-item img');

  if (lightbox && galleryImages.length) {
    let currentIndex = 0;

    const openLightbox = (index) => {
      currentIndex = index;
      const img = galleryImages[index];
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    const navigate = (dir) => {
      currentIndex = (currentIndex + dir + galleryImages.length) % galleryImages.length;
      const img = galleryImages[currentIndex];
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
    };

    galleryImages.forEach((img, i) => {
      img.parentElement.addEventListener('click', () => openLightbox(i));
    });

    lightboxClose?.addEventListener('click', closeLightbox);
    lightboxPrev?.addEventListener('click', () => navigate(-1));
    lightboxNext?.addEventListener('click', () => navigate(1));

    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.getAttribute('aria-hidden') === 'true') return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    });
  }

  /* ---------- Smooth anchor con offset del nav ---------- */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navH = nav?.offsetHeight || 0;
      const y = target.getBoundingClientRect().top + window.scrollY - navH + 1;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
})();
