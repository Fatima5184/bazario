document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

async function load() {
  if (!isLoggedIn()) {
    document.getElementById('wishlist-root').innerHTML = `
      <div class="empty">
        <div class="icon">🔐</div>
        <p>Please login to view your wishlist</p><br>
        <button class="btn-primary" style="width:auto;padding:10px 24px"
          onclick="location.href='login.html'">Login</button>
      </div>`;
    return;
  }

  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');

  if (!wish.length) {
    document.getElementById('wishlist-root').innerHTML = `
      <div class="empty">
        <div class="icon">❤️</div>
        <p>Your wishlist is empty!</p><br>
        <button class="btn-primary" style="width:auto;padding:10px 24px"
          onclick="location.href='products.html'">Explore Products</button>
      </div>`;
    return;
  }

  const products = await fetch(`${API}/products`).then(r => r.json());
  const wishlisted = products.filter(p => wish.includes(p.id));

  document.getElementById('wish-count').textContent =
    `(${wishlisted.length} item${wishlisted.length > 1 ? 's' : ''})`;

  document.getElementById('wishlist-root').innerHTML = `
    <div class="product-grid">
      ${wishlisted.map(p => wishCard(p)).join('')}
    </div>`;
}

function wishCard(p) {
  const disc = discount(p.originalPrice, p.price);
  return `
    <div class="product-card">
      ${disc ? `<div class="badge">${disc}% OFF</div>` : ''}
      <button class="wish-btn" onclick="removeWish('${p.id}',this)" title="Remove from wishlist">
        ❤️
      </button>
      <img src="${p.images[0]}" alt="${p.name}"
        onclick="location.href='product.html?id=${p.id}'" style="cursor:pointer">
      <div class="info">
        <div class="name">${p.name}</div>
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:4px">${p.brand}</div>
        <div>
          <span class="price">${formatPrice(p.price)}</span>
          ${p.originalPrice > p.price
            ? `<span class="original">${formatPrice(p.originalPrice)}</span>
               <span class="discount">${disc}% off</span>`
            : ''}
        </div>
        <div class="rating">★ ${p.rating} · ${p.reviews}</div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button onclick="moveToCart('${p.id}')"
            style="flex:1;background:var(--primary);color:#fff;border:none;
            padding:8px;border-radius:4px;cursor:pointer;
            font-family:inherit;font-weight:600;font-size:0.82rem">
            🛒 Add to Cart
          </button>
        </div>
      </div>
    </div>`;
}

function removeWish(pid, btn) {
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const idx  = wish.indexOf(pid);
  if (idx !== -1) wish.splice(idx, 1);
  localStorage.setItem('baz_wish', JSON.stringify(wish));
  toast('Removed from wishlist');
  load();
}

function moveToCart(pid) {
  addToCart(pid, 1);
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const idx  = wish.indexOf(pid);
  if (idx !== -1) wish.splice(idx, 1);
  localStorage.setItem('baz_wish', JSON.stringify(wish));
  toast('Moved to cart! 🛒');
  load();
}

load();