import { z } from 'zod';

export const createTicketSchema = z.object({
  project_id: z.string().uuid('Invalid project ID'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(300),
  description: z.string().max(5000).optional().nullable(),
  ticket_type_id: z.number().int().min(1),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional().default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional().default('medium'),
  due_date: z.string().optional().nullable(),
  assigned_to: z.string().uuid().optional().nullable(),
});

export const updateTicketSchema = z.object({
  title: z.string().min(3).max(300).optional(),
  description: z.string().max(5000).optional().nullable(),
  ticket_type_id: z.number().int().min(1).optional(),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  due_date: z.string().optional().nullable(),
  assigned_to: z.string().uuid().optional().nullable(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
