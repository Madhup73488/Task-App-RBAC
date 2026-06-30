import pool from '../db';
import { Ticket, TicketStatus, TicketPriority } from '../types';

export async function getTicketsByProject(projectId: string): Promise<Ticket[]> {
  const result = await pool.query<Ticket>(
    `SELECT t.*, tt.name as ticket_type_name,
            u.name as assigned_to_name
     FROM tickets t
     JOIN ticket_types tt ON tt.id = t.ticket_type_id
     LEFT JOIN users u ON u.id = t.assigned_to
     WHERE t.project_id = $1
     ORDER BY t.created_at DESC`,
    [projectId],
  );
  return result.rows;
}

export async function getTicketCountsByProject(projectId: string): Promise<{
  total_tickets: number;
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
}> {
  const result = await pool.query<{
    total_tickets: number;
    todo: number;
    in_progress: number;
    in_review: number;
    done: number;
  }>(
    `SELECT
       COUNT(*) AS total_tickets,
       COUNT(*) FILTER (WHERE status = 'todo') AS todo,
       COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
       COUNT(*) FILTER (WHERE status = 'in_review') AS in_review,
       COUNT(*) FILTER (WHERE status = 'done') AS done
     FROM tickets
     WHERE project_id = $1`,
    [projectId],
  );
  return result.rows[0];
}

export async function getTicketsByAssignee(userId: string): Promise<Ticket[]> {
  const result = await pool.query<Ticket>(
    `SELECT t.*, tt.name as ticket_type_name,
            u.name as assigned_to_name
     FROM tickets t
     JOIN ticket_types tt ON tt.id = t.ticket_type_id
     LEFT JOIN users u ON u.id = t.assigned_to
     WHERE t.assigned_to = $1
     ORDER BY t.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function getAllTicketsForUser(userId: string): Promise<Ticket[]> {
  const result = await pool.query<Ticket>(
    `SELECT t.*, tt.name as ticket_type_name,
            u.name as assigned_to_name
     FROM tickets t
     JOIN ticket_types tt ON tt.id = t.ticket_type_id
     LEFT JOIN users u ON u.id = t.assigned_to
     JOIN project_members pm ON pm.project_id = t.project_id AND pm.user_id = $1
     ORDER BY t.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function getTicketById(id: string): Promise<Ticket | null> {
  const result = await pool.query<Ticket>(
    `SELECT t.*, tt.name as ticket_type_name,
            u.name as assigned_to_name
     FROM tickets t
     JOIN ticket_types tt ON tt.id = t.ticket_type_id
     LEFT JOIN users u ON u.id = t.assigned_to
     WHERE t.id = $1`,
    [id],
  );
  return result.rows[0] || null;
}

export async function createTicket(data: {
  projectId: string;
  title: string;
  description: string | null;
  ticketTypeId: number;
  status: TicketStatus;
  priority: TicketPriority;
  due_date: string | null;
  assignedTo: string | null;
  createdBy: string;
}): Promise<Ticket> {
  const result = await pool.query<Ticket>(
    `INSERT INTO tickets (project_id, title, description, ticket_type_id, status, priority, due_date, assigned_to, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      data.projectId,
      data.title,
      data.description,
      data.ticketTypeId,
      data.status,
      data.priority,
      data.due_date,
      data.assignedTo,
      data.createdBy,
    ],
  );
  return result.rows[0];
}

export async function updateTicket(
  id: string,
  fields: Partial<{
    title: string;
    description: string | null;
    status: TicketStatus;
    priority: TicketPriority;
    due_date: string | null;
    assigned_to: string | null;
    ticket_type_id: number;
  }>,
): Promise<Ticket | null> {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  for (const [key, value] of Object.entries(fields)) {
    setClauses.push(`${key} = $${idx}`);
    values.push(value);
    idx++;
  }

  setClauses.push(`updated_at = NOW()`);
  values.push(id);

  const result = await pool.query<Ticket>(
    `UPDATE tickets SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING *`,
    values,
  );
  return result.rows[0] || null;
}

export async function deleteTicket(id: string): Promise<boolean> {
  const result = await pool.query('DELETE FROM tickets WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}
