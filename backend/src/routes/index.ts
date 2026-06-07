import { Router } from 'express';
import authRoutes from './auth/auth.routes';
import projectRoutes from './projects/projects.routes';
import ticketRoutes from './tickets/tickets.routes';
import commentRoutes from './comments/comments.routes';
import standaloneCommentRoutes from './comments/standalone-comments.routes';
import activityRoutes from './activities/activities.routes';
import invitationRoutes from './invitations/invitations.routes';

const router = Router();
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tickets', ticketRoutes);
router.use('/tickets/:id/comments', commentRoutes);
router.use('/tickets/:id/activities', activityRoutes);
router.use('/comments', standaloneCommentRoutes);
router.use('/invitations', invitationRoutes);

export default router;
