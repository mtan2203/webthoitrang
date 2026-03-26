const Inventory = require('../models/Inventory');

// @desc    Get all inventories
// @route   GET /api/inventories
// @access  Private/Admin
exports.getInventories = async (req, res, next) => {
  try {
    const inventories = await Inventory.find().populate('product', 'name');
    res.status(200).json({ success: true, count: inventories.length, data: inventories });
  } catch (err) {
    next(err);
  }
};

// @desc    Set inventory stock
// @route   POST /api/inventories
// @access  Private/Admin|Staff
exports.createInventory = async (req, res, next) => {
  try {
    const { product, size, color, quantity } = req.body;
    
    // Check nếu đã tồn tại thì update cộng thêm
    let inventory = await Inventory.findOne({ product, size, color });
    
    if (inventory) {
      inventory.quantity += quantity;
      await inventory.save();
    } else {
      inventory = await Inventory.create({ product, size, color, quantity });
    }

    res.status(201).json({ success: true, data: inventory });
  } catch (err) {
    next(err);
  }
};
