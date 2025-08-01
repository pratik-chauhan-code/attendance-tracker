'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const days = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];

    await queryInterface.bulkInsert(
      'Weekdays',
      days.map((day) => ({
        dayName: day,
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Weekdays', null, {});
  },
};
