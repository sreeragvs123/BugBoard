import request from 'supertest';
import app from '../src/app.js';
import Issue from '../src/models/Issue.js';
import Comment from '../src/models/Comment.js';
import { registerUser, createProject, addMember, createIssue } from './helpers.js';

describe('access control', () => {
  let alice, bob, carol, project;

  beforeEach(async () => {
    alice = await registerUser('Alice');
    bob = await registerUser('Bob');
    carol = await registerUser('Carol');
    project = await createProject(alice);
    await addMember(alice, project, bob);
  });

  test('non-members cannot read a project or its issues', async () => {
    const a = await request(app).get(`/api/projects/${project._id}`).set(carol.auth);
    const b = await request(app).get(`/api/projects/${project._id}/issues`).set(carol.auth);
    expect(a.status).toBe(403);
    expect(b.status).toBe(403);
  });

  test('members cannot edit the project or add members', async () => {
    const edit = await request(app)
      .patch(`/api/projects/${project._id}`).set(bob.auth).send({ name: 'Hacked' });
    const add = await addMember(bob, project, carol);
    expect(edit.status).toBe(403);
    expect(add.status).toBe(403);
  });

  test('an issue from another project is a 404 through this project (no IDOR)', async () => {
    const other = await createProject(carol, 'Carol Project');
    const secret = await createIssue(carol, other, 'Carol secret');

    const res = await request(app)
      .get(`/api/projects/${project._id}/issues/${secret._id}`)
      .set(alice.auth);
    expect(res.status).toBe(404);
  });

  test('assignee must belong to the project', async () => {
    const issue = await createIssue(alice, project);
    const res = await request(app)
      .patch(`/api/projects/${project._id}/issues/${issue._id}`)
      .set(alice.auth)
      .send({ assignee: carol.user._id });
    expect(res.status).toBe(400);
  });

  test('removing a member unassigns their issues', async () => {
    const issue = await createIssue(alice, project);
    await request(app)
      .patch(`/api/projects/${project._id}/issues/${issue._id}`)
      .set(alice.auth).send({ assignee: bob.user._id });

    await request(app)
      .delete(`/api/projects/${project._id}/members/${bob.user._id}`)
      .set(alice.auth);

    const updated = await Issue.findById(issue._id);
    expect(updated.assignee).toBeNull();
  });

  test('only the author can edit a comment; the owner can delete it', async () => {
    const issue = await createIssue(alice, project);
    const base = `/api/projects/${project._id}/issues/${issue._id}/comments`;
    const created = await request(app).post(base).set(bob.auth).send({ body: 'Bob says hi' });
    const commentId = created.body.data.comment._id;

    const hijack = await request(app).patch(`${base}/${commentId}`).set(alice.auth).send({ body: 'edited' });
    const ownerDelete = await request(app).delete(`${base}/${commentId}`).set(alice.auth);
    expect(hijack.status).toBe(403);
    expect(ownerDelete.status).toBe(200);
  });

  test('deleting a project removes its issues and comments', async () => {
    const issue = await createIssue(alice, project);
    await request(app)
      .post(`/api/projects/${project._id}/issues/${issue._id}/comments`)
      .set(alice.auth).send({ body: 'a comment' });

    const res = await request(app).delete(`/api/projects/${project._id}`).set(alice.auth);
    expect(res.status).toBe(200);
    expect(await Issue.countDocuments({ project: project._id })).toBe(0);
    expect(await Comment.countDocuments({ issue: issue._id })).toBe(0);
  });

  test('only the owner can delete a project', async () => {
    const res = await request(app).delete(`/api/projects/${project._id}`).set(bob.auth);
    expect(res.status).toBe(403);
  });
});