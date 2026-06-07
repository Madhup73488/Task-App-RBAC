import * as ticketRepo from '../repositories/ticket.repository';
import * as activityRepo from '../repositories/activity.repository';
import * as memberRepo from '../repositories/member.repository';
import { Ticket, UserRole } from '../types';
import { CreateTicketInput, UpdateTicketInput } from '../validations/ticket.validation';

export async function listTickets(userId: string, role: UserRole, projectId?: string): Promise<Ticket[]> {
  if (projectId) {
    return ticketRepo.getTicketsByProject(projectId);
  }
  if (role === 'super_admin') {
    return ticketRepo.getTicketsByAssignee(userId);
  }
  return ticketRepo.getAllTicketsForUser(userId);
}

export async function getTicket(id: string): Promise<Ticket> {
  const ticket = await ticketRepo.getTicketById(id);
  if (!ticket) throw new Error('Ticket not found');
  return ticket;
}

export async function createTicket(
  input: CreateTicketInput,
  createdBy: string,
): Promise<Ticket> {
  const ticket = await ticketRepo.createTicket({
    projectId: input.project_id,
    title: input.title,
    description: input.description ?? null,
    ticketTypeId: input.ticket_type_id,
    status: input.status,
    priority: input.priority,
    assignedTo: input.assigned_to ?? null,
    createdBy,
  });

  await activityRepo.insertActivity(ticket.id, createdBy, 'TICKET_CREATED', null, ticket.title);
  return ticket;
}

export async function updateTicket(
  id: string,
  input: UpdateTicketInput,
  userId: string,
  role: UserRole,
): Promise<Ticket> {
  const existing = await ticketRepo.getTicketById(id);
  if (!existing) throw new Error('Ticket not found');

  const fields: Record<string, unknown> = {};
  const activities: Array<() => Promise<void>> = [];

  if (input.title !== undefined) fields.title = input.title;
  if (input.description !== undefined) fields.description = input.description ?? null;
  if (input.ticket_type_id !== undefined) fields.ticket_type_id = input.ticket_type_id;

  if (input.status !== undefined && input.status !== existing.status) {
    fields.status = input.status;
    activities.push(() =>
      activityRepo.insertActivity(id, userId, 'STATUS_CHANGED', existing.status, input.status!).then(() => {}),
    );
  }

  if (input.priority !== undefined && input.priority !== existing.priority) {
    fields.priority = input.priority;
    activities.push(() =>
      activityRepo.insertActivity(id, userId, 'PRIORITY_CHANGED', existing.priority, input.priority!).then(() => {}),
    );
  }

  if (input.assigned_to !== undefined && input.assigned_to !== existing.assigned_to) {
    fields.assigned_to = input.assigned_to ?? null;
    activities.push(() =>
      activityRepo.insertActivity(id, userId, 'ASSIGNEE_CHANGED', existing.assigned_to ?? null, input.assigned_to ?? null).then(() => {}),
    );
  }

  if (Object.keys(fields).length > 0) {
    const updated = await ticketRepo.updateTicket(id, fields as Parameters<typeof ticketRepo.updateTicket>[1]);
    if (!updated) throw new Error('Ticket not found');
    await Promise.all(activities.map((fn) => fn()));
    if (Object.keys(fields).some((k) => !['status', 'priority', 'assigned_to'].includes(k))) {
      await activityRepo.insertActivity(id, userId, 'TICKET_UPDATED', null, null);
    }
    return updated;
  }

  return existing;
}

export async function deleteTicket(
  id: string,
  userId: string,
  role: UserRole,
): Promise<void> {
  const ticket = await ticketRepo.getTicketById(id);
  if (!ticket) throw new Error('Ticket not found');

  if (role === 'employee' && ticket.created_by !== userId) {
    throw new Error('Forbidden');
  }

  await activityRepo.insertActivity(id, userId, 'TICKET_DELETED', ticket.title, null);
  await ticketRepo.deleteTicket(id);
}
