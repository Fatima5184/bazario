const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/adminController');
const { verifyAdmin } = require('../middleware/auth');

router.get('/stats',          verifyAdmin, ctrl.stats);
router.get('/products',       verifyAdmin, ctrl.getProducts);
router.post('/products',      verifyAdmin, ctrl.addProduct);
router.put('/products/:id',   verifyAdmin, ctrl.editProduct);
router.delete('/products/:id',verifyAdmin, ctrl.deleteProduct);
router.get('/orders',         verifyAdmin, ctrl.getOrders);
router.put('/orders/:id',     verifyAdmin, ctrl.updateOrderStatus);
router.get('/users',          verifyAdmin, ctrl.getUsers);

module.exports = router;