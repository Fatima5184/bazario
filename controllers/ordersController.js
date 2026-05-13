const fs   = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const FILE  = path.join(__dirname, '../data/orders.json');
const read  = () => JSON.parse(fs.readFileSync(FILE, 'utf-8'));
const write = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

exports.place = (req, res) => {
  const { items, address, total } = req.body;
  if (!items || !items.length || !address)
    return res.status(400).json({ error: 'Items and address required' });

  const order = {
    id: uuidv4(),
    userId: req.user.id,
    userName: req.user.name,
    items,
    address,
    total,
    status: 'Pending',
    placedAt: new Date().toISOString()
  };
  const orders = read();
  orders.push(order);
  write(orders);
  res.status(201).json(order);
};

exports.myOrders = (req, res) => {
  const orders = read().filter(o => o.userId === req.user.id);
  res.json(orders.reverse());
};