import { Router } from 'express';
import * as projectController from '../../controllers/project.controller';
import * as memberController from '../../controllers/member.controller';
import * as invitationController from '../../controllers/invitation.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(projectController.listProjects));
router.get('/:id', asyncHandler(projectController.getProject));
router.get('/:id/stats', asyncHandler(projectController.getProjectStats));
router.post('/', requireRole('super_admin', 'manager'), asyncHandler(projectController.createProject));
router.put('/:id', requireRole('super_admin', 'manager'), asyncHandler(projectController.updateProject));
router.delete('/:id', requireRole('super_admin', 'manager'), asyncHandler(projectController.deleteProject));

// Members sub-routes
router.get('/:id/members', asyncHandler(memberController.getMembers));
router.post('/:id/members', requireRole('super_admin', 'manager'), asyncHandler(memberController.addMember));
router.delete('/:id/members/:userId', requireRole('super_admin', 'manager'), asyncHandler(memberController.removeMember));

// Project invitations
router.get('/:id/invitations', requireRole('super_admin', 'manager'), asyncHandler(invitationController.getProjectInvitations));

export default router;
