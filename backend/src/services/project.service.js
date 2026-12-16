import mongoose from 'mongoose';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Issue from '../models/Issue.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';

const populateMembers = (query) => query.populate('members.user', 'name email');

export const createProject = (user, { name, description }) =>
  Project.create({
    name,
    description,
    members: [{ user: user._id, role: 'owner' }],
  });

export const listProjects = (userId) =>
  Project.find({ 'members.user': userId }).sort({ updatedAt: -1 });

export const getProjectDetails = (projectId) =>
  populateMembers(Project.findById(projectId));

export const updateProject = async (project, data) => {
  project.set(data);
  await project.save();
  return getProjectDetails(project._id);
};

export const addMember = async (project, email) => {
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, 'No user found with that email');

  if (project.members.some((m) => m.user.equals(user._id))) {
    throw new ApiError(409, 'User is already a member of this project');
  }

  project.members.push({ user: user._id, role: 'member' });
  await project.save();
  return getProjectDetails(project._id);
};

export const deleteProject = async (project) => {
  const issues = await Issue.find({ project: project._id }).select('_id');
  await Comment.deleteMany({ issue: { $in: issues.map((i) => i._id) } });
  await Issue.deleteMany({ project: project._id });
  await project.deleteOne();
};

export const removeMember = async (project, userId) => {
  if (!mongoose.isValidObjectId(userId)) throw new ApiError(400, 'Invalid user id');

  const target = project.members.find((m) => m.user.toString() === userId);
  if (!target) throw new ApiError(404, 'That user is not a member of this project');
  if (target.role === 'owner') throw new ApiError(400, 'The project owner cannot be removed');

  project.members = project.members.filter((m) => m.user.toString() !== userId);
  await project.save();
  return getProjectDetails(project._id);
};