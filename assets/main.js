/* assets/main.js */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#navMenu');
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close on link click (mobile)
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (window.matchMedia('(min-width: 768px)').matches) return;
        closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (window.matchMedia('(min-width: 768px)').matches) return;
      const target = e.target;
      if (!menu.classList.contains('is-open')) return;
      if (target instanceof Node && (menu.contains(target) || toggle.contains(target))) return;
      closeMenu();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Smooth scroll with header offset
  const header = document.querySelector('.site-header');
  const headerOffset = () => (header ? header.getBoundingClientRect().height : 0);

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = window.scrollY + target.getBoundingClientRect().top - headerOffset() - 10;

      window.scrollTo({
        top,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });

      // keep URL hash without jump
      history.pushState(null, '', href);
    });
  });

  // Intersection Observer: lazy load + reveal
  const lazyImages = Array.from(document.querySelectorAll('img.lazy'));

  const onLoad = (img) => {
    img.classList.add('is-loaded');
  };

  // If browser already loaded (from cache)
  lazyImages.forEach(img => {
    if (img.complete && img.naturalWidth > 0) onLoad(img);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        const dataSrc = img.getAttribute('data-src');
        if (dataSrc && img.getAttribute('src') !== dataSrc) {
          img.src = dataSrc;
        }
        if (img.decode) {
          img.decode().catch(() => {}).finally(() => onLoad(img));
        } else {
          img.addEventListener('load', () => onLoad(img), { once: true });
        }
        observer.unobserve(img);
      });
    }, { rootMargin: '200px 0px' });

    lazyImages.forEach(img => io.observe(img));
  } else {
    // Fallback
    lazyImages.forEach(img => {
      const dataSrc = img.getAttribute('data-src');
      if (dataSrc) img.src = dataSrc;
      img.addEventListener('load', () => onLoad(img), { once: true });
    });
  }

  // Subtle section reveal
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const sections = document.querySelectorAll('.section, .hero, .final-cta');
    const sio = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.style.transition = 'opacity .6s ease, transform .6s ease';
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    sections.forEach(s => {
      s.style.opacity = '0.001';
      s.style.transform = 'translateY(10px)';
      sio.observe(s);
    });
  }
})();
