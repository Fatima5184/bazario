const fs   = require('fs');
const path = require('path');

const UFILE = path.join(__dirname, '../data/users.json');
const CFILE = path.join(__dirname, '../data/carts.json');
const readU  = () => JSON.parse(fs.readFileSync(UFILE, 'utf-8'));
const writeU = (d) => fs.writeFileSync(UFILE, JSON.stringify(d, null, 2));
const readC  = () => JSON.parse(fs.readFileSync(CFILE, 'utf-8'));
const writeC = (d) => fs.writeFileSync(CFILE, JSON.stringify(d, null, 2));

exports.getWishlist = (req, res) => {
  const user = readU().find(u => u.id === req.user.id);
  res.json(user ? user.wishlist : []);
};

exports.toggleWishlist = (req, res) => {
  const users = readU();
  const idx   = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  const pid  = req.params.pid;
  const list = users[idx].wishlist || [];
  const pos  = list.indexOf(pid);
  if (pos === -1) list.push(pid); else list.splice(pos, 1);
  users[idx].wishlist = list;
  writeU(users);
  res.json({ wishlist: list, added: pos === -1 });
};

exports.getCart = (req, res) => {
  const carts = readC();
  res.json(carts[req.user.id] || {});
};

exports.updateCart = (req, res) => {
  const carts = readC();
  carts[req.user.id] = req.body.cart || {};
  writeC(carts);
  res.json(carts[req.user.id]);
};

exports.updateProfile = (req, res) => {
  const users = readU();
  const idx   = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  const { name, phone, addresses } = req.body;
  if (name)      users[idx].name      = name;
  if (phone)     users[idx].phone     = phone;
  if (addresses) users[idx].addresses = addresses;
  writeU(users);
  const { password, ...safe } = users[idx];
  res.json(safe);
};