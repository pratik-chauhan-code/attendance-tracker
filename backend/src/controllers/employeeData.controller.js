const { EmployeeData } = require('../models');
const path = require('path');

// ✅ Create Employee Data (with optional profile image)
exports.create = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized: No user ID' });
    }

    const existing = await EmployeeData.findOne({ where: { userId } });
    if (existing) {
      return res.status(409).json({ error: 'Employee data already exists for this user' });
    }

    const profileImage = req.file ? `/uploads/${req.file.filename}` : null;

    const payload = {
      ...req.body,
      profileImage,
      userId,
    };

    const data = await EmployeeData.create(payload);
    res.status(201).json(data);
  } catch (err) {
    console.error('🔴 Error in create:', err);
    res.status(500).json({ error: 'Failed to create employee data' });
  }
};

// ✅ Get Single Employee Data by userId
exports.getOne = async (req, res) => {
  try {
    const userId = req.params.userId;

    const data = await EmployeeData.findOne({ where: { userId } });
    if (!data) return res.status(404).json({ error: 'Employee data not found' });
    // console.log('👀 Requested userId:', req.params.userId);
    res.json(data);
  } catch (err) {
    console.error('🔴 Error in getOne:', err);
    res.status(500).json({ error: 'Failed to fetch employee data' });
  }
};

// ✅ Update Employee Data
exports.update = async (req, res) => {
  try {
    const userId = req.params.userId;

    const existing = await EmployeeData.findOne({ where: { userId } });
    if (!existing) return res.status(404).json({ error: 'Employee data not found' });

    // Handle optional image update
    const profileImage = req.file ? `/uploads/${req.file.filename}` : existing.profileImage;

    const payload = {
      ...req.body,
      profileImage,
    };

    await EmployeeData.update(payload, { where: { userId } });
    res.json({ message: 'Employee data updated successfully' });
  } catch (err) {
    console.error('🔴 Error in update:', err);
    res.status(500).json({ error: 'Failed to update employee data' });
  }
};

// ✅ Delete Employee Data (optional if needed)
exports.delete = async (req, res) => {
  try {
    const userId = req.params.userId;

    const deleted = await EmployeeData.destroy({ where: { userId } });
    if (!deleted) return res.status(404).json({ error: 'Employee data not found' });

    res.json({ message: 'Employee data deleted successfully' });
  } catch (err) {
    console.error('🔴 Error in delete:', err);
    res.status(500).json({ error: 'Failed to delete employee data' });
  }
};

// ✅ Get All (Admin use case maybe)
exports.getAll = async (req, res) => {
  try {
    const all = await EmployeeData.findAll();
    res.json(all);
  } catch (err) {
    console.error('🔴 Error in getAll:', err);
    res.status(500).json({ error: 'Failed to fetch all employee data' });
  }
};
