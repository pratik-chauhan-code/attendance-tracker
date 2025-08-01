const express = require('express');
const router = express.Router();
const {
  addHoliday,
  getAllHolidays,
  deleteHoliday,
} = require('../controllers/holiday.controller');

router.post('/add', addHoliday);
router.get('/all', getAllHolidays);
router.delete('/:id', deleteHoliday);

module.exports = router;
