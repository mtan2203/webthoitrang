const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Models
const User = require('../models/User');
const Role = require('../models/Role');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');

dotenv.config({ path: '../.env' });
if (!process.env.MONGO_URI) dotenv.config();

const connectDB = require('./db');
connectDB();

const importData = async () => {
  try {
    // 1. Dọn dẹp Database (Bỏ đi nếu chỉ muốn thêm mới ko xóa cũ)
    await Product.deleteMany();
    await Category.deleteMany();
    await Brand.deleteMany();
    await Inventory.deleteMany();
    await Review.deleteMany();
    await Coupon.deleteMany();
    // Chúng ta không xóa User/Role để giữ lại Admin của bạn đã tạo

    console.log('Clearing old shop data... Done!');

    // 2. Lấy role cho User mẫu
    const customerRole = await Role.findOne({ name: 'customer' });
    const admin = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@fashion.com' });

    // Sinh 2 khách hàng mẫu
    const customer1 = await User.create({
      name: 'Nguyễn Văn Khách',
      email: 'khachhang1@gmail.com',
      password: 'password123',
      phone: '0987654321',
      role: customerRole._id,
      isActive: true
    });

    const customer2 = await User.create({
      name: 'Trần Thị Mua Sắm',
      email: 'khachhang2@gmail.com',
      password: 'password123',
      phone: '0123456789',
      role: customerRole._id,
      isActive: true
    });

    // 3. Tạo Brands
    const brandsData = await Brand.insertMany([
      { name: 'Nike', slug: 'nike', description: 'Just Do It' },
      { name: 'Gucci', slug: 'gucci', description: 'Luxury Italian Fashion' },
      { name: 'Zara', slug: 'zara', description: 'Fast Fashion' },
      { name: 'Uniqlo', slug: 'uniqlo', description: 'LifeWear' }
    ]);

    // 4. Tạo Categories
    const categoriesData = await Category.insertMany([
      { name: 'Áo Nam', slug: 'ao-nam', description: 'Thời trang nam' },
      { name: 'Áo Nữ', slug: 'ao-nu', description: 'Thời trang nữ' },
      { name: 'Quần Jeans', slug: 'quan-jeans', description: 'Quần bò thời thượng' },
      { name: 'Giày Thể Thao', slug: 'giay-the-thao', description: 'Năng động' }
    ]);

    // 5. Tạo Products
    const productsData = await Product.insertMany([
      {
        name: 'Áo Thun Nam Uniqlo Cổ Tròn',
        description: 'Áo thun mặc mát mẻ mùa hè, chất liệu cotton 100%.',
        price: 350000,
        salePrice: 299000,
        images: ['/uploads/ao-thun-1.jpg', '/uploads/ao-thun-2.jpg'],
        category: categoriesData[0]._id, // Áo Nam
        brand: brandsData[3]._id,        // Uniqlo
        sizes: ['M', 'L', 'XL'],
        colors: ['Trắng', 'Đen', 'Xám'],
        gender: 'men',
        status: 'active'
      },
      {
        name: 'Giày Thể Thao Nike Air Max',
        description: 'Giày chạy bộ êm ái, đế đệm bật siêu mượt.',
        price: 2500000,
        salePrice: 2190000,
        images: ['/uploads/nike-1.jpg'],
        category: categoriesData[3]._id, // Giày Thể Thao
        brand: brandsData[0]._id,        // Nike
        sizes: ['40', '41', '42', '43'],
        colors: ['Trắng Đỏ', 'Đen Tuyền'],
        gender: 'unisex',
        status: 'active'
      },
      {
        name: 'Đầm Nữ Dạ Hội Gucci Sang Trọng',
        description: 'Đầm thiết kế đặc biệt cho các quý cô đi tiệc.',
        price: 15500000,
        images: ['/uploads/gucci-dam.jpg'],
        category: categoriesData[1]._id, // Áo Nữ
        brand: brandsData[1]._id,        // Gucci
        sizes: ['S', 'M'],
        colors: ['Đỏ Cam', 'Hồng Pastel'],
        gender: 'women',
        status: 'active'
      }
    ]);

    // 6. Tạo Tồn Kho (Inventory) - Điền số lượng ngẫu nhiên cho SP
    for (let product of productsData) {
      for (let size of product.sizes) {
         for (let color of product.colors) {
           await Inventory.create({
             product: product._id,
             size: size,
             color: color,
             quantity: Math.floor(Math.random() * 50) + 10 // random 10 - 60 cái
           });
         }
      }
    }

    // 7. Tạo Reviews mẫu cho sản phẩm đầu tiên
    await Review.create({
      user: customer1._id,
      product: productsData[0]._id, // Áo Uniqlo
      rating: 5,
      comment: 'Áo mặc rất mát, giặt không bị xù lông!'
    });

    await Review.create({
      user: customer2._id,
      product: productsData[0]._id,
      rating: 4,
      comment: 'Giao hàng hơi chậm nhưng chất lượng áo ok.'
    });

    // 8. Tạo mã giảm giá (Coupon)
    await Coupon.create({
      code: 'SUMMER2024',
      discountType: 'percent',
      discountValue: 15, // 15%
      minOrderAmount: 500000,
      expiresAt: new Date('2024-12-31')
    });

    await Coupon.create({
      code: 'GIAM50K',
      discountType: 'fixed',
      discountValue: 50000, // 50k VNĐ
      minOrderAmount: 200000,
      expiresAt: new Date('2024-12-31')
    });

    console.log('✅ THÀNH CÔNG! ĐẠ TRUYỀN FULL DỮ LIỆU CỬA HÀNG VÀO DATABASE!');
    process.exit();

  } catch (err) {
    console.error(`❌ Lỗi: ${err.message}`);
    process.exit(1);
  }
};

importData();
