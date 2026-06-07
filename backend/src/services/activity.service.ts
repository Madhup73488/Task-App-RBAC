import * as activityRepo from '../repositories/activity.repository';
import * as ticketRepo from '../repositories/ticket.repository';

export async function getTicketActivities(ticketId: string): Promise<unknown[]> {
  const ticket = await ticketRepo.getTicketById(ticketId);
  if (!ticket) throw new Error('Ticket not found');
  return activityRepo.getActivitiesByTicket(ticketId);
}
