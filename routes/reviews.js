const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/reviewsController');
const { verifyToken } = require('../middleware/auth');

router.get('/:pid',    ctrl.getForProduct);
router.post('/:pid',   verifyToken, ctrl.add);

module.exports = router;