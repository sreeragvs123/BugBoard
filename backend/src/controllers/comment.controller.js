import { asyncHandler } from '../utils/asyncHandler.js';
import * as commentService from '../services/comment.service.js';

export const addComment = asyncHandler(async (req, res) => {
  const comment = await commentService.addComment(req.project, req.params.issueId, req.user, req.body);
  res.status(201).json({ success: true, data: { comment } });
});

export const listComments = asyncHandler(async (req, res) => {
  const comments = await commentService.listComments(req.project, req.params.issueId);
  res.json({ success: true, data: { comments } });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(
    req.project,
    req.params.issueId,
    req.params.commentId,
    req.user,
    req.body
  );
  res.json({ success: true, data: { comment } });
});

export const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(
    req.project,
    req.params.issueId,
    req.params.commentId,
    req.user,
    req.memberRole
  );
  res.json({ success: true, message: 'Comment deleted' });
});
