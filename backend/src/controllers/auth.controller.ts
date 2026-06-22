import { Response } from 'express';
import { AuthRequest } from '../types';
import * as authService from '../services/auth.service';
import {
  registerSchema,
  loginSchema,
  updateNotificationPreferenceSchema,
} from '../validations/auth.validation';

export async function register(req: AuthRequest, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const user = await authService.registerUser(parsed.data);
  res.status(201).json({ success: true, data: user });
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const result = await authService.loginUser(parsed.data);
  res.status(200).json({ success: true, data: result });
}

export async function getUsers(_req: AuthRequest, res: Response): Promise<void> {
  const users = await authService.getAllUsers();
  res.status(200).json({ success: true, data: users });
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  const user = await authService.getCurrentUser(req.user!.userId);
  res.status(200).json({ success: true, data: user });
}

export async function updateNotificationPreference(req: AuthRequest, res: Response): Promise<void> {
  const parsed = updateNotificationPreferenceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const user = await authService.updateNotificationPreference(req.user!.userId, parsed.data);
  res.status(200).json({ success: true, data: user });
}
