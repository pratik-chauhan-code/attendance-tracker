// const db = require('../models');
// const Leave = db.Leave;
// const User = db.User;

// // Create Leave Request
// exports.createLeave = async (req, res) => {
//   try {
//     const { userId, fromDate, toDate, reason } = req.body;
//     const leave = await Leave.create({ userId, fromDate, toDate, reason });
//     res.status(201).json(leave);
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to create leave request', error: err.message });
//   }
// };

// // Get All Leave Requests (admin)
// exports.getAllLeaves = async (req, res) => {
//   try {
//     const leaves = await Leave.findAll({ include: [{ model: User, attributes: ['username'] }] });
//     res.json(leaves);
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to fetch leave requests', error: err.message });
//   }
// };

// // Get Leaves by User ID
// exports.getLeavesByUser = async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const leaves = await Leave.findAll({ where: { userId } });
//     res.json(leaves);
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to fetch user leaves', error: err.message });
//   }
// };

// // Update Leave Status
// exports.updateLeaveStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;
//     const leave = await Leave.findByPk(id);
//     if (!leave) return res.status(404).json({ message: 'Leave not found' });

//     leave.status = status;
//     await leave.save();
//     res.json(leave);
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to update status', error: err.message });
//   }
// };




const db = require('../models');
const Leave = db.Leave;
const User = db.User;

// ✅ Create Leave Request
exports.createLeave = async (req, res) => {
  try {
    const { userId, fromDate, toDate, reason, leaveType } = req.body;

    // Validate leaveType
    if (leaveType && !['Paid', 'Unpaid'].includes(leaveType)) {
      return res.status(400).json({ message: 'Invalid leave type' });
    }

    const leave = await Leave.create({
      userId,
      fromDate,
      toDate,
      reason,
      leaveType: leaveType || 'Unpaid', // fallback to Unpaid
    });

    res.status(201).json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create leave request', error: err.message });
  }
};

// ✅ Get All Leave Requests (Admin)
exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      include: [
        {
          model: User,
          attributes: ['username'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch leave requests', error: err.message });
  }
};

// ✅ Get Leaves by User ID
exports.getLeavesByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const leaves = await Leave.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user leaves', error: err.message });
  }
};

// ✅ Update Leave Status & Type (Admin Approval)
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, leaveType } = req.body;

    const leave = await Leave.findByPk(id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    // Optional: validate status + leaveType
    if (status && !['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    if (leaveType && !['Paid', 'Unpaid'].includes(leaveType)) {
      return res.status(400).json({ message: 'Invalid leave type' });
    }

    leave.status = status || leave.status;
    if (leaveType) leave.leaveType = leaveType;

    await leave.save();

    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
};
