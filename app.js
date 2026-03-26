const express = require('express');
const path = require('path');
const logger = require('morgan');
const cors = require('cors');
const dotenv = require('dotenv');

// Load config
dotenv.config();

const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

// Connect Database
connectDB();

const app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors()); // Allow cross-origin

// Set static folder - cho phép truy cập ảnh từ thư mục uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes (tất cả mount vào /api)
app.use('/api', routes);

// Base route fallback
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Global error handler (dùng cho try/catch ở controller)
app.use(errorHandler);

module.exports = app;
