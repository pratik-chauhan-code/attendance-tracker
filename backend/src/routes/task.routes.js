const express = require('express');
const router = express.Router();

const authenticate = require('../middlewares/auth.middleware');
const isAdmin = require('../middlewares/isAdmin.middleware');
const taskController = require('../controllers/task.controller');

// ✅ Get all employees (for task assignment dropdown)
router.get('/users', authenticate,  taskController.getAllUsers);

// ✅ Get all tasks (admin)
router.get('/all-tasks', authenticate,  taskController.getAllTasks);

// ✅ Assign a task (admin)
router.post('/assign', authenticate,  taskController.assignTask);

// ✅ Get employee tasks
router.get('/my-tasks', authenticate, taskController.getMyTasks);

// ✅ Update task status
router.put('/:taskId/status', authenticate, taskController.updateTaskStatus);

module.exports = router;
