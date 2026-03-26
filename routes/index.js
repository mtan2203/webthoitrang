const express = require('express');
const router = express.Router();

// Import tất cả routes con
const auth = require('./auth');
const users = require('./users');
const products = require('./products');
const categories = require('./categories');
const brands = require('./brands');
const carts = require('./carts');
const orders = require('./orders');
const inventories = require('./inventories');
const reviews = require('./reviews');
const coupons = require('./coupons');
const roles = require('./roles');
const upload = require('./upload');
const admin = require('./admin');

// Đăng ký routes vào router chính
router.use('/auth', auth);
router.use('/users', users);
router.use('/products', products);
router.use('/categories', categories);
router.use('/brands', brands);
router.use('/carts', carts);
router.use('/orders', orders);
router.use('/inventories', inventories);
router.use('/reviews', reviews);
router.use('/coupons', coupons);
router.use('/roles', roles);
router.use('/upload', upload);
router.use('/admin', admin);

module.exports = router;
