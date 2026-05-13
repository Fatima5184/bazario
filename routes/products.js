const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/productsController');

router.get('/',         ctrl.getAll);
router.get('/search',   ctrl.search);
router.get('/:id',      ctrl.getOne);

module.exports = router;