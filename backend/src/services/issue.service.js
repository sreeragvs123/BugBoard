import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const populateIssue = (query) =>
  query.populate('assignee', 'name email').populate('reporter', 'name email');

const assertAssigneeIsMember = (project, assigneeId) => {
  if (!assigneeId) return;
  if (!project.members.some((m) => m.user.equals(assigneeId))) {
    throw new ApiError(400, 'Assignee must be a member of the project');
  }
};

// Always scoped to the project: an issue id from another project is a 404.
export const findIssueInProject = async (project, issueId) => {
  if (!mongoose.isValidObjectId(issueId)) throw new ApiError(400, 'Invalid issue id');
  const issue = await Issue.findOne({ _id: issueId, project: project._id });
  if (!issue) throw new ApiError(404, 'Issue not found');
  return issue;
};

export const createIssue = async (project, user, data) => {
  assertAssigneeIsMember(project, data.assignee);
  const issue = await Issue.create({ ...data, project: project._id, reporter: user._id });
  return populateIssue(Issue.findById(issue._id));
};

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
};

export const listIssues = async (project, user, query) => {
  const { status, priority, type, assignee, q, sort, page, limit } = query;
  const filter = { project: project._id };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (type) filter.type = type;
  if (assignee === 'me') filter.assignee = user._id;
  else if (assignee === 'unassigned') filter.assignee = null;
  else if (assignee) filter.assignee = assignee;
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };

  const [issues, total] = await Promise.all([
    populateIssue(
      Issue.find(filter)
        .sort(SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit)
    ),
    Issue.countDocuments(filter),
  ]);

  return {
    issues,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const getIssue = async (project, issueId) => {
  const issue = await findIssueInProject(project, issueId);
  return populateIssue(Issue.findById(issue._id));
};

export const updateIssue = async (project, issueId, data) => {
  const issue = await findIssueInProject(project, issueId);
  if (data.assignee !== undefined) assertAssigneeIsMember(project, data.assignee);
  issue.set(data);
  await issue.save();
  return populateIssue(Issue.findById(issue._id));
};

export const deleteIssue = async (project, issueId, user, role) => {
  const issue = await findIssueInProject(project, issueId);
  const isReporter = issue.reporter.equals(user._id);
  if (role !== 'owner' && !isReporter) {
    throw new ApiError(403, 'Only the project owner or the issue reporter can delete this issue');
  }
  await Comment.deleteMany({ issue: issue._id });
  await issue.deleteOne();
};