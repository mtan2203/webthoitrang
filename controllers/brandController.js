const Brand = require('../models/Brand');
const slugify = require('slugify');

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
exports.getBrands = async (req, res, next) => {
  try {
    const brands = await Brand.find({ isActive: true });
    res.status(200).json({ success: true, count: brands.length, data: brands });
  } catch (err) {
    next(err);
  }
};

// @desc    Create brand
// @route   POST /api/brands
// @access  Private/Admin
exports.createBrand = async (req, res, next) => {
  try {
    if (req.body.name && !req.body.slug) {
      req.body.slug = slugify(req.body.name, { lower: true });
    }
    const brand = await Brand.create(req.body);
    res.status(201).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};
