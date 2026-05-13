const express = require('express');
const cors    = require('cors');
const path    = require('path');

const authRouter     = require('./routes/auth');
const productsRouter = require('./routes/products');
const ordersRouter   = require('./routes/orders');
const usersRouter    = require('./routes/users');
const reviewsRouter  = require('./routes/reviews');
const adminRouter    = require('./routes/admin');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth',     authRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders',   ordersRouter);
app.use('/api/users',    usersRouter);
app.use('/api/reviews',  reviewsRouter);
app.use('/api/admin',    adminRouter);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Bazario running at http://localhost:${PORT}`);
});