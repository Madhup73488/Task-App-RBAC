import { Response } from 'express';
import { AuthRequest } from '../types';
import * as commentService from '../services/comment.service';
import { createCommentSchema } from '../validations/comment.validation';

export async function listComments(req: AuthRequest, res: Response): Promise<void> {
  const comments = await commentService.listComments(req.params.id as string);
  res.status(200).json({ success: true, data: comments });
}

export async function createComment(req: AuthRequest, res: Response): Promise<void> {
  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const comment = await commentService.createComment(req.params.id as string, req.user!.userId, parsed.data.comment);
  res.status(201).json({ success: true, data: comment });
}

export async function deleteComment(req: AuthRequest, res: Response): Promise<void> {
  await commentService.deleteComment(req.params.id as string, req.user!.userId, req.user!.role);
  res.status(200).json({ success: true, message: 'Comment deleted successfully' });
}
