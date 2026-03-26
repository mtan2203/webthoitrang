const express = require('express');
const {
  getCoupons,
  createCoupon
} = require('../controllers/couponController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router.use(protect);
router.use(authorize('admin')); // Chỉ admin qlý coupon

router
  .route('/')
  .get(getCoupons)
  .post(createCoupon);

module.exports = router;
