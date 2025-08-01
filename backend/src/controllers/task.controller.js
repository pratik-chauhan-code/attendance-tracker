const { Task, User } = require('../models');

// ADMIN: Assign task to employee
exports.assignTask = async (req, res) => {
  try {
    // console.log("📥 Received request:", req.body);

    const { employeeId, title, description, dueDate } = req.body;

    if (!employeeId) {
      return res.status(400).json({ message: 'employeeId is required' });
    }

    const task = await Task.create({
      employeeId,
      title,
      description,
      dueDate,
      status: 'pending',
    });

    res.status(201).json(task);
  } catch (err) {
    console.error('🔥 Error assigning task:', err);
    res.status(500).json({ message: 'Failed to assign task', error: err.message });
  }
};


// ADMIN: Get all tasks with employee info
exports.getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      include: [
        {
          model: User,
          as: 'employee',
          attributes: ['id', 'username', 'role'],
        },
      ],
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: err.message });
  }
};

// EMPLOYEE: Get only logged-in employee's tasks
exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { employeeId: req.user.id },
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your tasks', error: err.message });
  }
};

// EMPLOYEE: Update status of assigned task
exports.updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: {
        id: req.params.taskId,
        employeeId: req.user.id,
      },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found or not assigned to you' });
    }

    task.status = req.body.status || task.status;
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update task status', error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      where: { role: 'employee' },
      attributes: ['id','username'],
    });
    // console.log(users, 'users');
    
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};
