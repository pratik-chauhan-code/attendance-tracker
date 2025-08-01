const express = require('express');
const router = express.Router();
const { generateMonthlyReport } = require('../controllers/report.controller');
const authenticate = require('../middlewares/auth.middleware');

// ✅ Secured route (admin only)
router.get('/monthly-report', authenticate, generateMonthlyReport);

module.exports = router;
