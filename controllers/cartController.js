const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { ErrorResponse } = require('../utils/helpers');

// @desc    Get user cart
// @route   GET /api/carts
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate('items.product', 'name price images');
    
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [], totalPrice: 0 });
    }

    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

// @desc    Add item to cart
// @route   POST /api/carts
// @access  Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, size, color } = req.body;

    const product = await Product.findById(productId);
    if (!product) return next(new ErrorResponse('Product not found', 404));

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [], totalPrice: 0 });
    }

    // Check if item already exists in cart with same size & color
    const itemIndex = cart.items.findIndex(p => 
      p.product.toString() === productId && p.size === size && p.color === color
    );

    if (itemIndex > -1) {
      // Update quantity
      cart.items[itemIndex].quantity += quantity;
      cart.items[itemIndex].price = product.salePrice || product.price; // Update latest price
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        size,
        color,
        price: product.salePrice || product.price
      });
    }

    // Recalculate total price
    cart.totalPrice = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    await cart.save();
    
    // Trả về cart mới đã update
    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images');
    res.status(200).json({ success: true, data: updatedCart });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/carts/:itemId
// @access  Private
exports.removeFromCart = async (req, res, next) => {
    try {
      const cart = await Cart.findOne({ user: req.user.id });
      if (!cart) return next(new ErrorResponse('Cart not found', 404));
  
      cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
      
      cart.totalPrice = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
      await cart.save();
  
      res.status(200).json({ success: true, data: cart });
    } catch (err) {
      next(err);
    }
  };
