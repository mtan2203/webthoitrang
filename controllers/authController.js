const crypto = require('crypto');
const User = require('../models/User');
const Role = require('../models/Role');
const { generateToken, ErrorResponse } = require('../utils/helpers');
const sendEmail = require('../utils/sendEmail');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Default role là customer
    let role = await Role.findOne({ name: 'customer' });
    if (!role) {
      role = await Role.create({ name: 'customer' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role._id
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorResponse('Please provide an email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password').populate('role');

    if (!user || user.isActive === false) {
      return next(new ErrorResponse('Invalid credentials or inactive account', 401));
    }

    const isMatch = await require('bcryptjs').compare(password, user.password);

    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('role', 'name').populate('addresses');
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role.name || user.role // Handle populated or Unpopulated
    }
  });
};
