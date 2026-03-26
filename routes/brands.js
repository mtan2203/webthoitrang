const express = require('express');
const {
  getBrands,
  createBrand
} = require('../controllers/brandController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router
  .route('/')
  .get(getBrands)
  .post(protect, authorize('admin'), createBrand);

module.exports = router;
