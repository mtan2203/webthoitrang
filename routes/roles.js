const express = require('express');
const {
  getRoles,
  createRole
} = require('../controllers/roleController');

const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router.use(protect);
router.use(authorize('admin')); // Chỉ admin set role system

router
  .route('/')
  .get(getRoles)
  .post(createRole);

module.exports = router;
