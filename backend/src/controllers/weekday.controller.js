const { Weekday } = require('../models');

// ✅ GET all weekdays (sorted by id)
exports.getAllWeekdays = async (req, res) => {
  try {
    const weekdays = await Weekday.findAll({ order: [['id', 'ASC']] });
    res.json(weekdays);
  } catch (err) {
    console.error('Error fetching weekdays:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ UPDATE weekday's isActive status
exports.updateWeekday = async (req, res) => {
  try {
    const id = parseInt(req.params.id); // convert string to number safely
    const { isActive } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid weekday ID' });
    }

    const weekday = await Weekday.findByPk(id);
    if (!weekday) {
      return res.status(404).json({ message: 'Weekday not found' });
    }

    // Validate isActive is a boolean
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: '`isActive` must be a boolean' });
    }

    weekday.isActive = isActive;
    await weekday.save();

    res.json({ message: 'Weekday updated successfully', weekday });
  } catch (err) {
    console.error('Error updating weekday:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
