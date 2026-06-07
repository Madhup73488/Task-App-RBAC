import { Response } from 'express';
import { AuthRequest } from '../types';
import * as memberService from '../services/member.service';

export async function getMembers(req: AuthRequest, res: Response): Promise<void> {
  const members = await memberService.getMembers(req.params.id as string);
  res.status(200).json({ success: true, data: members });
}

export async function addMember(req: AuthRequest, res: Response): Promise<void> {
  const { user_id } = req.body;
  if (!user_id) {
    res.status(400).json({ success: false, message: 'user_id is required' });
    return;
  }

  await memberService.addMember(req.params.id as string, user_id, req.user!.userId, req.user!.role);
  res.status(201).json({ success: true, message: 'Member added successfully' });
}

export async function removeMember(req: AuthRequest, res: Response): Promise<void> {
  await memberService.removeMember(
    req.params.id as string,
    req.params.userId as string,
    req.user!.userId,
    req.user!.role,
  );
  res.status(200).json({ success: true, message: 'Member removed successfully' });
}
