const express = require('express');
const {
  getCategories,
  createCategory
} = require('../controllers/categoryController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router
  .route('/')
  .get(getCategories)
  .post(protect, authorize('admin'), createCategory);

module.exports = router;
