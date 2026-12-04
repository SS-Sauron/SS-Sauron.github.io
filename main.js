(function () {
  const root = document.documentElement;
  if (root.dataset.portfolioInitialized === 'true') return;
  root.dataset.portfolioInitialized = 'true';

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(function () {
      if (typeof document.fonts.check !== 'function' || document.fonts.check('400 16px "Material Symbols Outlined"')) {
        root.classList.add('icons-ready');
      }
    }).catch(function () {});
  }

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
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      if (menuIcon) menuIcon.textContent = isOpen ? 'close' : 'menu';
    }

    menuButton.addEventListener('click', function () {
      setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenuOpen(false); });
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
  const projectFilterList = document.querySelector('[data-project-filter-list]');
  const projectList = document.querySelector('[data-project-list]');
  const projectStatus = document.querySelector('[data-project-status]');
  const featuredProjects = document.querySelector('[data-featured-projects]');

  if (projectFilterBar && projectFilterList && projectList) {
    const filterButtons = Array.from(projectFilterList.querySelectorAll('[data-project-filter]'));
    const projectEntries = Array.from(projectList.querySelectorAll('[data-project-entry]'));
    const buttonForCategory = new Map(filterButtons.map(function (button) {
      return [button.dataset.projectFilter, button];
    }));

    function applyProjectFilter(requestedFilter) {
      const activeFilter = buttonForCategory.has(requestedFilter) ? requestedFilter : 'all';
      let visibleCount = 0;

      filterButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.projectFilter === activeFilter));
      });

      projectEntries.forEach(function (entry) {
        const isVisible = activeFilter === 'all' || entry.dataset.projectCategories === activeFilter;
        entry.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (featuredProjects) featuredProjects.hidden = activeFilter !== 'all';
      if (projectStatus) {
        if (activeFilter === 'all') {
          projectStatus.textContent = 'Showing all ' + visibleCount + ' projects.';
        } else {
          const selectedButton = buttonForCategory.get(activeFilter);
          projectStatus.textContent = 'Showing ' + visibleCount + ' ' + (visibleCount === 1 ? 'project' : 'projects') + ' in ' + selectedButton.textContent.trim() + '.';
        }
      }

      return activeFilter;
    }

    function filterFromLocation() {
      const url = new URL(window.location.href);
      const requestedFilter = url.searchParams.get('category');
      if (!requestedFilter) return 'all';

      if (requestedFilter === 'all' || !buttonForCategory.has(requestedFilter)) {
        url.searchParams.delete('category');
        if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
        return 'all';
      }

      if (!url.hash) {
        url.hash = 'project-list';
        window.history.replaceState(window.history.state, '', url);
      }

      return requestedFilter;
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const requestedFilter = button.dataset.projectFilter || 'all';
        const url = new URL(window.location.href);
        if (requestedFilter === 'all') url.searchParams.delete('category');
        else url.searchParams.set('category', requestedFilter);
        if (!url.hash) url.hash = 'project-list';

        if (url.href !== window.location.href) window.history.pushState(window.history.state, '', url);
        applyProjectFilter(requestedFilter);
      });
    });

    window.addEventListener('popstate', function () {
      applyProjectFilter(filterFromLocation());
    });

    projectFilterBar.hidden = false;
    applyProjectFilter(filterFromLocation());
  }

  const legacyProjectList = document.querySelector('[data-legacy-project-list]');
  const legacyStatus = document.querySelector('[data-legacy-route-status]');
  if (legacyProjectList) {
    const legacyProjectId = new URLSearchParams(window.location.search).get('id');
    if (legacyProjectId) {
      const legacyLink = Array.from(legacyProjectList.querySelectorAll('[data-legacy-project-id]')).find(function (link) {
        return link.dataset.legacyProjectId === legacyProjectId;
      });

      if (legacyLink) {
        window.location.replace(legacyLink.href);
      } else if (legacyStatus) {
        legacyStatus.textContent = 'That older project link was not found. Choose a project from the directory below.';
      }
    }
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sectionsById = new Map();
  navLinks.forEach(function (link) {
    const target = document.getElementById(link.dataset.section);
    if (target) sectionsById.set(target.id, target);
  });

  if (navLinks.length === 0 || sectionsById.size === 0) return;

  const activeClasses = ['bg-teal-tint', 'text-teal-hover', 'font-semibold', 'border-teal-border'];
  const inactiveClasses = ['text-ink-secondary', 'border-transparent'];

  function setActiveSection(activeId) {
    navLinks.forEach(function (link) {
      const isActive = link.dataset.section === activeId;
      activeClasses.forEach(function (className) { link.classList.toggle(className, isActive); });
      inactiveClasses.forEach(function (className) { link.classList.toggle(className, !isActive); });
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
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

    sectionsById.forEach(function (section) { observer.observe(section); });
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
