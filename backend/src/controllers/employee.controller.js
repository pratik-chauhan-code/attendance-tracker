const { User } = require('../models');
const path = require('path');

// @desc    Get all employees
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await User.findAll({ where: { role: 'employee' } });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error });
  }
};

// @desc    Update employee
exports.updateEmployee = async (req, res) => {
  const { id } = req.params;
  const { username, email } = req.body;

  try {
    const employee = await User.findByPk(id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    employee.username = username || employee.username;
    employee.email = email || employee.email;

    await employee.save();
    res.json({ message: 'Employee updated successfully', employee });
  } catch (error) {
    res.status(500).json({ message: 'Error updating employee', error });
  }
};

// @desc    Generate invoice (dummy PDF path)
exports.generateInvoice = async (req, res) => {
  const { id } = req.params;
  try {
    const employee = await User.findByPk(id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const invoice = {
      employee: employee.username,
      month: 'July 2025',
      amount: '₹25,000',
      pdfPath: `/invoices/${employee.id}-invoice.pdf`, // mocked
    };

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Error generating invoice', error });
  }
};
