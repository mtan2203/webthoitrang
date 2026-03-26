const express = require('express');
const {
  createOrder,
  getMyOrders
} = require('../controllers/orderController');

const router = express.Router();
const { protect } = require('../middlewares/auth');

router.use(protect);

router
  .route('/')
  .post(createOrder);

router
  .route('/myorders')
  .get(getMyOrders);

module.exports = router;
