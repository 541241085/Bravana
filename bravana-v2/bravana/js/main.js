/* ==========================================================
   Bravana — interactions & animations
   GSAP + ScrollTrigger + Lenis
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Graceful fallback if CDN libs fail to load
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    $('#preloader')?.remove();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- 1. Smooth scrolling (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Anchor links use Lenis when available
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      lenis ? lenis.scrollTo(target, { offset: -20, duration: 1.4 }) : target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- 2. Helpers: split text into words ---------- */
  function splitWords(el) {
    const text = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = text.map(w => `<span class="word" aria-hidden="true"><span>${w}</span></span>`).join('');
  }
  $$('.split-words').forEach(splitWords);

  /* ---------- 3. Preloader → intro timeline ---------- */
  document.body.style.overflow = 'hidden';
  lenis && lenis.stop();

  const pre = gsap.timeline({ onComplete: playHero });
  pre.to('#pre-bar', { scaleX: 1, duration: reduceMotion ? 0.1 : 1.2, ease: 'power2.inOut' })
     .to('#pre-word', { yPercent: -110, duration: 0.6, ease: 'power3.in' }, '+=0.1')
     .to('#preloader', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.2')
     .set('#preloader', { display: 'none' });

  function playHero() {
    document.body.style.overflow = '';
    lenis && lenis.start();

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.line-inner', { yPercent: 120, rotate: 3, duration: 1.4, stagger: 0.12 })
      .from('.hero-sub', { y: 24, opacity: 0, duration: 1 }, '-=0.9')
      .from('.hero-cta > *', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, '-=0.8')
      .from('.floating-chip', { scale: 0.6, opacity: 0, duration: 1.2, stagger: 0.15, ease: 'back.out(1.6)' }, '-=1')
      .from('#nav', { y: -80, opacity: 0, duration: 1 }, '-=1.2');
    ScrollTrigger.refresh();
  }

  /* ---------- 4. Scroll-triggered reveals ---------- */
  if (!reduceMotion) {
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, overwrite: true })
    });

    // Word-by-word reveal (scrubbed → feels tied to scroll)
    $$('.split-words').forEach(el => {
      gsap.from($$('.word > span', el), {
        yPercent: 110, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.04,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    // Creativity: marquee rows slide horizontally with scroll (scrub)
    $$('.marquee-row').forEach(row => {
      const dir = parseInt(row.dataset.dir, 10) || -1;
      const travel = () => Math.max(0, row.scrollWidth - window.innerWidth);
      gsap.fromTo(row,
        { x: () => (dir < 0 ? 0 : -travel()) },
        { x: () => (dir < 0 ? -travel() : 0), ease: 'none',
          scrollTrigger: { trigger: '#creativity', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
    });
    gsap.to('.creative-orb', { scale: 1.4, ease: 'none', scrollTrigger: { trigger: '#creativity', scrub: true } });

    // Parallax: work cards' art moves slower than the card
    $$('.project .art').forEach(art => {
      gsap.fromTo(art, { yPercent: -8 }, { yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: art.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Parallax: hero content fades as you leave
    gsap.to('#hero .max-w-7xl', { yPercent: 18, opacity: 0.2, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    // Quote glow parallax + footer word
    gsap.fromTo('.quote-glow', { scale: 0.7 }, { scale: 1.2, ease: 'none', scrollTrigger: { trigger: '#quote', scrub: true } });
    gsap.from('.footer-word', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top 90%', end: 'bottom bottom', scrub: true } });

    // Counters
    $$('[data-count]').forEach(el => {
      const end = parseInt(el.dataset.count, 10);
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => gsap.to(obj, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(obj.v)) })
      });
    });
  } else {
    $$('[data-count]').forEach(el => (el.textContent = el.dataset.count));
  }

  /* ---------- 5. Nav hide / show on scroll ---------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      nav.style.transform = y > lastY && y > 200 ? 'translateY(-110%)' : 'translateY(0)';
      lastY = y;
    }
  });

  /* ---------- 6. Mobile menu ---------- */
  const menu = $('#mobile-menu');
  function openMenu() {
    menu.style.pointerEvents = 'auto';
    gsap.to(menu, { opacity: 1, duration: 0.4 });
    gsap.fromTo('.m-link', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.8, ease: 'expo.out', delay: 0.1 });
    lenis && lenis.stop();
  }
  function closeMenu() {
    if (menu.style.pointerEvents !== 'auto') return;
    gsap.to(menu, { opacity: 0, duration: 0.3, onComplete: () => (menu.style.pointerEvents = 'none') });
    lenis && lenis.start();
  }
  $('#menu-btn')?.addEventListener('click', openMenu);
  $('#menu-close')?.addEventListener('click', closeMenu);

  /* ---------- 7. Custom cursor + magnetic + mouse-reactive glow ---------- */
  const glow = $('#mouse-glow');
  glow.style.background = 'radial-gradient(circle, rgba(34,229,255,.35), rgba(255,77,46,.15) 50%, transparent 70%)';
  gsap.set(glow, { xPercent: -50, yPercent: -50 });

  if (finePointer && !reduceMotion) {
    document.body.classList.add('has-cursor');
    const dot = $('#cursor-dot'), ring = $('#cursor-ring'), label = $('#cursor-label');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    const gx = gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power3' }), gy = gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power3' });

    // Depth layers in hero (parallax with mouse)
    const depthEls = $$('[data-depth]').map(el => ({ el, d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }) }));

    window.addEventListener('mousemove', e => {
      dot.classList.add('on'); ring.classList.add('on');
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      gx(e.clientX); gy(e.clientY + window.scrollY * 0); // fixed element → viewport coords
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      depthEls.forEach(o => { o.x(nx * o.d); o.y(ny * o.d); });
    });
    document.addEventListener('mouseleave', () => { dot.classList.remove('on'); ring.classList.remove('on'); });

    // Cursor states from [data-cursor]
    const setState = (type) => {
      ring.classList.remove('hover', 'view', 'play');
      label.textContent = '';
      if (!type) return;
      ring.classList.add(type);
      if (type === 'view') label.textContent = 'View';
      if (type === 'play') label.textContent = 'Play';
    };
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => setState(el.dataset.cursor));
      el.addEventListener('mouseleave', () => setState(null));
    });

    // Magnetic elements
    $$('[data-magnetic]').forEach(el => {
      const strength = 0.35;
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * strength);
        my((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('mouseleave', () => { mx(0); my(0); });
    });

    // Spotlight on "why" cards
    $$('.why-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  } else {
    glow.remove();
  }

  /* ---------- 8. Help cards: highlight on hover ---------- */
  const helpCards = $$('.help-card');
  helpCards.forEach(c => c.addEventListener('mouseenter', () => { helpCards.forEach(x => x.classList.remove('active')); c.classList.add('active'); }));

  /* ---------- 9. Client logos: duplicate group for seamless loop ---------- */
  const track = $('.logo-track');
  if (track) track.appendChild(track.firstElementChild.cloneNode(true));

  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- 11. Contact form (front-end validation + demo submit) ---------- */
  const form = $('#contact-form'), status = $('#form-status');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('.field', form).forEach(f => {
      const input = $('input, textarea', f);
      const valid = input.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value) : input.value.trim().length > 1;
      f.classList.toggle('error', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { status.style.color = '#ff4d2e'; status.textContent = 'Please complete all fields correctly.'; return; }

    $('#submit-text').textContent = 'Sending…';
    // TODO: replace with a real endpoint (Formspree, Netlify Forms, your API…)
    setTimeout(() => {
      status.style.color = '';
      status.textContent = '✓ Thanks! We\'ll be in touch within one business day.';
      $('#submit-text').textContent = 'Send message';
      form.reset();
    }, 900);
  });
  $$('.field input, .field textarea').forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('error')));

  /* ---------- 12. Misc ---------- */
  $('#year').textContent = new Date().getFullYear();
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
