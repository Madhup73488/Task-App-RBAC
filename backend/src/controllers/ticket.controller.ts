import { Response } from 'express';
import { AuthRequest } from '../types';
import * as ticketService from '../services/ticket.service';
import { createTicketSchema, updateTicketSchema } from '../validations/ticket.validation';

export async function listTickets(req: AuthRequest, res: Response): Promise<void> {
  const projectId = req.query.project_id as string | undefined;
  const tickets = await ticketService.listTickets(req.user!.userId, req.user!.role, projectId);
  res.status(200).json({ success: true, data: tickets });
}

export async function getTicket(req: AuthRequest, res: Response): Promise<void> {
  const ticket = await ticketService.getTicket(req.params.id as string);
  res.status(200).json({ success: true, data: ticket });
}

export async function createTicket(req: AuthRequest, res: Response): Promise<void> {
  const parsed = createTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const ticket = await ticketService.createTicket(parsed.data, req.user!.userId);
  res.status(201).json({ success: true, data: ticket });
}

export async function updateTicket(req: AuthRequest, res: Response): Promise<void> {
  const parsed = updateTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const ticket = await ticketService.updateTicket(
    req.params.id as string,
    parsed.data,
    req.user!.userId,
    req.user!.role,
  );
  res.status(200).json({ success: true, data: ticket });
}

export async function deleteTicket(req: AuthRequest, res: Response): Promise<void> {
  await ticketService.deleteTicket(req.params.id as string, req.user!.userId, req.user!.role);
  res.status(200).json({ success: true, message: 'Ticket deleted successfully' });
}
