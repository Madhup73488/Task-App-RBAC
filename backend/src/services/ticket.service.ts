import * as ticketRepo from '../repositories/ticket.repository';
import * as activityRepo from '../repositories/activity.repository';
import * as memberRepo from '../repositories/member.repository';
import * as projectRepo from '../repositories/project.repository';
import * as userRepo from '../repositories/user.repository';
import { Ticket, UserRole } from '../types';
import { CreateTicketInput, UpdateTicketInput } from '../validations/ticket.validation';
import env from '../config/env';
import { sendTicketAssignmentEmail } from './email.service';

// Testable/injectable references (tests can override these via __setTestDependencies)
let _ticketRepo: typeof ticketRepo = ticketRepo;
let _activityRepo: typeof activityRepo = activityRepo;
let _memberRepo: typeof memberRepo = memberRepo;
let _projectRepo: typeof projectRepo = projectRepo;
let _userRepo: typeof userRepo = userRepo;
let _emailService = { sendTicketAssignmentEmail };

export function __setTestDependencies(deps: Partial<{ ticketRepo: any; activityRepo: any; memberRepo: any; projectRepo: any; userRepo: any; emailService: any }>) {
  if (deps.ticketRepo) _ticketRepo = deps.ticketRepo;
  if (deps.activityRepo) _activityRepo = deps.activityRepo;
  if (deps.memberRepo) _memberRepo = deps.memberRepo;
  if (deps.projectRepo) _projectRepo = deps.projectRepo;
  if (deps.userRepo) _userRepo = deps.userRepo;
  if (deps.emailService) _emailService = deps.emailService;
}

async function notifyTicketAssignee(ticket: Ticket, assigneeId: string | null): Promise<void> {
  if (!assigneeId) {
    return;
  }

  const [project, assignee] = await Promise.all([
    _projectRepo.getProjectById(ticket.project_id),
    _userRepo.findUserById(assigneeId),
  ]);

  if (!project || !assignee || assignee.notify_on_assign === false) {
    return;
  }

  await _emailService.sendTicketAssignmentEmail(
    assignee.email,
    ticket.title,
    project.name,
    `${env.CLIENT_URL}/tickets/${ticket.id}`,
  );
}

export async function listTickets(userId: string, role: UserRole, projectId?: string): Promise<Ticket[]> {
  if (projectId) {
    return _ticketRepo.getTicketsByProject(projectId);
  }
  if (role === 'super_admin') {
    return _ticketRepo.getTicketsByAssignee(userId);
  }
  return _ticketRepo.getAllTicketsForUser(userId);
}

export async function getTicket(id: string): Promise<Ticket> {
  const ticket = await _ticketRepo.getTicketById(id);
  if (!ticket) throw new Error('Ticket not found');
  return ticket;
}

export async function createTicket(
  input: CreateTicketInput,
  createdBy: string,
): Promise<Ticket> {
  const ticket = await _ticketRepo.createTicket({
    projectId: input.project_id,
    title: input.title,
    description: input.description ?? null,
    ticketTypeId: input.ticket_type_id,
    status: input.status,
    priority: input.priority,
    due_date: input.due_date ?? null,
    assignedTo: input.assigned_to ?? null,
    createdBy,
  });

  await _activityRepo.insertActivity(ticket.id, createdBy, 'TICKET_CREATED', null, ticket.title);
  try {
    await notifyTicketAssignee(ticket, ticket.assigned_to);
  } catch (err) {
    console.error('\x1b[31m[EMAIL FAILED]\x1b[0m', (err as Error).message);
  }
  return ticket;
}

export async function updateTicket(
  id: string,
  input: UpdateTicketInput,
  userId: string,
  role: UserRole,
): Promise<Ticket> {
  const existing = await _ticketRepo.getTicketById(id);
  if (!existing) throw new Error('Ticket not found');

  const fields: Record<string, unknown> = {};
  const activities: Array<() => Promise<void>> = [];

  if (input.title !== undefined) fields.title = input.title;
  if (input.description !== undefined) fields.description = input.description ?? null;
  if (input.ticket_type_id !== undefined) fields.ticket_type_id = input.ticket_type_id;

    if (input.status !== undefined && input.status !== existing.status) {
    fields.status = input.status;
    activities.push(() =>
      _activityRepo.insertActivity(id, userId, 'STATUS_CHANGED', existing.status, input.status!).then(() => {}),
    );
  }

  if (input.priority !== undefined && input.priority !== existing.priority) {
    fields.priority = input.priority;
    activities.push(() =>
      _activityRepo.insertActivity(id, userId, 'PRIORITY_CHANGED', existing.priority, input.priority!).then(() => {}),
    );
  }

  if (input.due_date !== undefined && input.due_date !== existing.due_date) {
    fields.due_date = input.due_date ?? null;
    activities.push(() =>
      _activityRepo.insertActivity(id, userId, 'TICKET_UPDATED', existing.due_date ?? null, input.due_date ?? null).then(() => {}),
    );
  }

  if (input.assigned_to !== undefined && input.assigned_to !== existing.assigned_to) {
    // Validate that the new assignee (if present) is a member of the ticket's project
    if (input.assigned_to !== null) {
      const isMember = await _memberRepo.isProjectMember(existing.project_id, input.assigned_to);
      if (!isMember) {
        throw new Error('Not a member of this project');
      }
    }

    fields.assigned_to = input.assigned_to ?? null;
    activities.push(() =>
      _activityRepo.insertActivity(id, userId, 'ASSIGNEE_CHANGED', existing.assigned_to ?? null, input.assigned_to ?? null).then(() => {}),
    );
  }

  if (Object.keys(fields).length > 0) {
    const updated = await _ticketRepo.updateTicket(id, fields as Parameters<typeof ticketRepo.updateTicket>[1]);
    if (!updated) throw new Error('Ticket not found');
    await Promise.all(activities.map((fn) => fn()));
    if (Object.keys(fields).some((k) => !['status', 'priority', 'assigned_to'].includes(k))) {
      await _activityRepo.insertActivity(id, userId, 'TICKET_UPDATED', null, null);
    }
    if (input.assigned_to !== undefined && input.assigned_to !== existing.assigned_to) {
      try {
        await notifyTicketAssignee(updated, input.assigned_to ?? null);
      } catch (err) {
        console.error('\x1b[31m[EMAIL FAILED]\x1b[0m', (err as Error).message);
      }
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
  const ticket = await _ticketRepo.getTicketById(id);
  if (!ticket) throw new Error('Ticket not found');

  if (role === 'employee' && ticket.created_by !== userId) {
    throw new Error('Forbidden');
  }

  await _activityRepo.insertActivity(id, userId, 'TICKET_DELETED', ticket.title, null);
  await _ticketRepo.deleteTicket(id);
}
