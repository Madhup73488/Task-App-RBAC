import pool from '../db';
import { Invitation, InvitationRole, InvitationStatus } from '../types';

export async function findInvitationByToken(token: string): Promise<Invitation | null> {
  const result = await pool.query<Invitation>(
    'SELECT * FROM invitations WHERE token = $1',
    [token],
  );
  return result.rows[0] || null;
}

export async function findExistingInvitation(
  email: string,
  projectId: string,
): Promise<Invitation | null> {
  const result = await pool.query<Invitation>(
    `SELECT * FROM invitations
     WHERE email = $1 AND project_id = $2 AND status = 'pending'`,
    [email, projectId],
  );
  return result.rows[0] || null;
}

export async function createInvitation(
  email: string,
  projectId: string,
  role: InvitationRole,
  token: string,
  expiresAt: Date,
  invitedBy: string,
): Promise<Invitation> {
  const result = await pool.query<Invitation>(
    `INSERT INTO invitations (email, project_id, role, token, expires_at, invited_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [email, projectId, role, token, expiresAt, invitedBy],
  );
  return result.rows[0];
}

export async function updateInvitationStatus(
  token: string,
  status: InvitationStatus,
): Promise<Invitation | null> {
  const result = await pool.query<Invitation>(
    `UPDATE invitations SET status = $1 WHERE token = $2 RETURNING *`,
    [status, token],
  );
  return result.rows[0] || null;
}

export async function getInvitationsByProject(projectId: string): Promise<Invitation[]> {
  const result = await pool.query<Invitation>(
    `SELECT * FROM invitations WHERE project_id = $1 ORDER BY created_at DESC`,
    [projectId],
  );
  return result.rows;
}

export async function getAllInvitations(): Promise<Invitation[]> {
  const result = await pool.query<Invitation>(
    `SELECT * FROM invitations ORDER BY created_at DESC`,
  );
  return result.rows;
}
