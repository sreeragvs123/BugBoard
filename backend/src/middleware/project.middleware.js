import mongoose from 'mongoose';
import Project from '../models/Project.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Loads the project from :projectId and checks the current user belongs to it.
export const loadProject = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;
  if (!mongoose.isValidObjectId(projectId)) {
    throw new ApiError(400, 'Invalid project id');
  }

  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, 'Project not found');

  const membership = project.members.find((m) => m.user.equals(req.user._id));
  if (!membership) throw new ApiError(403, 'You are not a member of this project');

  req.project = project;
  req.memberRole = membership.role;
  next();
});

// Use after loadProject for owner-only actions.
export const requireOwner = (req, res, next) => {
  if (req.memberRole !== 'owner') {
    return next(new ApiError(403, 'Only the project owner can do this'));
  }
  next();
};