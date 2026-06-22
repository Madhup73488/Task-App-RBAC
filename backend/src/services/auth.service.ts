import * as userRepo from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import {
  RegisterInput,
  LoginInput,
  UpdateNotificationPreferenceInput,
} from '../validations/auth.validation';
import { PublicUser } from '../types';

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const existing = await userRepo.findUserByEmail(input.email);
  if (existing) {
    throw new Error('Email already in use');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await userRepo.createUser(input.name, input.email, passwordHash, input.role);

  const { password_hash: _, ...publicUser } = user;
  return publicUser;
}

export async function loginUser(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
  const user = await userRepo.findUserByEmail(input.email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isMatch = await comparePassword(input.password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  const token = generateToken({ userId: user.id, role: user.role });
  const { password_hash: _, ...publicUser } = user;
  return { token, user: publicUser };
}

export async function getAllUsers(): Promise<PublicUser[]> {
  return userRepo.getAllUsers();
}

export async function getCurrentUser(userId: string): Promise<PublicUser> {
  const user = await userRepo.findUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  const { password_hash: _, ...publicUser } = user;
  return publicUser;
}

export async function updateNotificationPreference(
  userId: string,
  input: UpdateNotificationPreferenceInput,
): Promise<PublicUser> {
  const user = await userRepo.updateNotificationPreference(userId, input.notify_on_assign);
  if (!user) {
    throw new Error('User not found');
  }

  const { password_hash: _, ...publicUser } = user;
  return publicUser;
}
