const express = require('express');
const {
  getCart,
  addToCart,
  removeFromCart
} = require('../controllers/cartController');

const router = express.Router();
const { protect } = require('../middlewares/auth');

router.use(protect); // Yêu cầu đăng nhập toàn bộ route card

router
  .route('/')
  .get(getCart)
  .post(addToCart);

router
  .route('/:itemId')
  .delete(removeFromCart);

module.exports = router;
