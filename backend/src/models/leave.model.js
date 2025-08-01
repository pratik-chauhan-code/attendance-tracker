// module.exports = (sequelize, DataTypes) => {
//   const Leave = sequelize.define('Leave', {
//     userId: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//     },
//     fromDate: {
//       type: DataTypes.DATEONLY,
//       allowNull: false,
//     },
//     toDate: {
//       type: DataTypes.DATEONLY,
//       allowNull: false,
//     },
//     reason: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },
//     status: {
//       type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
//       defaultValue: 'Pending',
//     },
//   });

//   return Leave;
// };



module.exports = (sequelize, DataTypes) => {
  const Leave = sequelize.define('Leave', {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    fromDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    toDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
      defaultValue: 'Pending',
    },
    leaveType: {
      type: DataTypes.ENUM('Paid', 'Unpaid'),
      defaultValue: 'Unpaid',
    },
  });

  return Leave;
};
