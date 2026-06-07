import { z } from 'zod';

export const createCommentSchema = z.object({
  comment: z.string().min(1, 'Comment cannot be empty').max(2000),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
