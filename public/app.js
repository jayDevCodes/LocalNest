'use strict';

const state = {
  products: [],
  filteredProducts: [],
  category: 'All',
  search: '',
  favorites: new Set(JSON.parse(localStorage.getItem('localnest-favorites') || '[]')),
  cart: [],
  selectedProduct: null,
  event: null
};

const $ = (selector) => document.querySelector(selector);
const toast = $('#toast');

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function money(value) {
  return '$' + Number(value).toFixed(2);
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function applyProductFilters() {
  const query = state.search.toLowerCase().trim();
  state.filteredProducts = state.products.filter((product) => {
    const categoryMatch = state.category === 'All' || product.category === state.category;
    const searchMatch = !query || [product.name, product.category, product.maker, product.location]
      .some((value) => value.toLowerCase().includes(query));
    return categoryMatch && searchMatch;
  });
  renderProducts();
}

function renderProducts() {
  const grid = $('#productGrid');
  if (!state.filteredProducts.length) {
    grid.innerHTML = '<p class="empty-products">No little treasures found. Try another search.</p>';
    return;
  }

  grid.innerHTML = state.filteredProducts.map((product) => {
    const saved = state.favorites.has(product.id);
    return `
      <article class="product-card" data-product="${escapeHTML(product.id)}" tabindex="0" role="button" aria-label="View ${escapeHTML(product.name)}">
        <div class="product-image-wrap">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">
          <button class="product-favorite ${saved ? 'saved' : ''}" data-favorite="${escapeHTML(product.id)}" aria-label="${saved ? 'Remove from favourites' : 'Add to favourites'}">${saved ? '♥' : '♡'}</button>
        </div>
        <div class="product-card-copy">
          <h3>${escapeHTML(product.name)}</h3>
          <strong class="product-price">${money(product.price)}</strong>
          <span class="product-maker">by ${escapeHTML(product.maker)}</span>
        </div>
      </article>`;
  }).join('');
}

function renderCartCount(itemCount) {
  $('#headerBagCount').textContent = String(itemCount);
  $('#navBagCount').textContent = String(itemCount);
}

function renderCart(data) {
  state.cart = data.items || [];
  renderCartCount(data.itemCount || 0);

  const container = $('#cartItems');
  if (!state.cart.length) {
    container.innerHTML = '<div class="cart-empty">Your bag is having a quiet moment.<br>Find something lovely nearby.</div>';
  } else {
    container.innerHTML = state.cart.map((item) => `
      <div class="cart-row" data-cart-row="${escapeHTML(item.productId)}">
        <img src="${escapeHTML(item.product.image)}" alt="${escapeHTML(item.product.name)}">
        <div class="cart-row-copy"><strong>${escapeHTML(item.product.name)}</strong><span>${money(item.product.price)} · ${escapeHTML(item.product.maker)}</span></div>
        <div class="quantity-control">
          <button data-quantity="-1" data-product-id="${escapeHTML(item.productId)}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-quantity="1" data-product-id="${escapeHTML(item.productId)}" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-cart-item" data-remove-cart="${escapeHTML(item.productId)}" aria-label="Remove item">×</button>
      </div>`
    ).join('');
  }
  $('#cartTotal').textContent = money(data.total || 0);
}

async function refreshCart() {
  const data = await api('/api/cart');
  renderCart(data);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  const input = modal.querySelector('input:not([type="hidden"])');
  if (input) setTimeout(() => input.focus(), 80);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.hidden = true;
}

function openProduct(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;
  state.selectedProduct = product;
  $('#modalProductImage').src = product.image;
  $('#modalProductImage').alt = product.name;
  $('#modalMaker').textContent = 'Made by ' + product.maker;
  $('#modalProductName').textContent = product.name;
  $('#modalProductPrice').textContent = money(product.price);
  $('#modalProductDescription').textContent = product.description;
  $('#modalProductLocation').textContent = '⌖ ' + product.location;
  $('#modalProductRating').textContent = '★ ' + product.rating.toFixed(1) + ' · ' + product.stock + ' in stock';
  openModal('productModal');
}

async function toggleFavorite(productId) {
  const isSaved = state.favorites.has(productId);
  if (isSaved) state.favorites.delete(productId);
  else state.favorites.add(productId);
  localStorage.setItem('localnest-favorites', JSON.stringify([...state.favorites]));
  renderProducts();

  try {
    await api('/api/favorites/' + encodeURIComponent(productId), {
      method: 'POST',
      body: JSON.stringify({ saved: !isSaved })
    });
  } catch (error) {
    notify(error.message);
  }
  notify(isSaved ? 'Removed from your favourites.' : 'Saved to your favourites ♡');
}

async function addToBag(productId, quantity = 1) {
  try {
    const result = await api('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity })
    });
    await refreshCart();
    notify(result.message);
  } catch (error) {
    notify(error.message);
  }
}

async function updateCartQuantity(productId, quantity) {
  try {
    if (quantity < 1) {
      await api('/api/cart/' + encodeURIComponent(productId), { method: 'DELETE' });
    } else {
      await api('/api/cart/' + encodeURIComponent(productId), {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      });
    }
    await refreshCart();
  } catch (error) {
    notify(error.message);
  }
}

function renderEvent(event) {
  state.event = event;
  $('#eventTitle').innerHTML = escapeHTML(event.title) + '<br>' + escapeHTML(event.dates);
  $('#eventSubtitle').textContent = event.subtitle;
  $('#bookMarket').setAttribute('aria-label', 'Book a spot at ' + event.title);
}

async function submitEventRSVP(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const payload = Object.fromEntries(new FormData(form).entries());
  button.disabled = true;
  button.textContent = 'Reserving...';
  $('#eventMessage').textContent = '';

  try {
    const result = await api('/api/event-bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    $('#eventMessage').textContent = result.message + ' Ref: ' + result.booking.id;
    form.reset();
    notify('Your market RSVP is in!');
    setTimeout(() => closeModal('eventModal'), 2200);
  } catch (error) {
    $('#eventMessage').textContent = error.message;
  } finally {
    button.disabled = false;
    button.innerHTML = 'Reserve my spot <span>↗</span>';
  }
}

function showFavorites() {
  state.category = 'All';
  state.search = '';
  $('#searchInput').value = '';
  $('#categoryRow').querySelectorAll('[data-category]').forEach((button) => {
    button.classList.toggle('active', button.dataset.category === 'All');
  });
  state.filteredProducts = state.products.filter((product) => state.favorites.has(product.id));
  renderProducts();
  if (!state.filteredProducts.length) notify('Save a product to see it here.');
  else notify('Your favourite local finds.');
  $('#marketScroll').scrollTo({ top: $('#local-favorites').offsetTop - 10, behavior: 'smooth' });
}

function setActiveNav(nav) {
  document.querySelectorAll('[data-nav]').forEach((button) => {
    button.classList.toggle('active', button.dataset.nav === nav);
  });
}

function bindEvents() {
  $('#startExploring').addEventListener('click', () => {
    $('.phone-market').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => $('#searchInput').focus({ preventScroll: true }), 450);
  });

  $('#searchForm').addEventListener('submit', (event) => event.preventDefault());
  $('#searchInput').addEventListener('input', (event) => {
    state.search = event.target.value;
    applyProductFilters();
  });
  $('#searchToggle').addEventListener('click', () => {
    $('#searchInput').focus();
    $('#marketScroll').scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('#clearSearch').addEventListener('click', () => {
    $('#searchInput').value = '';
    state.search = '';
    applyProductFilters();
  });

  $('#categoryRow').addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    state.category = button.dataset.category;
    $('#categoryRow').querySelectorAll('[data-category]').forEach((item) => {
      item.classList.toggle('active', item === button);
    });
    applyProductFilters();
  });
  $('#viewAllProducts').addEventListener('click', () => {
    state.category = 'All';
    state.search = '';
    $('#searchInput').value = '';
    $('#categoryRow').querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item.dataset.category === 'All'));
    applyProductFilters();
  });

  $('#productGrid').addEventListener('click', (event) => {
    const favorite = event.target.closest('[data-favorite]');
    if (favorite) {
      event.stopPropagation();
      toggleFavorite(favorite.dataset.favorite);
      return;
    }
    const card = event.target.closest('[data-product]');
    if (card) openProduct(card.dataset.product);
  });
  $('#productGrid').addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-product]')) {
      event.preventDefault();
      openProduct(event.target.dataset.product);
    }
  });

  $('#modalAddToBag').addEventListener('click', async () => {
    if (!state.selectedProduct) return;
    await addToBag(state.selectedProduct.id);
    closeModal('productModal');
  });

  $('#headerBag').addEventListener('click', () => openModal('cartModal'));
  document.querySelector('[data-nav="bag"]').addEventListener('click', () => {
    setActiveNav('bag');
    openModal('cartModal');
  });
  $('#cartItems').addEventListener('click', async (event) => {
    const quantityButton = event.target.closest('[data-quantity]');
    if (quantityButton) {
      const id = quantityButton.dataset.productId;
      const current = state.cart.find((item) => item.productId === id);
      if (current) await updateCartQuantity(id, current.quantity + Number(quantityButton.dataset.quantity));
      return;
    }
    const removeButton = event.target.closest('[data-remove-cart]');
    if (removeButton) await updateCartQuantity(removeButton.dataset.removeCart, 0);
  });
  $('#checkoutButton').addEventListener('click', () => {
    if (!state.cart.length) notify('Your bag is empty.');
    else notify('Demo checkout only — no payment will be collected.');
  });

  $('#bookMarket').addEventListener('click', () => openModal('eventModal'));
  $('#eventForm').addEventListener('submit', submitEventRSVP);

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => closeModal(button.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.hidden = true;
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop').forEach((modal) => { modal.hidden = true; });
  });

  document.querySelectorAll('[data-nav]').forEach((button) => {
    button.addEventListener('click', () => {
      const nav = button.dataset.nav;
      setActiveNav(nav);
      if (nav === 'home') {
        state.category = 'All';
        state.search = '';
        $('#searchInput').value = '';
        $('#categoryRow').querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item.dataset.category === 'All'));
        applyProductFilters();
        $('#marketScroll').scrollTo({ top: 0, behavior: 'smooth' });
      } else if (nav === 'favorites') {
        showFavorites();
      } else if (nav === 'bag') {
        openModal('cartModal');
      } else if (nav === 'orders') {
        notify('Your orders will appear here after checkout is connected.');
      } else if (nav === 'settings') {
        notify('Profile settings preview — welcome, Nicky!');
      }
    });
  });

  $('#notifications').addEventListener('click', () => notify('You are all caught up. Happy browsing!'));
  $('#profileButton').addEventListener('click', () => notify('Welcome to your LocalNest space, Nicky.'));
}

async function initialize() {
  bindEvents();
  try {
    const [productData, eventData, cartData] = await Promise.all([
      api('/api/products'),
      api('/api/event'),
      api('/api/cart')
    ]);
    state.products = productData.products;
    state.filteredProducts = state.products;
    renderEvent(eventData.event);
    renderProducts();
    renderCart(cartData);
  } catch (error) {
    $('#productGrid').innerHTML = '<p class="empty-products">Local finds are taking a little break. Refresh to try again.</p>';
    notify(error.message);
  }
}

document.addEventListener('DOMContentLoaded', initialize);
