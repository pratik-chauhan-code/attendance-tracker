const { Attendance, Holiday, Weekday } = require('../models');
const { Op } = require('sequelize');
const { DateTime } = require('luxon');

// Helper: Format duration from seconds
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return { h, m, s, totalSeconds: seconds };
}

// CLOCK IN
exports.clockIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = DateTime.now().setZone('Asia/Kolkata');
    const date = now.toISODate(); // YYYY-MM-DD
    const time = now.toFormat('HH:mm:ss');
    const dayName = now.toFormat('cccc'); // 'Monday', etc.

    console.log(userId);
    

    // ❌ Check for holiday (fromDate/toDate logic)
    const isHoliday = await Holiday.findOne({
      where: {
        fromDate: { [Op.lte]: date },
        toDate: { [Op.gte]: date },
      },
    });

    if (isHoliday) {
      return res.status(403).json({
        message: `Cannot clock in. Today is a holiday: ${isHoliday.title}`,
      });
    }

    // ❌ Check for disabled weekday (from Weekday table)
    const weekday = await Weekday.findOne({ where: { dayName } });

    if (!weekday || !weekday.isActive) {
      return res.status(403).json({
        message: `Clock-in not allowed on ${dayName}. Attendance is disabled for this day.`,
      });
    }

    // ✅ Record clock-in
    await Attendance.create({ userId, date, clockIn: time });

    res.json({ message: 'Clock-in recorded', time });
  } catch (err) {
    console.error('Clock-in error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


// CLOCK OUT
exports.clockOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().slice(0, 8);

    const log = await Attendance.findOne({
      where: { userId, date, clockOut: null },
      order: [['createdAt', 'DESC']],
    });

    if (!log) return res.status(400).json({ message: 'No active clock-in found' });

    const inTime = new Date(`${log.date}T${log.clockIn}`);
    const diffSeconds = Math.floor((now - inTime) / 1000);
    const durationData = formatDuration(diffSeconds);

    // Save full breakdown
    log.clockOut = time;
    log.durationMinutes = diffSeconds / 60;
    log.totalMinutes += diffSeconds / 60;

    // Add these 3 new fields if added to model
    log.durationHours = durationData.h;
    log.durationMins = durationData.m;
    log.durationSecs = durationData.s;

    // Overtime & low time
    const lowLimit = 480;
    log.overtime = Math.max(0, log.totalMinutes - lowLimit);
    log.lowTime = Math.max(0, lowLimit - log.totalMinutes);

    await log.save();

    res.json({
      message: '✅ Clock-out recorded',
      time,
      duration: `${durationData.h}h ${durationData.m}m ${durationData.s}s`,
    });
  } catch (err) {
    console.error('❌ Clock-out error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// TODAY HISTORY
exports.todayHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    const logs = await Attendance.findAll({
      where: { userId, date: today },
      order: [['clockIn', 'ASC']],
    });

    let totalSeconds = 0;
    const formattedLogs = logs.map(log => {
      let duration = '--';
      if (log.clockIn && log.clockOut) {
        const inTime = DateTime.fromISO(`${log.date}T${log.clockIn}`);
        const outTime = DateTime.fromISO(`${log.date}T${log.clockOut}`);
        const diff = outTime.diff(inTime, 'seconds').as('seconds');
        totalSeconds += diff;
        const d = formatDuration(diff);
        duration = `${d.h}h ${d.m}m ${d.s}s`;
      }

      return {
        id: log.id,
        clockIn: log.clockIn,
        clockOut: log.clockOut,
        duration,
      };
    });

    const d = formatDuration(totalSeconds);
    const totalTime = `${d.h}h ${d.m}m ${d.s}s`;

    res.json({ date: today, logs: formattedLogs, totalTime });
  } catch (err) {
    console.error('❌ Today history error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ALL ATTENDANCE
exports.allAttendance = async (req, res) => {
  try {
    const logs = await Attendance.findAll({
      include: ['user'],
      order: [['date', 'DESC'], ['clockIn', 'ASC']],
    });

    const grouped = {};
    logs.forEach(log => {
      const key = `${log.userId}_${log.date}`;
      if (!grouped[key]) {
        grouped[key] = {
          username: log.user?.username || 'N/A',
          date: log.date,
          totalMinutes: 0,
        };
      }
      grouped[key].totalMinutes += log.durationMinutes || 0;
    });

    const finalData = Object.values(grouped).map(rec => {
      const lowMinutes = 480;
      const over = Math.max(0, rec.totalMinutes - lowMinutes);
      const low = Math.max(0, lowMinutes - rec.totalMinutes);
      const d = formatDuration(rec.totalMinutes * 60); // convert to seconds

      return {
        username: rec.username,
        date: DateTime.fromISO(rec.date).toFormat('dd LLL yyyy'),
        totalTime: `${d.h}h ${d.m}m ${d.s}s`,
        overTime: over > 0 ? formatDuration(over * 60) : 'not yet',
        lowTime: low > 0 ? formatDuration(low * 60) : '0h 0m 0s',
      };
    });

    res.json(finalData);
  } catch (err) {
    console.error('❌ Error in allAttendance:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// MONTHLY SUMMARY
exports.monthlySummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    const logs = await Attendance.findAll({
      where: {
        userId,
        date: { [Op.gte]: startDate },
      },
      order: [['date', 'ASC']],
    });

    const summaryMap = {};
    logs.forEach(log => {
      if (!summaryMap[log.date]) {
        summaryMap[log.date] = { date: log.date, totalMinutes: 0 };
      }
      summaryMap[log.date].totalMinutes += log.durationMinutes || 0;
    });

    const summaryArray = Object.values(summaryMap).map(entry => {
      const totalSeconds = entry.totalMinutes * 60;
      const d = formatDuration(totalSeconds);

      const diffFrom8h = entry.totalMinutes - 480;
      let overtime = '--';
      let lowTime = '--';

      if (diffFrom8h > 0) {
        const over = formatDuration(diffFrom8h * 60);
        overtime = `${over.h}h ${over.m}m ${over.s}s`;
      } else if (diffFrom8h < 0) {
        const low = formatDuration(Math.abs(diffFrom8h) * 60);
        lowTime = `${low.h}h ${low.m}m ${low.s}s`;
      }

      return {
        date: entry.date,
        totalTime: `${d.h}h ${d.m}m ${d.s}s`,
        overtime,
        lowTime,
      };
    });

    res.json(summaryArray);
  } catch (err) {
    console.error('❌ Monthly summary error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


exports.getTodayCount = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // start of today

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // start of tomorrow

    const count = await Attendance.count({
      where: {
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: tomorrow,
        }
      },
      // 👇 this is the key part
      distinct: true,
      col: 'userId'
    });

    res.json({ count });
  } catch (err) {
    console.error('🔴 Error in getTodayCount:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};