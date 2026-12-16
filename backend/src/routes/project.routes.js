import { Router } from 'express';
import * as ctrl from '../controllers/project.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadProject, requireOwner } from '../middleware/project.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} from '../validators/project.validator.js';
import issueRoutes from './issue.routes.js';


const router = Router();

router.use(protect);
router.use('/:projectId/issues', loadProject, issueRoutes);


router
  .route('/')
  .get(ctrl.listProjects)
  .post(validate(createProjectSchema), ctrl.createProject);

router
  .route('/:projectId')
  .get(loadProject, ctrl.getProject)
  .patch(loadProject, requireOwner, validate(updateProjectSchema), ctrl.updateProject)
  .delete(loadProject, requireOwner, ctrl.deleteProject);

router.post(
  '/:projectId/members',
  loadProject,
  requireOwner,
  validate(addMemberSchema),
  ctrl.addMember
);

router.delete('/:projectId/members/:userId', loadProject, requireOwner, ctrl.removeMember);

export default router;