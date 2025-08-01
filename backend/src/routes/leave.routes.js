const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leave.Controller'); // ✅ lowercase filename

// POST /api/leave → Create leave request
router.post('/', leaveController.createLeave);

// GET /api/leave/all-leave → Get all leave requests (Admin)
router.get('/all-leave', leaveController.getAllLeaves);

// GET /api/leave/user/:userId → Get leaves by specific user
router.get('/user/:userId', leaveController.getLeavesByUser);

// PUT /api/leave/:id → Update leave status + type (Admin)
router.put('/:id', leaveController.updateLeaveStatus);

module.exports = router;
