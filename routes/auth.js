const express = require('express');
const {
  register,
  login,
  getProfile
} = require('../controllers/authController');

const router = express.Router();
const { protect } = require('../middlewares/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);

module.exports = router;
