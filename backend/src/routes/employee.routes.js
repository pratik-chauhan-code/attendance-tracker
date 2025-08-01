const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  updateEmployee,
  generateInvoice,
} = require('../controllers/employee.controller');

router.get('/all-employee', getAllEmployees);
router.put('/update/:id', updateEmployee);
router.get('/:id/invoice', generateInvoice);

module.exports = router;
