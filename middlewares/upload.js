const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Tạo thư mục nếu chưa có (Multer xử lý khi upload)
const UPLOAD_PATH = process.env.UPLOAD_PATH || 'uploads';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_PATH);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(4).toString('hex');
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    // Chỉ upload image
    cb(null, true);
  } else {
    cb(new Error('Please upload only images'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: process.env.MAX_FILE_SIZE || 5242880 // Default 5MB
  },
  fileFilter: fileFilter
});

module.exports = upload;
