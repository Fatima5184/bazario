const fs   = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const FILE  = path.join(__dirname, '../data/reviews.json');
const read  = () => JSON.parse(fs.readFileSync(FILE, 'utf-8'));
const write = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));

exports.getForProduct = (req, res) => {
  res.json(read().filter(r => r.productId === req.params.pid));
};

exports.add = (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment)
    return res.status(400).json({ error: 'Rating and comment required' });

  const review = {
    id: uuidv4(),
    productId: req.params.pid,
    userId: req.user.id,
    userName: req.user.name,
    rating: Number(rating),
    comment,
    date: new Date().toISOString()
  };
  const reviews = read();
  reviews.push(review);
  write(reviews);
  res.status(201).json(review);
};