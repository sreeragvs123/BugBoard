import { Router } from 'express';
import * as ctrl from '../controllers/issue.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createIssueSchema,
  updateIssueSchema,
  listIssuesSchema,
} from '../validators/issue.validator.js';
import commentRoutes from './comment.routes.js';

// mergeParams lets this router see :projectId from the parent route
const router = Router({ mergeParams: true });

router
  .route('/')
  .get(validate(listIssuesSchema), ctrl.listIssues)
  .post(validate(createIssueSchema), ctrl.createIssue);

router
  .route('/:issueId')
  .get(ctrl.getIssue)
  .patch(validate(updateIssueSchema), ctrl.updateIssue)
  .delete(ctrl.deleteIssue);

router.use('/:issueId/comments', commentRoutes);

export default router;