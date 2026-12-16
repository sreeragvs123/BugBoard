import { asyncHandler } from '../utils/asyncHandler.js';
import * as issueService from '../services/issue.service.js';

export const createIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.createIssue(req.project, req.user, req.body);
  res.status(201).json({ success: true, data: { issue } });
});

export const listIssues = asyncHandler(async (req, res) => {
  const result = await issueService.listIssues(req.project, req.user, req.validatedQuery);
  res.json({ success: true, data: result });
});

export const getIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.getIssue(req.project, req.params.issueId);
  res.json({ success: true, data: { issue } });
});

export const updateIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.updateIssue(req.project, req.params.issueId, req.body);
  res.json({ success: true, data: { issue } });
});

export const deleteIssue = asyncHandler(async (req, res) => {
  await issueService.deleteIssue(req.project, req.params.issueId, req.user, req.memberRole);
  res.json({ success: true, message: 'Issue deleted' });
});