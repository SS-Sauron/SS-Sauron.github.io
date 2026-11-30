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
    const title = makeTextElement('h2', '', '');
    const titleLink = makeTextElement('a', '', project.title);
    titleLink.href = 'project-detail.html?id=' + encodeURIComponent(project.id);
    title.appendChild(titleLink);
    copy.appendChild(title);
    copy.appendChild(makeTextElement('p', '', project.description));

    const tags = document.createElement('div');
    tags.className = 'project-tags';
    project.tags.forEach(function (tag) {
      tags.appendChild(makeTextElement('span', '', tag));
    });
    copy.appendChild(tags);

    const detailLink = makeTextElement('a', 'project-card-link', 'View project');
    detailLink.href = 'project-detail.html?id=' + encodeURIComponent(project.id);
    detailLink.appendChild(makeTextElement('span', 'material-symbols-outlined', 'arrow_forward'));
    detailLink.querySelector('.material-symbols-outlined').setAttribute('aria-hidden', 'true');
    copy.appendChild(detailLink);

    if (project.url && project.linkLabel) {
      const link = makeTextElement('a', 'project-card-external-link', project.linkLabel);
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
      catalog.categories.forEach(function (category, index) {
        const listItem = document.createElement('li');
        const link = makeTextElement(
          'a',
          'group flex items-center justify-between gap-3 p-4 sm:p-5 border-l-2 border-l-transparent hover:border-l-teal-accent hover:bg-nested focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent focus-visible:ring-inset transition-colors'
        );
        link.href = 'landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list';

        const mainContent = document.createElement('span');
        mainContent.className = 'flex items-start sm:items-center gap-3.5 min-w-0';
        mainContent.appendChild(makeTextElement(
          'span',
          'font-mono text-xs font-semibold text-teal-hover px-2 py-1 bg-paper rounded border border-hairline shrink-0',
          String(index + 1).padStart(2, '0') + '/' + String(catalog.categories.length).padStart(2, '0')
        ));

        const copy = document.createElement('span');
        copy.className = 'min-w-0';
        copy.appendChild(makeTextElement(
          'span',
          'block font-display font-semibold text-sm sm:text-base text-ink-primary group-hover:text-teal-hover transition-colors',
          category.name
        ));
        copy.appendChild(makeTextElement(
          'span',
          'block text-xs text-ink-secondary mt-0.5 leading-relaxed',
          category.description
        ));
        mainContent.appendChild(copy);
        link.appendChild(mainContent);
        link.appendChild(makeTextElement(
          'span',
          'material-symbols-outlined text-base text-ink-muted group-hover:text-teal-hover group-hover:translate-x-1 transition-all shrink-0',
          'arrow_forward'
        ));
        link.querySelector('.material-symbols-outlined').setAttribute('aria-hidden', 'true');
        listItem.appendChild(link);
        categoryList.appendChild(listItem);
      });
    }

    if (categoryCount) {
      categoryCount.textContent = catalog.projects.length + ' Items · ' + String(catalog.categories.length).padStart(2, '0') + ' Collections';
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

  const projectDetailRoot = document.querySelector('[data-project-detail]');
  if (catalog && projectDetailRoot) {
    const projectId = new URLSearchParams(window.location.search).get('id');
    const project = catalog.projects.find(function (item) {
      return item.id === projectId;
    });
    const category = project && catalog.categories.find(function (item) {
      return item.id === project.category;
    });

    projectDetailRoot.replaceChildren();

    if (!project || !category) {
      const heading = makeTextElement('h1', 'project-detail-title', 'Project not found');
      heading.id = 'project-detail-title';
      projectDetailRoot.appendChild(heading);
      projectDetailRoot.appendChild(makeTextElement('p', 'project-detail-summary', 'This project link may be out of date. Browse the catalog to choose another project.'));
      const catalogLink = makeTextElement('a', 'project-card-link', 'Browse all projects');
      catalogLink.href = 'landing_page_projects.html';
      projectDetailRoot.appendChild(catalogLink);
    } else {
      document.title = project.title + ' | Youssef Hesham';
      const descriptionMeta = document.querySelector('meta[name="description"]');
      if (descriptionMeta) descriptionMeta.setAttribute('content', project.description);

      const breadcrumb = document.createElement('nav');
      breadcrumb.className = 'project-breadcrumb';
      breadcrumb.setAttribute('aria-label', 'Breadcrumb');

      const homeLink = makeTextElement('a', '', 'Home');
      homeLink.href = 'index.html';
      const categoryLink = makeTextElement('a', '', category.name);
      categoryLink.href = 'landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list';
      breadcrumb.appendChild(homeLink);
      breadcrumb.appendChild(makeTextElement('span', '', '/'));
      breadcrumb.appendChild(categoryLink);
      breadcrumb.appendChild(makeTextElement('span', '', '/'));
      const currentTitle = makeTextElement('span', '', project.title);
      currentTitle.setAttribute('aria-current', 'page');
      breadcrumb.appendChild(currentTitle);
      projectDetailRoot.appendChild(breadcrumb);

      const article = document.createElement('article');
      article.className = 'project-card project-detail-card';
      const copy = document.createElement('div');
      copy.className = 'project-card-copy';

      const meta = document.createElement('div');
      meta.className = 'project-card-meta';
      meta.appendChild(makeTextElement('span', 'project-category-label', category.name));
      meta.appendChild(makeTextElement('span', 'project-kind', project.section + ' · ' + project.kind));
      copy.appendChild(meta);

      const heading = makeTextElement('h1', 'project-detail-title', project.title);
      heading.id = 'project-detail-title';
      copy.appendChild(heading);
      copy.appendChild(makeTextElement('p', 'project-detail-summary', project.description));

      const tags = document.createElement('div');
      tags.className = 'project-tags';
      project.tags.forEach(function (tag) {
        tags.appendChild(makeTextElement('span', '', tag));
      });
      copy.appendChild(tags);

      const resources = Array.isArray(project.resources) ? project.resources.slice() : [];
      if (project.url && project.linkLabel) {
        resources.unshift({
          label: project.linkLabel,
          url: project.url,
          external: true
        });
      }

      if (resources.length > 0) {
        const resourceSection = document.createElement('section');
        resourceSection.className = 'project-detail-resources';
        resourceSection.setAttribute('aria-label', 'Project links');
        resourceSection.appendChild(makeTextElement('h2', '', 'Project links'));
        const resourceList = document.createElement('ul');
        resources.forEach(function (resource) {
          const resourceItem = document.createElement('li');
          const resourceLink = makeTextElement('a', 'project-card-link', resource.label);
          resourceLink.href = resource.url;
          if (resource.download) resourceLink.setAttribute('download', '');
          if (resource.external) {
            resourceLink.target = '_blank';
            resourceLink.rel = 'noopener noreferrer';
          }
          resourceItem.appendChild(resourceLink);
          resourceList.appendChild(resourceItem);
        });
        resourceSection.appendChild(resourceList);
        copy.appendChild(resourceSection);
      }

      const figure = document.createElement('figure');
      figure.className = 'project-art project-detail-art project-art--' + project.category;
      figure.setAttribute('aria-label', project.image ? project.title + ' project image' : project.title + ' image placeholder');

      if (project.image) {
        const image = document.createElement('img');
        image.className = 'project-art-image';
        image.src = project.image;
        image.alt = project.imageAlt || '';
        image.loading = 'eager';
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
      projectDetailRoot.appendChild(article);

      const actions = document.createElement('div');
      actions.className = 'project-detail-actions';
      const backLink = makeTextElement('a', 'project-card-link', 'Back to ' + category.name);
      backLink.href = 'landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list';
      actions.appendChild(backLink);
      projectDetailRoot.appendChild(actions);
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
