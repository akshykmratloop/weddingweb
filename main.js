/* ============================================================
   AMARA & CO. — Cinematic Scroll Engine
   ============================================================ */

(function () {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // ---------- Lenis smooth scroll ----------
  let lenis;
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    lenis.on('scroll', () => ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- Custom cursor (subtle) ----------
  // ---------- Hero scroll zoom + parallax ----------
  const hero = document.querySelector('.hero');
  const heroMedia = document.querySelector('.hero-media');
  const heroInner = document.querySelector('.hero-inner');
  if (hero && heroMedia) {
    gsap.to(heroMedia, {
      scale: 1.18,
      yPercent: 18,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
    });
    gsap.to(heroInner, {
      yPercent: -25,
      opacity: 0,
      scale: 0.92,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
    });
  }

  // Hero text reveal on load
  document.querySelectorAll('.hero .split-line').forEach((el, i) => {
    setTimeout(() => el.classList.add('in'), 400 + i * 180);
  });
  setTimeout(() => {
    document.querySelectorAll('.hero .fade-in').forEach((el, i) => {
      setTimeout(() => el.classList.add('in'), i * 140);
    });
  }, 900);

  // ---------- General reveal-on-scroll ----------
  const revealEls = document.querySelectorAll('.reveal');
  revealEls.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => el.classList.add('in'),
    });
  });

  document.querySelectorAll('.split-line').forEach((el) => {
    if (el.closest('.hero')) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      onEnter: () => el.classList.add('in'),
    });
  });

  // ---------- Floating couple visual ----------
  const floatingCouple = document.querySelector('.floating-couple');
  if (floatingCouple) {
    const showStart = document.querySelector('#story');
    const showEnd = document.querySelector('#films');
    if (showStart && showEnd) {
      ScrollTrigger.create({
        trigger: showStart,
        start: 'top 60%',
        endTrigger: showEnd,
        end: 'top 40%',
        onEnter: () => floatingCouple.classList.add('is-visible'),
        onLeave: () => floatingCouple.classList.remove('is-visible'),
        onEnterBack: () => floatingCouple.classList.add('is-visible'),
        onLeaveBack: () => floatingCouple.classList.remove('is-visible'),
      });
      // Slow drift + rotate based on scroll
      gsap.to(floatingCouple, {
        rotation: 3,
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: showStart,
          start: 'top bottom',
          endTrigger: showEnd,
          end: 'bottom top',
          scrub: 1.5,
        },
      });
      // Gentle continuous sway
      gsap.to(floatingCouple, {
        y: '+=14',
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }
  }

  // ---------- Service card tilt ----------
  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const px = (x / r.width - 0.5) * 2;
      const py = (y / r.height - 0.5) * 2;
      card.style.setProperty('--mx', `${(x / r.width) * 100}%`);
      card.style.setProperty('--my', `${(y / r.height) * 100}%`);
      card.style.transform = `perspective(1000px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg) translateZ(0)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ---------- Service card stagger reveal ----------
  document.querySelectorAll('.services-grid .service-card').forEach((card, i) => {
    gsap.from(card, {
      y: 60, opacity: 0, duration: 1, ease: 'power3.out',
      delay: (i % 3) * 0.08,
      scrollTrigger: { trigger: card, start: 'top 90%' },
    });
  });

  // ---------- Portfolio horizontal pinned scroll ----------
  const portfolioPin = document.querySelector('.portfolio-pin');
  const portfolioTrack = document.querySelector('.portfolio-track');
  if (portfolioPin && portfolioTrack && window.matchMedia('(min-width: 881px)').matches) {
    const moveDist = () => portfolioTrack.scrollWidth - window.innerWidth + 80;
    const xTo = gsap.to(portfolioTrack, {
      x: () => -moveDist(),
      ease: 'none',
      scrollTrigger: {
        trigger: portfolioPin,
        start: 'top top',
        end: () => '+=' + moveDist(),
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
    // Progress bar
    const progressBar = document.querySelector('.portfolio-progress .bar');
    if (progressBar) {
      ScrollTrigger.create({
        trigger: portfolioPin,
        start: 'top top',
        end: () => '+=' + moveDist(),
        onUpdate: (self) => {
          progressBar.style.width = (self.progress * 100) + '%';
        },
      });
    }
  }

  // ---------- Film modal ----------
  const filmCards = document.querySelectorAll('.film-card');
  const modal = document.querySelector('.film-modal');
  const modalIframe = modal && modal.querySelector('iframe');
  const closeBtn = modal && modal.querySelector('.close');
  filmCards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-yt');
      if (!id || !modal) return;
      modalIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      modal.classList.add('open');
      if (lenis) lenis.stop();
    });
  });
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    if (modalIframe) modalIframe.src = '';
    if (lenis) lenis.start();
  }
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // ---------- Best shots tabs filter ----------
  const tabs = document.querySelectorAll('.shots-tabs .tab');
  const shots = document.querySelectorAll('.shots-grid .shot');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.cat;
      shots.forEach((s) => {
        const match = cat === 'all' || s.dataset.cat === cat;
        s.style.display = match ? '' : 'none';
      });
      ScrollTrigger.refresh();
    });
  });

  // ---------- Testimonials carousel ----------
  const slides = document.querySelectorAll('.test-slide');
  const dots = document.querySelectorAll('.test-dots .dot');
  let testIdx = 0;
  function setTest(i) {
    slides.forEach((s, k) => s.classList.toggle('active', k === i));
    dots.forEach((d, k) => d.classList.toggle('active', k === i));
    testIdx = i;
  }
  dots.forEach((d, i) => d.addEventListener('click', () => setTest(i)));
  if (slides.length) {
    setTest(0);
    setInterval(() => setTest((testIdx + 1) % slides.length), 6500);
  }

  // ---------- Budget slider ----------
  const budgetTrack = document.querySelector('.budget-track');
  const budgetThumb = document.querySelector('.budget-track .thumb');
  const budgetFill = document.querySelector('.budget-track .fill');
  const budgetMarks = document.querySelectorAll('.budget-marks .m');
  const budgetCurrent = document.querySelector('.budget-current');
  const budgetValues = ['5 – 10 Lakhs', '10 – 25 Lakhs', '25 – 50 Lakhs', '50 – 90 Lakhs', '90+ Lakhs'];
  function setBudget(i) {
    const pct = (i / (budgetValues.length - 1)) * 100;
    if (budgetThumb) budgetThumb.style.left = pct + '%';
    if (budgetFill) budgetFill.style.width = pct + '%';
    budgetMarks.forEach((m, k) => m.classList.toggle('active', k === i));
    if (budgetCurrent) budgetCurrent.textContent = budgetValues[i];
  }
  budgetMarks.forEach((m, i) => m.addEventListener('click', () => setBudget(i)));
  setBudget(2);

  let dragging = false;
  function moveBudget(clientX) {
    if (!budgetTrack) return;
    const r = budgetTrack.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    const i = Math.round(pct * (budgetValues.length - 1));
    setBudget(i);
  }
  if (budgetThumb) {
    budgetThumb.addEventListener('mousedown', () => { dragging = true; });
    budgetTrack.addEventListener('mousedown', (e) => { dragging = true; moveBudget(e.clientX); });
    window.addEventListener('mousemove', (e) => { if (dragging) moveBudget(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });
  }

  // ---------- Event chips toggle ----------
  document.querySelectorAll('.events-chips .chip').forEach((c) => {
    c.addEventListener('click', () => c.classList.toggle('active'));
  });

  // ---------- Locations hover effect (already CSS) ----------

  // ---------- Refresh after fonts ----------
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => setTimeout(() => ScrollTrigger.refresh(), 200));

  // ---------- Tweaks panel ----------
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "accent": "#d4af37",
    "background": "midnight",
    "showFloatingCouple": true,
    "showGrain": true,
    "heroHeadline": "Timeless Expressions of Love"
  }/*EDITMODE-END*/;

  const state = { ...TWEAK_DEFAULTS };
  function applyTweaks() {
    document.documentElement.style.setProperty('--gold', state.accent);
    const bgMap = {
      midnight: '#0a0a0c',
      emerald: '#021c13',
      velvet: '#031b17',
    };
    if (bgMap[state.background]) {
      document.documentElement.style.setProperty('--bg-midnight', bgMap[state.background]);
    }
    const fc = document.querySelector('.floating-couple');
    if (fc) fc.style.display = state.showFloatingCouple ? '' : 'none';
    const grain = document.querySelector('.hero-grain');
    if (grain) grain.style.display = state.showGrain ? '' : 'none';
    const h = document.querySelector('[data-tw="heroHeadline"]');
    if (h) h.textContent = state.heroHeadline;
  }
  applyTweaks();

  // Build panel
  const panel = document.querySelector('.tweaks');
  if (panel) {
    panel.innerHTML = `
      <h5>Tweaks <button class="x">close</button></h5>
      <div class="row">
        <label>Accent</label>
        <div class="swatches">
          <button class="sw" data-acc="#d4af37" style="background:#d4af37"></button>
          <button class="sw" data-acc="#b68d40" style="background:#b68d40"></button>
          <button class="sw" data-acc="#c89d6f" style="background:#c89d6f"></button>
          <button class="sw" data-acc="#a85a3a" style="background:#a85a3a"></button>
          <button class="sw" data-acc="#7c2d12" style="background:#7c2d12"></button>
        </div>
      </div>
      <div class="row">
        <label>Background tone</label>
        <div class="swatches">
          <button class="sw bg" data-bg="midnight" style="background:#0a0a0c"></button>
          <button class="sw bg" data-bg="emerald" style="background:#021c13"></button>
          <button class="sw bg" data-bg="velvet" style="background:#0f0606"></button>
        </div>
      </div>
      <div class="row">
        <div class="toggle ${state.showFloatingCouple ? 'on' : ''}" data-tg="showFloatingCouple">
          <span class="knob"></span> Floating couple
        </div>
      </div>
      <div class="row">
        <div class="toggle ${state.showGrain ? 'on' : ''}" data-tg="showGrain">
          <span class="knob"></span> Film grain
        </div>
      </div>
    `;
    function syncSwatches() {
      panel.querySelectorAll('.sw[data-acc]').forEach((s) => s.classList.toggle('active', s.dataset.acc === state.accent));
      panel.querySelectorAll('.sw.bg').forEach((s) => s.classList.toggle('active', s.dataset.bg === state.background));
    }
    syncSwatches();
    panel.querySelectorAll('.sw[data-acc]').forEach((s) => {
      s.addEventListener('click', () => { state.accent = s.dataset.acc; applyTweaks(); syncSwatches(); persist(); });
    });
    panel.querySelectorAll('.sw.bg').forEach((s) => {
      s.addEventListener('click', () => { state.background = s.dataset.bg; applyTweaks(); syncSwatches(); persist(); });
    });
    panel.querySelectorAll('.toggle').forEach((t) => {
      t.addEventListener('click', () => {
        const key = t.dataset.tg;
        state[key] = !state[key];
        t.classList.toggle('on', state[key]);
        applyTweaks();
        persist();
      });
    });
    panel.querySelector('.x').addEventListener('click', () => {
      panel.classList.remove('open');
      window.parent && window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
    });
  }
  function persist() {
    window.parent && window.parent.postMessage({
      type: '__edit_mode_set_keys',
      edits: { ...state },
    }, '*');
  }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === '__activate_edit_mode' && panel) panel.classList.add('open');
    if (d.type === '__deactivate_edit_mode' && panel) panel.classList.remove('open');
  });
  window.parent && window.parent.postMessage({ type: '__edit_mode_available' }, '*');
})();
