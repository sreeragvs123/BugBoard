import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { registerUser } from './helpers.js';

describe('auth', () => {
  test('register stores a hashed password and never returns it', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.data.user.password).toBeUndefined();
    const stored = await User.findOne({ email: 'alice@example.com' }).select('+password');
    expect(stored.password).not.toBe('password123');
  });

  test('duplicate email is rejected with 409', async () => {
    await registerUser('Alice');
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });
    expect(res.status).toBe(409);
  });

  test('a refresh token cannot be used as an access token', async () => {
    const alice = await registerUser('Alice');
    const res = await request(app)
      .get('/api/auth/me')
      .set({ Authorization: `Bearer ${alice.refreshToken}` });
    expect(res.status).toBe(401);
  });

  test('an access token cannot be used to refresh', async () => {
    const alice = await registerUser('Alice');
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: alice.accessToken });
    expect(res.status).toBe(401);
  });

  test('a garbage refresh token returns 401, not 500', async () => {
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken: 'garbage' });
    expect(res.status).toBe(401);
  });

  test('protected routes require a token', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(401);
  });
});