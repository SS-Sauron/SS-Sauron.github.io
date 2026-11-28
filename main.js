(function () {
  // Mobile navigation toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const menuIcon = document.getElementById('mobile-menu-icon');

  function closeMobileNav() {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (menuIcon) menuIcon.textContent = 'menu';
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      const isOpen = !mobileNav.classList.contains('hidden');
      if (isOpen) {
        closeMobileNav();
      } else {
        mobileNav.classList.remove('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
        if (menuIcon) menuIcon.textContent = 'close';
      }
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMobileNav();
    });

    window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
      if (e.matches) closeMobileNav();
    });
  }

  // Active nav highlight on scroll (single-page sections)
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  if (!navLinks.length) return;

  const ACTIVE = ['bg-teal-tint', 'text-teal-accent', 'font-semibold', 'border-teal-border'];
  const INACTIVE = ['text-ink-secondary', 'border-transparent'];
  const observedIds = new Set();

  navLinks.forEach(function (link) {
    const id = link.dataset.section;
    if (document.getElementById(id)) observedIds.add(id);
  });

  function setActive(activeId) {
    navLinks.forEach(function (link) {
      const isActive = link.dataset.section === activeId;
      ACTIVE.forEach(function (cls) { link.classList.toggle(cls, isActive); });
      INACTIVE.forEach(function (cls) { link.classList.toggle(cls, !isActive); });
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (observedIds.has('hero')) setActive('hero');

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  observedIds.forEach(function (id) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();

