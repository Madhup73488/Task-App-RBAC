import { Response } from 'express';
import { AuthRequest } from '../types';
import * as projectService from '../services/project.service';
import { createProjectSchema, updateProjectSchema } from '../validations/project.validation';

export async function listProjects(req: AuthRequest, res: Response): Promise<void> {
  const projects = await projectService.listProjects(req.user!.userId, req.user!.role);
  res.status(200).json({ success: true, data: projects });
}

export async function getProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await projectService.getProject(req.params.id as string);
  res.status(200).json({ success: true, data: project });
}

export async function createProject(req: AuthRequest, res: Response): Promise<void> {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const project = await projectService.createProject(parsed.data, req.user!.userId, req.user!.role);
  res.status(201).json({ success: true, data: project });
}

export async function updateProject(req: AuthRequest, res: Response): Promise<void> {
  const parsed = updateProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Validation error', error: parsed.error.flatten() });
    return;
  }

  const project = await projectService.updateProject(
    req.params.id as string,
    parsed.data,
    req.user!.userId,
    req.user!.role,
  );
  res.status(200).json({ success: true, data: project });
}

export async function deleteProject(req: AuthRequest, res: Response): Promise<void> {
  await projectService.deleteProject(req.params.id as string, req.user!.userId, req.user!.role);
  res.status(200).json({ success: true, message: 'Project deleted successfully' });
}

export async function getProjectStats(req: AuthRequest, res: Response): Promise<void> {
  const stats = await projectService.getProjectStats(req.params.id as string);
  res.status(200).json({ success: true, data: stats });
}
