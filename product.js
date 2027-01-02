(() => {
  'use strict';

  const A = window.THE_SET;
  const UI = window.THE_SET_UI;
  const params = new URLSearchParams(location.search);
  const product = A.findProduct(params.get('id'));
  const requiresSize = !product.sizes.includes('ONE SIZE');
  const state = { size: requiresSize ? '' : 'ONE SIZE', quantity: 1, galleryIndex: 0, galleryImages: [...product.images], activeColor: product.color };

  const galleryMarkup = (images) => `
    <div class="product-gallery__stage" data-gallery-swipe>
      <button class="product-gallery__item" type="button" data-gallery-image="0" aria-label="Open product image">
        <img data-main-product-image src="${images[0]}" alt="${UI.escapeHTML(product.name)}, ${galleryAlt(0)}" fetchpriority="high" decoding="async" />
        <span class="product-gallery__zoom">${UI.ICONS.plus}</span>
      </button>
      ${images.length > 1 ? `<button class="product-gallery__nav product-gallery__nav--prev" type="button" data-gallery-step="-1" aria-label="Show front image">‹</button><button class="product-gallery__nav product-gallery__nav--next" type="button" data-gallery-step="1" aria-label="Show back image">›</button>` : ''}
    </div>
    ${images.length > 1 ? `<div class="mobile-gallery-pagination" aria-live="polite"><span data-mobile-gallery-index>1</span> / ${images.length} <span class="gallery-view-label">${galleryAlt(0)}</span></div>` : ''}`;

  const showGalleryImage = (index) => {
    if (state.galleryImages.length < 2) return;
    state.galleryIndex = (index + state.galleryImages.length) % state.galleryImages.length;
    const image = document.querySelector('[data-main-product-image]');
    if (image) {
      image.classList.add('is-gallery-switching');
      image.src = state.galleryImages[state.galleryIndex];
      image.alt = `${UI.escapeHTML(product.name)}, ${galleryAlt(state.galleryIndex)}`;
      requestAnimationFrame(() => image.classList.remove('is-gallery-switching'));
    }
    const count = document.querySelector('[data-mobile-gallery-index]');
    if (count) count.textContent = String(state.galleryIndex + 1);
    const label = document.querySelector('.gallery-view-label');
    if (label) label.textContent = galleryAlt(state.galleryIndex);
    const openButton = document.querySelector('[data-gallery-image]');
    if (openButton) openButton.dataset.galleryImage = String(state.galleryIndex);
  };

  const bindGallery = () => {
    const gallery = document.querySelector('.product-gallery');
    let suppressTap = false;
    gallery.querySelector('[data-gallery-image]')?.addEventListener('click', event => {
      if (suppressTap) { event.preventDefault(); return; }
      openGallery(Number(event.currentTarget.dataset.galleryImage), event.currentTarget);
    });
    gallery.querySelectorAll('[data-gallery-step]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      showGalleryImage(state.galleryIndex + Number(button.dataset.galleryStep));
    }));
    const stage = gallery.querySelector('[data-gallery-swipe]');
    let touchStartX = 0;
    stage?.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
    stage?.addEventListener('touchend', event => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        suppressTap = true;
        showGalleryImage(state.galleryIndex + (delta < 0 ? 1 : -1));
        window.setTimeout(() => { suppressTap = false; }, 350);
      }
    }, { passive: true });
  };

  const renderProduct = () => {
    document.title = `${product.name} | PATELIS CLOTHING`;
    const main = document.querySelector('#main');
    const matching = A.products.filter((item) => item.id !== product.id && item.category !== product.category).slice(0, 4);

    main.innerHTML = `
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a><span>/</span>
        <a href="shop.html?category=${product.category}">${UI.escapeHTML(product.categoryLabel)}</a><span>/</span>
        <a href="shop.html?category=${product.category}&type=${encodeURIComponent(product.type)}">${UI.escapeHTML(product.type)}</a><span>/</span>
        <span aria-current="page">${UI.escapeHTML(product.name)}</span>
      </nav>

      <section class="product-experience">
        <div class="product-gallery" aria-label="Product images">
          ${galleryMarkup(state.galleryImages)}
        </div>

        <aside class="purchase-panel" aria-labelledby="product-title">
          <div class="purchase-panel__topline">
            <p class="product-status">${UI.escapeHTML(product.badge || 'PATELIS CLOTHING')}</p>
          </div>
          <h1 id="product-title">${UI.escapeHTML(product.name)}</h1>
          <p class="product-style">Style ${UI.escapeHTML(product.style)}</p>
          <div class="product-price"><strong data-total-price>${A.formatPrice(product.price)}</strong>${product.compareAt ? `<s>${A.formatPrice(product.compareAt)}</s>` : ''}</div>
          <p class="tax-note">Final delivery charges and taxes are confirmed at checkout.</p>

          <section class="purchase-group color-group" aria-labelledby="color-heading">
            <div class="purchase-group__heading"><h2 id="color-heading">SELECT COLOR</h2></div>
            <div class="color-swatches" role="radiogroup" aria-label="Color">
              ${(product.variants || [{color:product.color,hex:product.colorHex,image:product.image}]).map((variant,index) => `<button class="color-swatch ${variant.color===product.color?'is-selected':''}" type="button" data-product-variant="${variant.image}" data-variant-color="${UI.escapeHTML(variant.color)}" role="radio" aria-checked="${variant.color===product.color}" title="${UI.escapeHTML(variant.color)}" style="--swatch:${variant.hex}"><img src="${variant.image}" alt="" /><span>${UI.escapeHTML(variant.color)}</span></button>`).join('')}
            </div>
          </section>

          ${requiresSize ? `
            <fieldset class="purchase-group size-fieldset product-size-fieldset">
              <div class="purchase-group__heading"><legend>Select size</legend><button class="text-link-inline" type="button" data-size-guide>Size guide</button></div>
              <div class="size-grid">${product.sizes.map((size, index) => `<label class="${index === product.sizes.length - 1 && product.stock < 8 ? 'is-unavailable' : ''}"><input type="radio" name="product-size" value="${size}" ${index === product.sizes.length - 1 && product.stock < 8 ? 'disabled' : ''} /><span>${size}</span></label>`).join('')}</div>
              <p class="form-error" data-product-size-error role="alert" hidden>Please choose a size before adding this item to your bag.</p>
            </fieldset>` : ''}

          <div class="stock-row"><span class="stock-dot"></span><span>${product.stock < 6 ? 'Almost gone' : 'Ready to ship'}</span></div>

          <div class="purchase-actions">
            <div class="quantity-control" aria-label="Quantity">
              <button type="button" data-qty-minus aria-label="Decrease quantity">${UI.ICONS.minus}</button>
              <output data-quantity>1</output>
              <button type="button" data-qty-plus aria-label="Increase quantity">${UI.ICONS.plus}</button>
            </div>
            <button class="button button--black add-to-bag" type="button" data-add-product>Add to bag</button>
          </div>

          <button class="matching-link" type="button" data-scroll-matching>See similar stuff ${UI.ICONS.arrow}</button>

          <div class="service-rows">
            <button type="button" data-product-details><span>Product details</span>${UI.ICONS.plus}</button>
            <button type="button" data-shipping><span>Shipping & returns</span>${UI.ICONS.plus}</button>
            <button type="button" data-open-contact><span>Need help?</span>${UI.ICONS.plus}</button>
            <button type="button" data-boutique><span>Find a shop</span>${UI.ICONS.plus}</button>
          </div>
        </aside>
      </section>

      <section class="product-story">
        <div class="product-story__copy">
          <p class="eyebrow">PATELIS CLOTHING</p>
          <h2>Made to be worn</h2>
          <p>${UI.escapeHTML(product.description)}</p>
          <ul>${product.details.slice(0, 4).map((detail) => `<li>${UI.escapeHTML(detail)}</li>`).join('')}</ul>
        </div>
        <div class="product-story__image"><img src="${product.image2}" alt="Detail view of ${UI.escapeHTML(product.name)}" loading="lazy" decoding="async" /></div>
      </section>

      <section class="shop-look" id="shop-the-look" aria-labelledby="shop-look-title">
        <header class="section-heading"><div><p class="eyebrow">More from PATELIS</p><h2 id="shop-look-title">More from PATELIS</h2></div><a class="text-link" href="shop.html?category=${matching[0]?.category || 'joggers'}">See all ${UI.ICONS.arrow}</a></header>
        <div class="shop-look__rail">${matching.map((item) => UI.productCard(item)).join('')}</div>
      </section>

      <div class="mobile-purchase-bar" data-mobile-purchase-bar>
        <div><span>${UI.escapeHTML(product.name)}</span><strong data-mobile-total>${A.formatPrice(product.price)}</strong></div>
        <button class="button button--black" type="button" data-mobile-add>Add to bag</button>
      </div>
    `;

    wireProduct();
  };

  const galleryAlt = (index) => ['front view', 'back view', 'detail view', 'detail'][index] || `view ${index + 1}`;

  const updateQuantityPrice = () => {
    const total = A.formatPrice(product.price * state.quantity);
    document.querySelector('[data-total-price]')?.replaceChildren(document.createTextNode(total));
    document.querySelector('[data-mobile-total]')?.replaceChildren(document.createTextNode(total));
  };

  const addProduct = (trigger) => {
    if (requiresSize && !state.size) {
      const error = document.querySelector('[data-product-size-error]');
      error.hidden = false;
      document.querySelector('input[name="product-size"]')?.focus();
      UI.announce('Please choose a size before adding this item to your bag.');
      document.querySelector('.product-size-fieldset')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    trigger.disabled = true;
    const original = trigger.textContent;
    trigger.textContent = 'Adding...';
    setTimeout(() => {
      UI.addToCart(product.id, { size: state.size, quantity: state.quantity, color: state.activeColor, image: state.galleryImages[0] });
      trigger.disabled = false;
      trigger.textContent = original;
    }, 360);
  };

  const openProductDetails = (trigger) => {
    const content = `
      <div class="drawer-tabs" role="tablist"><button class="is-active" type="button" data-details-tab="details">Product details</button><button type="button" data-details-tab="care">Care</button></div>
      <div data-details-panel="details">
        <p class="drawer-lead">${UI.escapeHTML(product.description)}</p>
        <ul class="detail-list">${product.details.map((detail) => `<li>${UI.escapeHTML(detail)}</li>`).join('')}</ul>
        <dl class="product-specs"><div><dt>Material</dt><dd>${UI.escapeHTML(product.material)}</dd></div><div><dt>Fit</dt><dd>${UI.escapeHTML(product.fit)}</dd></div><div><dt>Color</dt><dd>${UI.escapeHTML(product.color)}</dd></div><div><dt>Item</dt><dd>${UI.escapeHTML(product.style)}</dd></div></dl>
      </div>
      <div data-details-panel="care" hidden>
        <p class="drawer-lead">Keep it clean. Keep it dry. Treat it nicely and it should be fine.</p>
        <ul class="detail-list"><li>Store away from direct light and humidity</li><li>Use a good cleaner</li><li>Keep metal bits away from perfume and lotion</li><li>Use the dust bag</li></ul>
      </div>`;
    const layer = UI.showDrawer({ title: 'About this piece', content, id: 'product-details-drawer' }, trigger);
    layer.querySelectorAll('[data-details-tab]').forEach((button) => button.addEventListener('click', () => {
      layer.querySelectorAll('[data-details-tab]').forEach((tab) => tab.classList.toggle('is-active', tab === button));
      layer.querySelectorAll('[data-details-panel]').forEach((panel) => { panel.hidden = panel.dataset.detailsPanel !== button.dataset.detailsTab; });
    }));
  };

  const openShipping = (trigger) => UI.showDrawer({
    title: 'Shipping & returns', id: 'shipping-drawer', content: `
      <div class="packaging-image"><img src="${window.PATELIS_MEDIA.image('shippingPackaging')}" alt="PATELIS CLOTHING packaging" /></div>
      <div class="service-copy"><p class="eyebrow">Packaging</p><h3>Just a nice package</h3><p>Orders are packed in a box with paper wrap. Nothing too fancy.</p></div>
      <div class="service-copy"><p class="eyebrow">Shipping</p><h3>We ship worldwide</h3><p>We ship worldwide. Tracking is sent when the order leaves us.</p></div>
      <div class="service-copy"><p class="eyebrow">Returns</p><h3>30-day returns</h3><p>Send unworn pieces back within 30 days with the tags still on.</p></div>`
  }, trigger);

  const openBoutique = (trigger) => {
    const content = `
      <div class="boutique-product"><img src="${product.image}" alt="${UI.escapeHTML(product.name)}" /><div><strong>${UI.escapeHTML(product.name)}</strong><span>${UI.escapeHTML(product.style)}</span><span>${UI.escapeHTML(product.color)}</span></div></div>
      <form class="boutique-form" data-boutique-form>
        ${requiresSize ? `<label><span>Size</span><select required><option value="">Select size</option>${product.sizes.map((size) => `<option>${size}</option>`).join('')}</select></label>` : ''}
        <label><span>Country</span><select><option>Ghana</option><option>Nigeria</option><option>United Kingdom</option><option>United States</option><option>France</option><option>Italy</option></select></label>
        <label><span>City or postcode</span><input required placeholder="Accra, London, 10001…" /></label>
        <button class="button button--outline button--full" type="button" data-find-location>${UI.ICONS.location} Use my location</button>
        <button class="button button--black button--full" type="submit">Search boutiques</button>
      </form>
      <div class="boutique-results" data-boutique-results hidden></div>`;
    const layer = UI.showDrawer({ title: 'Find in Boutique', content, id: 'boutique-drawer', extraClass: 'boutique-drawer' }, trigger);
    layer.querySelector('[data-find-location]').addEventListener('click', (event) => {
      event.currentTarget.textContent = 'Location request simulated';
      UI.toast('Browser location would be requested here.');
    });
    layer.querySelector('[data-boutique-form]').addEventListener('submit', (event) => {
      event.preventDefault();
      const results = layer.querySelector('[data-boutique-results]');
      results.hidden = false;
      results.innerHTML = `<p class="eyebrow">Closest place</p><article><h3>PATELIS CLOTHING</h3><p>Please contact PATELIS for current store and collection details.</p><span>Hours can change. Check before you go.</span><button class="button button--outline" type="button">Request appointment</button></article>`;
    });
  };

  const openSizeGuide = (trigger) => UI.showModal({
    title: 'Size Guide', id: 'size-guide-modal', content: `
      <p class="form-intro">Use this general body-measurement guide as a starting point. Measurements are in centimetres and may vary slightly by fit and style.</p>
      <div class="size-table-wrap"><table class="size-table"><thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th></tr></thead><tbody><tr><td>S</td><td>88-96</td><td>76-81</td><td>90-96</td></tr><tr><td>M</td><td>96-102</td><td>81-86</td><td>96-102</td></tr><tr><td>L</td><td>102-108</td><td>86-92</td><td>102-108</td></tr><tr><td>XL</td><td>108-116</td><td>92-100</td><td>108-116</td></tr><tr><td>XXL</td><td>116-124</td><td>100-108</td><td>116-124</td></tr></tbody></table></div>
      <p class="size-guide-note">Measure around the fullest part of your chest and hips and around your natural waist. If you are between sizes, choose the larger size for a more relaxed fit. This is a general guide, not a garment-specific measurement chart.</p>`
  }, trigger);

  const openGallery = (startIndex, trigger) => {
    let index = startIndex;
    const content = `
      <div class="media-viewer" data-media-viewer>
        <div class="media-viewer__stage"><img data-viewer-image src="${state.galleryImages[index]}" alt="${UI.escapeHTML(product.name)}, ${galleryAlt(index)}" /></div>
        <div class="media-viewer__controls">
          <button class="icon-button" type="button" data-viewer-prev aria-label="Previous image">PREV</button>
          <span><b data-viewer-index>${index + 1}</b> / ${state.galleryImages.length}</span>
          <button class="icon-button" type="button" data-viewer-next aria-label="Next image">NEXT</button>
        </div>
        <div class="media-viewer__thumbs">${state.galleryImages.map((image, thumbIndex) => `<button type="button" data-viewer-thumb="${thumbIndex}" class="${thumbIndex === index ? 'is-active' : ''}"><img src="${image}" alt="View ${thumbIndex + 1}" /></button>`).join('')}</div>
      </div>`;
    const layer = UI.showModal({ title: product.name, content, id: 'media-viewer-modal', extraClass: 'media-viewer-modal' }, trigger);
    const update = (next) => {
      index = (next + state.galleryImages.length) % state.galleryImages.length;
      const image = layer.querySelector('[data-viewer-image]');
      image.classList.add('is-changing');
      setTimeout(() => { image.src = state.galleryImages[index]; image.alt = `${product.name}, ${galleryAlt(index)}`; image.classList.remove('is-changing'); }, 120);
      layer.querySelector('[data-viewer-index]').textContent = index + 1;
      layer.querySelectorAll('[data-viewer-thumb]').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.viewerThumb) === index));
    };
    layer.querySelector('[data-viewer-prev]').addEventListener('click', () => update(index - 1));
    layer.querySelector('[data-viewer-next]').addEventListener('click', () => update(index + 1));
    layer.querySelectorAll('[data-viewer-thumb]').forEach((button) => button.addEventListener('click', () => update(Number(button.dataset.viewerThumb))));
    layer.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') update(index - 1);
      if (event.key === 'ArrowRight') update(index + 1);
    });
  };

  const wireProduct = () => {
    bindGallery();

    document.querySelectorAll('input[name="product-size"]').forEach((input) => input.addEventListener('change', () => {
      state.size = input.value;
      document.querySelector('[data-product-size-error]').hidden = true;
    }));

    document.querySelector('[data-qty-minus]').addEventListener('click', () => {
      state.quantity = Math.max(1, state.quantity - 1);
      document.querySelector('[data-quantity]').textContent = state.quantity;
      updateQuantityPrice();
    });
    document.querySelector('[data-qty-plus]').addEventListener('click', () => {
      state.quantity = Math.min(product.stock, state.quantity + 1);
      document.querySelector('[data-quantity]').textContent = state.quantity;
      updateQuantityPrice();
    });

    document.querySelector('[data-add-product]').addEventListener('click', (event) => addProduct(event.currentTarget));
    document.querySelector('[data-mobile-add]').addEventListener('click', (event) => addProduct(event.currentTarget));

    document.querySelector('[data-product-details]').addEventListener('click', (event) => openProductDetails(event.currentTarget));
    document.querySelector('[data-shipping]').addEventListener('click', (event) => openShipping(event.currentTarget));
    document.querySelector('[data-boutique]').addEventListener('click', (event) => openBoutique(event.currentTarget));
    document.querySelector('[data-size-guide]')?.addEventListener('click', (event) => openSizeGuide(event.currentTarget));
    document.querySelector('[data-scroll-matching]').addEventListener('click', () => document.querySelector('#shop-the-look').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));


  };

  document.addEventListener('click', (event) => {
    const swatch = event.target.closest('[data-product-variant]');
    if (!swatch) return;
    const source = swatch.dataset.productVariant;
    state.activeColor = swatch.dataset.variantColor;
    const back = source.replace(/-front\.jpeg$/i, '-back.jpeg');
    state.galleryImages = /-front\.jpeg$/i.test(source) && window.PATELIS_MEDIA?.hasImage(back) ? [source, back] : [source];
    state.galleryIndex = 0;
    const gallery = document.querySelector('.product-gallery');
    gallery.innerHTML = galleryMarkup(state.galleryImages);
    bindGallery();
    requestAnimationFrame(() => {
      const imageStage = document.querySelector('.product-gallery__stage');
      if (imageStage) imageStage.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
    });
    document.querySelectorAll('[data-product-variant]').forEach(item => {
      item.classList.toggle('is-selected', item === swatch);
      item.setAttribute('aria-checked', String(item === swatch));
    });
    const heading = document.querySelector('#color-heading');
    if (heading) heading.textContent = 'SELECT COLOR';
  });
  document.addEventListener('DOMContentLoaded', renderProduct);
})();
