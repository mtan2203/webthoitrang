const express = require('express');
const { uploadSingle, uploadMultiple } = require('../controllers/uploadController');
const upload = require('../middlewares/upload');

const router = express.Router();
const { protect } = require('../middlewares/auth');

router.post('/', protect, upload.single('image'), uploadSingle);
router.post('/multiple', protect, upload.array('images', 5), uploadMultiple);

module.exports = router;
