const Review = require('../models/Review');
const Product = require('../models/Product');
const { ErrorResponse } = require('../utils/helpers');

// @desc    Get all reviews
// @route   GET /api/reviews
// @route   GET /api/products/:productId/reviews
// @access  Public
exports.getReviews = async (req, res, next) => {
  try {
    let query;
    if (req.params.productId) {
      query = Review.find({ product: req.params.productId, isVisible: true });
    } else {
      query = Review.find(); // Cho Admin xem toàn bộ
    }

    const reviews = await query.populate('user', 'name avatar');
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (err) {
    next(err);
  }
};

// @desc    Add review
// @route   POST /api/products/:productId/reviews
// @access  Private
exports.addReview = async (req, res, next) => {
  try {
    req.body.product = req.params.productId;
    req.body.user = req.user.id;

    const product = await Product.findById(req.params.productId);
    if (!product) {
      return next(new ErrorResponse(`No product found with id of ${req.params.productId}`, 404));
    }

    // TODO: Verify user has purchased this product and status="Delivered" (Lọc chặt chẽ đơn hàng)
    // Tạm thời bỏ qua filter chặt chẽ đễ dễ test

    const review = await Review.create(req.body);

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};
