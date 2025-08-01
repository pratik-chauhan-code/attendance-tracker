const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

describe('Auth API', () => {
  test('should register a user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'testuser',
      password: '123456',
      role: 'employee',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
  });

  test('should login the user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      username: 'testuser',
      password: '123456',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});
