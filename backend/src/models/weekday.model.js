module.exports = (sequelize, DataTypes) => {
  const Weekday = sequelize.define('Weekday', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    dayName: {
      type: DataTypes.STRING,
      allowNull: false,
      // unique: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  });

  return Weekday;
};
