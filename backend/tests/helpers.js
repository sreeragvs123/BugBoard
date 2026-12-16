import request from 'supertest';
import app from '../src/app.js';

export const registerUser = async (name) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `${name.toLowerCase()}@example.com`, password: 'password123' });
  const { user, accessToken, refreshToken } = res.body.data;
  return { user, accessToken, refreshToken, auth: { Authorization: `Bearer ${accessToken}` } };
};

export const createProject = async (owner, name = 'Test Project') => {
  const res = await request(app).post('/api/projects').set(owner.auth).send({ name });
  return res.body.data.project;
};

export const addMember = (owner, project, member) =>
  request(app)
    .post(`/api/projects/${project._id}/members`)
    .set(owner.auth)
    .send({ email: member.user.email });

export const createIssue = async (user, project, title = 'Test issue') => {
  const res = await request(app)
    .post(`/api/projects/${project._id}/issues`)
    .set(user.auth)
    .send({ title });
  return res.body.data.issue;
};