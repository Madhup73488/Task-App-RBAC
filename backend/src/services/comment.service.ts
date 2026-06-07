import * as commentRepo from '../repositories/comment.repository';
import * as ticketRepo from '../repositories/ticket.repository';
import * as activityRepo from '../repositories/activity.repository';
import { TicketComment, UserRole } from '../types';

export async function listComments(ticketId: string): Promise<unknown[]> {
  const ticket = await ticketRepo.getTicketById(ticketId);
  if (!ticket) throw new Error('Ticket not found');
  return commentRepo.getCommentsByTicket(ticketId);
}

export async function createComment(
  ticketId: string,
  userId: string,
  comment: string,
): Promise<TicketComment> {
  const ticket = await ticketRepo.getTicketById(ticketId);
  if (!ticket) throw new Error('Ticket not found');

  const newComment = await commentRepo.createComment(ticketId, userId, comment);
  await activityRepo.insertActivity(ticketId, userId, 'COMMENT_ADDED', null, comment.slice(0, 100));
  return newComment;
}

export async function deleteComment(
  commentId: string,
  userId: string,
  role: UserRole,
): Promise<void> {
  const comment = await commentRepo.getCommentById(commentId);
  if (!comment) throw new Error('Comment not found');

  if (role === 'employee' && comment.user_id !== userId) {
    throw new Error('Forbidden');
  }

  await activityRepo.insertActivity(
    comment.ticket_id,
    userId,
    'COMMENT_DELETED',
    comment.comment.slice(0, 100),
    null,
  );
  await commentRepo.deleteComment(commentId);
}
