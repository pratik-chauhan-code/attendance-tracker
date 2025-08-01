const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/models');

let token;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  await request(app).post('/api/auth/register').send({
    username: 'test',
    password: '123456',
    role: 'employee',
  });

  const res = await request(app).post('/api/auth/login').send({
    username: 'test',
    password: '123456',
  });

  token = res.body.token;
});

describe('Attendance API', () => {
  test('should clock in', async () => {
    const res = await request(app)
      .post('/api/attendance/clock-in')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Clocked in successfully');
  });

  test('should clock out', async () => {
    const res = await request(app)
      .post('/api/attendance/clock-out')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Clocked out successfully');
  });
});
