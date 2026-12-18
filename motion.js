'use strict';

// All content remains visible if either local animation library is unavailable.
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  let media = gsap.matchMedia();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.reading-progress span');
  const activeReveals = new Map();
  let heroEntrance;
  let artworkObserver;
  const toggle = document.getElementById('motion-toggle');
  let enabled = true;
  let ready = false;
  try { enabled = localStorage.getItem('portfolio-motion') !== 'off'; } catch {}

  function updateToggle() {
    const running = enabled && !reduced.matches;
    toggle.setAttribute('aria-pressed', String(running));
    toggle.disabled = reduced.matches;
    toggle.setAttribute('aria-label', document.documentElement.lang === 'ar'
      ? (running ? 'إيقاف الحركة' : 'تشغيل الحركة')
      : (running ? 'Pause animations' : 'Enable animations'));
    document.documentElement.dataset.motion = running ? 'on' : 'off';
  }
  updateToggle();
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    finishEntrances();
    media.revert();
    media = gsap.matchMedia();
    if (enabled && ready) startMotion();
    updateToggle();
    try { localStorage.setItem('portfolio-motion', enabled ? 'on' : 'off'); } catch {}
  });
  reduced.addEventListener('change', updateToggle);

  function finishEntrances() {
    heroEntrance?.progress(1);
    activeReveals.forEach(tween => tween.progress(1));
  }

  function reveal(element, delay = 0) {
    if (reduced.matches || element.contains(document.activeElement)) return;
    const tween = gsap.fromTo(element, {opacity: 0, y: 32}, {
      opacity: 1, y: 0, duration: 0.7, delay, ease: 'power3.out',
      clearProps: 'opacity,transform',
      onComplete: () => activeReveals.delete(element)
    });
    activeReveals.set(element, tween);
  }

  function startMotion() {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      heroEntrance = gsap.timeline({defaults: {duration: 0.75, ease: 'power3.out'}})
        .from('.hero-line > span', {yPercent: 110, stagger: 0.08}, 0)
        .from('.hero-copy .intro', {opacity: 0, y: 16}, 0.04)
        .from('.portrait-photo', {opacity: 0, y: 36, rotation: 3, scale: 0.96}, 0.1)
        .from('.hero-description', {opacity: 0, y: 20}, 0.2)
        .from('.hero-actions', {opacity: 0, y: 16, duration: 0.6}, 0.27)
        .from('.hero-note, .portrait figcaption', {opacity: 0, duration: 0.5}, 0.36);

      gsap.fromTo(progress, {scaleX: 0}, {
        scaleX: 1, ease: 'none',
        scrollTrigger: {start: 0, end: 'max', scrub: true}
      });

      const targets = document.querySelectorAll('.about-grid, .facts, .section-heading, .project, .experience-row, .toolkit > div, .approach-content, .education-main, .certificates, .contact h2, .contact-bottom');
      targets.forEach(element => {
        const delay = element.parentElement.classList.contains('toolkit')
          ? Array.from(element.parentElement.children).indexOf(element) * 0.06 : 0;
        ScrollTrigger.create({trigger: element, start: 'top 90%', once: true, onEnter: () => reveal(element, delay)});
      });

      // Artwork plays only while visible. Never run perpetual work off-screen.
      const artwork = [
        [document.querySelector('.sound-wave'), gsap.to('.sound-wave i', {scaleY: 0.4, stagger: {each: 0.06, from: 'center'}, duration: 0.6, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true})],
        [document.querySelector('.number-art'), gsap.fromTo('.scan-line', {y: -70}, {y: 100, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true})],
        [document.querySelector('.upload-art'), gsap.timeline({paused: true, repeat: -1, repeatDelay: 1.5})
          .fromTo('.flow-link i', {xPercent: -120, opacity: 0}, {xPercent: 120, opacity: 1, duration: 1.2, stagger: 0.7, ease: 'power1.inOut'})
          .to('.repo-symbol', {y: -7, duration: 0.25, ease: 'power3.out'}, 1.3)
          .to('.repo-symbol', {y: 0, duration: 0.25, ease: 'power3.out'}, 1.55)]
      ];
      artworkObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const item = artwork.find(([element]) => element === entry.target);
          if (item) item[1].paused(!entry.isIntersecting || document.hidden);
        });
      }, {threshold: 0.15});
      artwork.forEach(([element]) => { if (element) artworkObserver.observe(element); });
      const onVisibility = () => {
        artwork.forEach(([element, tween]) => {
          if (document.hidden) tween.pause();
          else {
            const bounds = element.getBoundingClientRect();
            if (bounds.bottom > 0 && bounds.top < innerHeight) tween.resume();
          }
        });
      };
      document.addEventListener('visibilitychange', onVisibility);
      return () => {
        artworkObserver.disconnect();
        artwork.forEach(([, tween]) => tween.kill());
        document.removeEventListener('visibilitychange', onVisibility);
        activeReveals.forEach(tween => tween.kill());
        activeReveals.clear();
        gsap.set(targets, {clearProps: 'opacity,transform'});
      };
    });

    // Larger screens have room for depth. The normal document scroll is retained.
    media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.to('.portrait img', {yPercent: 4, scale: 1.08, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6}});
      gsap.to('.portrait-orbit', {y: -60, rotation: 12, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8}});
      gsap.fromTo('.bulbul-word', {y: 18, rotation: -8}, {y: -18, rotation: -3, ease: 'none', scrollTrigger: {trigger: '.bulbul-art', start: 'top bottom', end: 'bottom top', scrub: 0.6}});
      gsap.fromTo('.note-paper', {y: 16, rotation: 6}, {y: -16, rotation: -3, ease: 'none', scrollTrigger: {trigger: '.notes-art', start: 'top bottom', end: 'bottom top', scrub: 0.6}});
    });
    ScrollTrigger.refresh();
  }

  // Font metrics must settle before measuring scroll positions.
  (document.fonts?.ready || Promise.resolve()).then(() => {
    ready = true;
    if (enabled) startMotion();
  });
  window.addEventListener('portfolio:language', () => {
    finishEntrances();
    updateToggle();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  window.addEventListener('portfolio:dialog', event => {
    if (reduced.matches || event.detail.keyboard) return;
    const dialog = document.getElementById('project-dialog');
    dialog.getAnimations().forEach(animation => animation.cancel());
    dialog.animate([{opacity: 0, transform: 'translateY(12px) scale(.96)'}, {opacity: 1, transform: 'translateY(0) scale(1)'}], {duration: 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)'});
  });
  // Keyboard focus and anchor navigation must never land on an invisible element.
  document.addEventListener('focusin', finishEntrances);
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) finishEntrances();
  });
  window.addEventListener('beforeprint', finishEntrances);
})();
