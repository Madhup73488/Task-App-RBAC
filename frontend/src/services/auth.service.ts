import api from './api'
import { User } from '../types'

export interface LoginPayload { email: string; password: string }
export interface RegisterPayload { name: string; email: string; password: string; role?: string }

export const authService = {
  register: (data: RegisterPayload) =>
    api.post<{ success: boolean; data: User }>('/auth/register', data),

  login: (data: LoginPayload) =>
    api.post<{ success: boolean; data: { token: string; user: User } }>('/auth/login', data),

  me: () =>
    api.get<{ success: boolean; data: User }>('/auth/me'),

  getUsers: () =>
    api.get<{ success: boolean; data: User[] }>('/auth/users'),
}
