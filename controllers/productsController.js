const fs   = require('fs');
const path = require('path');

const FILE  = path.join(__dirname, '../data/products.json');
const read  = () => JSON.parse(fs.readFileSync(FILE, 'utf-8'));

exports.getAll = (req, res) => {
  let products = read();
  const { category, sort, min, max } = req.query;

  if (category && category !== 'All')
    products = products.filter(p => p.category === category);
  if (min) products = products.filter(p => p.price >= Number(min));
  if (max) products = products.filter(p => p.price <= Number(max));

  if (sort === 'price_asc')  products.sort((a,b) => a.price - b.price);
  if (sort === 'price_desc') products.sort((a,b) => b.price - a.price);
  if (sort === 'rating')     products.sort((a,b) => b.rating - a.rating);

  res.json(products);
};

exports.getOne = (req, res) => {
  const product = read().find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
};

exports.search = (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const results = read().filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    (p.tags || []).some(t => t.includes(q))
  );
  res.json(results);
};