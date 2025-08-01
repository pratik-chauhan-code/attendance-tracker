module.exports = (sequelize, DataTypes) => {
  const EmployeeData = sequelize.define('EmployeeData', {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true, // Each user should have only one data record
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    position: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // 👇 Profile Image Field
    profileImage: {
      type: DataTypes.STRING,
      allowNull: true, // Optional, user can upload it later
      // You can also validate format if needed
    },
  });

  return EmployeeData;
};
