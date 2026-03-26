const express = require('express');
const {
  getInventories,
  createInventory
} = require('../controllers/inventoryController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

// Yêu cầu quyền admin/staff
router.use(protect);
router.use(authorize('admin', 'staff'));

router
  .route('/')
  .get(getInventories)
  .post(createInventory);

module.exports = router;
