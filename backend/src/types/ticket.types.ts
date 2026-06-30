export type TicketStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketTypeName = 'BUG' | 'TASK' | 'FEATURE';

export interface TicketType {
  id: number;
  name: TicketTypeName;
}

export interface Ticket {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  ticket_type_id: number;
  status: TicketStatus;
  priority: TicketPriority;
  due_date: string | null;
  assigned_to: string | null;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}
