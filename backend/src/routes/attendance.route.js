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
  getTodayCount,
} = require('../controllers/attendance.controller');

// ========== Employee Routes ==========

// ✅ Clock In (only if employee has filled profile)
router.post('/clock-in', authenticate, checkEmployeeData, clockIn);

// ✅ Clock Out
router.post('/clock-out', authenticate, clockOut);

// ✅ View Today's Attendance (self)
router.get('/today', authenticate, todayHistory);

// ✅ Monthly Summary for logged-in user
router.get('/monthly-summary', authenticate, monthlySummary);

// ========== Admin Routes ==========

// ✅ View all users' attendance logs (admin only)
router.get('/all-attendance', authenticate, allAttendance);

// ✅ Count of users who clocked in today
router.get('/today-count', authenticate, getTodayCount);

module.exports = router;
