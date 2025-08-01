module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define('Attendance', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    clockIn: {
      type: DataTypes.STRING, // You can use DataTypes.TIME if preferred
      allowNull: true,
    },
    clockOut: {
      type: DataTypes.STRING, // You can use DataTypes.TIME if preferred
      allowNull: true,
    },
    durationMinutes: {
      type: DataTypes.FLOAT, // ✅ keeps seconds (e.g., 1.75)
      allowNull: true,
    },
    totalMinutes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    overtime: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    lowTime: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  }, {
    tableName: 'Attendances',
    timestamps: true,
    underscored: false,
  });

  Attendance.associate = (models) => {
    Attendance.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
    });
  };

  return Attendance;
};
