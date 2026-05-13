document.getElementById('nav-root').innerHTML = makeNavbar('home');
updateCartCount();

function productCard(p) {
  const disc = discount(p.originalPrice, p.price);
  return `
    <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
      ${disc ? `<div class="badge">${disc}% OFF</div>` : ''}
      <button class="wish-btn" onclick="event.stopPropagation();toggleWish('${p.id}',this)">🤍</button>
      <img src="${p.images[0]}" alt="${p.name}">
      <div class="info">
        <div class="name">${p.name}</div>
        <div>
          <span class="price">${formatPrice(p.price)}</span>
          ${p.originalPrice > p.price
            ? `<span class="original">${formatPrice(p.originalPrice)}</span>
               <span class="discount">${disc}% off</span>`
            : ''}
        </div>
        <div class="rating">★ ${p.rating} · ${p.reviews} reviews</div>
      </div>
    </div>`;
}

async function load() {
  const products = await fetch(`${API}/products`).then(r => r.json());

  const trending = [...products].sort(() => Math.random() - 0.5).slice(0, 4);
  document.getElementById('trending').innerHTML = trending.map(productCard).join('');

  const topRated = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  document.getElementById('top-rated').innerHTML = topRated.map(productCard).join('');
}

function toggleWish(pid, btn) {
  if (!isLoggedIn()) { toast('Please login to use wishlist', 'error'); return; }
  const wish = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const idx  = wish.indexOf(pid);
  if (idx === -1) { wish.push(pid); btn.textContent = '❤️'; toast('Added to wishlist!'); }
  else            { wish.splice(idx, 1); btn.textContent = '🤍'; toast('Removed from wishlist'); }
  localStorage.setItem('baz_wish', JSON.stringify(wish));
}

load();