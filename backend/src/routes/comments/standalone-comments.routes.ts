import { Router } from 'express';
import * as commentController from '../../controllers/comment.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

// DELETE /comments/:id
router.delete('/:id', asyncHandler(commentController.deleteComment));

export default router;
