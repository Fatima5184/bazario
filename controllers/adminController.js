const fs   = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PF = path.join(__dirname, '../data/products.json');
const OF = path.join(__dirname, '../data/orders.json');
const UF = path.join(__dirname, '../data/users.json');
const rP = () => JSON.parse(fs.readFileSync(PF, 'utf-8'));
const rO = () => JSON.parse(fs.readFileSync(OF, 'utf-8'));
const rU = () => JSON.parse(fs.readFileSync(UF, 'utf-8'));
const wP = (d) => fs.writeFileSync(PF, JSON.stringify(d, null, 2));
const wO = (d) => fs.writeFileSync(OF, JSON.stringify(d, null, 2));

exports.stats = (req, res) => {
  const orders   = rO();
  const users    = rU();
  const products = rP();
  const revenue  = orders.filter(o => o.status !== 'Cancelled')
                         .reduce((s, o) => s + (o.total || 0), 0);
  res.json({
    totalOrders:   orders.length,
    totalUsers:    users.length,
    totalProducts: products.length,
    revenue,
    pendingOrders: orders.filter(o => o.status === 'Pending').length
  });
};

exports.getProducts = (req, res) => res.json(rP());
exports.getOrders   = (req, res) => res.json(rO().reverse());
exports.getUsers    = (req, res) => {
  res.json(rU().map(({ password, ...u }) => u));
};

exports.addProduct = (req, res) => {
  const products = rP();
  const product  = { id: uuidv4(), ...req.body };
  products.push(product);
  wP(products);
  res.status(201).json(product);
};

exports.editProduct = (req, res) => {
  const products = rP();
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  products[idx] = { ...products[idx], ...req.body };
  wP(products);
  res.json(products[idx]);
};

exports.deleteProduct = (req, res) => {
  const products = rP().filter(p => p.id !== req.params.id);
  wP(products);
  res.json({ success: true });
};

exports.updateOrderStatus = (req, res) => {
  const orders = rO();
  const idx    = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });
  orders[idx].status = req.body.status;
  wO(orders);
  res.json(orders[idx]);
};