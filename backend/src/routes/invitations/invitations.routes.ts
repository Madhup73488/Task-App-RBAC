import { Router } from 'express';
import * as invitationController from '../../controllers/invitation.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// Public routes (no auth required)
router.get('/validate', asyncHandler(invitationController.validateInvitation));
router.post('/setup', asyncHandler(invitationController.setupAccount));
router.get('/accept', asyncHandler(invitationController.acceptInvitation));

// Authenticated routes
router.use(authMiddleware);
router.post('/', requireRole('super_admin', 'manager'), asyncHandler(invitationController.createInvitation));
router.get('/', requireRole('super_admin', 'manager'), asyncHandler(invitationController.listInvitations));

export default router;
