import api from './api'
import { Comment, Activity, Invitation } from '../types'

export const commentService = {
  list: (ticketId: string) =>
    api.get<{ success: boolean; data: Comment[] }>(`/tickets/${ticketId}/comments`),

  create: (ticketId: string, comment: string) =>
    api.post<{ success: boolean; data: Comment }>(`/tickets/${ticketId}/comments`, { comment }),

  delete: (commentId: string) =>
    api.delete<{ success: boolean; message: string }>(`/comments/${commentId}`),
}

export const activityService = {
  list: (ticketId: string) =>
    api.get<{ success: boolean; data: Activity[] }>(`/tickets/${ticketId}/activities`),
}

export const invitationService = {
  list: () =>
    api.get<{ success: boolean; data: Invitation[] }>('/invitations'),

  create: (data: { email: string; project_id: string; role: string }) =>
    api.post<{ success: boolean; data: Invitation; email_sent: boolean }>('/invitations', data),

  validate: (token: string) =>
    api.get<{ success: boolean; data: { email: string; project_name: string; role: string } }>(
      `/invitations/validate?token=${encodeURIComponent(token)}`
    ),

  setup: (data: { token: string; name: string; password: string }) =>
    api.post<{ success: boolean; message: string }>('/invitations/setup', data),

  accept: (token: string) =>
    api.get<{ success: boolean; message: string }>(`/invitations/accept?token=${token}`),
}
