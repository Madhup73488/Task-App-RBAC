import pool from '../db';
import { User, UserRole } from '../types';

export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await pool.query<User>('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
}

export async function findUserById(id: string): Promise<User | null> {
  const result = await pool.query<User>('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string,
  role: UserRole = 'employee',
): Promise<User> {
  const result = await pool.query<User>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, email, passwordHash, role],
  );
  return result.rows[0];
}

export async function updateNotificationPreference(
  id: string,
  notifyOnAssign: boolean,
): Promise<User | null> {
  const result = await pool.query<User>(
    `UPDATE users
     SET notify_on_assign = $1
     WHERE id = $2
     RETURNING *`,
    [notifyOnAssign, id],
  );
  return result.rows[0] || null;
}

export async function getAllUsers(): Promise<Omit<User, 'password_hash'>[]> {
  const result = await pool.query(
    'SELECT id, name, email, role, notify_on_assign, created_at FROM users ORDER BY created_at DESC',
  );
  return result.rows;
}
