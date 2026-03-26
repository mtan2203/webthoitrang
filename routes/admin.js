const express = require('express');
const {
  getDashboardStats,
  getTopProducts,
  getRecentOrders
} = require('../controllers/adminController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { adminOnly } = require('../middlewares/adminOnly');

router.use(protect);
router.use(adminOnly); // Chỉ Admin xem số liệu hệ thống

router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/top-products', getTopProducts);
router.get('/dashboard/recent-orders', getRecentOrders);

module.exports = router;
