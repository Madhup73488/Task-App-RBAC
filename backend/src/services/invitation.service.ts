import { v4 as uuidv4 } from 'uuid';
import * as invitationRepo from '../repositories/invitation.repository';
import * as memberRepo from '../repositories/member.repository';
import * as userRepo from '../repositories/user.repository';
import * as projectRepo from '../repositories/project.repository';
import { sendInvitationEmail } from './email.service';
import { Invitation, UserRole } from '../types';
import { CreateInvitationInput } from '../validations/invitation.validation';

const INVITE_EXPIRY_HOURS = 48;

export async function createInvitation(
  input: CreateInvitationInput,
  invitedBy: string,
  inviterRole: UserRole,
): Promise<{ invitation: Invitation; emailSent: boolean }> {
  if (inviterRole !== 'super_admin' && inviterRole !== 'manager') {
    throw new Error('Forbidden');
  }

  const project = await projectRepo.getProjectById(input.project_id);
  if (!project) throw new Error('Project not found');

  const existing = await invitationRepo.findExistingInvitation(input.email, input.project_id);
  if (existing) throw new Error('A pending invitation already exists for this email and project');

  const token = uuidv4();
  const expiresAt = new Date(Date.now() + INVITE_EXPIRY_HOURS * 60 * 60 * 1000);

  const invitation = await invitationRepo.createInvitation(
    input.email,
    input.project_id,
    input.role,
    token,
    expiresAt,
    invitedBy,
  );

  let emailSent = false;
  try {
    await sendInvitationEmail(input.email, token, project.name);
    emailSent = true;
  } catch (err) {
    // Email failure should not block the invitation from being created,
    // but we surface the error clearly in logs.
    console.error('[EMAIL FAILED]', err instanceof Error ? err.message : err);
    console.error(err);
  }

  return { invitation, emailSent };
}

export async function acceptInvitation(token: string, userId: string): Promise<void> {
  const invitation = await invitationRepo.findInvitationByToken(token);
  if (!invitation) throw new Error('Invalid invitation token');

  if (invitation.status === 'accepted') throw new Error('Invitation has already been accepted');

  if (new Date() > invitation.expires_at) {
    await invitationRepo.updateInvitationStatus(token, 'expired');
    throw new Error('Invitation token has expired');
  }

  const user = await userRepo.findUserById(userId);
  if (!user) throw new Error('User not found');

  const alreadyMember = await memberRepo.findMember(invitation.project_id, userId);
  if (!alreadyMember) {
    await memberRepo.addMember(invitation.project_id, userId);
  }

  await invitationRepo.updateInvitationStatus(token, 'accepted');
}

export async function listInvitations(userId: string, role: UserRole): Promise<Invitation[]> {
  if (role === 'super_admin') {
    return invitationRepo.getAllInvitations();
  }
  return invitationRepo.getAllInvitations();
}

export async function getProjectInvitations(projectId: string): Promise<Invitation[]> {
  return invitationRepo.getInvitationsByProject(projectId);
}

export async function validateInvitationToken(
  token: string,
): Promise<{ email: string; project_name: string; role: string }> {
  const invitation = await invitationRepo.findInvitationByToken(token);
  if (!invitation) throw new Error('Invalid invitation token');
  if (invitation.status === 'accepted') throw new Error('Invitation has already been accepted');
  if (new Date() > new Date(invitation.expires_at)) {
    await invitationRepo.updateInvitationStatus(token, 'expired');
    throw new Error('Invitation token has expired');
  }
  const project = await projectRepo.getProjectById(invitation.project_id);
  return {
    email: invitation.email,
    project_name: project?.name ?? 'Unknown Project',
    role: invitation.role,
  };
}

export async function setupAccountViaInvitation(
  token: string,
  name: string,
  password: string,
): Promise<void> {
  const invitation = await invitationRepo.findInvitationByToken(token);
  if (!invitation) throw new Error('Invalid invitation token');
  if (invitation.status === 'accepted') throw new Error('Invitation has already been accepted');
  if (new Date() > new Date(invitation.expires_at)) {
    await invitationRepo.updateInvitationStatus(token, 'expired');
    throw new Error('Invitation token has expired');
  }

  const existing = await userRepo.findUserByEmail(invitation.email);
  if (existing) throw new Error('An account with this email already exists. Please log in.');

  const { hashPassword } = await import('../utils/hash');
  const passwordHash = await hashPassword(password);
  const newUser = await userRepo.createUser(name, invitation.email, passwordHash, invitation.role as import('../types').UserRole);

  const alreadyMember = await memberRepo.findMember(invitation.project_id, newUser.id);
  if (!alreadyMember) {
    await memberRepo.addMember(invitation.project_id, newUser.id);
  }

  await invitationRepo.updateInvitationStatus(token, 'accepted');
}
