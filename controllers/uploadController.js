// @desc    Upload single image
// @route   POST /api/upload
// @access  Private (Auth only)
exports.uploadSingle = (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a valid image file' });
    }
    
    // Trả về url path để lưu vào DB (vd: /uploads/img-123.jpg)
    const url = `/${req.file.path.replace(/\\/g, '/')}`; // Hỗ trợ window path
    
    res.status(200).json({
      success: true,
      data: url
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload multiple images
// @route   POST /api/upload/multiple
// @access  Private (Auth only)
exports.uploadMultiple = (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload valid image files' });
    }

    const urls = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);

    res.status(200).json({
      success: true,
      data: urls
    });
  } catch (err) {
    next(err);
  }
};
