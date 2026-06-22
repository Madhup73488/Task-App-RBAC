import api from './api'
import { Project, ProjectMember } from '../types'
import { Invitation } from '../types'

export interface ProjectStats {
  project_id: string
  total_tickets: number
  todo: number
  in_progress: number
  in_review: number
  done: number
}

export const projectService = {
  list: () =>
    api.get<{ success: boolean; data: Project[] }>('/projects'),

  get: (id: string) =>
    api.get<{ success: boolean; data: Project }>(`/projects/${id}`),

  stats: (id: string) =>
    api.get<{ success: boolean; data: ProjectStats }>(`/projects/${id}/stats`),

  create: (data: { name: string; description?: string }) =>
    api.post<{ success: boolean; data: Project }>('/projects', data),

  update: (id: string, data: { name?: string; description?: string }) =>
    api.put<{ success: boolean; data: Project }>(`/projects/${id}`, data),

  delete: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/projects/${id}`),

  getMembers: (id: string) =>
    api.get<{ success: boolean; data: ProjectMember[] }>(`/projects/${id}/members`),

  addMember: (id: string, userId: string) =>
    api.post<{ success: boolean; message: string }>(`/projects/${id}/members`, { user_id: userId }),

  removeMember: (id: string, userId: string) =>
    api.delete<{ success: boolean; message: string }>(`/projects/${id}/members/${userId}`),

  getInvitations: (id: string) =>
    api.get<{ success: boolean; data: Invitation[] }>(`/projects/${id}/invitations`),
}
