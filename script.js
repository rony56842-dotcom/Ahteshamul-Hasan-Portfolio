(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // A lightweight progress indicator makes long portfolio pages feel polished.
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  const header = document.querySelector('.site-header');
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${amount})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  // GSAP is loaded from the CDN in index.html. If it is unavailable, use
  // IntersectionObserver so the content remains visible and usable.
  const initFallback = () => {
    const targets = document.querySelectorAll(
      '.section-heading, .about-lead, .about-text, .job, .project-card, .expertise-item, .degree, .education-list > div, .contact-content'
    );
    targets.forEach(el => el.classList.add('motion-fade'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('motion-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(el => observer.observe(el));
  };

  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger) {
      initFallback();
      return;
    }

    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    document.documentElement.classList.add('motion-ready');

    // Intro sequence: short, restrained movements rather than distracting effects.
    const heroItems = document.querySelectorAll(
      '.hero-copy .eyebrow, .hero-copy .hero-kicker, .hero-copy h1, .hero-copy .hero-intro, .hero-copy .hero-actions, .hero-copy .hero-location'
    );
    gsap.from(heroItems, {
      y: 26, opacity: 0, duration: 0.85, stagger: 0.11,
      ease: 'power3.out', delay: 0.12, clearProps: 'transform'
    });
    gsap.from('.bridge-svg', {
      opacity: 0, y: 24, scale: 0.94, duration: 1.35,
      ease: 'power3.out', delay: 0.35
    });
    gsap.from('.art-label', {
      opacity: 0, y: 10, duration: 0.8, stagger: 0.2,
      delay: 0.8, ease: 'power2.out'
    });

    // Draw the bridge illustration lines as the hero appears.
    const bridgeLines = document.querySelectorAll('.bridge-svg path');
    bridgeLines.forEach(path => {
      try {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut',
          delay: 0.45, scrollTrigger: {
            trigger: '.hero-art', start: 'top 82%', once: true
          }
        });
      } catch (_) { /* keep the static illustration if a path is unsupported */ }
    });

    // Reveal sections and cards on entry, with a stagger for visual rhythm.
    const revealGroups = [
      ['.section-heading', 0.08],
      ['.metric', 0.12],
      ['.job', 0.14],
      ['.project-card', 0.16],
      ['.expertise-item', 0.12],
      ['.education-list > div', 0.1],
      ['.degree', 0.1]
    ];
    revealGroups.forEach(([selector, stagger]) => {
      gsap.utils.toArray(selector).forEach((el, index) => {
        gsap.fromTo(el,
          { y: 34, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.85, delay: (index % 4) * stagger,
            ease: 'power3.out', clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
          }
        );
      });
    });

    gsap.fromTo(['.about-lead', '.about-text'],
      { y: 28, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.9, stagger: 0.16, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-layout', start: 'top 82%', once: true }
      }
    );

    // Project artwork gets a vertical mask reveal; cards gently lift on hover.
    gsap.utils.toArray('.project-visual').forEach((visual, index) => {
      gsap.fromTo(visual,
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)', duration: 1.05,
          delay: (index % 3) * 0.12, ease: 'power3.inOut',
          scrollTrigger: { trigger: visual, start: 'top 88%', once: true }
        }
      );
    });

    gsap.utils.toArray('.project-card').forEach(card => {
      card.addEventListener('mouseenter', () => gsap.to(card, {
        y: -7, duration: 0.3, ease: 'power2.out'
      }));
      card.addEventListener('mouseleave', () => gsap.to(card, {
        y: 0, duration: 0.4, ease: 'power2.out'
      }));
    });

    // Subtle parallax on the hero illustration only; disabled on small screens.
    if (window.matchMedia('(min-width: 851px)').matches) {
      gsap.to('.bridge-svg', {
        y: -34, ease: 'none',
        scrollTrigger: {
          trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7
        }
      });
    }

    gsap.fromTo('.contact-bg',
      { scale: 0.82, opacity: 0.35 },
      {
        scale: 1.08, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '.contact-section', start: 'top bottom', end: 'bottom top', scrub: 1 }
      }
    );
  };

  // Defer setup until the page has parsed and deferred GSAP scripts have run.
  window.addEventListener('load', initGSAP, { once: true });
})();
