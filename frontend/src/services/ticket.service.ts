import api from './api'
import { Ticket } from '../types'

export interface CreateTicketPayload {
  project_id: string
  title: string
  description?: string
  ticket_type_id: number
  status?: string
  priority?: string
  due_date?: string | null
  assigned_to?: string | null
}

export interface UpdateTicketPayload {
  title?: string
  description?: string | null
  ticket_type_id?: number
  status?: string
  priority?: string
  due_date?: string | null
  assigned_to?: string | null
}

export const ticketService = {
  list: (projectId?: string) =>
    api.get<{ success: boolean; data: Ticket[] }>(
      projectId ? `/tickets?project_id=${projectId}` : '/tickets'
    ),

  get: (id: string) =>
    api.get<{ success: boolean; data: Ticket }>(`/tickets/${id}`),

  create: (data: CreateTicketPayload) =>
    api.post<{ success: boolean; data: Ticket }>('/tickets', data),

  update: (id: string, data: UpdateTicketPayload) =>
    api.put<{ success: boolean; data: Ticket }>(`/tickets/${id}`, data),

  delete: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/tickets/${id}`),
}
