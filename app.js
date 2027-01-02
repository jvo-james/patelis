(() => {
  'use strict';

  const A = window.THE_SET;
  if (!A) throw new Error('PATELIS CLOTHING catalog failed to load.');

  const STORAGE = {
    cart: 'the_set_cart_v1',
  };

  const ICONS = {
    menu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 17h18"/></svg>`,
    search: `<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>`,
    user: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 21c.7-4.4 3.2-6.6 7.5-6.6s6.8 2.2 7.5 6.6"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>`,
    arrow: '',
    chevron: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9 5 5 5-5"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg>`,
    play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>`,
    grid4: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>`,
    grid2: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8v18H3zM13 3h8v18h-8z"/></svg>`,
    location: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-13a7 7 0 1 0-14 0c0 5.8 7 13 7 13Z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
    bag: `<i class="fa-solid fa-bag-shopping bag-icon" aria-hidden="true"></i>`
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[char]));

  const storageGet = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const storageSet = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* Storage may be unavailable in hardened file previews. */ }
  };

  const parseJSON = (key, fallback) => {
    try {
      return JSON.parse(storageGet(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const state = {
    cart: parseJSON(STORAGE.cart, []),
    lastFocused: null,
    openLayer: null
  };

  const persist = () => {
    storageSet(STORAGE.cart, JSON.stringify(state.cart));
  };

  const announce = (text) => {
    const region = $('#live-region');
    if (!region) return;
    region.textContent = '';
    requestAnimationFrame(() => { region.textContent = text; });
  };

  const cartQuantity = () => state.cart.reduce((sum, item) => sum + item.quantity, 0);

  const setBodyLock = (locked) => {
    document.documentElement.classList.toggle('is-locked', locked);
    document.body.classList.toggle('is-locked', locked);
  };

  const focusable = (root) => $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
    .filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);

  const closeLayer = ({ restoreFocus = true } = {}) => {
    if (!state.openLayer) return;
    const layer = state.openLayer;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      layer.hidden = true;
      if (layer.dataset.ephemeral === 'true') layer.remove();
    }, 340);
    state.openLayer = null;
    setBodyLock(false);
    if (restoreFocus && state.lastFocused?.focus) state.lastFocused.focus({ preventScroll: true });
  };

  const openLayer = (layer, trigger = document.activeElement) => {
    if (state.openLayer && state.openLayer !== layer) closeLayer({ restoreFocus: false });
    state.lastFocused = trigger;
    state.openLayer = layer;
    layer.hidden = false;
    layer.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => layer.classList.add('is-open'));
    setBodyLock(true);
    setTimeout(() => focusable(layer)[0]?.focus({ preventScroll: true }), 30);
  };

  const layerShell = ({ id, title, content, type = 'drawer', side = 'right', extraClass = '' }) => `
    <section class="overlay-layer overlay-layer--${type} overlay-layer--${side} ${extraClass}" id="${id}" aria-hidden="true" hidden data-ephemeral="true">
      <button class="overlay-layer__backdrop" type="button" data-close-layer aria-label="Close ${escapeHTML(title)}"></button>
      <div class="overlay-layer__panel" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
        <header class="overlay-layer__header">
          <h2 id="${id}-title">${escapeHTML(title)}</h2>
          <button class="icon-button" type="button" data-close-layer aria-label="Close">${ICONS.close}</button>
        </header>
        <div class="overlay-layer__body">${content}</div>
      </div>
    </section>`;

  const showDrawer = ({ title, content, id = `drawer-${Date.now()}`, side = 'right', extraClass = '' }, trigger) => {
    const host = $('#global-overlays');
    host.insertAdjacentHTML('beforeend', layerShell({ id, title, content, side, extraClass }));
    const layer = $(`#${CSS.escape(id)}`);
    wireLayer(layer);
    openLayer(layer, trigger);
    return layer;
  };

  const showModal = ({ title, content, id = `modal-${Date.now()}`, extraClass = '' }, trigger) => {
    const host = $('#global-overlays');
    host.insertAdjacentHTML('beforeend', layerShell({ id, title, content, type: 'modal', side: 'center', extraClass }));
    const layer = $(`#${CSS.escape(id)}`);
    wireLayer(layer);
    openLayer(layer, trigger);
    return layer;
  };

  const wireLayer = (layer) => {
    layer.addEventListener('click', (event) => {
      if (event.target.closest('[data-close-layer]')) closeLayer();
    });
    layer.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLayer();
      if (event.key !== 'Tab') return;
      const items = focusable(layer);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });
  };

  const productCard = (product, options = {}) => {
    const density = options.compact ? ' product-card--compact' : '';
    // The featured shorts tile uses the PATELIS campaign photo where a model
    // is visibly wearing shorts, rather than a product-only placeholder.
    const cardImage = product.id === 'db26105' ? 'images/patelis.jpeg' : product.image;
    const swatches = (product.variants || []).map((variant) => {
      const back = variant.image.replace(/-front\.jpeg$/i, '-back.jpeg');
      const pair = /-front\.jpeg$/i.test(variant.image) && window.PATELIS_MEDIA?.hasImage(back) ? [variant.image, back] : [variant.image];
      return `<button class="product-card__swatch ${variant.color === product.color ? 'is-selected' : ''}" type="button" data-card-swatch="${escapeHTML(variant.image)}" data-card-images="${escapeHTML(JSON.stringify(pair))}" data-color-name="${escapeHTML(variant.color)}" aria-label="${escapeHTML(variant.color)}" title="${escapeHTML(variant.color)}" style="--swatch:${variant.hex}"></button>`;
    }).join('');
    const defaultPair = product.images?.length === 2 && product.images.every(src => /-(front|back)\.jpeg$/i.test(src)) ? product.images : [product.image];
    return `
      <article class="product-card${density}" data-product-id="${product.id}">
        <div class="product-card__media">
          <a href="product.html?id=${product.id}" class="product-card__image-link" aria-label="${escapeHTML(product.name)}">
            <img class="product-card__image product-card__image--primary" src="${cardImage}" data-auto-images="${escapeHTML(JSON.stringify(defaultPair))}" alt="${escapeHTML(product.name)} in ${escapeHTML(product.color)}" loading="lazy" decoding="async" />
          </a>
        </div>
        <div class="product-card__info">
          <a class="product-card__name" href="product.html?id=${product.id}">${escapeHTML(product.name)}</a>
          <div class="product-card__meta-row"><p class="product-card__meta">${escapeHTML(product.categoryLabel)}</p><span class="product-card__price">${A.formatPrice(product.price)}</span></div>
          <div class="product-card__swatches" aria-label="Available colours">${swatches}</div>
        </div>
      </article>`;
  };


  // A single storefront rotation queue: only ONE visible product changes at a time.
  // The queue advances every two seconds and cycles through visible cards in page order.
  const visibleRotationCards = new Set();
  let rotationCursor = 0;
  let rotationQueueTimer = null;

  const getCardRotation = card => {
    const image = card.querySelector('.product-card__image--primary');
    if (!image) return null;
    let pair = [];
    try { pair = JSON.parse(image.dataset.autoImages || '[]'); } catch {}
    const swatches = $$('[data-card-swatch]', card);
    const featuredVariantMode = card.dataset.allPiecesFeatured === 'true' && pair.length < 2 && swatches.length > 1;
    if (!featuredVariantMode && pair.length < 2) return null;
    return { image, pair, swatches, featuredVariantMode };
  };

  const advanceOneVisibleCard = () => {
    const cards = [...visibleRotationCards].filter(card => card.isConnected && getCardRotation(card));
    if (!cards.length) return;
    if (rotationCursor >= cards.length) rotationCursor = 0;
    const card = cards[rotationCursor++];
    const data = getCardRotation(card);
    if (!data) return;
    const { image, pair, swatches, featuredVariantMode } = data;
    let index = Number(card.dataset.rotationIndex || 0);
    if (featuredVariantMode) {
      const selected = swatches.findIndex(button => button.classList.contains('is-selected'));
      index = selected >= 0 ? selected : 0;
    }
    const nextIndex = featuredVariantMode ? (index + 1) % swatches.length : (index + 1) % pair.length;
    const nextSrc = featuredVariantMode ? swatches[nextIndex].dataset.cardSwatch : pair[nextIndex];
    const preload = new Image();
    preload.onload = () => {
      if (!card.isConnected || !visibleRotationCards.has(card)) return;
      // Keep the old frame visible until the next frame is fully loaded.
      image.classList.add('is-switching');
      requestAnimationFrame(() => {
        image.src = preload.src;
        if (featuredVariantMode) {
          const active = swatches[nextIndex];
          image.alt = `${card.querySelector('.product-card__name')?.textContent || 'Product'} in ${active.dataset.colorName}`;
          swatches.forEach(button => button.classList.toggle('is-selected', button === active));
        }
        card.dataset.rotationIndex = String(nextIndex);
        window.setTimeout(() => image.classList.remove('is-switching'), 420);
      });
    };
    preload.onerror = () => {};
    preload.src = nextSrc;
  };

  const ensureRotationQueue = () => {
    if (!rotationQueueTimer) rotationQueueTimer = window.setInterval(advanceOneVisibleCard, 2000);
  };

  const rotationObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const card = entry.target;
      if (entry.isIntersecting) visibleRotationCards.add(card);
      else visibleRotationCards.delete(card);
    });
    if (visibleRotationCards.size) ensureRotationQueue();
  }, { rootMargin: '80px 0px', threshold: 0.12 }) : null;

  const rotateCardImages = (root = document) => {
    $$('[data-auto-images]', root).forEach(image => {
      const card = image.closest('.product-card');
      if (!card || card.dataset.rotationObserved) return;
      card.dataset.rotationObserved = 'true';
      if (rotationObserver) rotationObserver.observe(card);
      else visibleRotationCards.add(card);
    });
    if (!rotationObserver && visibleRotationCards.size) ensureRotationQueue();
  };
  window.PATELIS_rotateCardImages = rotateCardImages;
  new MutationObserver(() => rotateCardImages()).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => rotateCardImages());

  const renderHeader = () => {
    const shell = $('#site-shell');
    const categories = Object.keys(A.categories);
    const page = document.body.dataset.page;
    const activeCategory = new URLSearchParams(location.search).get('category');
    shell.innerHTML = `
      <header class="site-header patelis-header ${page === "home" ? "site-header--home" : ""}">
        <div class="header-bar">
          <div class="header-bar__mobile-left">
            <button class="menu-mark" type="button" data-open-mobile-nav aria-label="Open navigation"><span></span><span></span><small>MENU</small></button>
            <button class="icon-button" type="button" data-open-search aria-label="Search">${ICONS.search}</button>
          </div>
          <a href="index.html" class="brandmark" aria-label="PATELIS CLOTHING home"><img class="brandmark__logo" src="images/patelis-logo.png" alt="PATELIS CLOTHING" /></a>
          <nav class="desktop-nav" aria-label="Primary navigation">
            ${categories.map(key => `<a href="shop.html?category=${key}" class="nav-link ${activeCategory === key ? 'is-active' : ''}" data-mega="${key}">${A.categories[key].label}</a>`).join('')}
          </nav>
          <div class="header-actions">
            <button type="button" class="header-text-action" data-open-search>Search</button>
            <button type="button" class="bag-button" data-open-cart aria-label="Open bag, ${cartQuantity()} items">
              ${ICONS.bag}<span class="bag-count" data-cart-count>${cartQuantity()}</span>
            </button>
          </div>
        </div>
        <div class="mega-menu" aria-hidden="true" data-mega-panel><div class="mega-menu__inner" data-mega-content></div></div>
      </header><div class="header-spacer" aria-hidden="true"></div>`;
    wireHeader();
    renderPersistentOverlays(categories);
    if (page === 'product') $('.site-header')?.classList.add('site-header--product');
  };

  const megaContent = (category) => {
    const config = A.categories[category] || A.categories.joggers;
    const products = A.productsFor(category);
    const imageProduct = products[0];
    const typeLinks = config.types.slice(0, 6).map((type) =>
      `<a href="shop.html?category=${category}&type=${encodeURIComponent(type)}">${escapeHTML(type)}</a>`
    ).join('');

    return `
      <div class="mega-menu__column">
        <p class="mega-menu__eyebrow">${escapeHTML(config.label)}</p>
        <a class="mega-menu__hero-link" href="shop.html?category=${category}">See everything ${ICONS.arrow}</a>
      </div>
      <div class="mega-menu__column">
        <p class="mega-menu__eyebrow">Shop by category</p>
        ${typeLinks}
      </div>
      <div class="mega-menu__column">
        <p class="mega-menu__eyebrow">More stuff</p>
        <a href="shop.html?category=${category}&highlight=New">New stuff</a>
        <a href="shop.html?category=${category}&highlight=Back%20soon">Runway stuff</a>
        <a href="shop.html?category=${category}&highlight=Online%20only">Online only</a>
        <a href="shop.html?category=${category}&highlight=Popular">Favorites</a>
      </div>
      <a class="mega-menu__feature" href="product.html?id=${imageProduct.id}">
        <img src="${imageProduct.image}" alt="${escapeHTML(imageProduct.name)}" />
        <span>THE NIGHT DROP</span>
        <strong>See the pieces</strong>
      </a>`;
  };

  const wireHeader = () => {
    const header = $('.site-header');
    const megaPanel = $('[data-mega-panel]');
    const megaContentHost = $('[data-mega-content]');
    let leaveTimer;

    const openMega = (category) => {
      clearTimeout(leaveTimer);
      megaContentHost.innerHTML = megaContent(category);
      megaPanel.classList.add('is-open');
      megaPanel.setAttribute('aria-hidden', 'false');
      header.classList.add('has-mega-open');
    };
    const closeMega = () => {
      leaveTimer = setTimeout(() => {
        megaPanel.classList.remove('is-open');
        megaPanel.setAttribute('aria-hidden', 'true');
        header.classList.remove('has-mega-open');
      }, 90);
    };

    $$('[data-mega]').forEach((link) => {
      link.addEventListener('mouseenter', () => openMega(link.dataset.mega));
      link.addEventListener('focus', () => openMega(link.dataset.mega));
      link.addEventListener('mouseleave', closeMega);
    });
    megaPanel.addEventListener('mouseenter', () => clearTimeout(leaveTimer));
    megaPanel.addEventListener('mouseleave', closeMega);

    let lastScroll = window.scrollY;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking || state.openLayer) return;
      ticking = true;
      requestAnimationFrame(() => {
        const current = window.scrollY;
        header.classList.toggle('is-condensed', current > 48);
        header.classList.toggle('is-hidden', current > lastScroll && current > 220);
        if (current < lastScroll - 10) header.classList.remove('is-hidden');
        lastScroll = current;
        ticking = false;
      });
    }, { passive: true });
  };

  const renderPersistentOverlays = (categories) => {
    const overlays = $('#global-overlays');
    overlays.innerHTML = `
      <section class="overlay-layer overlay-layer--drawer overlay-layer--left" id="mobile-nav" aria-hidden="true" hidden>
        <button class="overlay-layer__backdrop" type="button" data-close-layer aria-label="Close menu"></button>
        <div class="overlay-layer__panel mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <header class="overlay-layer__header mobile-nav__header">
            <span class="brandmark brandmark--small">PATELIS <small>CLOTHING</small></span>
            <button class="icon-button" type="button" data-close-layer aria-label="Close menu">${ICONS.close}</button>
          </header>
          <nav class="mobile-nav" aria-label="Mobile navigation">
            ${categories.map((category) => `<a href="shop.html?category=${category}"><span>${A.categories[category].label}</span>${ICONS.arrow}</a>`).join('')}
            <a href="shop.html"><span>Shop all</span>${ICONS.arrow}</a>
            
          </nav>
          <div class="mobile-nav__service">
            <button type="button" data-open-contact>Help</button>
            <button type="button" data-open-region>Shipping to: Worldwide</button>
          </div>
        </div>
      </section>

      <section class="overlay-layer overlay-layer--modal overlay-layer--center search-layer" id="search-layer" aria-hidden="true" hidden>
        <button class="overlay-layer__backdrop" type="button" data-close-layer aria-label="Close search"></button>
        <div class="overlay-layer__panel search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
          <header class="search-panel__header">
            <h2 id="search-title">Search the shop</h2>
            <button class="icon-button" type="button" data-close-layer aria-label="Close search">${ICONS.close}</button>
          </header>
          <form class="search-form" role="search">
            ${ICONS.search}
            <input type="search" id="site-search" placeholder="Search clothes, bags or colours" autocomplete="off" aria-label="Search PATELIS products" />
            <button type="reset" class="text-button">Clear</button>
          </form>
          <div class="search-suggestions">
            <p class="eyebrow">Suggested</p>
            <div class="search-suggestion-links">
              <a href="shop.html?category=graphic-tees">Graphic tees</a><a href="shop.html?category=joggers">Joggers</a><a href="shop.html?category=polo-shirts">Polo shirts</a>
            </div>
          </div>
          <div class="search-results" id="search-results" aria-live="polite"></div>
        </div>
      </section>

      <section class="overlay-layer overlay-layer--drawer overlay-layer--right cart-layer" id="cart-layer" aria-hidden="true" hidden>
        <button class="overlay-layer__backdrop" type="button" data-close-layer aria-label="Close bag"></button>
        <div class="overlay-layer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <header class="overlay-layer__header">
            <h2 id="cart-title">Bag <span data-cart-heading-count>(${cartQuantity()})</span></h2>
            <button class="icon-button" type="button" data-close-layer aria-label="Close bag">${ICONS.close}</button>
          </header>
          <div class="overlay-layer__body cart-content" data-cart-content></div>
        </div>
      </section>
    `;

    $$('#mobile-nav, #search-layer, #cart-layer').forEach(wireLayer);
    renderCart();
    wireGlobalActions();
  };

  const renderFooter = () => {
    const footer = $('#site-footer');
    footer.innerHTML = `
      <section class="newsletter-section" aria-labelledby="newsletter-title">
        <div>
          <p class="eyebrow">Email</p>
          <h2 id="newsletter-title">Come say hi</h2>
          <p>A few emails when something new goes up. That is it.</p>
        </div>
        <form class="newsletter-inline" data-newsletter-inline>
          <label class="sr-only" for="newsletter-email">Email address</label>
          <input id="newsletter-email" type="email" placeholder="EMAIL ADDRESS" required />
          <button class="button button--black" type="submit">Continue ${ICONS.arrow}</button>
        </form>
      </section>
      <footer class="site-footer site-footer--clean" id="site-footer-inner">
        <div class="footer-social-block">
          <a class="footer-wordmark" href="index.html" aria-label="PATELIS Clothing home">PATELIS CLOTHING</a>
          <p>Original pieces. Made to be worn.</p>
          <nav class="footer-social-icons" aria-label="Follow PATELIS Clothing">
            <a href="https://instagram.com/patelis_clothing" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i></a>
            <a href="https://tiktok.com/@patelis_clothing" target="_blank" rel="noopener" aria-label="TikTok"><i class="fa-brands fa-tiktok" aria-hidden="true"></i></a>
            <a href="https://snapchat.com/add/patelisclothing" target="_blank" rel="noopener" aria-label="Snapchat"><i class="fa-brands fa-snapchat" aria-hidden="true"></i></a>
            <a href="https://wa.me/233599036077" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>
          </nav>
        </div>
        <section class="footer-contact-delivery" aria-label="Delivery and contact information">
          <div><h3>Delivery & pickup</h3><p>Nationwide delivery across Ghana and international delivery outside Ghana. Delivery fees depend on destination. Same-day and next-day delivery are available depending on location.</p><p>Showroom pickup: PATELIS Clothing, Oshie Road.</p></div>
          <div><h3>Get in touch</h3><p><a href="tel:+233599036077">0599036077</a> · <a href="mailto:patelisclothing@gmail.com">patelisclothing@gmail.com</a></p></div>
        </section>
        <div class="footer-bottom">
          <p>© 2027 PATELIS CLOTHING.</p>
          <p class="footer-favorite">Original pieces. Made to be worn.</p>
        </div>
      </footer>
    `;

    $('[data-newsletter-inline]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = $('#newsletter-email').value;
      showNewsletterModal(email, event.submitter);
    });
  };

  const footerColumn = (title, links) => `
    <section class="footer-group">
      <button class="footer-group__toggle" type="button" aria-expanded="false">
        <span>${escapeHTML(title)}</span>${ICONS.plus}
      </button>
      <h3>${escapeHTML(title)}</h3>
      <div class="footer-group__links">
        ${links.map((link) => `<a href="#">${escapeHTML(link)}</a>`).join('')}
      </div>
    </section>`;

  const showNewsletterModal = (email = '', trigger) => {
    const content = `
      <form class="expanded-form" data-newsletter-form>
        <p class="form-intro">Get a note when something new goes up. We will not fill your inbox.</p>
        <div class="field-grid">
          <label><span>First name</span><input name="firstName" required /></label>
          <label><span>Last name</span><input name="lastName" required /></label>
          <label class="field-grid__full"><span>Email</span><input name="email" type="email" value="${escapeHTML(email)}" required /></label>
          <label><span>Country</span><select name="country"><option>Ghana</option><option>United Kingdom</option><option>United States</option><option>France</option><option>Italy</option><option>Nigeria</option></select></label>
          <label><span>Phone (optional)</span><input name="phone" type="tel" /></label>
        </div>
        <label class="consent"><input type="checkbox" required /><span>I agree to receive news from PATELIS CLOTHING and understand the privacy notice.</span></label>
        <button class="button button--black button--full" type="submit">Sign me up</button>
      </form>`;
    const layer = showModal({ title: 'Email list', content, extraClass: 'newsletter-modal' }, trigger);
    $('[data-newsletter-form]', layer).addEventListener('submit', (event) => {
      event.preventDefault();
      closeLayer();
      toast('Nice one. We will email you when something new is up.');
    });
  };

  const showContactDrawer = (trigger) => showDrawer({
    title: 'Help',
    id: 'contact-drawer',
    content: `
      <div class="service-list">
        <section><p class="eyebrow">Phone</p><h3>Talk to us</h3><p>Mon to Sat, 09:00 to 20:00 GMT</p><a href="tel:+233302000000">+233 30 200 0000</a></section>
        <section><p class="eyebrow">Email</p><h3>Email us</h3><p>We usually reply pretty quickly.</p><a class="button button--outline" href="mailto:hello@theset.example">Send email</a></section>
        <section><p class="eyebrow">Meet us</p><h3>Styling help</h3><p>Need help picking something? Ask us.</p><button class="button button--outline" type="button" data-book-appointment>Book now</button></section>
        <section><p class="eyebrow">Live chat</p><h3>We're here</h3><button class="button button--black" type="button" data-live-chat>Start chat</button></section>
      </div>`
  }, trigger);

  const showRegionModal = (trigger) => {
    const regions = ['Ghana / English', 'Nigeria / English', 'South Africa / English', 'United Kingdom / English', 'United States / English', 'France / Français', 'Italy / Italiano', 'United Arab Emirates / English'];
    const layer = showModal({
      title: 'Select your region',
      id: 'region-modal',
      content: `
        <p class="form-intro">Prices are in USD here. Pick a place to see the shipping note.</p>
        <div class="region-list">${regions.map((region) => `<button type="button" data-region-choice>${escapeHTML(region)}${ICONS.arrow}</button>`).join('')}</div>`
    }, trigger);
    $$('[data-region-choice]', layer).forEach((button) => button.addEventListener('click', () => {
      closeLayer(); toast(`Region set to ${button.textContent.trim()}.`);
    }));
  };

  const renderCart = () => {
    const host = $('[data-cart-content]');
    if (!host) return;
    const total = state.cart.reduce((sum, item) => {
      const product = A.findProduct(item.productId);
      return sum + product.price * item.quantity;
    }, 0);

    if (!state.cart.length) {
      host.innerHTML = `
        <div class="empty-cart">
          <span class="empty-cart__icon">${ICONS.bag}</span>
          <h3>Your bag is empty</h3>
          <p>Nothing here yet. Go find something you like.</p>
          <a class="button button--black" href="shop.html">See the shop</a>
        </div>`;
    } else {
      host.innerHTML = `
        <div class="cart-items">
          ${state.cart.map((item, index) => {
            const product = A.findProduct(item.productId);
            return `
              <article class="cart-item">
                <a href="product.html?id=${product.id}" class="cart-item__image"><img src="${escapeHTML(item.image || product.image)}" alt="${escapeHTML(product.name)} in ${escapeHTML(item.color || product.color)}" /></a>
                <div class="cart-item__info">
                  <a href="product.html?id=${product.id}">${escapeHTML(product.name)}</a>
                  <p>${escapeHTML(item.color || product.color)}${item.size ? ` · Size ${escapeHTML(item.size)}` : ''}</p>
                  <strong>${A.formatPrice(product.price * item.quantity)}</strong>
                  <div class="quantity-control quantity-control--small">
                    <button type="button" data-cart-decrease="${index}" aria-label="Decrease quantity">${ICONS.minus}</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-cart-increase="${index}" aria-label="Increase quantity">${ICONS.plus}</button>
                  </div>
                </div>
                <button class="cart-item__remove text-button" type="button" data-cart-remove="${index}">Remove</button>
              </article>`;
          }).join('')}
        </div>
        <div class="cart-summary">
          <div><span>Subtotal</span><strong>${A.formatPrice(total)}</strong></div>
          <p>Delivery is free over $100. Returns are simple. Taxes depend on where you live.</p>
          <button class="button button--black button--full" type="button" data-checkout>Checkout</button>
          <button class="button button--outline button--full" type="button" data-close-layer>Continue shopping</button>
        </div>`;
    }

    $$('[data-cart-count]').forEach((count) => { count.textContent = cartQuantity(); });
    $('[data-cart-heading-count]') && ($('[data-cart-heading-count]').textContent = `(${cartQuantity()})`);
    $('.bag-button')?.setAttribute('aria-label', `Open bag, ${cartQuantity()} items`);

    $$('[data-cart-increase]').forEach((button) => button.addEventListener('click', () => {
      state.cart[Number(button.dataset.cartIncrease)].quantity += 1; persist(); renderCart();
    }));
    $$('[data-cart-decrease]').forEach((button) => button.addEventListener('click', () => {
      const index = Number(button.dataset.cartDecrease);
      state.cart[index].quantity -= 1;
      if (state.cart[index].quantity <= 0) state.cart.splice(index, 1);
      persist(); renderCart();
    }));
    $$('[data-cart-remove]').forEach((button) => button.addEventListener('click', () => {
      state.cart.splice(Number(button.dataset.cartRemove), 1); persist(); renderCart(); announce('Item removed from bag.');
    }));
    $('[data-checkout]')?.addEventListener('click', () => { location.href = 'checkout.html'; });
  };

  const addToCart = (productId, { size = '', quantity = 1, open = true, color = '', image = '' } = {}) => {
    const product = A.findProduct(productId);
    const selectedColor = color || product.color;
    const selectedImage = image || product.image;
    const keyMatch = state.cart.find((item) => item.productId === productId && item.size === size && (item.color || product.color) === selectedColor);
    if (keyMatch) { keyMatch.quantity += quantity; keyMatch.image = selectedImage; }
    else state.cart.push({ productId, size, quantity, color: selectedColor, image: selectedImage });
    persist();
    renderCart();
    announce(`${product.name} added to bag.`);
    if (open) openLayer($('#cart-layer'), document.activeElement);
  };


  const quickAdd = (productId, trigger) => {
    const product = A.findProduct(productId);
    const requiresSize = !product.sizes.includes('ONE SIZE');
    if (!requiresSize) {
      addToCart(productId); return;
    }
    const content = `
      <div class="quick-add">
        <img src="${product.image}" alt="${escapeHTML(product.name)}" />
        <div><p class="eyebrow">${escapeHTML(product.badge || product.categoryLabel)}</p><h3>${escapeHTML(product.name)}</h3><p>${A.formatPrice(product.price)}</p></div>
      </div>
      <form data-quick-add-form>
        <fieldset class="size-fieldset"><legend>Select size</legend><div class="size-grid">${product.sizes.map((size) => `<label><input type="radio" name="size" value="${size}" /><span>${size}</span></label>`).join('')}</div></fieldset>
        <p class="form-error" data-size-error hidden>Please select a size.</p>
        <button class="button button--black button--full" type="submit">Add to bag</button>
      </form>`;
    const layer = showModal({ title: 'Quick add', content, extraClass: 'quick-add-modal' }, trigger);
    $('[data-quick-add-form]', layer).addEventListener('submit', (event) => {
      event.preventDefault();
      const size = new FormData(event.currentTarget).get('size');
      if (!size) {
        $('[data-size-error]', layer).hidden = false;
        $('input[name="size"]', layer)?.focus(); return;
      }
      closeLayer({ restoreFocus: false });
      addToCart(productId, { size });
    });
  };

  const renderSearch = (query) => {
    const host = $('#search-results');
    const suggestions = $('.search-suggestions');
    const clean = query.trim().toLowerCase();
    if (!clean) {
      host.innerHTML = '';
      suggestions.hidden = false;
      return;
    }
    suggestions.hidden = true;
    const results = A.products.filter((product) =>
      [product.name, product.categoryLabel, product.type, product.color, product.material].join(' ').toLowerCase().includes(clean)
    ).slice(0, 8);
    host.innerHTML = results.length ? `
      <p class="eyebrow">${results.length} suggestions</p>
      <div class="search-result-grid">${results.map((product) => `
        <a href="product.html?id=${product.id}" class="search-result-item">
          <img src="${product.image}" alt="" />
          <span><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.categoryLabel)} · ${A.formatPrice(product.price)}</small></span>
        </a>`).join('')}</div>
      <a class="search-view-all" href="shop.html?search=${encodeURIComponent(clean)}">View all results ${ICONS.arrow}</a>` : `<p class="search-empty">No pieces found for “${escapeHTML(query)}”. Try a material, color or category.</p>`;
  };

  const toast = (message) => {
    $('.site-toast')?.remove();
    const toastEl = document.createElement('div');
    toastEl.className = 'site-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.textContent = message;
    document.body.appendChild(toastEl);
    requestAnimationFrame(() => toastEl.classList.add('is-visible'));
    setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
    setTimeout(() => toastEl.remove(), 3600);
  };

  const wireGlobalActions = () => {
    document.addEventListener('click', (event) => {
      const cardSwatch = event.target.closest('[data-card-swatch]');
      if (cardSwatch) {
        const card = cardSwatch.closest('.product-card');
        const image = card?.querySelector('.product-card__image--primary');
        if (image) image.src = cardSwatch.dataset.cardSwatch;
        card?.querySelectorAll('.product-card__swatch').forEach(item => item.classList.toggle('is-selected', item === cardSwatch));
        return;
      }
      const openSearch = event.target.closest('[data-open-search]');
      if (openSearch) {
        openLayer($('#search-layer'), openSearch);
        setTimeout(() => $('#site-search')?.focus(), 80);
        return;
      }
      const openCartButton = event.target.closest('[data-open-cart]');
      if (openCartButton) { renderCart(); openLayer($('#cart-layer'), openCartButton); return; }
      const openNav = event.target.closest('[data-open-mobile-nav]');
      if (openNav) { openLayer($('#mobile-nav'), openNav); return; }
      const contact = event.target.closest('[data-open-contact]');
      if (contact) { showContactDrawer(contact); return; }
      const region = event.target.closest('[data-open-region]');
      if (region) { showRegionModal(region); return; }
      const quick = event.target.closest('[data-quick-add]');
      if (quick) { event.preventDefault(); quickAdd(quick.dataset.quickAdd, quick); }
    });

    $('#site-search')?.addEventListener('input', (event) => renderSearch(event.target.value));
    $('.search-form')?.addEventListener('reset', () => setTimeout(() => renderSearch(''), 0));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.openLayer) closeLayer();
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
  });

  window.THE_SET_UI = {
    ICONS,
    state,
    $, $$,
    escapeHTML,
    productCard,
    showDrawer,
    showModal,
    closeLayer,
    addToCart,
    toast,
    announce,
    renderCart,
    formatPrice: A.formatPrice,
    storageGet,
    storageSet
  };
})();
