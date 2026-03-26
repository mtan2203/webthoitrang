const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: [true, 'Please add a full name']
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number']
  },
  province: {
    type: String,
    required: [true, 'Please add a province']
  },
  district: {
    type: String,
    required: [true, 'Please add a district']
  },
  ward: {
    type: String,
    required: [true, 'Please add a ward']
  },
  street: {
    type: String,
    required: [true, 'Please add a street address']
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Address', addressSchema);
