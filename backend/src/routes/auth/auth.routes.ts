import { Router } from 'express';
import * as authController from '../../controllers/auth.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));
router.get('/me', authMiddleware, asyncHandler(authController.me));
router.patch('/me/preferences', authMiddleware, asyncHandler(authController.updateNotificationPreference));
router.get('/users', authMiddleware, requireRole('super_admin'), asyncHandler(authController.getUsers));

export default router;
