const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/auth.middleware');
const checkEmployeeData = require('../middlewares/checkEmployeeData');

const {
  clockIn,
  clockOut,
  allAttendance,
  todayHistory,
  monthlySummary,
} = require('../controllers/attendance.controller');

// ========== Employee Routes ==========

// 👇 Employee must have data filled to clock-in
router.post('/clock-in', authenticate, checkEmployeeData, clockIn);
router.post('/clock-out', authenticate, clockOut);

router.get('/today', authenticate, todayHistory); // today's raw logs
router.get('/monthly-summary', authenticate, monthlySummary); // summarized monthly data

// ========== Admin Routes ==========
router.get('/all-attendance', authenticate, allAttendance); // all users' summary

module.exports = router;
