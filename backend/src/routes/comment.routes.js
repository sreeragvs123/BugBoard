import { Router } from 'express';
import * as ctrl from '../controllers/comment.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { createCommentSchema, updateCommentSchema } from '../validators/comment.validator.js';

// mergeParams lets this router see :projectId and :issueId from the parent route
const router = Router({ mergeParams: true });

router
  .route('/')
  .get(ctrl.listComments)
  .post(validate(createCommentSchema), ctrl.addComment);

router
  .route('/:commentId')
  .patch(validate(updateCommentSchema), ctrl.updateComment)
  .delete(ctrl.deleteComment);

export default router;
