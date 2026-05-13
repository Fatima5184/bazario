const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ordersController');
const { verifyToken } = require('../middleware/auth');

router.post('/',    verifyToken, ctrl.place);
router.get('/mine', verifyToken, ctrl.myOrders);

module.exports = router;