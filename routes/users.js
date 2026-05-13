const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/usersController');
const { verifyToken } = require('../middleware/auth');

router.get('/wishlist',         verifyToken, ctrl.getWishlist);
router.post('/wishlist/:pid',   verifyToken, ctrl.toggleWishlist);
router.get('/cart',             verifyToken, ctrl.getCart);
router.post('/cart',            verifyToken, ctrl.updateCart);
router.put('/profile',          verifyToken, ctrl.updateProfile);

module.exports = router;