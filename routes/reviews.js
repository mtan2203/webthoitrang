const express = require('express');
const {
  getReviews,
  addReview
} = require('../controllers/reviewController');

const router = express.Router({ mergeParams: true }); // Để merge param route product vào
const { protect } = require('../middlewares/auth');

router
  .route('/')
  .get(getReviews)
  .post(protect, addReview); // User login nới được đánh giá

module.exports = router;
