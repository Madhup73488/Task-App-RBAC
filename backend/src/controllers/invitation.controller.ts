import { Response } from 'express';
import { AuthRequest } from '../types';
import * as invitationService from '../services/invitation.service';
import { createInvitationSchema } from '../validations/invitation.validation';

export async function createInvitation(req: AuthRequest, res: Response): Promise<void> {
  const parsed = createInvitationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const { invitation, emailSent } = await invitationService.createInvitation(
    parsed.data,
    req.user!.userId,
    req.user!.role,
  );
  res.status(201).json({ success: true, data: invitation, email_sent: emailSent });
}

export async function listInvitations(req: AuthRequest, res: Response): Promise<void> {
  const invitations = await invitationService.listInvitations(req.user!.userId, req.user!.role);
  res.status(200).json({ success: true, data: invitations });
}

export async function getProjectInvitations(req: AuthRequest, res: Response): Promise<void> {
  const projectId = req.params.id as string;
  const invitations = await invitationService.getProjectInvitations(projectId);
  res.status(200).json({ success: true, data: invitations });
}

export async function validateInvitation(req: AuthRequest, res: Response): Promise<void> {
  const { token } = req.query;
  if (!token || typeof token !== 'string') {
    res.status(400).json({ success: false, message: 'Token is required' });
    return;
  }
  const data = await invitationService.validateInvitationToken(token);
  res.status(200).json({ success: true, data });
}

export async function setupAccount(req: AuthRequest, res: Response): Promise<void> {
  const { token, name, password } = req.body;
  if (!token || !name || !password) {
    res.status(400).json({ success: false, message: 'token, name and password are required' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    return;
  }
  await invitationService.setupAccountViaInvitation(token, name, password);
  res.status(201).json({ success: true, message: 'Account created. You can now log in.' });
}

export async function acceptInvitation(req: AuthRequest, res: Response): Promise<void> {
  const { token } = req.query;
  if (!token || typeof token !== 'string') {
    res.status(400).json({ success: false, message: 'Token is required' });
    return;
  }

  await invitationService.acceptInvitation(token, req.user!.userId);
  res.status(200).json({ success: true, message: 'Invitation accepted. You now have project access.' });
}
