const Product = require('../models/Product');
const { ErrorResponse } = require('../utils/helpers');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    // Bỏ qua lọc tạm thời (nâng cấp thêm sort, pagination sau)
    const reqQuery = { ...req.query };
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);
    
    // Chỉ lấy product active nếu là user bth, query sau
    reqQuery.status = 'active';

    const products = await Product.find(reqQuery)
      .populate('category', 'name slug')
      .populate('brand', 'name slug');

    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('brand', 'name')
      .populate('reviews')
      .populate('inventory');
      
    if (!product) return next(new ErrorResponse('Product not found', 404));

    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin|Staff
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin|Staff
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return next(new ErrorResponse('Product not found', 404));
    
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));
    
    // Soft delete -> chuyển status thành inactive
    product.status = 'inactive';
    await product.save();
    
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
