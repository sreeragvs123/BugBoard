import request from 'supertest';
import app from '../src/app.js';
import Issue from '../src/models/Issue.js';
import { registerUser, createProject, addMember, createIssue } from './helpers.js';

describe('issues', () => {
  let alice, bob, project;
  const issuesUrl = () => `/api/projects/${project._id}/issues`;
  const list = (user, query = '') => request(app).get(`${issuesUrl()}${query}`).set(user.auth);

  beforeEach(async () => {
    alice = await registerUser('Alice');
    bob = await registerUser('Bob');
    project = await createProject(alice);
    await addMember(alice, project, bob);
  });

  // Direct POST so each test controls the full body (type/priority/status/assignee).
  const postIssue = (user, body) =>
    request(app).post(issuesUrl()).set(user.auth).send(body);

  // Seeds two issues differing in every filterable field:
  //   first  — bug / high / in_progress, assigned to bob, reported by alice
  //   second — task / low / todo, unassigned, reported by bob
  const seedTwo = async () => {
    const first = (
      await postIssue(alice, {
        title: 'Login crash on Safari',
        type: 'bug',
        priority: 'high',
        status: 'in_progress',
        assignee: bob.user._id,
      })
    ).body.data.issue;
    const second = (
      await postIssue(bob, { title: 'Write onboarding docs', type: 'task', priority: 'low' })
    ).body.data.issue;
    return { first, second };
  };

  test('creating an issue applies the model defaults', async () => {
    const res = await postIssue(alice, { title: 'Something is broken' });
    expect(res.status).toBe(201);
    const { issue } = res.body.data;
    expect(issue.type).toBe('bug');
    expect(issue.priority).toBe('medium');
    expect(issue.status).toBe('todo');
    expect(issue.assignee).toBeNull();
    expect(issue.description).toBe('');
    expect(issue.dueDate).toBeNull();
    expect(issue.reporter._id).toBe(alice.user._id);
  });

  test('lists the project issues', async () => {
    const { first, second } = await seedTwo();
    const res = await list(alice);
    expect(res.status).toBe(200);
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual(expect.arrayContaining([first._id, second._id]));
    expect(res.body.data.pagination.total).toBe(2);
  });

  test('filters by status', async () => {
    const { first } = await seedTwo();
    const res = await list(alice, '?status=in_progress');
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual([first._id]);
  });

  test('filters by priority', async () => {
    const { first } = await seedTwo();
    const res = await list(alice, '?priority=high');
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual([first._id]);
  });

  test('filters by type', async () => {
    const { second } = await seedTwo();
    const res = await list(alice, '?type=task');
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual([second._id]);
  });

  test('filters by assignee=me', async () => {
    const { first } = await seedTwo();
    const asBob = await list(bob, '?assignee=me');
    expect(asBob.body.data.issues.map((i) => i._id)).toEqual([first._id]);

    const asAlice = await list(alice, '?assignee=me');
    expect(asAlice.body.data.issues).toHaveLength(0);
  });

  test('filters by assignee=unassigned', async () => {
    const { second } = await seedTwo();
    const res = await list(alice, '?assignee=unassigned');
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual([second._id]);
  });

  test('searches titles with q (case-insensitive)', async () => {
    const { first } = await seedTwo();
    const res = await list(alice, '?q=safari');
    const ids = res.body.data.issues.map((i) => i._id);
    expect(ids).toEqual([first._id]);
  });

  test('paginates with limit and page', async () => {
    const a = await createIssue(alice, project, 'First paged issue');
    const b = await createIssue(alice, project, 'Second paged issue');
    const c = await createIssue(alice, project, 'Third paged issue');

    // Default sort is newest first, so page order is c, b, a.
    const page1 = await list(alice, '?limit=2&page=1');
    expect(page1.body.data.issues.map((i) => i._id)).toEqual([c._id, b._id]);
    expect(page1.body.data.pagination).toEqual({ page: 1, limit: 2, total: 3, pages: 2 });

    const page2 = await list(alice, '?limit=2&page=2');
    expect(page2.body.data.issues.map((i) => i._id)).toEqual([a._id]);
    expect(page2.body.data.pagination).toEqual({ page: 2, limit: 2, total: 3, pages: 2 });
  });

  test('sorts oldest first with sort=oldest', async () => {
    const { first, second } = await seedTwo();
    const res = await list(alice, '?sort=oldest');
    expect(res.body.data.issues.map((i) => i._id)).toEqual([first._id, second._id]);

    const newest = await list(alice, '?sort=newest');
    expect(newest.body.data.issues.map((i) => i._id)).toEqual([second._id, first._id]);
  });

  test('updates the issue status', async () => {
    const issue = await createIssue(alice, project);
    const res = await request(app)
      .patch(`${issuesUrl()}/${issue._id}`).set(alice.auth)
      .send({ status: 'in_progress' });
    expect(res.status).toBe(200);
    expect(res.body.data.issue.status).toBe('in_progress');

    const stored = await Issue.findById(issue._id);
    expect(stored.status).toBe('in_progress');
  });

  test('clears the assignee with null', async () => {
    const issue = await createIssue(alice, project);
    await request(app)
      .patch(`${issuesUrl()}/${issue._id}`).set(alice.auth)
      .send({ assignee: bob.user._id });

    const res = await request(app)
      .patch(`${issuesUrl()}/${issue._id}`).set(alice.auth)
      .send({ assignee: null });
    expect(res.status).toBe(200);
    expect(res.body.data.issue.assignee).toBeNull();

    const stored = await Issue.findById(issue._id);
    expect(stored.assignee).toBeNull();
  });

  test('the reporter can delete their own issue', async () => {
    const issue = await createIssue(bob, project);
    const res = await request(app)
      .delete(`${issuesUrl()}/${issue._id}`).set(bob.auth);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Issue deleted');
    expect(await Issue.findById(issue._id)).toBeNull();
  });

  test('a title shorter than 3 characters is rejected with 400', async () => {
    const res = await postIssue(alice, { title: 'ab' });
    expect(res.status).toBe(400);
  });

  test('an invalid status is rejected with 400', async () => {
    const res = await postIssue(alice, { title: 'Valid title here', status: 'nope' });
    expect(res.status).toBe(400);
  });

  test('an invalid assignee id is rejected with 400', async () => {
    const createRes = await postIssue(alice, { title: 'Valid title here', assignee: 'not-an-id' });
    expect(createRes.status).toBe(400);

    const issue = await createIssue(alice, project);
    const updateRes = await request(app)
      .patch(`${issuesUrl()}/${issue._id}`).set(alice.auth)
      .send({ assignee: 'not-an-id' });
    expect(updateRes.status).toBe(400);
  });
});
