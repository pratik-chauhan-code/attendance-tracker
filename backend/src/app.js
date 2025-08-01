const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth.route');
const attendanceRoutes = require('./routes/attendance.route');
const leaveRoutes = require('./routes/leave.routes');
const taskRoutes = require('./routes/task.routes');
const employeeRoutes = require('./routes/employee.routes');
const reportRoutes = require('./routes/report.routes');
const weekdayRoutes = require('./routes/weekday.route');
const holidayRoutes = require('./routes/holiday.route');
const employeeDataRoutes = require('./routes/employeeData.route');

const app = express();

// ========== Middleware ==========
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ✅ Serve uploaded profile images
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ========== Routes ==========
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance-report', reportRoutes);
app.use('/api/weekday', weekdayRoutes);
app.use('/api/holiday', holidayRoutes);
app.use('/api/employee-data', employeeDataRoutes);


// ========== Health Check ==========
app.get('/', (req, res) => {
  res.json({ message: 'Attendance Tracker API is running' });
});

module.exports = app;
