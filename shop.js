(() => {
  'use strict';

  const A = window.THE_SET;
  const UI = window.THE_SET_UI;
  const params = new URLSearchParams(location.search);
  const validCategories = Object.keys(A.categories);
  const shuffledCategoryOrder = [...validCategories].sort(() => Math.random() - 0.5);
  const initialCategory = validCategories.includes(params.get('category')) ? params.get('category') : 'all';

  const state = {
    category: initialCategory,
    visible: initialCategory === 'all' ? A.products.length : 24,
    sort: params.get('sort') || 'new',
    density: UI.storageGet('the_set_grid_density') || 'standard',
    search: params.get('search') || '',
    filters: {
      type: new Set(params.get('type') ? [params.get('type')] : []),
      color: new Set(),
      fit: new Set(),
      highlight: new Set(params.get('highlight') ? [params.get('highlight')] : [])
    }
  };

  const sortLabels = {
    new: 'New stuff',
    recommended: 'What we picked',
    priceAsc: 'Price: low to high',
    priceDesc: 'Price: high to low',
    name: 'Name: A to Z'
  };

  const getBaseProducts = () => {
    const search = state.search.trim().toLowerCase();
    const source = (search || state.category === 'all' ? A.products : A.productsFor(state.category)).filter(product => product.id !== 'cb2601');
    if (!search) return source;
    return source.filter((product) =>
      [product.name, product.categoryLabel, product.type, product.color, product.material, product.badge]
        .join(' ').toLowerCase().includes(search)
    );
  };

  const getProducts = () => {
    let products = getBaseProducts().filter((product) => {
      const { type, color, fit, highlight } = state.filters;
      return (!type.size || type.has(product.type)) &&
        (!color.size || (product.variants || [{color:product.color}]).some(variant => color.has(variant.color))) &&
        (!fit.size || fit.has(product.fit)) &&
        (!highlight.size || highlight.has(product.badge));
    });

    products = [...products].sort((a, b) => {
      if (state.sort === 'priceAsc') return a.price - b.price;
      if (state.sort === 'priceDesc') return b.price - a.price;
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      if (state.sort === 'recommended') return Number(b.feature) - Number(a.feature) || b.rating - a.rating;
      return b.createdRank - a.createdRank;
    });
    if (state.category === 'all' && !state.search && !state.filters.type.size) {
      const buckets = new Map(shuffledCategoryOrder.map(category => [category, products.filter(product => product.category === category)]));
      const mixed = [];
      while ([...buckets.values()].some(bucket => bucket.length)) {
        shuffledCategoryOrder.forEach(category => { const item = buckets.get(category)?.shift(); if (item) mixed.push(item); });
      }
      products = mixed;
      // Keep the original mixed-category grid and its existing editorial slots.
      // Place the five requested products into the established large-image positions,
      // rather than collecting them together at the beginning of the page.
      const placeAt = (list, id, index) => {
        const found = list.findIndex(item => item.id === id);
        if (found < 0) return list;
        const [item] = list.splice(found, 1);
        list.splice(Math.min(index, list.length), 0, item);
        return list;
      };
      [['p264001', 0], ['cb2602', 8], ['p264003', 16], ['t262008', 24], ['db26105', 32]]
        .forEach(([id, index]) => { products = placeAt(products, id, index); });
    } else if (state.category === 'polo-shirts' && !state.search && !state.filters.type.size) {
      // Polo page uses the same three polo products in the requested order,
      // while retaining the page's original product-grid rhythm.
      const placeAt = (list, id, index) => {
        const found = list.findIndex(item => item.id === id);
        if (found < 0) return list;
        const [item] = list.splice(found, 1);
        list.splice(Math.min(index, list.length), 0, item);
        return list;
      };
      [['p264001', 0], ['p264003', 8], ['t262008', 16]]
        .forEach(([id, index]) => { products = placeAt(products, id, index); });
    }
    return products;
  };

  const renderShop = () => {
    const config = A.categories[state.category] || { label: 'Shop all', types: [...new Set(A.products.map(product => product.type))] };
    const main = document.querySelector('#main');
    document.title = `${state.search ? `Search: ${state.search}` : config.label} | PATELIS CLOTHING`;

    main.innerHTML = `
      <section class="plp-intro">
        <p class="eyebrow">PATELIS CLOTHING / SHOP</p>
        <h1>${state.search ? `Search: “${UI.escapeHTML(state.search)}”` : (state.category === 'all' ? 'SHOP ALL' : UI.escapeHTML(config.label))}</h1>
        <p>${state.search ? 'Stuff that matched your search.' : collectionCopy(state.category)}</p>
      </section>

      <section class="shop-category-section" aria-label="Shop by category">
        <div class="shop-category-heading"><h2>Shop by category</h2></div>
        <div class="category-strip-wrap">
          <nav class="category-navigation category-navigation--editorial" aria-label="Shop categories" data-category-strip>
            <a class="${state.category === 'all' ? 'is-active' : ''}" href="shop.html"><img src="images/patelis.jpeg" alt="PATELIS models wearing pieces from the collection"><span>All pieces</span></a>
            ${validCategories.map(key => { const sample = A.productsFor(key).find(product => product.id !== 'cb2601') || A.productsFor(key)[0]; return `<a class="${state.category === key ? 'is-active' : ''}" href="shop.html?category=${key}"><img src="${sample?.image || ''}" alt=""><span>${UI.escapeHTML(A.categories[key].label)}</span></a>`; }).join('')}
          </nav>
          <button class="category-strip-arrow category-strip-arrow--left" type="button" aria-label="Scroll to previous categories" data-category-prev hidden>${UI.ICONS.chevronLeft || '‹'}</button>
          <button class="category-strip-arrow category-strip-arrow--right" type="button" aria-label="Scroll to more categories" data-category-next>${UI.ICONS.chevronRight || '›'}</button>
        </div>
      </section>

      <section class="plp-catalog" aria-labelledby="catalog-heading">
        <h2 class="sr-only" id="catalog-heading">Product catalog</h2>
        <div class="product-toolbar" data-product-toolbar>
          <p><span data-result-count>0</span> products</p>
          <div class="product-toolbar__actions">
            <button type="button" data-open-controls><span>Sort &amp; Filter</span><span data-filter-count></span>${UI.ICONS.plus}</button>
            <span class="toolbar-sort-summary" data-sort-label>${sortLabels[state.sort]}</span>
          </div>
        </div>
        <div class="active-filters" data-active-filters hidden></div>
        <div class="product-grid product-grid--${state.density}" data-product-grid></div>
        <div class="load-more" data-load-more-wrap>
          <p><span data-visible-count>0</span> / <span data-total-count>0</span></p>
          <div class="load-more__line"><span data-progress-line></span></div>
          <button class="button button--outline" type="button" data-load-more>Show 24 more</button>
        </div>
      </section>
    `;

    wireShop();
    updateCatalog();
  };

  const collectionCopy = (category) => ({
    joggers: 'Everyday comfort, cut with a little more intention.',
    'graphic-tees': 'Original graphics and easy fits, made to stand out.',
    'polo-shirts': 'A familiar classic with the PATELIS point of view.',
    shorts: 'Easy pieces for warm days and slower plans.',
    'matching-sets': 'Pieces that work better together.',
    'two-piece-sets': 'A complete look, made simple.'
  }[category] || 'Discover the latest from PATELIS CLOTHING.');

  const updateCatalog = () => {
    const products = getProducts();
    const visible = products.slice(0, state.visible);
    const grid = document.querySelector('[data-product-grid]');
    const activeCount = Object.values(state.filters).reduce((sum, set) => sum + set.size, 0);

    grid.className = `product-grid product-grid--${state.density}`;
    grid.innerHTML = visible.length
      ? visible.map((item, index) => {
          let card = UI.productCard(item);
          // Keep the same editorial product-card rhythm on every shop page,
          // including All Pieces. Only the product selection differs by category.
          const desktopFeature = [0, 8, 16, 24, 32].includes(index);
          const mobileFeature = [4, 11, 18, 25].includes(index);
          if (desktopFeature) card = card.replace('class="product-card', 'class="product-card product-card--editorial-desktop');
          if (mobileFeature) card = card.replace('class="product-card', 'class="product-card product-card--editorial-mobile');
          if ((state.category === 'all' && [0, 8, 16, 24, 32].includes(index) && !state.search && !state.filters.type.size) ||
              (state.category === 'polo-shirts' && [0, 8, 16].includes(index) && !state.search && !state.filters.type.size)) {
            card = card.replace('<article class="product-card', '<article data-all-pieces-featured="true" class="product-card');
          }
          return card;
        }).join('')
      : `<div class="empty-results"><h3>No pieces found</h3><p>Nothing matched. Try removing a filter.</p><button class="button button--black" type="button" data-clear-filters>Clear all filters</button></div>`;

    document.querySelector('[data-result-count]').textContent = products.length.toLocaleString();
    document.querySelector('[data-visible-count]').textContent = Math.min(visible.length, products.length).toLocaleString();
    document.querySelector('[data-total-count]').textContent = products.length.toLocaleString();
    document.querySelector('[data-filter-count]').textContent = activeCount ? `(${activeCount})` : '';
    document.querySelector('[data-sort-label]').textContent = sortLabels[state.sort];

    const progress = products.length ? Math.min(100, (visible.length / products.length) * 100) : 0;
    document.querySelector('[data-progress-line]').style.width = `${progress}%`;
    const loadWrap = document.querySelector('[data-load-more-wrap]');
    loadWrap.hidden = products.length === 0;
    const loadButton = document.querySelector('[data-load-more]');
    loadButton.hidden = visible.length >= products.length;

    renderActiveFilters();
    UI.announce(`${products.length} products shown.`);
  };

  const renderActiveFilters = () => {
    const host = document.querySelector('[data-active-filters]');
    const chips = [];
    Object.entries(state.filters).forEach(([group, values]) => {
      values.forEach((value) => chips.push(`<button type="button" data-remove-filter-group="${group}" data-remove-filter-value="${UI.escapeHTML(value)}">${UI.escapeHTML(value)} ${UI.ICONS.close}</button>`));
    });
    host.hidden = chips.length === 0;
    host.innerHTML = chips.length ? `${chips.join('')}<button class="active-filters__clear" type="button" data-clear-filters>Clear all</button>` : '';
  };

  const clearFilters = () => {
    Object.values(state.filters).forEach((set) => set.clear());
    state.visible = state.category === 'all' ? A.products.length : 24;
    updateCatalog();
  };

  const openCatalogControls = (trigger) => {
    const products = getBaseProducts();
    const options = {
      color: [...new Set(products.flatMap((p) => (p.variants || [{color:p.color}]).map(v => v.color)))],
      type: [...new Set(products.map((p) => p.type))],
      fit: [...new Set(products.map((p) => p.fit))],
      highlight: [...new Set(products.map((p) => p.badge).filter(Boolean))]
    };
    const pending = Object.fromEntries(Object.entries(state.filters).map(([key, set]) => [key, new Set(set)]));

    const content = `
      <form class="filter-form" data-filter-form>
        <section class="catalog-sort-section"><p class="catalog-controls-eyebrow">SORT PRODUCTS</p>
          ${Object.entries(sortLabels).map(([value, label]) => `<label class="catalog-sort-option"><input type="radio" name="sort" value="${value}" ${state.sort === value ? 'checked' : ''} /><span>${label}</span></label>`).join('')}
        </section>
        <p class="catalog-controls-eyebrow catalog-controls-eyebrow--filters">FILTER BY</p>
        ${filterGroup('type', 'Category', options.type, pending.type, products)}
        ${filterGroup('color', 'Color', options.color, pending.color, products, true)}
        ${filterGroup('fit', 'Fit', options.fit, pending.fit, products)}
        ${filterGroup('highlight', 'Labels', options.highlight, pending.highlight, products)}
        <div class="filter-form__footer">
          <button class="text-button" type="button" data-reset-pending>Reset</button>
          <button class="button button--black" type="submit">Apply</button>
        </div>
      </form>`;

    const layer = UI.showDrawer({ title: 'Sort & Filter', content, id: 'filters-drawer', extraClass: 'filter-drawer' }, trigger);
    const form = layer.querySelector('[data-filter-form]');

    layer.querySelectorAll('.filter-accordion__toggle').forEach((button) => {
      button.addEventListener('click', () => {
        const section = button.closest('.filter-accordion');
        const open = section.classList.toggle('is-open');
        button.setAttribute('aria-expanded', String(open));
      });
    });

    form.addEventListener('change', (event) => {
      const input = event.target;
      if (!input.matches('input[type="checkbox"]')) return;
      const set = pending[input.dataset.group];
      input.checked ? set.add(input.value) : set.delete(input.value);
    });

    layer.querySelector('[data-reset-pending]').addEventListener('click', () => {
      Object.values(pending).forEach((set) => set.clear());
      form.querySelectorAll('input[type="checkbox"]').forEach((input) => { input.checked = false; });
      const defaultSort = form.querySelector('input[name="sort"][value="new"]');
      if (defaultSort) defaultSort.checked = true;
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      Object.entries(pending).forEach(([group, set]) => { state.filters[group] = new Set(set); });
      state.sort = new FormData(form).get('sort') || state.sort;
      state.visible = state.category === 'all' ? A.products.length : 24;
      UI.closeLayer();
      updateCatalog();
      document.querySelector('[data-product-toolbar]').scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  };

  const filterGroup = (group, label, values, selected, products, swatches = false) => `
    <section class="filter-accordion is-open">
      <button class="filter-accordion__toggle" type="button" aria-expanded="true"><span>${label}</span>${UI.ICONS.plus}</button>
      <div class="filter-accordion__content">
        ${values.map((value) => {
          const count = products.filter((product) => (group === 'color' ? (product.variants || [{color:product.color}]).some(v => v.color === value) : product[group === 'highlight' ? 'badge' : group] === value)).length;
          const color = A.colors.find((item) => item.name === value);
          return `<label class="filter-option">
            <input type="checkbox" data-group="${group}" value="${UI.escapeHTML(value)}" ${selected.has(value) ? 'checked' : ''} />
            <span class="filter-option__box"></span>
            ${swatches && color ? `<i style="--swatch:${color.hex}"></i>` : ''}
            <span>${UI.escapeHTML(value)}</span><small>${count}</small>
          </label>`;
        }).join('')}
      </div>
    </section>`;


  const wireShop = () => {
    document.querySelectorAll('[data-category-type]').forEach((button) => {
      button.addEventListener('click', () => {
        const type = button.dataset.categoryType;
        if (state.filters.type.has(type)) state.filters.type.delete(type);
        else {
          state.filters.type.clear();
          state.filters.type.add(type);
        }
        state.visible = state.category === 'all' ? A.products.length : 24;
        document.querySelectorAll('[data-category-type]').forEach((item) => item.classList.toggle('is-active', state.filters.type.has(item.dataset.categoryType)));
        document.querySelector('.category-navigation a').classList.toggle('is-active', state.filters.type.size === 0);
        updateCatalog();
      });
    });

    const strip = document.querySelector('[data-category-strip]');
    const previousArrow = document.querySelector('[data-category-prev]');
    const nextArrow = document.querySelector('[data-category-next]');
    const syncCategoryArrows = () => {
      const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
      const canScroll = maxScroll > 3;
      previousArrow.hidden = !canScroll || strip.scrollLeft <= 3;
      nextArrow.hidden = !canScroll || strip.scrollLeft >= maxScroll - 3;
    };
    previousArrow.addEventListener('click', () => strip.scrollBy({ left: -Math.max(180, strip.clientWidth * 0.72), behavior: 'smooth' }));
    nextArrow.addEventListener('click', () => strip.scrollBy({ left: Math.max(180, strip.clientWidth * 0.72), behavior: 'smooth' }));
    strip.addEventListener('scroll', syncCategoryArrows, { passive: true });
    window.addEventListener('resize', syncCategoryArrows);
    requestAnimationFrame(syncCategoryArrows);

    document.querySelector('[data-open-controls]').addEventListener('click', (event) => openCatalogControls(event.currentTarget));
    document.querySelector('[data-load-more]').addEventListener('click', () => {
      state.visible += 24;
      updateCatalog();
      const cards = document.querySelectorAll('.product-card');
      cards[Math.max(0, state.visible - 24)]?.querySelector('a')?.focus({ preventScroll: true });
    });

    document.querySelectorAll('[data-density]').forEach((button) => button.addEventListener('click', () => {
      state.density = button.dataset.density;
      UI.storageSet('the_set_grid_density', state.density);
      document.querySelectorAll('[data-density]').forEach((item) => item.classList.toggle('is-active', item.dataset.density === state.density));
      updateCatalog();
    }));

    document.querySelector('[data-active-filters]').addEventListener('click', (event) => {
      const remove = event.target.closest('[data-remove-filter-value]');
      if (remove) {
        state.filters[remove.dataset.removeFilterGroup].delete(remove.dataset.removeFilterValue);
        state.visible = state.category === 'all' ? A.products.length : 24;
        updateCatalog();
        return;
      }
      if (event.target.closest('[data-clear-filters]')) clearFilters();
    });

    document.querySelector('[data-product-grid]').addEventListener('click', (event) => {
      const swatch = event.target.closest('[data-card-swatch]');
      if (swatch) {
        const card = swatch.closest('.product-card');
        const image = card.querySelector('.product-card__image--primary');
        image.src = swatch.dataset.cardSwatch;
        image.dataset.autoImages = swatch.dataset.cardImages || JSON.stringify([swatch.dataset.cardSwatch]);
        image.dataset.rotationReady = '';
        window.PATELIS_rotateCardImages?.(card);
        card.querySelectorAll('.product-card__swatch').forEach(item => item.classList.toggle('is-selected', item === swatch));
        image.alt = `${card.querySelector('.product-card__name').textContent} in ${swatch.dataset.colorName}`;
        return;
      }
      if (event.target.closest('[data-clear-filters]')) clearFilters();
    });
  };

  document.addEventListener('DOMContentLoaded', renderShop);
})();
