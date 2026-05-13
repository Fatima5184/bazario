const API = 'http://localhost:3000/api';

function getToken()  { return localStorage.getItem('baz_token'); }
function getUser()   { return JSON.parse(localStorage.getItem('baz_user') || 'null'); }
function setAuth(token, user) {
  localStorage.setItem('baz_token', token);
  localStorage.setItem('baz_user', JSON.stringify(user));
}
function clearAuth() {
  localStorage.removeItem('baz_token');
  localStorage.removeItem('baz_user');
}
function isLoggedIn() { return !!getToken(); }

function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() };
}

function toast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

function getCart() {
  return JSON.parse(localStorage.getItem('baz_cart') || '{}');
}

function saveCart(cart) {
  localStorage.setItem('baz_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart  = getCart();
  const count = Object.values(cart).reduce((s, q) => s + q, 0);
  const el    = document.getElementById('cart-count');
  if (el) el.textContent = count || '';
}

function addToCart(productId, qty = 1) {
  const cart = getCart();
  cart[productId] = (cart[productId] || 0) + qty;
  saveCart(cart);
  toast('Added to cart! 🛒');
}

function discount(orig, price) {
  return orig > price ? Math.round((orig - price) / orig * 100) : 0;
}

function stars(rating) {
  return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
}

function formatPrice(p) {
  return '₹' + p.toLocaleString('en-IN');
}

function makeNavbar(activePage) {
  const user = getUser();
  return `
  <nav class="navbar">
    <a href="index.html" class="brand">Baz<span>ario</span></a>
    <div class="search-bar">
      <input type="text" id="nav-search" placeholder="Search products, brands and more...">
      <button onclick="doSearch()">🔍</button>
    </div>
    <div class="nav-actions">
      ${user
        ? `<button class="nav-btn" onclick="location.href='profile.html'">
             <span class="icon">👤</span><span>${user.name.split(' ')[0]}</span>
           </button>`
        : `<button class="nav-btn" onclick="location.href='login.html'">
             <span class="icon">👤</span><span>Login</span>
           </button>`}
      <button class="nav-btn" onclick="location.href='wishlist.html'">
        <span class="icon">❤️</span><span>Wishlist</span>
      </button>
      <button class="nav-btn" onclick="location.href='cart.html'">
        <span class="icon">🛒</span>
        <span>Cart <span id="cart-count" style="background:var(--secondary);color:#fff;
          border-radius:50%;padding:0 5px;font-size:0.7rem"></span></span>
      </button>
      ${user
        ? `<button class="nav-btn" onclick="logout()">
             <span class="icon">🚪</span><span>Logout</span>
           </button>`
        : ''}
      ${user && user.role === 'admin'
        ? `<button class="nav-btn" onclick="location.href='admin.html'">
             <span class="icon">⚙️</span><span>Admin</span>
           </button>`
        : ''}
    </div>
  </nav>
  <div class="cat-bar">
    <a href="products.html?cat=All"         class="${activePage==='all'?'active':''}">All</a>
    <a href="products.html?cat=Electronics" class="${activePage==='Electronics'?'active':''}">Electronics</a>
    <a href="products.html?cat=Fashion"     class="${activePage==='Fashion'?'active':''}">Fashion</a>
    <a href="products.html?cat=Home"        class="${activePage==='Home'?'active':''}">Home</a>
    <a href="products.html?cat=Books"       class="${activePage==='Books'?'active':''}">Books</a>
    <a href="products.html?cat=Sports"      class="${activePage==='Sports'?'active':''}">Sports</a>
  </div>`;
}

function doSearch() {
  const q = document.getElementById('nav-search').value.trim();
  if (q) location.href = `products.html?search=${encodeURIComponent(q)}`;
}

function logout() {
  clearAuth();
  saveCart({});
  toast('Logged out');
  setTimeout(() => location.href = 'index.html', 800);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('nav-search')) doSearch();
});