const Sequelize = require('sequelize');
const sequelize = require('../config/db');

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// ====== Import Models ======
db.User = require('./user.model')(sequelize, Sequelize);
db.Attendance = require('./attendance.model')(sequelize, Sequelize.DataTypes);
db.Leave = require('./leave.model')(sequelize, Sequelize);
db.Task = require('./task.model')(sequelize, Sequelize);
db.EmployeeData = require('./employeedata.model')(sequelize, Sequelize);

// ✅ New models
db.Weekday = require('./weekday.model')(sequelize, Sequelize);
db.Holiday = require('./holiday.model')(sequelize, Sequelize);

// ====== Model Associations ======

// User ↔ Attendance
db.User.hasMany(db.Attendance, { foreignKey: 'userId' });
db.Attendance.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User ↔ Leave
db.User.hasMany(db.Leave, { foreignKey: 'userId' });
db.Leave.belongsTo(db.User, { foreignKey: 'userId' });

// User ↔ Task (as Employee)
db.User.hasMany(db.Task, {
  foreignKey: 'employeeId',
  as: 'tasks',
});
db.Task.belongsTo(db.User, {
  foreignKey: 'employeeId',
  as: 'employee',
});

// ✅ User ↔ EmployeeData (One-to-One)
db.User.hasOne(db.EmployeeData, {
  foreignKey: 'userId',
  as: 'employeeData',
});
db.EmployeeData.belongsTo(db.User, {
  foreignKey: 'userId',
  as: 'user',
});

// ====== Sync Models (Dev Only) ======
sequelize.sync({ alter: true }).then(() => {
  console.log('✅ DB synced');
});

module.exports = db;
