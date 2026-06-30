import pool from '../db';
import { ProjectMember } from '../types';

export async function getMembersByProject(projectId: string): Promise<unknown[]> {
  const result = await pool.query(
    `SELECT pm.id,
            pm.joined_at,
            u.id AS user_id,
            u.name,
            u.email,
            u.role
     FROM project_members pm
     JOIN users u ON u.id = pm.user_id
     WHERE pm.project_id = $1
       AND pm.user_id != (SELECT manager_id FROM projects WHERE id = $1)
     UNION ALL
     SELECT NULL AS id,
            p.created_at AS joined_at,
            u.id AS user_id,
            u.name,
            u.email,
            u.role
     FROM projects p
     JOIN users u ON u.id = p.manager_id
     WHERE p.id = $1
     ORDER BY name ASC`,
    [projectId],
  );
  return result.rows;
}

export async function findMember(projectId: string, userId: string): Promise<ProjectMember | null> {
  const result = await pool.query<ProjectMember>(
    'SELECT * FROM project_members WHERE project_id = $1 AND user_id = $2',
    [projectId, userId],
  );
  return result.rows[0] || null;
}

export async function addMember(projectId: string, userId: string): Promise<ProjectMember> {
  const result = await pool.query<ProjectMember>(
    `INSERT INTO project_members (project_id, user_id) VALUES ($1, $2) RETURNING *`,
    [projectId, userId],
  );
  return result.rows[0];
}

export async function removeMember(projectId: string, userId: string): Promise<boolean> {
  const result = await pool.query(
    'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2',
    [projectId, userId],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function isProjectMember(projectId: string, userId: string): Promise<boolean> {
  const result = await pool.query(
    'SELECT 1 FROM project_members WHERE project_id = $1 AND user_id = $2',
    [projectId, userId],
  );
  return (result.rowCount ?? 0) > 0;
}
