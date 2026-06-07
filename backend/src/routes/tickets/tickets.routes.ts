import { Router } from 'express';
import * as ticketController from '../../controllers/ticket.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(ticketController.listTickets));
router.get('/:id', asyncHandler(ticketController.getTicket));
router.post('/', asyncHandler(ticketController.createTicket));
router.put('/:id', asyncHandler(ticketController.updateTicket));
router.delete('/:id', asyncHandler(ticketController.deleteTicket));

export default router;
