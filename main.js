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

  const catalog = window.PORTFOLIO_PROJECT_CATALOG;
  const projectFilterBar = document.querySelector('[data-project-filters]');
  const projectFilterList = document.querySelector('[data-project-filter-list]');
  const projectList = document.querySelector('[data-project-list]');
  const projectStatus = document.querySelector('[data-project-status]');
  const categoryList = document.querySelector('[data-project-category-list]');
  const categoryCount = document.querySelector('[data-project-category-count]');

  function makeTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function renderProjectCard(project, category) {
    const item = document.createElement('li');
    item.className = 'project-item';
    item.dataset.projectEntry = '';
    item.dataset.projectCategories = project.category;

    const article = document.createElement('article');
    article.className = 'project-card';

    const copy = document.createElement('div');
    copy.className = 'project-card-copy';

    const meta = document.createElement('div');
    meta.className = 'project-card-meta';
    meta.appendChild(makeTextElement('span', 'project-category-label', category.name));
    meta.appendChild(makeTextElement('span', 'project-kind', project.section + ' · ' + project.kind));

    copy.appendChild(meta);
    copy.appendChild(makeTextElement('h2', '', project.title));
    copy.appendChild(makeTextElement('p', '', project.description));

    const tags = document.createElement('div');
    tags.className = 'project-tags';
    project.tags.forEach(function (tag) {
      tags.appendChild(makeTextElement('span', '', tag));
    });
    copy.appendChild(tags);

    if (project.url && project.linkLabel) {
      const link = makeTextElement('a', 'project-card-link', project.linkLabel);
      link.href = project.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      copy.appendChild(link);
    }

    const figure = document.createElement('figure');
    figure.className = 'project-art project-art--' + project.category;
    figure.setAttribute('aria-label', project.image ? project.title + ' project image' : project.title + ' image placeholder');

    if (project.image) {
      const image = document.createElement('img');
      image.className = 'project-art-image';
      image.src = project.image;
      image.alt = project.imageAlt || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', function () {
        image.remove();
        figure.classList.remove('has-image');
      }, { once: true });
      figure.classList.add('has-image');
      figure.appendChild(image);
    }

    const frame = document.createElement('div');
    frame.className = 'project-art-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.appendChild(makeTextElement('span', 'material-symbols-outlined', project.icon || category.icon));
    figure.appendChild(frame);
    figure.appendChild(makeTextElement('figcaption', '', project.image ? 'PROJECT PHOTO' : 'PHOTO / SCAN TO ADD'));

    article.appendChild(copy);
    article.appendChild(figure);
    item.appendChild(article);
    return item;
  }

  if (catalog && Array.isArray(catalog.categories) && Array.isArray(catalog.projects)) {
    const categoriesById = new Map();
    const countsByCategory = new Map();
    catalog.categories.forEach(function (category) {
      categoriesById.set(category.id, category);
      countsByCategory.set(category.id, 0);
    });

    catalog.projects.forEach(function (project) {
      if (countsByCategory.has(project.category)) {
        countsByCategory.set(project.category, countsByCategory.get(project.category) + 1);
      }
    });

    if (categoryList) {
      categoryList.replaceChildren();
      catalog.categories.forEach(function (category) {
        const listItem = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'project-home-category';
        link.href = 'landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list';
        const heading = document.createElement('span');
        heading.className = 'project-home-category-heading';
        heading.appendChild(makeTextElement('span', 'project-home-category-icon material-symbols-outlined', category.icon));
        heading.appendChild(makeTextElement('span', 'project-home-category-name', category.name));
        heading.appendChild(makeTextElement('span', 'project-home-category-count', String(countsByCategory.get(category.id) || 0).padStart(2, '0')));
        link.appendChild(heading);
        link.appendChild(makeTextElement('span', 'project-home-category-description', category.description));
        listItem.appendChild(link);
        categoryList.appendChild(listItem);
      });
    }

    if (categoryCount) {
      categoryCount.textContent = String(catalog.categories.length).padStart(2, '0') + ' Collections · ' + catalog.projects.length + ' Projects';
    }

    if (projectList) {
      projectList.replaceChildren();
      catalog.projects.forEach(function (project) {
        const category = categoriesById.get(project.category);
        if (category) projectList.appendChild(renderProjectCard(project, category));
      });
    }

    if (projectFilterBar && projectFilterList && projectList) {
      catalog.categories.forEach(function (category) {
        const button = makeTextElement('button', 'project-filter-button', category.name);
        button.type = 'button';
        button.dataset.projectFilter = category.id;
        button.setAttribute('aria-pressed', 'false');
        projectFilterList.appendChild(button);
      });

      const projectFilterButtons = Array.from(projectFilterList.querySelectorAll('[data-project-filter]'));
      const projectEntries = Array.from(projectList.querySelectorAll('[data-project-entry]'));

      function setProjectFilter(filter) {
        const selectedCategory = categoriesById.get(filter);
        const validFilter = filter === 'all' || Boolean(selectedCategory);
        const activeFilter = validFilter ? filter : 'all';
        let visibleCount = 0;

        projectFilterButtons.forEach(function (button) {
          button.setAttribute('aria-pressed', String(button.dataset.projectFilter === activeFilter));
        });

        projectEntries.forEach(function (entry) {
          const isVisible = activeFilter === 'all' || entry.dataset.projectCategories === activeFilter;
          entry.hidden = !isVisible;
          if (isVisible) visibleCount += 1;
        });

        if (projectStatus) {
          projectStatus.textContent = activeFilter === 'all'
            ? 'Showing all ' + visibleCount + ' projects'
            : 'Showing ' + visibleCount + ' projects in ' + selectedCategory.name;
        }
      }

      projectFilterButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          setProjectFilter(button.dataset.projectFilter || 'all');
        });
      });

      projectFilterBar.hidden = false;
      const requestedCategory = new URLSearchParams(window.location.search).get('category') || 'all';
      setProjectFilter(requestedCategory);
    }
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
