import { Router } from 'express';
import * as commentController from '../../controllers/comment.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

// /tickets/:id/comments
router.get('/', asyncHandler(commentController.listComments));
router.post('/', asyncHandler(commentController.createComment));

export default router;
