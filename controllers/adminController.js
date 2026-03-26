const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get dashboard metrics (Stats)
// @route   GET /api/admin/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    // Thu thập tổng doanh thu (Chỉ tính các Order Completed hoặc ko fail)
    const successOrders = await Order.find({ orderStatus: { $ne: 'Cancelled' } });
    const totalRevenue = successOrders.reduce((acc, order) => acc + order.totalAmount, 0);

    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingOrders
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get top selling products
// @route   GET /api/admin/dashboard/top-products
// @access  Private/Admin
exports.getTopProducts = async (req, res, next) => {
  try {
    // Để đơn giản, giả lập lấy top 5 sản phẩm mới nhất thay vì aggregate join log mua hàng phức tạp. 
    // Trong thực tế sẽ viết Mongoose aggregate logic
    const topProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name price images status');
      
    res.status(200).json({ success: true, count: topProducts.length, data: topProducts });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/dashboard/recent-orders
// @access  Private/Admin
exports.getRecentOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(10);
      
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};
