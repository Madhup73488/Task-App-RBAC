import { z } from 'zod';

export const createInvitationSchema = z.object({
  email: z.string().email('Invalid email address'),
  project_id: z.string().uuid('Invalid project ID'),
  role: z.enum(['manager', 'employee']),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
