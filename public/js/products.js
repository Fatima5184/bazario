document.getElementById('nav-root').innerHTML = makeNavbar('all');
updateCartCount();

let allProducts = [];

const params = new URLSearchParams(location.search);
const initCat    = params.get('cat')    || 'All';
const initSearch = params.get('search') || '';

async function load() {
  let url = `${API}/products`;
  if (initSearch) url = `${API}/products/search?q=${encodeURIComponent(initSearch)}`;

  allProducts = await fetch(url).then(r => r.json());

  if (initCat && initCat !== 'All') {
    const radio = document.querySelector(`input[name="cat"][value="${initCat}"]`);
    if (radio) radio.checked = true;
  }

  if (initSearch) {
    document.getElementById('nav-search').value = initSearch;
    document.getElementById('results-label').textContent = `Results for "${initSearch}"`;
  }

  applyFilters();
}

function applyFilters() {
  const cat   = document.querySelector('input[name="cat"]:checked')?.value || 'All';
  const max   = Number(document.getElementById('price-range').value);
  const sort  = document.getElementById('sort-select').value;

  let filtered = [...allProducts];

  if (cat !== 'All') filtered = filtered.filter(p => p.category === cat);
  filtered = filtered.filter(p => p.price <= max);

  if (sort === 'price_asc')  filtered.sort((a,b) => a.price - b.price);
  if (sort === 'price_desc') filtered.sort((a,b) => b.price - a.price);
  if (sort === 'rating')     filtered.sort((a,b) => b.rating - a.rating);

  document.getElementById('results-count').textContent = `${filtered.length} products`;

  const grid = document.getElementById('products-grid');
  const empty = document.getElementById('empty-state');

  if (!filtered.length) {
    grid.innerHTML  = '';
    empty.innerHTML = `<div class="empty">
      <div class="icon">🔍</div>
      <p>No products found. Try changing filters.</p>
    </div>`;
    return;
  }

  empty.innerHTML = '';
  grid.innerHTML  = filtered.map(p => productCard(p)).join('');
}

function productCard(p) {
  const disc = discount(p.originalPrice, p.price);
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const liked = wish.includes(p.id);
  return `
    <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
      ${disc ? `<div class="badge">${disc}% OFF</div>` : ''}
      <button class="wish-btn" onclick="event.stopPropagation();toggleWish('${p.id}',this)">
        ${liked ? '❤️' : '🤍'}
      </button>
      <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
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
      </div>
    </div>`;
}

function toggleWish(pid, btn) {
  if (!isLoggedIn()) { toast('Please login to use wishlist', 'error'); return; }
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const idx  = wish.indexOf(pid);
  if (idx === -1) { wish.push(pid); btn.textContent = '❤️'; toast('Added to wishlist!'); }
  else            { wish.splice(idx, 1); btn.textContent = '🤍'; toast('Removed from wishlist'); }
  localStorage.setItem('baz_wish', JSON.stringify(wish));
}

function resetFilters() {
  document.querySelector('input[name="cat"][value="All"]').checked = true;
  document.getElementById('price-range').value = 5000;
  document.getElementById('price-val').textContent = '₹5000';
  document.getElementById('sort-select').value = '';
  applyFilters();
}

document.querySelectorAll('input[name="cat"]').forEach(r =>
  r.addEventListener('change', applyFilters)
);

load();