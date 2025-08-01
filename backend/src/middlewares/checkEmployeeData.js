const { EmployeeData } = require('../models');

const checkEmployeeData = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized: No user ID found' });
    }

    const data = await EmployeeData.findOne({ where: { userId } });

    if (!data) {
      return res.status(400).json({
        error: 'Please complete your employee profile before clocking in.',
      });
    }

    next(); // all good, move to clock-in controller
  } catch (err) {
    console.error('Error in checkEmployeeData middleware:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = checkEmployeeData;
