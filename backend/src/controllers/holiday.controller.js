const { Holiday } = require('../models');

// ✅ Add a holiday (single or range)
exports.addHoliday = async (req, res) => {
  try {
    const { title, fromDate, toDate } = req.body;

    // Validate input
    if (!title || !fromDate) {
      return res.status(400).json({ message: 'Title and fromDate are required' });
    }

    const finalToDate = toDate || fromDate;

    const holiday = await Holiday.create({
      title,
      fromDate,
      toDate: finalToDate,
    });

    res.status(201).json({ message: 'Holiday added', data: holiday });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ Get all holidays (sorted)
exports.getAllHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.findAll({
      order: [['fromDate', 'ASC']],
    });
    res.json(holidays);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Delete a holiday
exports.deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;

    const holiday = await Holiday.findByPk(id);
    if (!holiday) return res.status(404).json({ message: 'Holiday not found' });

    await holiday.destroy();
    res.json({ message: 'Holiday deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
