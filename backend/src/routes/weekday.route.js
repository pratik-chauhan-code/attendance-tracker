const express = require('express');
const router = express.Router();

const {
  getAllWeekdays,
  updateWeekday,
} = require('../controllers/weekday.controller');

const authenticate = require('../middlewares/auth.middleware');
const isAdmin = require('../middlewares/isAdmin.middleware');

// 🔓 Public: Get current weekday config
router.get('/current', getAllWeekdays);

// 🔐 Admin Protected: Update weekday config by ID
router.put('/update/:id', authenticate, isAdmin, updateWeekday);

module.exports = router;
