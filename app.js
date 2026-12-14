'use strict';
/* Product content lives in one JSON block. No dependencies, trackers or remote fonts. */
(() => {
  const products = JSON.parse(document.getElementById('product-data').textContent);
  const $ = id => document.getElementById(id);
  const money = value => 'BDT ' + new Intl.NumberFormat('en-US').format(value);
  // Temporary proportional estimates, not verified retail decant pricing.
  const SIZES = [2, 5, 8, 10, 15, 30];
  const REFERENCE_ML = 100;
  const selectedSizes = products.map(() => 2);
  const priceFor = (index, ml) => Math.round(products[index].price * ml / REFERENCE_ML * 100) / 100;
  const unitPrice = index => priceFor(index, selectedSizes[index]);
  const two = value => String(value).padStart(2, '0');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const heart = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';
  products[0].image = $('heroImage').src;
  let active = 0;
  let orderIndex = 0;
  let checkoutMode = 'single';
  let cart = [];
  const CART_KEY = 'lamordecants-cart-v1';
  let detailIndex = 0;
  let saved = new Set();
  let filter = 'all';
  let category = 'all';
  const categoryNames = {all:'All categories', men:'Men', women:'Women', unisex:'Unisex'};
  let lastFocus = null;
  let toastTimer;
  let sending = false;
  const cards = [];
  const tabs = [];
  const orderDialog = $('orderDialog');
  const detailDialog = $('detailDialog');
  const cartDialog = $('cartDialog');
  const form = $('billingForm');
  const quantity = $('quantity');
  const submit = $('placeOrder');
  // Storage can be blocked in private browsing or sandboxed previews.
  try {
    const stored = JSON.parse(localStorage.getItem('scent-archive-saved-v1') || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => Number.isInteger(id) && id >= 0 && id < products.length));
  } catch { /* Saving still works in memory. */ }

  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(stored)) {
      const entries = new Map();
      stored.slice(0, 60).forEach(item => {
        if (!item || !Number.isInteger(item.index) || item.index < 0 || item.index >= products.length || !SIZES.includes(item.ml) || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99) return;
        const key = item.index + '-' + item.ml;
        const previous = entries.get(key);
        entries.set(key, {index:item.index, ml:item.ml, qty:Math.min(99, item.qty + (previous?.qty || 0))});
      });
      cart = [...entries.values()];
    }
  } catch { /* Cart still works in memory if browser storage is unavailable. */ }

  const cartTotal = () => cart.reduce((sum, item) => sum + priceFor(item.index, item.ml) * item.qty, 0);
  const cartUnits = () => cart.reduce((sum, item) => sum + item.qty, 0);
  const cartLines = () => cart.map((item, i) => {
    const p = products[item.index];
    return `${i + 1}. ${p.brand} — ${p.name} | ${item.ml} ml | Quantity: ${item.qty} | Estimated unit: ${money(priceFor(item.index, item.ml))} | Estimated line total: ${money(priceFor(item.index, item.ml) * item.qty)}`;
  });

  function persistCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* No customer data is stored. */ }
    renderCart();
  }

  function addToCart(index) {
    const ml = selectedSizes[index];
    const item = cart.find(entry => entry.index === index && entry.ml === ml);
    if (item?.qty >= 99) { notify('Maximum 99 units per size in your cart'); return; }
    if (item) item.qty++; else cart.push({index, ml, qty:1});
    persistCart();
    animate($('openCart'), 'bump');
    animate($('cartBar'), 'bump');
    const message = products[index].name + ' · ' + ml + ' ml added to your cart';
    if (detailDialog.open) detailDialog.close();
    notify(message);
  }

  function renderCart() {
    const units = cartUnits();
    const bar = $('cartBar');
    bar.hidden = !units;
    bar.textContent = `View cart · ${units} ${units === 1 ? 'item' : 'items'} · ${money(cartTotal())}`;
    $('cartCount').textContent = units;
    $('openCart').setAttribute('aria-label', `Open cart, ${units} ${units === 1 ? 'item' : 'items'}`);
    $('cartEmpty').hidden = cart.length > 0;
    $('cartContents').hidden = cart.length === 0;
    $('cartSubtotal').textContent = money(cartTotal());
    $('cartItems').replaceChildren();
    cart.forEach((item, index) => {
      const p = products[item.index];
      const row = document.createElement('article');
      row.className = 'cart-item';
      row.innerHTML = '<img width="62" height="72" alt=""><div class="cart-item-copy"><h3></h3><p class="cart-item-meta"></p><div class="cart-item-tools"><div class="quantity"><button type="button" data-step="-1">−</button><span class="cart-line-quantity"></span><button type="button" data-step="1">+</button></div><button class="cart-remove" type="button">Remove</button></div></div><strong class="cart-line-total"></strong>';
      row.querySelector('img').src = p.image;
      row.querySelector('h3').textContent = p.brand + ' — ' + p.name;
      row.querySelector('.cart-item-meta').textContent = item.ml + ' ml · ' + money(priceFor(item.index, item.ml)) + ' each (est.)';
      row.querySelector('.cart-line-quantity').textContent = item.qty;
      row.querySelector('.cart-line-total').textContent = money(priceFor(item.index, item.ml) * item.qty);
      row.querySelectorAll('[data-step]').forEach(button => {
        const step = Number(button.dataset.step);
        button.setAttribute('aria-label', (step > 0 ? 'Increase' : 'Decrease') + ' quantity of ' + p.name + ' ' + item.ml + ' ml');
        button.disabled = step < 0 ? item.qty <= 1 : item.qty >= 99;
        button.addEventListener('click', () => {
          item.qty = Math.max(1, Math.min(99, item.qty + step));
          persistCart();
          const nextRow = $('cartItems').children[index];
          const next = nextRow?.querySelector(`[data-step="${step}"]`);
          (next?.disabled ? nextRow.querySelector('.cart-remove') : next)?.focus({preventScroll:true});
          $('cartAnnouncement').textContent = 'Quantity updated. Estimated cart subtotal ' + money(cartTotal());
        });
      });
      const remove = row.querySelector('.cart-remove');
      remove.setAttribute('aria-label', 'Remove ' + p.name + ' ' + item.ml + ' ml from cart');
      remove.addEventListener('click', () => {
        cart.splice(index, 1); persistCart();
        const next = $('cartItems').children[Math.min(index, cart.length - 1)]?.querySelector('.cart-remove');
        (next || $('continueShopping')).focus({preventScroll:true});
        $('cartAnnouncement').textContent = p.name + ' removed. Estimated cart subtotal ' + money(cartTotal());
      });
      $('cartItems').append(row);
    });
  }

  function openCart() { renderCart(); openDialog(cartDialog); }

  function openCartCheckout() {
    if (!cart.length) return;
    checkoutMode = 'cart';
    configureCheckout();
    updateOrder();
    $('orderStatus').textContent = '';
    openDialog(orderDialog);
  }

  function configureCheckout() {
    if (!sending) { submit.disabled = false; submit.innerHTML = 'PLACE ORDER <span aria-hidden="true">↗</span>'; }
    const isCart = checkoutMode === 'cart';
    $('singleOrderSummary').hidden = isCart;
    $('orderSizes').closest('.size-selector').hidden = isCart;
    quantity.disabled = isCart;
    $('cartItemsField').disabled = !isCart;
    $('cartUnitsField').disabled = !isCart;
    $('cartCheckoutSummary').hidden = !isCart;
    if (isCart) {
      const heading = document.createElement('strong');
      heading.textContent = `Your cart · ${cartUnits()} units across ${cart.length} selections`;
      const list = document.createElement('ul');
      cartLines().forEach(line => { const li = document.createElement('li'); li.textContent = line; list.append(li); });
      $('cartCheckoutSummary').replaceChildren(heading, list);
    }
  }

  function notify(message) {
    clearTimeout(toastTimer);
    $('toast').textContent = message;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
  }

  function updateSavedUI() {
    $('savedCount').textContent = saved.size;
    $('savedLink').setAttribute('aria-label', `View saved fragrances, ${saved.size} saved`);
    $('heroSave').setAttribute('aria-pressed', String(saved.has(active)));
    $('heroSave').setAttribute('aria-label', `${saved.has(active) ? 'Unsave' : 'Save'} ${products[active].name}`);
    cards.forEach((card, i) => {
      const button = card.querySelector('.card-save');
      button.setAttribute('aria-pressed', String(saved.has(i)));
      button.setAttribute('aria-label', `${saved.has(i) ? 'Unsave' : 'Save'} ${products[i].name}`);
    });
    $('savedFilterCount').textContent = saved.size;
  }

  function toggleSave(index) {
    const wasSaved = saved.has(index);
    if (wasSaved) saved.delete(index); else saved.add(index);
    try { localStorage.setItem('scent-archive-saved-v1', JSON.stringify([...saved])); } catch { /* Not essential. */ }
    updateSavedUI();
    applyFilters();
    notify(wasSaved ? 'Removed from your saved scents' : 'Added to your saved scents');
  }

  function animate(element, className) {
    if (reducedMotion.matches) return;
    element.classList.remove(className);
    // Restart the CSS animation, including during rapid keyboard navigation.
    void element.offsetWidth;
    element.classList.add(className);
  }

  function renderNotes(target, notes) {
    target.replaceChildren(...notes.split('·').map(note => {
      const li = document.createElement('li');
      li.textContent = note.trim();
      return li;
    }));
  }

  function showProduct(index, announce = true) {
    active = (index + products.length) % products.length;
    const p = products[active];
    document.documentElement.style.setProperty('--accent', p.accent);
    $('heroBrand').textContent = p.brand;
    $('heroTitle').textContent = p.name;
    $('heroTagline').textContent = p.tagline;
    $('heroDescription').textContent = p.description;
    mountSizes($('heroSizes'), active);
    refreshPrices();
    renderNotes($('heroNotes'), p.notes);
    $('heroImage').src = p.image;
    $('heroImage').alt = `${p.brand} ${p.name} fragrance`;
    $('photoNumber').textContent = two(active + 1);
    $('current').textContent = two(active + 1);
    $('captionName').textContent = p.brand + ' / ' + p.name;
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', String(i === active)));
    const rail = $('scentTabs');
    const target = tabs[active];
    rail.scrollTo({left: target.offsetLeft - rail.offsetLeft - rail.clientWidth / 2 + target.clientWidth / 2, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    updateSavedUI();
    animate($('heroCopy'), 'entering');
    animate($('heroImage'), 'entering');
    if (announce) $('carouselAnnouncement').textContent = `${active + 1} of ${products.length}: ${p.brand} ${p.name}, ${selectedSizes[active]} ml, estimated ${money(unitPrice(active))}`;
  }

  function openDialog(dialog) {
    if (!document.activeElement?.closest('dialog')) lastFocus = document.activeElement;
    if (detailDialog.open) detailDialog.close();
    if (orderDialog.open) orderDialog.close();
    if (cartDialog.open) cartDialog.close();
    $('toast').hidden = true;
    dialog.showModal();
  }

  function openDetails(index) {
    detailIndex = index;
    const p = products[index];
    $('detailBrand').textContent = p.brand;
    $('detailTitle').textContent = p.name;
    $('detailImage').src = p.image;
    $('detailImage').alt = `${p.brand} ${p.name} fragrance`;
    $('detailDescription').textContent = p.description;
    mountSizes($('detailSizes'), index);
    refreshPrices();
    renderNotes($('detailNotes'), p.notes);
    openDialog(detailDialog);
  }

  function mountSizes(container, index) {
    container.dataset.productIndex = index;
    if (!container.children.length) {
      SIZES.forEach(ml => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'size-option';
        button.dataset.ml = ml;
        button.textContent = String(ml).padStart(2, '0') + 'ml';
        button.setAttribute('aria-label', ml + ' millilitres');
        button.addEventListener('click', () => {
          const selectedIndex = Number(container.dataset.productIndex);
          selectedSizes[selectedIndex] = ml;
          refreshPrices();
        });
        container.append(button);
      });
    }
    [...container.children].forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.ml) === selectedSizes[index])));
  }

  function refreshPrices() {
    document.querySelectorAll('.size-options[data-product-index]').forEach(container => {
      const index = Number(container.dataset.productIndex);
      [...container.children].forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.ml) === selectedSizes[index])));
    });
    cards.forEach((card, i) => { card.querySelector('.card-price').textContent = money(unitPrice(i)); });
    $('heroPrice').textContent = money(unitPrice(active));
    $('heroSizeLabel').textContent = 'Estimated · ' + selectedSizes[active] + ' ml';
    $('detailPrice').textContent = money(unitPrice(detailIndex)) + ' · ' + selectedSizes[detailIndex] + ' ml (estimated)';
    updateOrder();
  }

  function updateOrder() {
    if (checkoutMode === 'cart') {
      $('orderSubtotal').textContent = money(cartTotal());
      $('orderProductField').value = 'Cart order — ' + cart.length + ' selections';
      $('orderUnitField').value = 'See individual cart items (estimated)';
      $('orderSizeField').value = 'See individual cart items';
      $('cartItemsField').value = cartLines().join('\n');
      $('cartUnitsField').value = cartUnits();
      $('orderSubtotalField').value = money(cartTotal());
      $('orderSubject').value = 'New cart order — lamordecants — ' + cartUnits() + ' units';
      return;
    }
    const p = products[orderIndex];
    const count = Number(quantity.value);
    const valid = Number.isInteger(count) && count >= 1 && count <= 99;
    $('orderSubtotal').textContent = valid ? money(unitPrice(orderIndex) * count) : '—';
    $('orderProductField').value = p.brand + ' — ' + p.name;
    $('orderUnitField').value = money(unitPrice(orderIndex)) + ' (estimated)';
    $('orderSizeField').value = selectedSizes[orderIndex] + ' ml';
    $('orderUnit').textContent = selectedSizes[orderIndex] + ' ml · ' + money(unitPrice(orderIndex)) + ' each (estimated)';
    $('orderSubtotalField').value = valid ? money(unitPrice(orderIndex) * count) : '';
    $('orderSubject').value = 'New fragrance order — ' + p.brand + ' ' + p.name + ' — ' + selectedSizes[orderIndex] + ' ml';
    $('quantityMinus').disabled = !valid || count <= 1;
    $('quantityPlus').disabled = !valid || count >= 99;
  }

  function openOrder(index) {
    checkoutMode = 'single';
    configureCheckout();
    orderIndex = index;
    const p = products[index];
    $('orderProduct').textContent = p.brand + ' — ' + p.name;
    mountSizes($('orderSizes'), index);
    $('orderImage').src = p.image;
    $('orderImage').alt = '';
    quantity.value = '1';
    $('orderStatus').textContent = '';
    updateOrder();
    openDialog(orderDialog);
  }

  function applyFilters() {
    const term = $('search').value.trim().toLocaleLowerCase();
    let count = 0;
    cards.forEach((card, i) => {
      const p = products[i];
      const matches = `${p.brand} ${p.name} ${p.notes} ${p.description}`.toLocaleLowerCase().includes(term);
      const visible = matches && (filter === 'all' || saved.has(i)) && (category === 'all' || p.category === category);
      card.hidden = !visible;
      if (visible) count++;
    });
    $('resultCount').textContent = `${count} ${count === 1 ? 'fragrance' : 'fragrances'}${category !== 'all' ? ' · ' + categoryNames[category] : ''}${filter === 'saved' ? ' in your saved edit' : ' in the collection'}`;
    $('emptyState').hidden = count > 0;
    $('emptyTitle').textContent = filter === 'saved' && saved.size === 0 ? 'Your edit starts here.' : 'No scents found.';
    $('emptyDescription').textContent = filter === 'saved' && saved.size === 0 ? 'Tap the heart on a fragrance to save it for later.' : 'Try a different name, brand or scent note.';
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    document.querySelectorAll('[data-category-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.categoryFilter === category)));
  }

  function chooseFilter(value) {
    filter = value;
    if (value === 'all') category = 'all';
    applyFilters();
  }

  // Render once; subsequent filtering and saves update existing elements only.
  products.forEach((p, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'scent-tab';
    tab.setAttribute('aria-label', `Show ${p.brand} ${p.name}`);
    tab.setAttribute('aria-controls', 'featuredScent');
    tab.setAttribute('aria-current', String(i === active));
    const thumb = document.createElement('img');
    thumb.src = p.image; thumb.alt = ''; thumb.width = 44; thumb.height = 49;
    thumb.decoding = 'async';
    tab.append(thumb);
    tab.addEventListener('click', () => showProduct(i));
    $('scentTabs').append(tab);
    tabs.push(tab);

    const card = document.createElement('article');
    card.className = 'product-card';
    // The markup is constant. Product content is assigned through textContent.
    card.innerHTML = `<button class="card-image-button" type="button"><img loading="lazy" decoding="async" width="400" height="448" alt=""></button><button class="card-save" type="button" aria-pressed="false">${heart}</button><p class="card-brand"></p><h3 class="card-title"><button type="button"></button></h3><div class="size-options card-sizes" role="group"></div><div class="card-bottom"><span><span class="card-price-label">EST. PRICE</span><span class="card-price"></span></span><button class="card-order" type="button">ADD +</button></div>`;
    const imageButton = card.querySelector('.card-image-button');
    imageButton.setAttribute('aria-label', 'Discover ' + p.brand + ' ' + p.name);
    card.querySelector('img').src = p.image;
    card.querySelector('img').alt = p.brand + ' ' + p.name;
    card.querySelector('.card-brand').textContent = p.brand;
    card.querySelector('.card-title button').textContent = p.name;
    card.querySelector('.card-price').textContent = money(unitPrice(i));
    card.querySelector('.card-sizes').setAttribute('aria-label', 'Decant size for ' + p.brand + ' ' + p.name);
    mountSizes(card.querySelector('.card-sizes'), i);
    imageButton.addEventListener('click', () => openDetails(i));
    card.querySelector('.card-title button').addEventListener('click', () => openDetails(i));
    card.querySelector('.card-save').addEventListener('click', () => toggleSave(i));
    const order = card.querySelector('.card-order');
    order.setAttribute('aria-label', 'Add to cart ' + p.brand + ' ' + p.name);
    order.addEventListener('click', () => addToCart(i));
    $('productGrid').append(card);
    cards.push(card);
  });

  $('heroSave').innerHTML = heart;
  $('heroSave').addEventListener('click', () => toggleSave(active));
  $('previous').addEventListener('click', () => showProduct(active - 1));
  $('next').addEventListener('click', () => showProduct(active + 1));
  $('heroDiscover').addEventListener('click', () => openDetails(active));
  $('heroOrder').addEventListener('click', () => addToCart(active));
  $('detailOrder').addEventListener('click', () => addToCart(detailIndex));
  $('detailBuyNow').addEventListener('click', () => openOrder(detailIndex));
  $('openCart').addEventListener('click', openCart);
  $('continueShopping').addEventListener('click', () => cartDialog.close());
  $('checkoutCart').addEventListener('click', openCartCheckout);
  $('detailView').addEventListener('click', () => {
    lastFocus = $('heroDiscover');
    detailDialog.close(); showProduct(detailIndex);
    $('featuredScent').scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    $('heroDiscover').focus({preventScroll:true});
  });
  const categoryFeatures = [
    {name:'men', image:'categoryMenImage', count:'categoryMenCount', featured:1},
    {name:'women', image:'categoryWomenImage', count:'categoryWomenCount', featured:0},
    {name:'unisex', image:'categoryUnisexImage', count:'categoryUnisexCount', featured:6}
  ];
  categoryFeatures.forEach(item => {
    $(item.image).src = products[item.featured].image;
    const count = products.filter(product => product.category === item.name).length;
    $(item.count).textContent = count + ' fragrances';
  });
  function browseCategory(value) {
    category = value;
    filter = 'all';
    $('search').value = '';
    applyFilters();
  }
  document.querySelectorAll('[data-shop-category]').forEach(link => {
    link.addEventListener('click', () => browseCategory(link.dataset.shopCategory));
  });
  document.querySelectorAll('[data-category-filter]').forEach(button => {
    button.addEventListener('click', () => { category = button.dataset.categoryFilter; applyFilters(); });
  });
  $('viewAllCategories').addEventListener('click', () => browseCategory('all'));
  $('search').addEventListener('input', applyFilters);
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => chooseFilter(button.dataset.filter)));
  $('savedLink').addEventListener('click', () => { chooseFilter('saved'); });
  $('collectionLink').addEventListener('click', () => { $('search').value = ''; chooseFilter('all'); });
  $('resetFilters').addEventListener('click', () => { $('search').value = ''; chooseFilter('all'); $('search').focus(); });
  quantity.addEventListener('input', updateOrder);
  $('quantityMinus').addEventListener('click', () => { quantity.stepDown(); updateOrder(); });
  $('quantityPlus').addEventListener('click', () => { quantity.stepUp(); updateOrder(); });

  for (const dialog of [detailDialog, orderDialog, cartDialog]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const focusable = [...dialog.querySelectorAll('button:not([disabled]),input:not([type="hidden"]):not([tabindex="-1"]),textarea,a[href],select')].filter(el => el.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    let backdropPointerDown = false;
    dialog.addEventListener('pointerdown', event => { backdropPointerDown = event.target === dialog; });
    dialog.addEventListener('click', event => {
      // Padding is inside .dialog-inner; only a genuine outside click dismisses.
      if (event.target === dialog && backdropPointerDown) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]') && lastFocus?.isConnected && lastFocus.getClientRects().length > 0 && !lastFocus.closest('[hidden]')) lastFocus.focus({preventScroll:true});
    });
  }
  // Arrow keys operate only inside the carousel, never in forms or dialogs.
  $('featuredScent').addEventListener('keydown', event => {
    if (event.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); showProduct(active + (event.key === 'ArrowRight' ? 1 : -1));
      if (event.target.closest('.scent-tabs')) tabs[active].focus({preventScroll:true});
    }
    if (event.key === 'Home' && event.target.closest('.scent-tabs')) { event.preventDefault(); showProduct(0); tabs[0].focus(); }
    if (event.key === 'End' && event.target.closest('.scent-tabs')) { event.preventDefault(); showProduct(products.length - 1); tabs.at(-1).focus(); }
  });
  let touchStart = null;
  $('imageFrame').addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { touchStart = null; return; }
    const t = event.touches[0]; touchStart = {x:t.clientX, y:t.clientY};
  }, {passive:true});
  $('imageFrame').addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) showProduct(active + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, {passive:true});
  $('imageFrame').addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});

  // User-initiated WhatsApp backup: opens a draft, never sends automatically.
  $('whatsappOrder').addEventListener('click', event => {
    if (checkoutMode === 'cart' && !cart.length) { event.preventDefault(); $('orderStatus').textContent = 'Your cart is empty. Add a fragrance before checking out.'; return; }
    if (!form.reportValidity()) { event.preventDefault(); return; }
    if (!navigator.onLine) {
      event.preventDefault();
      $('orderStatus').textContent = 'You appear to be offline. Reconnect before opening WhatsApp. No order has been sent.';
      return;
    }
    updateOrder();
    const p = products[orderIndex];
    const data = new FormData(form);
    const value = name => String(data.get(name) || '').trim();
    const count = Number(quantity.value);
    const lines = [
      'Hello lamordecants! I would like to request an order.', '',
      ...(checkoutMode === 'cart' ? [
        'CART ORDER', ...cartLines(),
        'Total units: ' + cartUnits(),
        'Estimated product subtotal: ' + money(cartTotal()), ''
      ] : [
        'Fragrance: ' + p.brand + ' — ' + p.name,
        'Decant size: ' + selectedSizes[orderIndex] + ' ml',
        'Quantity: ' + count,
        'Estimated unit price: ' + money(unitPrice(orderIndex)),
        'Estimated product subtotal: ' + money(unitPrice(orderIndex) * count), ''
      ]),
      'Name: ' + value('name'),
      'Phone: ' + value('phone'),
      ...(value('email') ? ['Email: ' + value('email')] : []),
      'Billing / delivery address: ' + value('address'),
      'City: ' + value('city'),
      'Country: ' + value('country'),
      ...(value('postal') ? ['Postal code: ' + value('postal')] : []),
      ...(value('notes') ? ['Order notes: ' + value('notes')] : []), '',
      'Prices are temporary proportional estimates using an assumed 100 ml reference; reference bottle sizes are unverified.',
      'Please confirm actual decant prices, availability, delivery charges, final total and payment instructions.',
      'No payment has been collected. Please check for a duplicate if this enquiry was already submitted through the website.'
    ];
    // Only send these details to WhatsApp after this explicit button click.
    event.currentTarget.href = 'https://wa.me/8801743599248?text=' + encodeURIComponent(lines.join('\n'));
    $('orderStatus').textContent = 'A WhatsApp message is prepared. Review it and tap Send in WhatsApp. This page has not sent or confirmed an order.';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    if (checkoutMode === 'cart' && !cart.length) { $('orderStatus').textContent = 'Your cart is empty. Add a fragrance before checking out.'; return; }
    if (!form.reportValidity()) return;
    if (!/^https?:$/.test(location.protocol)) {
      $('orderStatus').textContent = 'Direct orders require the live website. Upload index.html to your web host and open its HTTPS address first. No order has been sent.';
      return;
    }
    if (!navigator.onLine) {
      $('orderStatus').textContent = 'You appear to be offline. Reconnect and try again. No order has been sent.'; return;
    }
    updateOrder();
    const reference = 'LD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2,6).toUpperCase();
    $('orderReference').value = reference;
    sending = true;
    submit.disabled = true;
    submit.textContent = 'SENDING…';
    $('orderStatus').textContent = 'Sending your order…';
    const wasCart = checkoutMode === 'cart';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))), headers: {'Content-Type': 'application/json', Accept: 'application/json'}, signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error(result.message || 'Rejected');
      if (wasCart) { cart.length = 0; persistCart(); }
      $('orderStatus').textContent = 'Order request sent. Reference: ' + reference + '. The store will contact you to confirm.';
      submit.textContent = 'SENT ✓';
    } catch {
      $('orderStatus').textContent = 'We could not confirm your order was sent (reference ' + reference + '). Please use the WhatsApp button and mention this reference.';
      submit.disabled = false;
      submit.innerHTML = 'PLACE ORDER <span aria-hidden="true">↗</span>';
    } finally {
      clearTimeout(timer);
      sending = false;
    }
  });
  window.addEventListener('pageshow', () => {
    sending = false; submit.disabled = false;
    submit.innerHTML = 'PLACE ORDER <span aria-hidden="true">↗</span>';
    $('orderStatus').textContent = '';
  });

  $('sort').addEventListener('change', event => {
    const mode = event.target.value;
    const compare = {
      0: (a, b) => a - b,
      1: (a, b) => products[a].price - products[b].price,
      2: (a, b) => products[b].price - products[a].price,
      3: (a, b) => products[a].name.localeCompare(products[b].name)
    }[mode];
    $('productGrid').append(...products.map((_, i) => i).sort(compare).map(i => cards[i]));
  });
  $('cartBar').addEventListener('click', openCart);
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('shown');
      observer.unobserve(entry.target);
    }), {rootMargin: '0px 0px -8% 0px'});
    document.querySelectorAll('.product-card,.category-card,.process-item').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  }

  renderCart();
  updateSavedUI();
  applyFilters();
  showProduct(0, false);
  updateOrder();
})();
