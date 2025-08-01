// models/Task.js
module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define('Task', {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    dueDate: {
      type: DataTypes.DATE,
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'pending',
    },
    employeeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  // Association: A task belongs to a user (employee)
  Task.associate = (models) => {
    Task.belongsTo(models.User, {
      foreignKey: 'employeeId',
      as: 'employee',
      onDelete: 'CASCADE', // Optional: delete task if employee is deleted
    });
  };

  return Task;
};
