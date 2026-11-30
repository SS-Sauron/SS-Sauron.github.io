(function () {
  const root = document.documentElement;
  if (root.dataset.portfolioInitialized === 'true') return;
  root.dataset.portfolioInitialized = 'true';

  const menuButton = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const menuIcon = document.getElementById('mobile-menu-icon');

  if (menuButton && mobileNav) {
    root.classList.remove('no-js');
    root.classList.add('js');
    mobileNav.dataset.open = 'false';

    function setMenuOpen(isOpen) {
      mobileNav.dataset.open = String(isOpen);
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
      if (menuIcon) menuIcon.textContent = isOpen ? 'close' : 'menu';
    }

    menuButton.addEventListener('click', function () {
      setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileNav.dataset.open === 'true') {
        setMenuOpen(false);
        menuButton.focus();
      }
    });

    if (typeof window.matchMedia === 'function') {
      const desktopQuery = window.matchMedia('(min-width: 768px)');
      const closeOnDesktop = function (event) {
        if (event.matches) setMenuOpen(false);
      };
      if (typeof desktopQuery.addEventListener === 'function') {
        desktopQuery.addEventListener('change', closeOnDesktop);
      } else if (typeof desktopQuery.addListener === 'function') {
        desktopQuery.addListener(closeOnDesktop);
      }
    }
  }

  const projectFilterBar = document.querySelector('[data-project-filters]');
  const projectFilterButtons = Array.from(document.querySelectorAll('[data-project-filter]'));
  const projectEntries = Array.from(document.querySelectorAll('[data-project-entry]'));
  const projectStatus = document.querySelector('[data-project-status]');

  if (projectFilterBar && projectFilterButtons.length > 0 && projectEntries.length > 0) {
    function setProjectFilter(filter) {
      let visibleCount = 0;

      projectFilterButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.projectFilter === filter));
      });

      projectEntries.forEach(function (entry) {
        const categories = (entry.dataset.projectCategories || '').split(/\s+/).filter(Boolean);
        const isVisible = filter === 'all' || categories.includes(filter);
        entry.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (projectStatus) {
        projectStatus.textContent = filter === 'all'
          ? 'Showing all ' + visibleCount + ' projects'
          : 'Showing ' + visibleCount + ' projects';
      }
    }

    projectFilterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        setProjectFilter(button.dataset.projectFilter || 'all');
      });
    });

    projectFilterBar.hidden = false;
    setProjectFilter('all');
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sectionsById = new Map();
  navLinks.forEach(function (link) {
    const target = document.getElementById(link.dataset.section);
    if (target) sectionsById.set(target.id, target);
  });

  if (navLinks.length === 0 || sectionsById.size === 0) return;

  const activeClasses = [
    'bg-teal-tint',
    'text-teal-hover',
    'font-semibold',
    'border-teal-border',
  ];
  const inactiveClasses = ['text-ink-secondary', 'border-transparent'];

  function setActiveSection(activeId) {
    navLinks.forEach(function (link) {
      const isActive = link.dataset.section === activeId;
      activeClasses.forEach(function (className) {
        link.classList.toggle(className, isActive);
      });
      inactiveClasses.forEach(function (className) {
        link.classList.toggle(className, !isActive);
      });
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function sectionFromHash() {
    const id = window.location.hash.slice(1);
    return sectionsById.has(id) ? id : null;
  }

  const initialSection = sectionFromHash() || (sectionsById.has('hero') ? 'hero' : null);
  if (initialSection) setActiveSection(initialSection);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      const visibleSections = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visibleSections.length > 0) setActiveSection(visibleSections[0].target.id);
    }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.15, 0.35, 0.6] });

    sectionsById.forEach(function (section) {
      observer.observe(section);
    });
  } else {
    let frameRequested = false;
    function updateActiveSection() {
      frameRequested = false;
      const marker = window.innerHeight * 0.35;
      let activeId = null;
      sectionsById.forEach(function (section, id) {
        const bounds = section.getBoundingClientRect();
        if (bounds.top <= marker && bounds.bottom > marker) activeId = id;
      });
      if (activeId) setActiveSection(activeId);
    }
    window.addEventListener('scroll', function () {
      if (frameRequested) return;
      frameRequested = true;
      window.requestAnimationFrame(updateActiveSection);
    }, { passive: true });
    updateActiveSection();
  }

  window.addEventListener('hashchange', function () {
    const hashSection = sectionFromHash();
    if (hashSection) setActiveSection(hashSection);
  });
})();
