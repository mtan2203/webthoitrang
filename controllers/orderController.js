const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Inventory = require('../models/Inventory');
const { ErrorResponse } = require('../utils/helpers');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod, couponId } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart || cart.items.length === 0) {
      return next(new ErrorResponse('Cart is empty', 400));
    }

    // TODO: Validate coupon and calculate discount

    // Check inventory for each item
    for (const item of cart.items) {
      const stock = await Inventory.findOne({
        product: item.product,
        size: item.size,
        color: item.color
      });

      if (!stock || stock.quantity < item.quantity) {
         return next(new ErrorResponse(`Not enough stock for ${item.product} (Size: ${item.size}, Color: ${item.color})`, 400));
      }
    }

    // Create Order
    const orderItems = cart.items.map(item => ({
      product: item.product,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      price: item.price,
      name: 'Resolved automatically in production setup' // Giả lập lưu name
    }));

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      totalAmount: cart.totalPrice, // Giả định chưa tính discount
      coupon: couponId || undefined,
      discountAmount: 0 // Giả định
    });

    // Reduce inventory (Deduct stock)
    for (const item of cart.items) {
      const stock = await Inventory.findOne({
        product: item.product,
        size: item.size,
        color: item.color
      });
      stock.quantity -= item.quantity;
      await stock.save();
    }

    // Clear cart (Xóa item thay vì xóa cả object giỏ)
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('items.product', 'name images');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};
