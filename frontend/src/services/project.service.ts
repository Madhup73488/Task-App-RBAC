import api from './api'
import { Project, ProjectMember } from '../types'
import { Invitation } from '../types'

export const projectService = {
  list: () =>
    api.get<{ success: boolean; data: Project[] }>('/projects'),

  get: (id: string) =>
    api.get<{ success: boolean; data: Project }>(`/projects/${id}`),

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
