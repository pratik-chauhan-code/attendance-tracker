const path = require('path');

module.exports = {
  development: {
    username: 'root', // ✅ use your DB user
    password: null,   // ✅ use your DB password
    database: 'attendance_db', // ✅ use your DB name
    host: '127.0.0.1',
    dialect: 'mysql',
    migrations: {
      path: path.resolve(__dirname, 'src', 'migrations'),
      pattern: /\.js$/,
    },
    seeders: {
      path: path.resolve(__dirname, 'src', 'seeders'),
      pattern: /\.js$/,
    },
    models: [path.resolve(__dirname, 'src', 'models')],
  },
};
