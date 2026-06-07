import pool from '../db';
import { TicketActivity, ActivityActionType } from '../types';

export async function getActivitiesByTicket(ticketId: string): Promise<unknown[]> {
  const result = await pool.query(
    `SELECT ta.*, u.name as user_name
     FROM ticket_activities ta
     JOIN users u ON u.id = ta.user_id
     WHERE ta.ticket_id = $1
     ORDER BY ta.created_at ASC`,
    [ticketId],
  );
  return result.rows;
}

export async function insertActivity(
  ticketId: string,
  userId: string,
  actionType: ActivityActionType,
  oldValue: string | null,
  newValue: string | null,
): Promise<TicketActivity> {
  const result = await pool.query<TicketActivity>(
    `INSERT INTO ticket_activities (ticket_id, user_id, action_type, old_value, new_value)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [ticketId, userId, actionType, oldValue, newValue],
  );
  return result.rows[0];
}
