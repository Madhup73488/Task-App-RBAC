import pool from '../db';
import { TicketComment } from '../types';

export async function getCommentsByTicket(ticketId: string): Promise<unknown[]> {
  const result = await pool.query(
    `SELECT tc.*, u.name as user_name, u.email as user_email, u.role as user_role
     FROM ticket_comments tc
     JOIN users u ON u.id = tc.user_id
     WHERE tc.ticket_id = $1
     ORDER BY tc.created_at ASC`,
    [ticketId],
  );
  return result.rows;
}

export async function getCommentById(id: string): Promise<TicketComment | null> {
  const result = await pool.query<TicketComment>(
    'SELECT * FROM ticket_comments WHERE id = $1',
    [id],
  );
  return result.rows[0] || null;
}

export async function createComment(
  ticketId: string,
  userId: string,
  comment: string,
): Promise<TicketComment> {
  const result = await pool.query<TicketComment>(
    `INSERT INTO ticket_comments (ticket_id, user_id, comment) VALUES ($1, $2, $3) RETURNING *`,
    [ticketId, userId, comment],
  );
  return result.rows[0];
}

export async function deleteComment(id: string): Promise<boolean> {
  const result = await pool.query('DELETE FROM ticket_comments WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}
