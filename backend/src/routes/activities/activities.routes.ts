import { Router } from 'express';
import * as activityController from '../../controllers/activity.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

// /tickets/:id/activities
router.get('/', asyncHandler(activityController.listActivities));

export default router;
