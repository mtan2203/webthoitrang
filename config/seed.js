const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Role = require('../models/Role');

dotenv.config({ path: '../.env' }); // Adjust path as needed depending on where command is run
// Fallback if env path isn't correct from root run:
if (!process.env.MONGO_URI) {
  dotenv.config();
}

const connectDB = require('./db');

connectDB();

const seedData = async () => {
  try {
    // Xóa dữ liệu cũ (Tùy chọn)
    // await Role.deleteMany();
    // await User.deleteMany();

    // 1. Setup Roles
    const roles = ['admin', 'staff', 'customer'];
    for (const roleName of roles) {
      const existingRole = await Role.findOne({ name: roleName });
      if (!existingRole) {
        await Role.create({ name: roleName, description: `Quyền ${roleName}` });
        console.log(`Role ${roleName} created.`);
      }
    }

    // 2. Setup Default Admin
    const adminRole = await Role.findOne({ name: 'admin' });
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fashion.com';
    const adminExist = await User.findOne({ email: adminEmail });

    if (!adminExist) {
        await User.create({
            name: 'Super Admin',
            email: adminEmail,
            password: process.env.ADMIN_PASSWORD || 'admin123456',
            role: adminRole._id,
            isActive: true
        });
        console.log('Default Admin Account created.');
    } else {
        console.log('Admin already exists.');
    }

    console.log('Seeding completed successfully 👍');
    process.exit();
  } catch (error) {
    console.error('Error with data seeding', error);
    process.exit(1);
  }
};

seedData();
