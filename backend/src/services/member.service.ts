import * as memberRepo from '../repositories/member.repository';
import * as projectRepo from '../repositories/project.repository';
import * as userRepo from '../repositories/user.repository';
import { UserRole } from '../types';

export async function getMembers(projectId: string): Promise<unknown[]> {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) throw new Error('Project not found');
  return memberRepo.getMembersByProject(projectId);
}

export async function addMember(
  projectId: string,
  userId: string,
  requesterId: string,
  requesterRole: UserRole,
): Promise<void> {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) throw new Error('Project not found');

  if (
    requesterRole !== 'super_admin' &&
    project.manager_id !== requesterId
  ) {
    throw new Error('Forbidden');
  }

  const user = await userRepo.findUserById(userId);
  if (!user) throw new Error('User not found');

  const existing = await memberRepo.findMember(projectId, userId);
  if (existing) throw new Error('User is already a member');

  await memberRepo.addMember(projectId, userId);
}

export async function removeMember(
  projectId: string,
  userId: string,
  requesterId: string,
  requesterRole: UserRole,
): Promise<void> {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) throw new Error('Project not found');

  if (
    requesterRole !== 'super_admin' &&
    project.manager_id !== requesterId
  ) {
    throw new Error('Forbidden');
  }

  const removed = await memberRepo.removeMember(projectId, userId);
  if (!removed) throw new Error('Member not found');
}
