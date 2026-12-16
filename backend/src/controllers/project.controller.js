import { asyncHandler } from '../utils/asyncHandler.js';
import * as projectService from '../services/project.service.js';

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user, req.body);
  res.status(201).json({ success: true, data: { project } });
});

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.user._id);
  res.json({ success: true, data: { projects } });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectDetails(req.project._id);
  res.json({ success: true, data: { project, role: req.memberRole } });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.project, req.body);
  res.json({ success: true, data: { project } });
});

export const addMember = asyncHandler(async (req, res) => {
  const project = await projectService.addMember(req.project, req.body.email);
  res.status(201).json({ success: true, data: { project } });
});

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.project);
  res.json({ success: true, message: 'Project deleted' });
});

export const removeMember = asyncHandler(async (req, res) => {
  const project = await projectService.removeMember(req.project, req.params.userId);
  res.json({ success: true, data: { project } });
});