(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────
     Motion preference check
  ───────────────────────────────────────────────────────── */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.documentElement.classList.add('motion-ok');
  }

  /* ─────────────────────────────────────────────────────────
     Helpers
  ───────────────────────────────────────────────────────── */
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function lerp(start, end, t) {
    return start + (end - start) * t;
  }

  /* ─────────────────────────────────────────────────────────
     DOM cache
  ───────────────────────────────────────────────────────── */
  const heroSection    = document.getElementById('hero');
  const heroImg        = document.getElementById('hero-img');
  const heroDuotone    = document.getElementById('hero-duotone');
  const panelLeft      = document.getElementById('panel-left');
  const panelRight     = document.getElementById('panel-right');
  const dotAmber       = document.getElementById('dot-amber');
  const dotTeal        = document.getElementById('dot-teal');
  const heroWordmark   = document.getElementById('hero-wordmark');
  const wmLeft         = document.getElementById('wm-left');
  const wmRight        = document.getElementById('wm-right');
  const statSection    = document.getElementById('statement');

  /* ─────────────────────────────────────────────────────────
     Viewport
  ───────────────────────────────────────────────────────── */
  let vh = window.innerHeight;
  let vw = window.innerWidth;
  window.addEventListener('resize', () => {
    vh = window.innerHeight;
    vw = window.innerWidth;
  }, { passive: true });

  /* ─────────────────────────────────────────────────────────
     Scroll driver
  ───────────────────────────────────────────────────────── */
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateFrame);
      ticking = true;
    }
  }

  function updateFrame() {
    ticking = false;
    const scrollY = window.scrollY;

    /* ── Portal ──────────────────────────────────────────── */
    if (heroSection) {
      const heroTop          = heroSection.offsetTop;
      const heroScrollTravel = heroSection.offsetHeight - vh;
      const p = clamp((scrollY - heroTop) / heroScrollTravel, 0, 1);

      panelLeft.style.transform  = `translateX(${-p * 112}%)`;
      panelRight.style.transform = `translateX(${p * 112}%)`;

      heroImg.style.transform = `scale(${lerp(1.15, 1.0, p)})`;

      heroDuotone.style.opacity = String(lerp(0, 0.34, p));

      const dx = p * vw * 0.36;
      const dy = p * vh * 0.26;
      dotAmber.style.transform =
        `translate(calc(-50% + ${-dx}px), calc(-50% + ${-dy}px))`;
      dotTeal.style.transform  =
        `translate(calc(-50% + ${dx}px),  calc(-50% + ${dy}px))`;

      // Wordmark: "Paar" + "darsh" — scale up, tighten tracking, halves separate
      const scale = lerp(1, 1.38, p);
      const ls    = lerp(0.02, -0.032, p);
      heroWordmark.style.transform     = `scale(${scale})`;
      heroWordmark.style.letterSpacing = `${ls}em`;
      wmLeft.style.transform  = `translateX(${-p * 48}%)`;
      wmRight.style.transform = `translateX(${p * 48}%)`;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateFrame();

  /* ─────────────────────────────────────────────────────────
     Casino Number Counter Animation
  ───────────────────────────────────────────────────────── */
  function animateCasinoNumber(el) {
    const targetVal = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(targetVal)) return;

    const formatNum = (n) => n.toLocaleString('en-IN');
    const targetStr = formatNum(targetVal);

    const duration = 1800; // 1.8 seconds duration
    const fps = 40;
    const intervalTime = 1000 / fps;
    const totalFrames = Math.floor(duration / intervalTime);
    let frame = 0;

    el.classList.add('spinning');

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;

      if (frame >= totalFrames) {
        clearInterval(timer);
        el.textContent = targetStr;
        el.classList.remove('spinning');
        return;
      }

      const lockRatio = Math.pow(progress, 1.2);
      const lockedLength = Math.floor(targetStr.length * lockRatio);

      let currentDisplay = '';
      for (let i = 0; i < targetStr.length; i++) {
        const char = targetStr[i];
        if (char === ',' || char === ' ') {
          currentDisplay += char;
        } else if (i < lockedLength) {
          currentDisplay += char;
        } else {
          currentDisplay += Math.floor(Math.random() * 10);
        }
      }

      el.textContent = currentDisplay;
    }, intervalTime);
  }

  /* ─────────────────────────────────────────────────────────
     IntersectionObserver reveals
  ───────────────────────────────────────────────────────── */
  if ('IntersectionObserver' in window) {

    // Section-level: statement fold
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          sectionObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    if (statSection) sectionObs.observe(statSection);

    // Casino Numbers animation trigger
    const casinoObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCasinoNumber(entry.target);
        casinoObs.unobserve(entry.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -20px 0px' });

    document.querySelectorAll('.casino-number').forEach(num => casinoObs.observe(num));

    // Cards — staggered entry
    const cardObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el    = entry.target;
        const index = Array.from(el.parentElement.children).indexOf(el);
        setTimeout(() => el.classList.add('revealed'), index * 100);
        cardObs.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.floating-card').forEach(card =>
      cardObs.observe(card));
  }

  /* NGO Dropdown click toggle support */
  document.querySelectorAll('#nav-services, .footer-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = link.closest('.nav-item-dropdown, .footer-ngo-wrapper');
      if (parent) {
        const menu = parent.querySelector('.ngo-dropdown-menu');
        if (menu) {
          menu.classList.toggle('active');
        }
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item-dropdown, .footer-ngo-wrapper')) {
      document.querySelectorAll('.ngo-dropdown-menu.active').forEach(m => m.classList.remove('active'));
    }
  });

})();
