/**
 * NovaCart — Core JavaScript
 * Handles: cart state, wishlist, flash-deal timer, toast notifications,
 *           product interactions, newsletter, search, and header sync.
 * State is persisted in localStorage so all pages share the same data.
 */

'use strict';

/* ===================================================================
   CONSTANTS & PRODUCT CATALOGUE
   =================================================================== */

const PROMO_CODES = {
  NOVA10:  { type: 'percent', value: 10 },
  NOVA20:  { type: 'percent', value: 20 },
  SAVE15:  { type: 'fixed',   value: 15 },
  FREESHIP:{ type: 'shipping', value: 0  },
};

const PRODUCTS = {
  'wireless-over-ear-headphones': { id: 'wireless-over-ear-headphones', name: 'Wireless Over-Ear Headphones', price: 71.49, oldPrice: 129.99, image: 'images/headphones.svg' },
  'smart-fitness-watch':          { id: 'smart-fitness-watch',          name: 'Smart Fitness Watch',          price: 62.30, oldPrice: 89.00,  image: 'images/fitness-watch.svg' },
  'portable-bluetooth-speaker':   { id: 'portable-bluetooth-speaker',   name: 'Portable Bluetooth Speaker',   price: 44.99, oldPrice: 59.99,  image: 'images/speaker.svg' },
  '4k-ultra-hd-action-camera':    { id: '4k-ultra-hd-action-camera',    name: '4K Ultra HD Action Camera',    price: 74.50, oldPrice: 149.00, image: 'images/action-camera.svg' },
  'ergonomic-mesh-office-chair':  { id: 'ergonomic-mesh-office-chair',  name: 'Ergonomic Mesh Office Chair',  price: 175.20, oldPrice: 219.00, image: 'images/office-chair.svg' },
  'stainless-steel-air-fryer-6l': { id: 'stainless-steel-air-fryer-6l', name: 'Stainless Steel Air Fryer 6L', price: 64.99, oldPrice: 99.99,  image: 'images/air-fryer.svg' },
  'mechanical-gaming-keyboard':   { id: 'mechanical-gaming-keyboard',   name: 'Mechanical Gaming Keyboard',   price: 67.15, oldPrice: 79.00,  image: 'images/keyboard.svg' },
  'slim-leather-wallet':          { id: 'slim-leather-wallet',          name: 'Slim Leather Wallet',          price: 27.00, oldPrice: 45.00,  image: 'images/wallet.svg' },
  'ceramic-cookware-set':         { id: 'ceramic-cookware-set',         name: 'Ceramic Cookware Set (10-pc)', price: 100.08, oldPrice: 139.00, image: 'images/cookware.svg' },
  'running-shoes-cloud-series':   { id: 'running-shoes-cloud-series',   name: 'Running Shoes Cloud Series',   price: 60.29, oldPrice: 89.99,  image: 'images/running-shoes.svg' },
  'aroma-diffuser-humidifier':    { id: 'aroma-diffuser-humidifier',    name: 'Aroma Diffuser and Humidifier', price: 27.29, oldPrice: 34.99, image: 'images/diffuser.svg' },
  'compact-drone-hd-camera':      { id: 'compact-drone-hd-camera',      name: 'Compact Drone with HD Camera', price: 103.48, oldPrice: 199.00, image: 'images/drone.svg' },
  'minimalist-backpack':          { id: 'minimalist-backpack',          name: 'Minimalist Backpack',          price: 54.00, oldPrice: 54.00,  image: 'images/backpack.svg' },
  'noise-isolating-earbuds':      { id: 'noise-isolating-earbuds',      name: 'Noise-Isolating Earbuds',      price: 38.50, oldPrice: 38.50,  image: 'images/earbuds.svg' },
  'skincare-gift-set':            { id: 'skincare-gift-set',            name: 'Skincare Gift Set',            price: 46.90, oldPrice: 46.90,  image: 'images/skincare.svg' },
  'smart-led-desk-lamp':          { id: 'smart-led-desk-lamp',          name: 'Smart LED Desk Lamp',          price: 29.99, oldPrice: 29.99,  image: 'images/desk-lamp.svg' },
  'insulated-steel-bottle':       { id: 'insulated-steel-bottle',       name: 'Insulated Steel Bottle',       price: 21.00, oldPrice: 21.00,  image: 'images/bottle.svg' },
  'compact-espresso-maker':       { id: 'compact-espresso-maker',       name: 'Compact Espresso Maker',       price: 118.00, oldPrice: 118.00, image: 'images/coffee-set.svg' },
};


/* ===================================================================
   STORAGE HELPERS
   =================================================================== */

function getCart() {
  try {
    var stored = localStorage.getItem('nc_cart');
    if (stored === null) {
      var defaults = [
        Object.assign({}, PRODUCTS['wireless-over-ear-headphones'], { qty: 1 }),
        Object.assign({}, PRODUCTS['smart-fitness-watch'], { qty: 1 }),
        Object.assign({}, PRODUCTS['ergonomic-mesh-office-chair'], { qty: 1 })
      ];
      localStorage.setItem('nc_cart', JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(stored || '[]');
  }
  catch (e) { return []; }
}

function saveCart(cart) {
  localStorage.setItem('nc_cart', JSON.stringify(cart));
  syncCartBadge();
}

function getWishlist() {
  try {
    var stored = localStorage.getItem('nc_wishlist');
    if (stored === null) {
      var defaults = ['noise-isolating-earbuds', 'minimalist-backpack', 'smart-led-desk-lamp', 'compact-espresso-maker'];
      localStorage.setItem('nc_wishlist', JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(stored || '[]');
  }
  catch (e) { return []; }
}

function saveWishlist(wl) {
  localStorage.setItem('nc_wishlist', JSON.stringify(wl));
}

function getAppliedPromo() {
  try { return JSON.parse(localStorage.getItem('nc_promo') || 'null'); }
  catch (e) { return null; }
}

function saveAppliedPromo(promo) {
  if (promo) localStorage.setItem('nc_promo', JSON.stringify(promo));
  else localStorage.removeItem('nc_promo');
}


/* ===================================================================
   CART LOGIC
   =================================================================== */

function addToCart(productId, qty) {
  qty = qty || 1;
  var product = PRODUCTS[productId];
  if (!product) return null;
  var cart = getCart();
  var existing = cart.find(function(i) { return i.id === productId; });
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push(Object.assign({}, product, { qty: qty }));
  }
  saveCart(cart);
  return product;
}

function removeFromCart(productId) {
  var cart = getCart().filter(function(i) { return i.id !== productId; });
  saveCart(cart);
}

function updateCartQty(productId, delta) {
  var cart = getCart();
  var item = cart.find(function(i) { return i.id === productId; });
  if (!item) return 0;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
  return item.qty;
}

function cartTotal(cart) {
  return cart.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0);
}

function cartOriginalTotal(cart) {
  return cart.reduce(function(sum, i) { return sum + i.oldPrice * i.qty; }, 0);
}

function syncCartBadge() {
  var cart = getCart();
  var total = cart.reduce(function(s, i) { return s + i.qty; }, 0);
  document.querySelectorAll('.cart-count').forEach(function(el) {
    el.textContent = total;
    el.style.display = total > 0 ? 'inline-flex' : 'none';
  });
}


/* ===================================================================
   WISHLIST LOGIC
   =================================================================== */

function toggleWishlist(productId) {
  var wl = getWishlist();
  var idx = wl.indexOf(productId);
  if (idx === -1) {
    wl.push(productId);
    saveWishlist(wl);
    return true;
  } else {
    wl.splice(idx, 1);
    saveWishlist(wl);
    return false;
  }
}

function isInWishlist(productId) {
  return getWishlist().includes(productId);
}


/* ===================================================================
   TOAST NOTIFICATIONS
   =================================================================== */

var toastContainer = null;

function ensureToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'nc-toast-container';
    toastContainer.setAttribute('aria-live', 'polite');
    Object.assign(toastContainer.style, {
      position: 'fixed', bottom: '24px', right: '24px',
      display: 'flex', flexDirection: 'column', gap: '12px',
      zIndex: '9999', pointerEvents: 'none',
    });
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

function showToast(message, type, duration) {
  type = type || 'success';
  duration = duration || 3000;
  var container = ensureToastContainer();
  var toast = document.createElement('div');
  var colors = {
    success: { bg: '#10b981', icon: '\u2713' },
    error:   { bg: '#ef4444', icon: '\u2715' },
    info:    { bg: '#6366f1', icon: '\u2139' },
    warning: { bg: '#f59e0b', icon: '\u26a0' },
  };
  var c = colors[type] || colors.info;
  Object.assign(toast.style, {
    background: c.bg, color: '#fff', padding: '12px 20px',
    borderRadius: '12px', fontSize: '14px', fontWeight: '600',
    fontFamily: 'Inter, sans-serif', boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
    pointerEvents: 'auto', opacity: '0', transform: 'translateX(40px)',
    transition: 'opacity 0.3s ease, transform 0.3s ease',
    maxWidth: '320px', lineHeight: '1.4',
  });
  toast.textContent = c.icon + '  ' + message;
  container.appendChild(toast);
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });
  });
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    setTimeout(function() { toast.remove(); }, 300);
  }, duration);
}


/* ===================================================================
   FLASH DEAL COUNTDOWN TIMER
   =================================================================== */

function startFlashDealTimer() {
  var timerEl = document.querySelector('.deal-timer');
  if (!timerEl) return;
  var endTime = parseInt(localStorage.getItem('nc_deal_end') || '0', 10);
  var now = Date.now();
  if (!endTime || endTime <= now) {
    endTime = now + 8 * 60 * 60 * 1000;
    localStorage.setItem('nc_deal_end', endTime);
  }
  function tick() {
    var remaining = Math.max(0, endTime - Date.now());
    var h = Math.floor(remaining / 3600000);
    var m = Math.floor((remaining % 3600000) / 60000);
    var s = Math.floor((remaining % 60000) / 1000);
    timerEl.textContent = 'Ends in ' +
      String(h).padStart(2,'0') + ':' +
      String(m).padStart(2,'0') + ':' +
      String(s).padStart(2,'0');
    if (remaining <= 0) {
      timerEl.textContent = 'Deal ended';
      localStorage.removeItem('nc_deal_end');
    } else {
      setTimeout(tick, 1000);
    }
  }
  tick();
}


/* ===================================================================
   SLUG HELPER
   =================================================================== */

function titleToSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function getProductIdFromCard(card) {
  if (card.dataset.productId) return card.dataset.productId;
  var titleEl = card.querySelector('.product-title, .trending-title, .cart-item-title');
  if (titleEl) return titleToSlug(titleEl.textContent.trim());
  return null;
}


/* ===================================================================
   INDEX PAGE — Product cards and Wishlist buttons
   =================================================================== */

function initProductCards() {
  document.querySelectorAll('.product-card').forEach(function(card) {
    var btn = card.querySelector('.btn-add-cart');
    if (!btn) return;
    var productId = getProductIdFromCard(card);
    btn.addEventListener('click', function() {
      var added = addToCart(productId);
      var name = added ? added.name : (card.querySelector('.product-title') ? card.querySelector('.product-title').textContent.trim() : 'Product');
      showToast(name + ' added to cart!', 'success');
      btn.textContent = '\u2713 Added!';
      btn.style.background = '#10b981';
      setTimeout(function() {
        btn.textContent = 'Add to Cart';
        btn.style.background = '';
      }, 1800);
    });
  });

  document.querySelectorAll('.trending-card').forEach(function(card) {
    var wishBtn = card.querySelector('.wishlist-btn');
    var quickViewBtn = card.querySelector('.btn-quick-view');
    var productId = getProductIdFromCard(card);

    if (wishBtn) {
      if (isInWishlist(productId)) {
        wishBtn.textContent = '\u2665';
        wishBtn.classList.add('wishlist-btn-filled');
      }
      wishBtn.addEventListener('click', function() {
        var added = toggleWishlist(productId);
        wishBtn.textContent = added ? '\u2665' : '\u2661';
        wishBtn.classList.toggle('wishlist-btn-filled', added);
        var name = card.querySelector('.trending-title') ? card.querySelector('.trending-title').textContent.trim() : 'Product';
        showToast(added ? name + ' added to wishlist!' : name + ' removed from wishlist.', added ? 'success' : 'info');
      });
    }

    if (quickViewBtn) {
      quickViewBtn.addEventListener('click', function() {
        var name = card.querySelector('.trending-title') ? card.querySelector('.trending-title').textContent.trim() : 'Product';
        var price = card.querySelector('.trending-price') ? card.querySelector('.trending-price').textContent.trim() : '';
        var imgEl = card.querySelector('img');
        showQuickView(name, price, imgEl ? imgEl.src : '');
      });
    }
  });
}


/* ===================================================================
   QUICK VIEW MODAL
   =================================================================== */

function showQuickView(name, price, imgSrc) {
  document.getElementById('nc-quick-view') && document.getElementById('nc-quick-view').remove();

  if (!document.getElementById('nc-keyframes')) {
    var style = document.createElement('style');
    style.id = 'nc-keyframes';
    style.textContent = '@keyframes ncFadeIn{from{opacity:0}to{opacity:1}} @keyframes ncSlideUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}';
    document.head.appendChild(style);
  }

  var slug = titleToSlug(name);
  var product = PRODUCTS[slug] || { id: slug, name: name, price: parseFloat(price) || 0, oldPrice: parseFloat(price) || 0, image: imgSrc };

  var overlay = document.createElement('div');
  overlay.id = 'nc-quick-view';
  Object.assign(overlay.style, {
    position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.65)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: '10000', padding: '24px', backdropFilter: 'blur(4px)',
    animation: 'ncFadeIn 0.25s ease',
  });

  var imgHTML = imgSrc ? '<div style="text-align:center;margin-bottom:20px;"><img src="' + imgSrc + '" alt="' + name + '" style="max-height:160px;object-fit:contain;"/></div>' : '';
  var heartIcon = isInWishlist(slug) ? '\u2665' : '\u2661';

  overlay.innerHTML = '<div id="nc-qv-dialog" role="dialog" aria-modal="true" style="background:#1a1a2e;border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:32px;max-width:540px;width:100%;color:#fff;animation:ncSlideUp 0.3s ease;position:relative;">' +
    '<button id="nc-qv-close" aria-label="Close" style="position:absolute;top:16px;right:16px;background:rgba(255,255,255,0.1);border:none;color:#fff;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;">\u2715</button>' +
    imgHTML +
    '<h2 style="font-family:Poppins,sans-serif;font-size:1.3rem;margin-bottom:8px;">' + name + '</h2>' +
    '<p style="font-size:1.5rem;font-weight:700;color:#a78bfa;margin-bottom:20px;">' + price + '</p>' +
    '<div style="display:flex;gap:12px;">' +
    '<button id="nc-qv-cart" style="flex:1;padding:14px;background:linear-gradient(135deg,#7c3aed,#6366f1);color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer;">Add to Cart</button>' +
    '<button id="nc-qv-wish" style="padding:14px 18px;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.15);border-radius:12px;font-size:18px;cursor:pointer;">' + heartIcon + '</button>' +
    '</div></div>';

  document.body.appendChild(overlay);

  function close() {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.2s';
    setTimeout(function() { overlay.remove(); }, 200);
  }

  overlay.addEventListener('click', function(e) { if (e.target === overlay) close(); });
  document.getElementById('nc-qv-close').addEventListener('click', close);

  document.getElementById('nc-qv-cart').addEventListener('click', function() {
    addToCart(slug);
    showToast(name + ' added to cart!', 'success');
    close();
  });

  document.getElementById('nc-qv-wish').addEventListener('click', function() {
    var added = toggleWishlist(slug);
    this.textContent = added ? '\u2665' : '\u2661';
    showToast(added ? name + ' added to wishlist!' : name + ' removed from wishlist.', added ? 'success' : 'info');
  });
}


/* ===================================================================
   SEARCH BAR
   =================================================================== */

function initSearch() {
  document.querySelectorAll('.search-bar').forEach(function(form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var input = form.querySelector('input[type="text"]');
      var query = input ? input.value.trim() : '';
      var catEl = form.querySelector('.search-category');
      var category = catEl ? catEl.value : 'All Categories';
      if (!query) {
        showToast('Please enter a search term.', 'warning');
        return;
      }
      showToast('Searching "' + query + '" in ' + category + '\u2026', 'info');
      var dealsSection = document.getElementById('deals');
      if (dealsSection) dealsSection.scrollIntoView({ behavior: 'smooth' });
    });
  });
}


/* ===================================================================
   NEWSLETTER FORM
   =================================================================== */

function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(function(form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var emailInput = form.querySelector('input[type="email"]');
      var email = emailInput ? emailInput.value.trim() : '';
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
      }
      var subs = JSON.parse(localStorage.getItem('nc_newsletter') || '[]');
      if (subs.includes(email)) {
        showToast("You're already subscribed! \uD83C\uDF89", 'info');
        return;
      }
      subs.push(email);
      localStorage.setItem('nc_newsletter', JSON.stringify(subs));
      showToast("You're subscribed! Deals incoming \uD83C\uDF89", 'success');
      if (emailInput) emailInput.value = '';
    });
  });
}


/* ===================================================================
   CART PAGE
   =================================================================== */

function initCartPage() {
  if (!document.querySelector('.cart-section')) return;
  renderCartPage();

  var promoApplyBtn = document.querySelector('.promo-row .btn-ghost');
  var promoInput    = document.querySelector('.promo-input');

  if (promoApplyBtn && promoInput) {
    var savedPromo = getAppliedPromo();
    if (savedPromo) {
      promoInput.value = savedPromo.code;
      promoInput.disabled = true;
      promoApplyBtn.textContent = 'Remove';
    }

    promoApplyBtn.addEventListener('click', function() {
      if (promoApplyBtn.textContent === 'Remove') {
        saveAppliedPromo(null);
        promoInput.value = '';
        promoInput.disabled = false;
        promoApplyBtn.textContent = 'Apply';
        renderOrderSummary();
        showToast('Promo code removed.', 'info');
        return;
      }
      var code = promoInput.value.trim().toUpperCase();
      var promo = PROMO_CODES[code];
      if (!promo) {
        showToast('Invalid promo code. Try NOVA10, NOVA20, SAVE15, or FREESHIP.', 'error');
        return;
      }
      saveAppliedPromo(Object.assign({ code: code }, promo));
      promoInput.disabled = true;
      promoApplyBtn.textContent = 'Remove';
      renderOrderSummary();
      showToast('Promo "' + code + '" applied! \uD83C\uDF89', 'success');
    });
  }

  var checkoutBtn = document.querySelector('.btn-block');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
      var cart = getCart();
      if (cart.length === 0) {
        showToast('Your cart is empty!', 'warning');
        return;
      }
      showToast('Redirecting to checkout\u2026', 'info');
      setTimeout(function() {
        window.location.href = 'checkout.html';
      }, 800);
    });
  }
}

function renderCartPage() {
  var cart = getCart();
  var itemsContainer = document.querySelector('.cart-items');
  if (!itemsContainer) return;

  var promoRow = itemsContainer.querySelector('.promo-row');
  itemsContainer.innerHTML = '';
  if (promoRow) itemsContainer.appendChild(promoRow);

  var headingP = document.querySelector('.cart-section .section-heading p');
  var totalQty = cart.reduce(function(s,i){ return s+i.qty; }, 0);

  if (cart.length === 0) {
    var empty = document.createElement('div');
    empty.className = 'cart-empty';
    empty.style.cssText = 'text-align:center;padding:60px 20px;color:rgba(255,255,255,0.5);';
    empty.innerHTML = '<div style="font-size:64px;margin-bottom:16px;">\uD83D\uDED2</div>' +
      '<h3 style="font-size:1.4rem;margin-bottom:8px;color:#fff;">Your cart is empty</h3>' +
      '<p style="margin-bottom:24px;">Add some amazing products to get started!</p>' +
      '<a href="index.html#deals" class="btn btn-primary" style="text-decoration:none;display:inline-block;padding:14px 28px;">Browse Flash Deals</a>';
    itemsContainer.insertBefore(empty, promoRow);
    if (headingP) headingP.textContent = '0 items';
    renderOrderSummary();
    return;
  }

  if (headingP) headingP.textContent = totalQty + ' item' + (totalQty === 1 ? '' : 's') + ' ready for checkout';

  cart.forEach(function(item) {
    var article = document.createElement('article');
    article.className = 'cart-item';
    article.dataset.productId = item.id;

    var imgHTML = item.image
      ? '<img src="' + item.image + '" alt="' + item.name + '" loading="lazy"/>'
      : '<div style="width:80px;height:80px;background:rgba(255,255,255,0.05);border-radius:12px;"></div>';

    var oldPriceHTML = (item.oldPrice > item.price)
      ? '<span class="price-old">$' + (item.oldPrice * item.qty).toFixed(2) + '</span>'
      : '';

    article.innerHTML =
      '<div class="cart-item-image">' + imgHTML + '</div>' +
      '<div class="cart-item-body">' +
        '<h3 class="cart-item-title">' + item.name + '</h3>' +
        '<p class="cart-item-desc">Quantity \u00d7 ' + item.qty + '</p>' +
        '<p class="stock-status in-stock">In Stock</p>' +
        '<div class="cart-item-controls">' +
          '<div class="qty-stepper">' +
            '<button type="button" class="qty-btn qty-minus" aria-label="Decrease quantity">\u2212</button>' +
            '<span class="qty-value">' + item.qty + '</span>' +
            '<button type="button" class="qty-btn qty-plus" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="cart-remove-btn">Remove</button>' +
        '</div>' +
      '</div>' +
      '<div class="cart-item-price">' + oldPriceHTML + '<span class="price-new">$' + (item.price * item.qty).toFixed(2) + '</span></div>';

    article.querySelector('.qty-minus').addEventListener('click', function() {
      var newQty = updateCartQty(item.id, -1);
      article.querySelector('.qty-value').textContent = newQty;
      article.querySelector('.cart-item-desc').textContent = 'Quantity \u00d7 ' + newQty;
      article.querySelector('.price-new').textContent = '$' + (item.price * newQty).toFixed(2);
      var oldEl = article.querySelector('.price-old');
      if (oldEl) oldEl.textContent = '$' + (item.oldPrice * newQty).toFixed(2);
      item.qty = newQty;
      renderOrderSummary();
      var newTotal = getCart().reduce(function(s,i){ return s+i.qty; }, 0);
      if (headingP) headingP.textContent = newTotal + ' item' + (newTotal === 1 ? '' : 's') + ' ready for checkout';
    });

    article.querySelector('.qty-plus').addEventListener('click', function() {
      var newQty = updateCartQty(item.id, 1);
      article.querySelector('.qty-value').textContent = newQty;
      article.querySelector('.cart-item-desc').textContent = 'Quantity \u00d7 ' + newQty;
      article.querySelector('.price-new').textContent = '$' + (item.price * newQty).toFixed(2);
      var oldEl = article.querySelector('.price-old');
      if (oldEl) oldEl.textContent = '$' + (item.oldPrice * newQty).toFixed(2);
      item.qty = newQty;
      renderOrderSummary();
      var newTotal = getCart().reduce(function(s,i){ return s+i.qty; }, 0);
      if (headingP) headingP.textContent = newTotal + ' item' + (newTotal === 1 ? '' : 's') + ' ready for checkout';
    });

    article.querySelector('.cart-remove-btn').addEventListener('click', function() {
      article.style.transition = 'opacity 0.3s, transform 0.3s';
      article.style.opacity = '0';
      article.style.transform = 'translateX(20px)';
      setTimeout(function() {
        removeFromCart(item.id);
        renderCartPage();
        showToast(item.name + ' removed from cart.', 'info');
      }, 300);
    });

    itemsContainer.insertBefore(article, promoRow);
  });

  renderOrderSummary();
}

function renderOrderSummary() {
  var cart = getCart();
  var subtotal = cartTotal(cart);
  var originalTotal = cartOriginalTotal(cart);
  var discount = originalTotal - subtotal;
  var delivery = subtotal >= 50 ? 0 : 4.99;

  var promo = getAppliedPromo();
  var promoDiscount = 0;
  if (promo) {
    if (promo.type === 'percent')  promoDiscount = subtotal * promo.value / 100;
    if (promo.type === 'fixed')    promoDiscount = Math.min(promo.value, subtotal);
    if (promo.type === 'shipping') delivery = 0;
  }

  var total = Math.max(0, subtotal - promoDiscount + delivery);

  var summary = document.querySelector('.cart-summary');
  if (!summary) return;

  var rows = summary.querySelectorAll('.summary-row');
  if (rows.length >= 4) {
    var totalQty = cart.reduce(function(s,i){ return s+i.qty; }, 0);
    rows[0].querySelector('span:first-child').textContent = 'Subtotal (' + totalQty + ' item' + (totalQty===1?'':'s') + ')';
    rows[0].querySelector('span:last-child').textContent  = '$' + subtotal.toFixed(2);
    var totalDiscount = discount + promoDiscount;
    rows[1].querySelector('span:last-child').textContent  = totalDiscount > 0 ? '- $' + totalDiscount.toFixed(2) : '-';
    rows[2].querySelector('span:last-child').textContent  = delivery === 0 ? 'Free' : '$' + delivery.toFixed(2);
    rows[2].querySelector('span:last-child').className    = delivery === 0 ? 'summary-free' : '';
    rows[3].querySelector('span:last-child').textContent  = '$' + total.toFixed(2);
  }
}


/* ===================================================================
   WISHLIST PAGE
   =================================================================== */

function initWishlistPage() {
  if (!document.querySelector('.wishlist-section')) return;
  renderWishlistPage();
}

function renderWishlistPage() {
  var wl = getWishlist();
  var grid = document.querySelector('.wishlist-section .trending-grid');
  if (!grid) return;

  grid.innerHTML = '';
  var headingP = document.querySelector('.wishlist-section .section-heading p');

  if (wl.length === 0) {
    var empty = document.createElement('div');
    empty.style.cssText = 'grid-column:1/-1;text-align:center;padding:60px 20px;color:rgba(255,255,255,0.5);';
    empty.innerHTML = '<div style="font-size:64px;margin-bottom:16px;">♥</div>' +
      '<h3 style="font-size:1.4rem;margin-bottom:8px;color:#fff;">Your wishlist is empty</h3>' +
      '<p style="margin-bottom:24px;">Save items to buy them later!</p>' +
      '<a href="index.html#trending" class="btn btn-primary" style="text-decoration:none;display:inline-block;padding:14px 28px;">Explore Trending</a>';
    grid.appendChild(empty);
    if (headingP) headingP.textContent = '0 saved items';
    return;
  }

  if (headingP) headingP.textContent = wl.length + ' saved item' + (wl.length === 1 ? '' : 's');

  wl.forEach(function(productId) {
    var item = PRODUCTS[productId];
    if (!item) return;

    var card = document.createElement('article');
    card.className = 'trending-card';
    card.dataset.productId = item.id;

    var imgHTML = item.image
      ? '<img src="' + item.image + '" alt="' + item.name + '" loading="lazy"/>'
      : '<div style="width:100%;height:100%;background:rgba(255,255,255,0.05);border-radius:12px;"></div>';

    card.innerHTML =
      '<button type="button" class="wishlist-btn wishlist-btn-filled" aria-label="Remove from wishlist">\u2665</button>' +
      '<div class="trending-image-placeholder">' + imgHTML + '</div>' +
      '<div class="trending-body">' +
        '<h3 class="trending-title">' + item.name + '</h3>' +
        '<div class="trending-rating">\u2605\u2605\u2605\u2605\u2605 (4.8)</div>' +
        '<p class="stock-status in-stock">In Stock</p>' +
        '<p class="trending-price">$' + item.price.toFixed(2) + '</p>' +
        '<button type="button" class="btn btn-add-cart btn-block">Move to Cart</button>' +
      '</div>';

    card.querySelector('.btn-add-cart').addEventListener('click', function() {
      addToCart(item.id);
      showToast(item.name + ' moved to cart!', 'success');
      var newWl = getWishlist().filter(function(id) { return id !== item.id; });
      saveWishlist(newWl);
      card.style.transition = 'opacity 0.3s, transform 0.3s';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      setTimeout(function() {
        renderWishlistPage();
      }, 300);
    });

    card.querySelector('.wishlist-btn').addEventListener('click', function() {
      var newWl = getWishlist().filter(function(id) { return id !== item.id; });
      saveWishlist(newWl);
      card.style.transition = 'opacity 0.3s, transform 0.3s';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      setTimeout(function() {
        renderWishlistPage();
        showToast(item.name + ' removed from wishlist.', 'info');
      }, 300);
    });

    grid.appendChild(card);
  });
}


/* ===================================================================
   HEADER SCROLL
   =================================================================== */

function initHeaderScroll() {
  var header = document.querySelector('.site-header');
  if (!header) return;
  window.addEventListener('scroll', function() {
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }, { passive: true });
}


/* ===================================================================
   SCROLL-IN ANIMATIONS
   =================================================================== */

function initScrollAnimations() {
  var targets = document.querySelectorAll('.product-card, .trending-card, .category-card, .feature-card, .testimonial-card, .brand-card');
  if (!targets.length || !('IntersectionObserver' in window)) return;

  if (!document.getElementById('nc-anim-style')) {
    var s = document.createElement('style');
    s.id = 'nc-anim-style';
    s.textContent = '.nc-visible{opacity:1!important;transform:translateY(0)!important;}';
    document.head.appendChild(s);
  }

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('nc-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function(el, i) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease ' + ((i % 6) * 60) + 'ms, transform 0.5s ease ' + ((i % 6) * 60) + 'ms';
    observer.observe(el);
  });
}


/* ===================================================================
   HERO COUNTER ANIMATION
   =================================================================== */

function initCounterAnimation() {
  var stats = document.querySelectorAll('.hero-stat strong');
  if (!stats.length || !('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      var el = entry.target;
      var raw = el.textContent.trim();
      var suffix = raw.replace(/[\d.]/g, '');
      var num = parseFloat(raw);
      if (isNaN(num)) return;
      var start = 0;
      var duration = 1500;
      var step = 16;
      var increment = num / (duration / step);
      function tick() {
        start = Math.min(start + increment, num);
        el.textContent = (Number.isInteger(num) ? Math.round(start) : start.toFixed(1)) + suffix;
        if (start < num) setTimeout(tick, step);
      }
      setTimeout(tick, step);
    });
  }, { threshold: 0.5 });

  stats.forEach(function(el) { observer.observe(el); });
}


/* ===================================================================
   SELLER PAGE
   =================================================================== */

function initSellerPage() {
  var form = document.querySelector('.seller-form');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var bName = document.getElementById('business-name').value.trim();
    var owner = document.getElementById('owner-name').value.trim();
    var email = document.getElementById('seller-email').value.trim();
    var phone = document.getElementById('seller-phone').value.trim();
    var category = document.getElementById('seller-category').value;
    var checkbox = form.querySelector('.checkbox-row input');
    var agreed = checkbox ? checkbox.checked : false;

    if (!bName || !owner || !email || !phone) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    if (!agreed) {
      showToast('You must agree to the Terms & Conditions.', 'warning');
      return;
    }
    showToast('Application submitted successfully! 🚀', 'success');
    form.reset();
  });
}


/* ===================================================================
   LOGIN / REGISTER PAGE
   =================================================================== */

function initLoginPage() {
  var section = document.querySelector('.account-section');
  if (!section) return;

  /* ---- Elements ---- */
  var tabLogin    = document.getElementById('tab-login');
  var tabRegister = document.getElementById('tab-register');
  var formLogin   = document.getElementById('form-login');
  var formRegister = document.getElementById('form-register');
  var illusIcon   = document.getElementById('illus-icon');
  var illusTitle  = document.getElementById('illus-title');
  var illusSub    = document.getElementById('illus-sub');

  /* ---- Tab switching ---- */
  function showLogin() {
    tabLogin.classList.add('account-tab-active');
    tabRegister.classList.remove('account-tab-active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabRegister.setAttribute('aria-selected', 'false');
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    if (illusIcon)  illusIcon.textContent  = '👋';
    if (illusTitle) illusTitle.textContent = 'Welcome Back!';
    if (illusSub)   illusSub.textContent   = 'Sign in to continue shopping';
  }

  function showRegister() {
    tabRegister.classList.add('account-tab-active');
    tabLogin.classList.remove('account-tab-active');
    tabRegister.setAttribute('aria-selected', 'true');
    tabLogin.setAttribute('aria-selected', 'false');
    formRegister.classList.remove('hidden');
    formLogin.classList.add('hidden');
    if (illusIcon)  illusIcon.textContent  = '🎉';
    if (illusTitle) illusTitle.textContent = 'Join the Family!';
    if (illusSub)   illusSub.textContent   = 'Millions shop smarter on NovaCart';
  }

  if (tabLogin)    tabLogin.addEventListener('click', showLogin);
  if (tabRegister) tabRegister.addEventListener('click', showRegister);

  /* Switch-mode links inside forms */
  section.querySelectorAll('.switch-mode-btn').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      if (link.getAttribute('data-to') === 'register') showRegister();
      else showLogin();
    });
  });

  /* ---- Password visibility toggles ---- */
  section.querySelectorAll('.toggle-pass').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var targetId = btn.getAttribute('data-target');
      var input = document.getElementById(targetId);
      if (!input) return;
      var isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      /* Swap eye icon style */
      var icon = btn.querySelector('.eye-icon');
      if (icon) {
        icon.style.opacity = isPass ? '0.5' : '1';
      }
    });
  });

  /* ---- Password strength meter ---- */
  var regPass = document.getElementById('reg-password');
  var strengthFill = document.getElementById('strength-fill');
  var strengthLabel = document.getElementById('strength-label');

  function calcStrength(val) {
    var score = 0;
    if (val.length >= 8)  score++;
    if (val.length >= 12) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    return score;
  }

  if (regPass && strengthFill && strengthLabel) {
    regPass.addEventListener('input', function() {
      var val = regPass.value;
      if (!val) {
        strengthFill.style.width = '0%';
        strengthLabel.textContent = '\u2014';
        strengthLabel.style.color = 'var(--color-text-light)';
        return;
      }
      var score = calcStrength(val);
      var pct   = Math.min(score * 20, 100) + '%';
      var label, color;
      if (score <= 1)      { label = 'Weak';    color = '#ef4444'; }
      else if (score <= 2) { label = 'Fair';    color = '#f97316'; }
      else if (score <= 3) { label = 'Good';    color = '#eab308'; }
      else if (score <= 4) { label = 'Strong';  color = '#22c55e'; }
      else                 { label = 'Great!';  color = '#16a34a'; }
      strengthFill.style.width = pct;
      strengthFill.style.background = color;
      strengthLabel.textContent = label;
      strengthLabel.style.color = color;
    });
  }

  /* ---- Inline error helpers ---- */
  function showErr(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('visible');
    var inputId = id.replace('err-', '');
    var input = document.getElementById(inputId) || section.querySelector('[id$="' + id.split('-').slice(1).join('-') + '"]');
  }

  function clearErr(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('visible');
  }

  function markInput(el, hasErr) {
    if (!el) return;
    if (hasErr) el.classList.add('input-error');
    else el.classList.remove('input-error');
    el.addEventListener('input', function() {
      el.classList.remove('input-error');
    }, { once: true });
  }

  /* ---- LOGIN FORM SUBMIT ---- */
  if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
      e.preventDefault();
      var emailEl = document.getElementById('login-email');
      var passEl  = document.getElementById('login-password');
      var emailVal = emailEl ? emailEl.value.trim() : '';
      var passVal  = passEl  ? passEl.value.trim()  : '';
      var valid = true;

      clearErr('err-login-email'); clearErr('err-login-pass');
      markInput(emailEl, false); markInput(passEl, false);

      if (!emailVal) {
        showErr('err-login-email'); markInput(emailEl, true); valid = false;
      }
      if (!passVal) {
        showErr('err-login-pass'); markInput(passEl, true); valid = false;
      }
      if (!valid) return;

      /* Simulate loading */
      var btn = document.getElementById('login-btn');
      var btnText = btn ? btn.querySelector('.btn-text') : null;
      var btnSpinner = btn ? btn.querySelector('.btn-spinner') : null;
      if (btn) btn.disabled = true;
      if (btnText) btnText.textContent = 'Signing in\u2026';
      if (btnSpinner) btnSpinner.classList.remove('hidden');

      setTimeout(function() {
        showToast('Login successful! Welcome back. \uD83D\uDC4B', 'success');
        setTimeout(function() { window.location.href = 'index.html'; }, 1000);
      }, 1200);
    });
  }

  /* ---- REGISTER FORM SUBMIT ---- */
  if (formRegister) {
    formRegister.addEventListener('submit', function(e) {
      e.preventDefault();
      var fName  = document.getElementById('reg-first-name');
      var lName  = document.getElementById('reg-last-name');
      var rEmail = document.getElementById('reg-email');
      var rPhone = document.getElementById('reg-phone');
      var rPass  = document.getElementById('reg-password');
      var rConf  = document.getElementById('reg-confirm-password');
      var rTerms = document.getElementById('reg-terms');
      var valid  = true;

      /* Clear all errors first */
      ['err-reg-fname','err-reg-lname','err-reg-email','err-reg-phone','err-reg-pass','err-reg-confirm','err-reg-terms'].forEach(clearErr);
      [fName, lName, rEmail, rPhone, rPass, rConf].forEach(function(el) { markInput(el, false); });

      if (!fName || !fName.value.trim()) {
        showErr('err-reg-fname'); markInput(fName, true); valid = false;
      }
      if (!lName || !lName.value.trim()) {
        showErr('err-reg-lname'); markInput(lName, true); valid = false;
      }
      if (!rEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rEmail.value.trim())) {
        showErr('err-reg-email'); markInput(rEmail, true); valid = false;
      }
      if (!rPhone || rPhone.value.trim().replace(/\D/g,'').length < 8) {
        showErr('err-reg-phone'); markInput(rPhone, true); valid = false;
      }
      if (!rPass || rPass.value.length < 8) {
        showErr('err-reg-pass'); markInput(rPass, true); valid = false;
      }
      if (!rConf || rConf.value !== (rPass ? rPass.value : '')) {
        showErr('err-reg-confirm'); markInput(rConf, true); valid = false;
      }
      if (!rTerms || !rTerms.checked) {
        showErr('err-reg-terms'); valid = false;
      }

      if (!valid) {
        showToast('Please fix the errors above.', 'error');
        return;
      }

      /* Simulate loading */
      var btn = document.getElementById('register-btn');
      var btnText = btn ? btn.querySelector('.btn-text') : null;
      var btnSpinner = btn ? btn.querySelector('.btn-spinner') : null;
      if (btn) btn.disabled = true;
      if (btnText) btnText.textContent = 'Creating account\u2026';
      if (btnSpinner) btnSpinner.classList.remove('hidden');

      setTimeout(function() {
        showToast('Account created! Welcome to NovaCart. \uD83C\uDF89', 'success');
        setTimeout(function() { window.location.href = 'index.html'; }, 1000);
      }, 1500);
    });
  }

  /* ---- Social login buttons ---- */
  section.querySelectorAll('.btn-social').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var label = btn.textContent.trim();
      showToast(label + ' login coming soon!', 'info');
    });
  });

  /* ---- Forgot password ---- */
  var forgotLink = section.querySelector('.forgot-link');
  if (forgotLink) {
    forgotLink.addEventListener('click', function(e) {
      e.preventDefault();
      showToast('Password reset link sent to your email. \uD83D\uDCE7', 'info');
    });
  }
}


/* ===================================================================
   BOOT
   =================================================================== */

document.addEventListener('DOMContentLoaded', function() {
  syncCartBadge();
  initHeaderScroll();
  initSearch();
  initNewsletter();
  initScrollAnimations();
  initCounterAnimation();

  var isIndex      = !!(document.querySelector('.hero') || document.getElementById('deals'));
  var isCartPage   = !!document.querySelector('.cart-section');
  var isWishlist   = !!document.querySelector('.wishlist-section');
  var isSeller     = !!document.querySelector('.seller-form-section');
  var isLogin      = !!document.querySelector('.account-section');
  var isCheckout   = !!document.querySelector('.checkout-section');
  var isOrders     = !!document.querySelector('.orders-section');

  if (isIndex)    { startFlashDealTimer(); initProductCards(); }
  if (isCartPage)  initCartPage();
  if (isWishlist)  initWishlistPage();
  if (isSeller)    initSellerPage();
  if (isLogin)     initLoginPage();
  if (isCheckout)  initCheckoutPage();
  if (isOrders)    initOrdersPage();
});


/* ===================================================================
   CHECKOUT PAGE
   =================================================================== */

function initCheckoutPage() {
  var cart = getCart();

  /* ---- Render items in sidebar ---- */
  function renderCheckoutSummary() {
    var itemsList = document.getElementById('checkout-items-list');
    var subtotalLabel = document.getElementById('co-subtotal-label');
    var subtotalEl = document.getElementById('co-subtotal');
    var discountEl = document.getElementById('co-discount');
    var deliveryEl = document.getElementById('co-delivery');
    var totalEl = document.getElementById('co-total');
    if (!itemsList) return;

    if (cart.length === 0) {
      itemsList.innerHTML = '<p style="color:var(--color-text-light);font-size:0.9rem;padding:8px 0;">Your cart is empty.</p>';
    } else {
      itemsList.innerHTML = cart.map(function(item) {
        var prod = PRODUCTS[item.id] || {};
        var name = prod.name || item.id;
        var price = prod.price || 0;
        var img = prod.img || 'assets/images/placeholder.jpg';
        var lineTotal = price * (item.qty || 1);
        return '<div class="summary-item">' +
          '<div class="summary-item-img"><img src="' + img + '" alt="' + name + '" onerror="this.src=\'assets/images/hero-main.jpg\'" /></div>' +
          '<div class="summary-item-details">' +
            '<div class="summary-item-name">' + name + '</div>' +
            '<div class="summary-item-qty">Qty: ' + (item.qty || 1) + '</div>' +
          '</div>' +
          '<div class="summary-item-price">\u20B9' + lineTotal.toLocaleString('en-IN') + '</div>' +
        '</div>';
      }).join('');
    }

    var subtotal = cart.reduce(function(sum, item) {
      var prod = PRODUCTS[item.id] || {};
      return sum + (prod.price || 0) * (item.qty || 1);
    }, 0);

    var savedPromo = getAppliedPromo();
    var discount = 0;
    var deliveryFee = subtotal > 499 ? 0 : 49;
    if (savedPromo) {
      if (savedPromo.type === 'percent') {
        discount = Math.round(subtotal * savedPromo.value / 100);
      } else if (savedPromo.type === 'flat') {
        discount = savedPromo.value;
      } else if (savedPromo.type === 'ship') {
        deliveryFee = 0;
      }
    }
    var total = subtotal - discount + deliveryFee;

    subtotalLabel.textContent = 'Subtotal (' + cart.length + ' item' + (cart.length !== 1 ? 's' : '') + ')';
    subtotalEl.textContent = '\u20B9' + subtotal.toLocaleString('en-IN');
    discountEl.textContent = discount > 0 ? '-\u20B9' + discount.toLocaleString('en-IN') : '\u2014';
    deliveryEl.textContent = deliveryFee === 0 ? 'Free' : '\u20B9' + deliveryFee;
    totalEl.textContent = '\u20B9' + total.toLocaleString('en-IN');
    return { subtotal: subtotal, discount: discount, deliveryFee: deliveryFee, total: total };
  }

  renderCheckoutSummary();

  /* ---- Step management ---- */
  var currentStep = 1;

  function goToStep(step) {
    currentStep = step;
    var stepAddress = document.getElementById('step-address');
    var stepPayment = document.getElementById('step-payment');
    var step1Body = document.getElementById('step1-body');
    var step2Body = document.getElementById('step2-body');
    var step1Num = document.getElementById('step1-num');
    var step2Num = document.getElementById('step2-num');

    if (step === 1) {
      stepAddress.classList.add('panel-active');
      stepAddress.classList.remove('panel-done');
      stepPayment.classList.remove('panel-active');
      step1Body.classList.remove('hidden');
      step2Body.classList.add('hidden');
    } else if (step === 2) {
      stepAddress.classList.remove('panel-active');
      stepAddress.classList.add('panel-done');
      step1Num.textContent = '\u2713';
      stepPayment.classList.add('panel-active');
      step1Body.classList.add('hidden');
      step2Body.classList.remove('hidden');
      step2Body.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---- Address form validation ---- */
  var addressForm = document.getElementById('address-form');
  if (addressForm) {
    function showFieldError(inputId, errId) {
      var input = document.getElementById(inputId);
      var err = document.getElementById(errId);
      if (input) input.classList.add('field-error');
      if (err) err.classList.add('visible');
    }
    function clearFieldError(inputId, errId) {
      var input = document.getElementById(inputId);
      var err = document.getElementById(errId);
      if (input) { input.classList.remove('field-error'); input.addEventListener('input', function() { clearFieldError(inputId, errId); }, { once: true }); }
      if (err) err.classList.remove('visible');
    }

    addressForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var valid = true;
      var fields = [
        { id: 'co-first-name', err: 'err-first-name', check: function(v) { return v.length > 0; } },
        { id: 'co-last-name',  err: 'err-last-name',  check: function(v) { return v.length > 0; } },
        { id: 'co-email',      err: 'err-email',       check: function(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } },
        { id: 'co-phone',      err: 'err-phone',       check: function(v) { return v.length >= 8; } },
        { id: 'co-address',    err: 'err-address',     check: function(v) { return v.length > 0; } },
        { id: 'co-city',       err: 'err-city',        check: function(v) { return v.length > 0; } },
        { id: 'co-state',      err: 'err-state',       check: function(v) { return v.length > 0; } },
        { id: 'co-pincode',    err: 'err-pincode',     check: function(v) { return /^\d{6}$/.test(v); } },
      ];

      fields.forEach(function(f) {
        var el = document.getElementById(f.id);
        if (el && !f.check(el.value.trim())) {
          showFieldError(f.id, f.err);
          valid = false;
        } else {
          clearFieldError(f.id, f.err);
        }
      });

      if (!valid) {
        showToast('Please fill in all required fields correctly.', 'error');
        return;
      }

      showToast('Address saved! Choose your payment method.', 'success');
      goToStep(2);
    });
  }

  /* ---- Payment selection ---- */
  var selectedPayment = null;
  var payOptions = document.querySelectorAll('.payment-option');
  payOptions.forEach(function(opt) {
    opt.addEventListener('click', function() {
      payOptions.forEach(function(o) { o.classList.remove('selected'); });
      opt.classList.add('selected');
      selectedPayment = opt.getAttribute('data-method');
    });
  });

  /* ---- Razorpay sub-tabs ---- */
  var rzTabs = document.querySelectorAll('.razorpay-tab');
  rzTabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      if (!tab.getAttribute('data-rz')) return; // skip wallet shortcuts
      rzTabs.forEach(function(t) { if (t.getAttribute('data-rz')) t.classList.remove('rz-active'); });
      tab.classList.add('rz-active');
      var target = tab.getAttribute('data-rz');
      var card = document.getElementById('rz-card');
      var upi  = document.getElementById('rz-upi');
      var netb = document.getElementById('rz-netbanking');
      var wall = document.getElementById('rz-wallet');
      [card, upi, netb, wall].forEach(function(el) {
        if (el) {
          el.classList.add('hidden');
          el.classList.remove('visible');
        }
      });
      var active = document.getElementById('rz-' + target);
      if (active) {
        active.classList.remove('hidden');
        if (target === 'upi') active.classList.add('visible');
      }
    });
  });

  /* ---- Card number formatting ---- */
  var cardNumInput = document.getElementById('rz-card-number');
  if (cardNumInput) {
    cardNumInput.addEventListener('input', function() {
      var v = cardNumInput.value.replace(/\D/g, '').substring(0, 16);
      cardNumInput.value = v.replace(/(.{4})/g, '$1 ').trim();
    });
  }
  var expiryInput = document.getElementById('rz-card-expiry');
  if (expiryInput) {
    expiryInput.addEventListener('input', function() {
      var v = expiryInput.value.replace(/\D/g, '').substring(0, 4);
      if (v.length > 2) v = v.slice(0,2) + ' / ' + v.slice(2);
      expiryInput.value = v;
    });
  }

  /* ---- Back button ---- */
  var backBtn = document.getElementById('payment-back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', function() { goToStep(1); });
  }

  /* ---- UPI Verify ---- */
  var upiVerifyBtn = document.querySelector('.rz-upi-field .btn-ghost');
  if (upiVerifyBtn) {
    upiVerifyBtn.addEventListener('click', function() {
      var upiId = document.getElementById('rz-upi-id');
      if (!upiId || !upiId.value.includes('@')) {
        showToast('Enter a valid UPI ID (e.g. name@upi)', 'error');
        return;
      }
      showToast('UPI ID verified! ✅', 'success');
    });
  }

  /* ---- Place Order ---- */
  var placeOrderBtn = document.getElementById('place-order-btn');
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', function() {
      if (currentStep < 2) {
        showToast('Please complete your delivery address first.', 'warning');
        return;
      }
      if (!selectedPayment) {
        showToast('Please select a payment method.', 'warning');
        return;
      }

      /* Extra validation for Razorpay card */
      if (selectedPayment === 'razorpay') {
        var activeRzTab = document.querySelector('.razorpay-tab.rz-active');
        var rzType = activeRzTab ? activeRzTab.getAttribute('data-rz') : 'card';

        if (rzType === 'card') {
          var cn = document.getElementById('rz-card-number');
          var ce = document.getElementById('rz-card-expiry');
          var cv = document.getElementById('rz-card-cvv');
          var cname = document.getElementById('rz-card-name');
          var rawNum = cn ? cn.value.replace(/\s/g, '') : '';
          if (!cn || rawNum.length < 16 || !ce || ce.value.length < 4 || !cv || cv.value.length < 3 || !cname || cname.value.trim() === '') {
            showToast('Please enter valid card details.', 'error');
            return;
          }
        } else if (rzType === 'upi') {
          var upiId = document.getElementById('rz-upi-id');
          if (!upiId || !upiId.value.includes('@')) {
            showToast('Enter a valid UPI ID.', 'error');
            return;
          }
        }
      }

      /* Show processing overlay */
      placeOrderBtn.disabled = true;
      placeOrderBtn.textContent = selectedPayment === 'cod' ? 'Placing Order\u2026' : 'Processing Payment\u2026';

      setTimeout(function() {
        var orderId = 'NC' + Date.now().toString().slice(-8).toUpperCase();
        
        // Build new order object
        var orderItems = cart.map(function(item) {
          var prod = PRODUCTS[item.id] || {};
          return {
            id: item.id,
            name: prod.name || item.id,
            price: prod.price || 0,
            img: prod.image || 'images/placeholder.jpg',
            qty: item.qty || 1
          };
        });

        var subtotal = orderItems.reduce(function(sum, item) {
          return sum + item.price * item.qty;
        }, 0);

        var savedPromo = getAppliedPromo();
        var discount = 0;
        var deliveryFee = subtotal > 499 ? 0 : 49;
        if (savedPromo) {
          if (savedPromo.type === 'percent') {
            discount = Math.round(subtotal * savedPromo.value / 100);
          } else if (savedPromo.type === 'flat') {
            discount = savedPromo.value;
          } else if (savedPromo.type === 'ship') {
            deliveryFee = 0;
          }
        }
        var total = subtotal - discount + deliveryFee;

        var firstName = document.getElementById('co-first-name') ? document.getElementById('co-first-name').value : '';
        var lastName = document.getElementById('co-last-name') ? document.getElementById('co-last-name').value : '';
        var street = document.getElementById('co-address') ? document.getElementById('co-address').value : '';
        var street2 = document.getElementById('co-address2') ? document.getElementById('co-address2').value : '';
        var city = document.getElementById('co-city') ? document.getElementById('co-city').value : '';
        var state = document.getElementById('co-state') ? document.getElementById('co-state').value : '';
        var pincode = document.getElementById('co-pincode') ? document.getElementById('co-pincode').value : '';
        var country = document.getElementById('co-country') ? document.getElementById('co-country').value : 'India';
        var email = document.getElementById('co-email') ? document.getElementById('co-email').value : '';
        var phone = document.getElementById('co-phone') ? document.getElementById('co-phone').value : '';

        var orderDate = new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });

        var newOrder = {
          orderId: orderId,
          date: orderDate,
          items: orderItems,
          subtotal: subtotal,
          discount: discount,
          deliveryFee: deliveryFee,
          total: total,
          paymentMethod: selectedPayment,
          address: {
            firstName: firstName,
            lastName: lastName,
            street: street,
            street2: street2,
            city: city,
            state: state,
            pincode: pincode,
            country: country,
            email: email,
            phone: phone
          },
          createdAt: Date.now()
        };

        saveOrder(newOrder);

        /* Clear cart */
        localStorage.removeItem('nc_cart');
        localStorage.removeItem('nc_promo');

        /* Show success modal */
        showOrderSuccess(orderId, selectedPayment);
        syncCartBadge();
      }, selectedPayment === 'cod' ? 1200 : 2200);
    });
  }

  function showOrderSuccess(orderId, method) {
    var methodLabel = method === 'cod' ? 'Cash on Delivery' : 'Razorpay';
    var overlay = document.createElement('div');
    overlay.id = 'nc-order-success';
    overlay.innerHTML =
      '<div class="success-card">' +
        '<div class="success-icon">🎉</div>' +
        '<h2>Order Placed!</h2>' +
        '<p>Thank you for shopping with NovaCart.</p>' +
        '<p>Payment via <strong>' + methodLabel + '</strong></p>' +
        '<p class="success-order-id">Order ID: #' + orderId + '</p>' +
        '<p style="margin-top:8px;font-size:0.82rem;color:var(--color-text-light);">A confirmation will be sent to your email.</p>' +
        '<div class="success-actions">' +
          '<a href="orders.html" class="btn btn-primary">Track Order</a>' +
          '<button class="btn btn-ghost" onclick="document.getElementById(\'nc-order-success\').remove()">Close</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
  }
}


/* ===================================================================
   ORDERS MANAGEMENT & LIVE TRACKING
   =================================================================== */

function getOrders() {
  try {
    var stored = localStorage.getItem('nc_orders');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveOrder(order) {
  var orders = getOrders();
  orders.unshift(order);
  localStorage.setItem('nc_orders', JSON.stringify(orders));
}

function initOrdersPage() {
  var historyContainer = document.getElementById('orders-history-list');
  var trackForm = document.getElementById('track-lookup-form');
  var trackInput = document.getElementById('track-order-id-input');
  var trackResult = document.getElementById('track-lookup-result');

  // Helper to calculate status based on time passed (demo/live progression)
  function getOrderStatus(createdAt) {
    var diffSec = (Date.now() - createdAt) / 1000;
    if (diffSec < 30) {
      return { status: 'Placed', label: 'Order Placed', step: 1 };
    } else if (diffSec < 75) {
      return { status: 'Processed', label: 'Processing', step: 2 };
    } else if (diffSec < 150) {
      return { status: 'Shipped', label: 'Shipped', step: 3 };
    } else {
      return { status: 'Delivered', label: 'Delivered', step: 4 };
    }
  }

  function renderOrdersList() {
    if (!historyContainer) return;
    var orders = getOrders();

    if (orders.length === 0) {
      historyContainer.innerHTML =
        '<div class="orders-list-empty">' +
          '<h3>No Orders Found</h3>' +
          '<p>You have not placed any orders yet.</p>' +
          '<a href="index.html" class="btn btn-primary">Start Shopping</a>' +
        '</div>';
      return;
    }

    historyContainer.innerHTML = orders.map(function(order) {
      var stat = getOrderStatus(order.createdAt);
      var itemsHtml = order.items.map(function(item) {
        return '<div class="order-item-row">' +
          '<div class="order-item-img"><img src="' + item.img + '" alt="' + item.name + '" onerror="this.src=\'images/headphones.svg\'" /></div>' +
          '<div class="order-item-info">' +
            '<div class="order-item-name">' + item.name + '</div>' +
            '<div class="order-item-qty">Qty: ' + item.qty + '</div>' +
          '</div>' +
          '<div class="order-item-price">\u20B9' + (item.price * item.qty).toLocaleString('en-IN') + '</div>' +
        '</div>';
      }).join('');

      var step1Class = stat.step >= 1 ? (stat.step === 1 ? 'active' : 'completed') : '';
      var step2Class = stat.step >= 2 ? (stat.step === 2 ? 'active' : 'completed') : '';
      var step3Class = stat.step >= 3 ? (stat.step === 3 ? 'active' : 'completed') : '';
      var step4Class = stat.step >= 4 ? (stat.step === 4 ? 'active' : 'completed') : '';

      return '<div class="order-card" id="card-' + order.orderId + '">' +
        '<div class="order-card-header">' +
          '<div class="order-card-meta">' +
            '<div class="meta-group">' +
              '<span class="meta-label">Order Placed</span>' +
              '<span class="meta-val">' + order.date + '</span>' +
            '</div>' +
            '<div class="meta-group">' +
              '<span class="meta-label">Total</span>' +
              '<span class="meta-val">\u20B9' + order.total.toLocaleString('en-IN') + '</span>' +
            '</div>' +
            '<div class="meta-group">' +
              '<span class="meta-label">Order ID</span>' +
              '<span class="meta-val">#' + order.orderId + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="order-card-status status-' + stat.status.toLowerCase() + '">' + stat.label + '</span>' +
        '</div>' +
        '<div class="order-card-body">' +
          '<div class="order-card-items">' + itemsHtml + '</div>' +
        '</div>' +
        '<div class="order-card-footer">' +
          '<button type="button" class="btn-toggle-tracking" data-target="track-' + order.orderId + '">' +
            'Track Order \u25BC' +
          '</button>' +
          '<span style="font-size:0.82rem;color:var(--color-text-light);">Payment: <strong>' + order.paymentMethod.toUpperCase() + '</strong></span>' +
        '</div>' +
        '<div class="tracking-detail-container" id="track-' + order.orderId + '">' +
          '<div class="tracking-timeline">' +
            '<div class="timeline-step ' + step1Class + '">' +
              '<div class="timeline-dot">1</div>' +
              '<div class="timeline-label">Order Placed<div class="timeline-time">Confirmed</div></div>' +
            '</div>' +
            '<div class="timeline-step ' + step2Class + '">' +
              '<div class="timeline-dot">2</div>' +
              '<div class="timeline-label">Processing<div class="timeline-time">' + (stat.step >= 2 ? 'In Progress' : 'Pending') + '</div></div>' +
            '</div>' +
            '<div class="timeline-step ' + step3Class + '">' +
              '<div class="timeline-dot">3</div>' +
              '<div class="timeline-label">Shipped<div class="timeline-time">' + (stat.step >= 3 ? 'On the way' : 'Pending') + '</div></div>' +
            '</div>' +
            '<div class="timeline-step ' + step4Class + '">' +
              '<div class="timeline-dot">4</div>' +
              '<div class="timeline-label">Delivered<div class="timeline-time">' + (stat.step >= 4 ? 'Arrived' : 'Pending') + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="tracking-address-info">' +
            '<div class="tracking-info-block">' +
              '<h4>Delivery Address</h4>' +
              '<p><strong>' + order.address.firstName + ' ' + order.address.lastName + '</strong><br/>' +
              order.address.street + (order.address.street2 ? ', ' + order.address.street2 : '') + '<br/>' +
              order.address.city + ', ' + order.address.state + ' - ' + order.address.pincode + '<br/>' +
              'Phone: ' + order.address.phone + '</p>' +
            '</div>' +
            '<div class="tracking-info-block">' +
              '<h4>Order Summary</h4>' +
              '<p>Subtotal: \u20B9' + order.subtotal.toLocaleString('en-IN') + '<br/>' +
              'Discount: -\u20B9' + order.discount.toLocaleString('en-IN') + '<br/>' +
              'Delivery: ' + (order.deliveryFee === 0 ? 'Free' : '\u20B9' + order.deliveryFee) + '<br/>' +
              '<strong>Grand Total: \u20B9' + order.total.toLocaleString('en-IN') + '</strong></p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    // Toggle collapse tracking listener
    var toggles = historyContainer.querySelectorAll('.btn-toggle-tracking');
    toggles.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var targetId = btn.getAttribute('data-target');
        var panel = document.getElementById(targetId);
        if (panel) {
          var isVisible = panel.classList.toggle('visible');
          btn.innerHTML = isVisible ? 'Hide Tracking \u25B2' : 'Track Order \u25BC';
        }
      });
    });
  }

  renderOrdersList();

  if (trackForm) {
    trackForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var id = trackInput.value.trim().toUpperCase();
      if (!id) {
        showToast('Please enter an Order ID.', 'warning');
        return;
      }
      var orders = getOrders();
      var foundOrder = orders.find(function(o) { return o.orderId === id; });
      if (!foundOrder) {
        showToast('Order ID not found. Verify spelling.', 'error');
        trackResult.style.display = 'none';
        return;
      }

      showToast('Order details found!', 'success');
      var stat = getOrderStatus(foundOrder.createdAt);
      var step1Class = stat.step >= 1 ? (stat.step === 1 ? 'active' : 'completed') : '';
      var step2Class = stat.step >= 2 ? (stat.step === 2 ? 'active' : 'completed') : '';
      var step3Class = stat.step >= 3 ? (stat.step === 3 ? 'active' : 'completed') : '';
      var step4Class = stat.step >= 4 ? (stat.step === 4 ? 'active' : 'completed') : '';

      trackResult.innerHTML =
        '<div class="order-card" style="margin-top: 16px;">' +
          '<div class="order-card-header">' +
            '<div class="order-card-meta">' +
              '<div class="meta-group">' +
                '<span class="meta-label">Status</span>' +
                '<span class="meta-val">' + stat.label + '</span>' +
              '</div>' +
            '</div>' +
            '<span class="order-card-status status-' + stat.status.toLowerCase() + '">' + stat.label + '</span>' +
          '</div>' +
          '<div class="order-card-body" style="padding: 16px;">' +
            '<div class="tracking-timeline" style="margin: 16px 0;">' +
              '<div class="timeline-step ' + step1Class + '">' +
                '<div class="timeline-dot">1</div>' +
                '<div class="timeline-label" style="font-size:0.7rem;">Placed</div>' +
              '</div>' +
              '<div class="timeline-step ' + step2Class + '">' +
                '<div class="timeline-dot">2</div>' +
                '<div class="timeline-label" style="font-size:0.7rem;">Processing</div>' +
              '</div>' +
              '<div class="timeline-step ' + step3Class + '">' +
                '<div class="timeline-dot">3</div>' +
                '<div class="timeline-label" style="font-size:0.7rem;">Shipped</div>' +
              '</div>' +
              '<div class="timeline-step ' + step4Class + '">' +
                '<div class="timeline-dot">4</div>' +
                '<div class="timeline-label" style="font-size:0.7rem;">Delivered</div>' +
              '</div>' +
            '</div>' +
            '<div style="font-size: 0.82rem; color: var(--color-text-light); margin-top:16px;">' +
              '<strong>Address:</strong> ' + foundOrder.address.street + ', ' + foundOrder.address.city + '<br/>' +
              '<strong>Total:</strong> \u20B9' + foundOrder.total.toLocaleString('en-IN') +
            '</div>' +
          '</div>' +
        '</div>';
      trackResult.style.display = 'block';
    });
  }
}


