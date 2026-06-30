import * as projectRepo from '../repositories/project.repository';
import * as ticketRepo from '../repositories/ticket.repository';
import { Project, UserRole } from '../types';
import { CreateProjectInput, UpdateProjectInput } from '../validations/project.validation';

export async function listProjects(userId: string, role: UserRole): Promise<Project[]> {
  if (role === 'super_admin') {
    return projectRepo.getAllProjects();
  }
  return projectRepo.getProjectsByUser(userId);
}

export async function getProject(id: string): Promise<Project> {
  const project = await projectRepo.getProjectById(id);
  if (!project) throw new Error('Project not found');
  return project;
}

export async function createProject(
  input: CreateProjectInput,
  userId: string,
  role: UserRole,
): Promise<Project> {
  const managerId = input.manager_id || userId;
  return projectRepo.createProject(input.name, input.description ?? null, managerId, userId);
}

export async function updateProject(
  id: string,
  input: UpdateProjectInput,
  userId: string,
  role: UserRole,
): Promise<Project> {
  const project = await projectRepo.getProjectById(id);
  if (!project) throw new Error('Project not found');

  if (role !== 'super_admin' && project.manager_id !== userId && project.created_by !== userId) {
    throw new Error('Forbidden');
  }

  const updated = await projectRepo.updateProject(
    id,
    input.name ?? project.name,
    input.description !== undefined ? (input.description ?? null) : project.description,
  );

  if (!updated) throw new Error('Project not found');
  return updated;
}

export async function deleteProject(
  id: string,
  userId: string,
  role: UserRole,
): Promise<void> {
  const project = await projectRepo.getProjectById(id);
  if (!project) throw new Error('Project not found');

  if (role !== 'super_admin' && project.manager_id !== userId && project.created_by !== userId) {
    throw new Error('Forbidden');
  }

  await projectRepo.deleteProject(id);
}

export async function getProjectStats(projectId: string) {
  const stats = await ticketRepo.getTicketCountsByProject(projectId);
  return {
    project_id: projectId,
    ...stats,
  };
}
