document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

const pid = new URLSearchParams(location.search).get('id');
if (!pid) location.href = 'products.html';

let product = null;
let qty     = 1;

async function load() {
  product = await fetch(`${API}/products/${pid}`).then(r => r.json());

  const disc = discount(product.originalPrice, product.price);
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const liked = wish.includes(pid);

  document.title = `${product.name} — Bazario`;

  document.getElementById('product-root').innerHTML = `
    <div class="detail-layout">
      <div>
        <img class="detail-img" src="${product.images[0]}" alt="${product.name}">
      </div>
      <div class="detail-info">
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px">
          ${product.category} · ${product.brand}
        </div>
        <h1>${product.name}</h1>
        <div style="margin:10px 0">
          <span style="background:var(--success);color:#fff;padding:4px 8px;
            border-radius:2px;font-size:0.82rem;font-weight:700">
            ★ ${product.rating}
          </span>
          <span style="font-size:0.82rem;color:var(--muted);margin-left:8px">
            ${product.reviews} ratings
          </span>
        </div>
        <div class="detail-price">
          ${formatPrice(product.price)}
          ${product.originalPrice > product.price ? `
            <span style="font-size:1rem;color:var(--muted);
              text-decoration:line-through;font-weight:400;margin-left:8px">
              ${formatPrice(product.originalPrice)}
            </span>
            <span style="font-size:0.9rem;color:var(--success);
              font-weight:600;margin-left:6px">${disc}% off</span>` : ''}
        </div>
        <p class="detail-desc">${product.description}</p>
        <div style="margin-bottom:16px;font-size:0.85rem">
          <span style="color:${product.stock > 0 ? 'var(--success)' : 'var(--secondary)'}">
            ${product.stock > 0 ? '✓ In Stock (' + product.stock + ' left)' : '✗ Out of Stock'}
          </span>
        </div>
        <div class="qty-row">
          <span style="font-size:0.85rem;font-weight:600">Qty:</span>
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span id="qty-val">1</span>
          <button class="qty-btn" onclick="changeQty(1)">+</button>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="add-cart-btn" onclick="handleAddCart()">🛒 Add to Cart</button>
          <button class="buy-btn"      onclick="handleBuyNow()">⚡ Buy Now</button>
          <button onclick="handleWishlist(this)"
            style="background:${liked?'#fce4ec':'var(--bg)'};
              color:${liked?'#c62828':'var(--muted)'};
              border:1px solid var(--border);padding:12px 20px;
              border-radius:4px;cursor:pointer;font-family:inherit;font-weight:600">
            ${liked ? '❤️ Wishlisted' : '🤍 Wishlist'}
          </button>
        </div>
      </div>
    </div>`;

  loadReviews();
  loadSimilar();
}

function changeQty(d) {
  qty = Math.max(1, Math.min(product.stock, qty + d));
  document.getElementById('qty-val').textContent = qty;
}

function handleAddCart() {
  addToCart(pid, qty);
}

function handleBuyNow() {
  addToCart(pid, qty);
  location.href = 'cart.html';
}

function handleWishlist(btn) {
  if (!isLoggedIn()) { toast('Please login to use wishlist', 'error'); return; }
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const idx  = wish.indexOf(pid);
  if (idx === -1) {
    wish.push(pid);
    btn.innerHTML = '❤️ Wishlisted';
    btn.style.background = '#fce4ec';
    btn.style.color = '#c62828';
    toast('Added to wishlist!');
  } else {
    wish.splice(idx, 1);
    btn.innerHTML = '🤍 Wishlist';
    btn.style.background = 'var(--bg)';
    btn.style.color = 'var(--muted)';
    toast('Removed from wishlist');
  }
  localStorage.setItem('baz_wish', JSON.stringify(wish));
}

async function loadReviews() {
  const reviews = await fetch(`${API}/reviews/${pid}`).then(r => r.json());
  const el = document.getElementById('reviews-list');
  if (!reviews.length) {
    el.innerHTML = `<div class="empty"><p>No reviews yet. Be the first to review!</p></div>`;
    return;
  }
  el.innerHTML = reviews.reverse().map(r => `
    <div class="review-card">
      <div class="review-header">
        <div class="review-avatar">${r.userName[0].toUpperCase()}</div>
        <div>
          <div style="font-weight:600;font-size:0.88rem">${r.userName}</div>
          <div style="font-size:0.75rem;color:var(--muted)">
            ${new Date(r.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
          </div>
        </div>
        <div style="margin-left:auto;background:var(--success);color:#fff;
          padding:3px 8px;border-radius:2px;font-size:0.78rem;font-weight:700">
          ★ ${r.rating}
        </div>
      </div>
      <p style="font-size:0.88rem;color:var(--text);line-height:1.6">${r.comment}</p>
    </div>`).join('');
}

async function loadSimilar() {
  const all      = await fetch(`${API}/products`).then(r => r.json());
  const similar  = all.filter(p => p.category === product.category && p.id !== pid).slice(0, 4);
  document.getElementById('similar').innerHTML = similar.map(p => {
    const d = discount(p.originalPrice, p.price);
    return `
      <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
        ${d ? `<div class="badge">${d}% OFF</div>` : ''}
        <img src="${p.images[0]}" alt="${p.name}">
        <div class="info">
          <div class="name">${p.name}</div>
          <div><span class="price">${formatPrice(p.price)}</span></div>
          <div class="rating">★ ${p.rating}</div>
        </div>
      </div>`;
  }).join('');
}

function showReviewForm() {
  if (!isLoggedIn()) { toast('Please login to write a review', 'error'); return; }
  const f = document.getElementById('review-form');
  f.style.display = f.style.display === 'none' ? 'block' : 'none';
}

async function submitReview() {
  if (!isLoggedIn()) { toast('Please login first', 'error'); return; }
  const rating  = document.getElementById('rev-rating').value;
  const comment = document.getElementById('rev-comment').value.trim();
  if (!comment) { toast('Please write a comment', 'error'); return; }

  const res = await fetch(`${API}/reviews/${pid}`, {
    method:  'POST',
    headers: authHeaders(),
    body:    JSON.stringify({ rating, comment })
  });

  if (res.ok) {
    toast('Review submitted! ⭐');
    document.getElementById('review-form').style.display = 'none';
    document.getElementById('rev-comment').value = '';
    loadReviews();
  } else {
    toast('Failed to submit review', 'error');
  }
}

load();