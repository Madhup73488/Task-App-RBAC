import { Response } from 'express';
import { AuthRequest } from '../types';
import * as activityService from '../services/activity.service';

export async function listActivities(req: AuthRequest, res: Response): Promise<void> {
  const activities = await activityService.getTicketActivities(req.params.id as string);
  res.status(200).json({ success: true, data: activities });
}
