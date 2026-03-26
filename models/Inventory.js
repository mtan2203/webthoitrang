const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  size: {
    type: String,
    required: true
  },
  color: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  warehouse: {
    type: String,
    default: 'Main Warehouse'
  }
}, {
  timestamps: true
});

// Composite index cho quản lý tồn kho dễ dàng hơn
inventorySchema.index({ product: 1, size: 1, color: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);
