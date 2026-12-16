import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';
import { findIssueInProject } from './issue.service.js';

const populateComment = (query) => query.populate('author', 'name email');

const findCommentInIssue = async (issueId, commentId) => {
  if (!mongoose.isValidObjectId(commentId)) throw new ApiError(400, 'Invalid comment id');
  const comment = await Comment.findOne({ _id: commentId, issue: issueId });
  if (!comment) throw new ApiError(404, 'Comment not found');
  return comment;
};

export const addComment = async (project, issueId, user, { body }) => {
  const issue = await findIssueInProject(project, issueId);
  const comment = await Comment.create({ issue: issue._id, author: user._id, body });
  return populateComment(Comment.findById(comment._id));
};

export const listComments = async (project, issueId) => {
  const issue = await findIssueInProject(project, issueId);
  return populateComment(Comment.find({ issue: issue._id }).sort({ createdAt: 1 }));
};

export const updateComment = async (project, issueId, commentId, user, { body }) => {
  const issue = await findIssueInProject(project, issueId);
  const comment = await findCommentInIssue(issue._id, commentId);
  if (!comment.author.equals(user._id)) {
    throw new ApiError(403, 'You can only edit your own comments');
  }
  comment.body = body;
  await comment.save();
  return populateComment(Comment.findById(comment._id));
};

export const deleteComment = async (project, issueId, commentId, user, role) => {
  const issue = await findIssueInProject(project, issueId);
  const comment = await findCommentInIssue(issue._id, commentId);
  if (role !== 'owner' && !comment.author.equals(user._id)) {
    throw new ApiError(403, 'Only the project owner or the comment author can delete this comment');
  }
  await comment.deleteOne();
};