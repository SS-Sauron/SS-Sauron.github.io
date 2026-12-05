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

    document.addEventListener('click', function (event) {
      if (mobileNav.dataset.open !== 'true') return;
      const header = typeof menuButton.closest === 'function' ? menuButton.closest('header') : null;
      if (header ? !header.contains(event.target) : (!mobileNav.contains(event.target) && !menuButton.contains(event.target))) {
        setMenuOpen(false);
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

  const copyEmailButtons = Array.from(document.querySelectorAll('[data-copy-email]'));
  copyEmailButtons.forEach(function (button) {
    button.hidden = false;
    const labelEl = button.querySelector('[data-copy-label]');
    const statusEl = document.querySelector('[data-copy-status]');
    let resetTimer = null;

    button.addEventListener('click', function () {
      const user = button.dataset.emailUser;
      const domain = button.dataset.emailDomain;
      if (!user || !domain) return;
      const email = user + '@' + domain;

      function showCopied() {
        if (labelEl) labelEl.textContent = 'Copied';
        if (statusEl) statusEl.textContent = 'Email address copied to clipboard.';
        button.setAttribute('aria-label', 'Email address copied');
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          if (labelEl) labelEl.textContent = 'Copy';
          if (statusEl) statusEl.textContent = '';
          button.setAttribute('aria-label', 'Copy email address');
        }, 2200);
      }

      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {});
      } else {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          if (document.execCommand('copy')) showCopied();
        } catch (_error) {}
        document.body.removeChild(helper);
      }
    });
  });

  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sectionsById = new Map();
  navLinks.forEach(function (link) {
    const target = document.getElementById(link.dataset.section);
    if (target) sectionsById.set(target.id, target);
  });

  if (navLinks.length === 0 || sectionsById.size === 0) return;

  const activeClasses = ['bg-teal-tint', 'text-teal-hover', 'font-semibold', 'border-teal-border'];
  const inactiveClasses = ['text-ink-secondary', 'border-transparent'];
  let lastActiveId = null;

  function setActiveSection(activeId) {
    if (!activeId || activeId === lastActiveId) return;
    lastActiveId = activeId;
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

  function resolveActiveSection() {
    const docEl = document.documentElement;
    const scrollTop = Number(window.scrollY || window.pageYOffset || 0);
    const viewportHeight = Number(window.innerHeight || docEl.clientHeight || 0);
    const docHeight = Number(docEl.scrollHeight || 0);

    if (sectionsById.has('contact') && docHeight > 0 && scrollTop + viewportHeight >= docHeight - 24) {
      return 'contact';
    }

    const marker = Math.max(96, viewportHeight * 0.35);
    let activeId = sectionsById.has('hero') ? 'hero' : null;
    sectionsById.forEach(function (section, id) {
      const bounds = section.getBoundingClientRect();
      if (bounds.top <= marker) activeId = id;
    });
    return activeId;
  }

  let frameRequested = false;
  function scheduleSectionSync() {
    if (frameRequested) return;
    frameRequested = true;
    const run = function () {
      frameRequested = false;
      setActiveSection(resolveActiveSection());
    };
    if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
    else run();
  }

  setActiveSection(sectionFromHash() || resolveActiveSection());

  window.addEventListener('scroll', scheduleSectionSync, { passive: true });
  window.addEventListener('resize', scheduleSectionSync, { passive: true });
  window.addEventListener('hashchange', function () {
    const hashSection = sectionFromHash();
    if (hashSection) setActiveSection(hashSection);
    else scheduleSectionSync();
  });
})();
