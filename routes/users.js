const express = require('express');
const {
  getUsers,
  getUser,
  updateUser
} = require('../controllers/userController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');
const { adminOnly } = require('../middlewares/adminOnly');

// Apply admin protection to all user routes
router.use(protect);
router.use(adminOnly); // Chỉ Admin mới được quản lý User ở route này

router
  .route('/')
  .get(getUsers);

router
  .route('/:id')
  .get(getUser)
  .put(updateUser);

module.exports = router;
