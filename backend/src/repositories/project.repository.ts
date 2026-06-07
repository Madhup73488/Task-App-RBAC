import pool from '../db';
import { Project } from '../types';

export async function getAllProjects(): Promise<Project[]> {
  const result = await pool.query<Project>('SELECT * FROM projects ORDER BY created_at DESC');
  return result.rows;
}

export async function getProjectsByUser(userId: string): Promise<Project[]> {
  const result = await pool.query<Project>(
    `SELECT p.* FROM projects p
     LEFT JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = $1
     WHERE p.manager_id = $1 OR p.created_by = $1 OR pm.user_id = $1
     ORDER BY p.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function getProjectById(id: string): Promise<Project | null> {
  const result = await pool.query<Project>('SELECT * FROM projects WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createProject(
  name: string,
  description: string | null,
  managerId: string,
  createdBy: string,
): Promise<Project> {
  const result = await pool.query<Project>(
    `INSERT INTO projects (name, description, manager_id, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, description, managerId, createdBy],
  );
  return result.rows[0];
}

export async function updateProject(
  id: string,
  name: string,
  description: string | null,
): Promise<Project | null> {
  const result = await pool.query<Project>(
    `UPDATE projects SET name = $1, description = $2 WHERE id = $3 RETURNING *`,
    [name, description, id],
  );
  return result.rows[0] || null;
}

export async function deleteProject(id: string): Promise<boolean> {
  const result = await pool.query('DELETE FROM projects WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}
