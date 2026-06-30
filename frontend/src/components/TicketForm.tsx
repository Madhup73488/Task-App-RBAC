import { useState, useEffect } from 'react'
import { Ticket, TicketStatus, TicketPriority } from '../types/ticket.types'
import { ProjectMember } from '../types/project.types'
import { CreateTicketPayload, UpdateTicketPayload } from '../services/ticket.service'
import RichTextarea from './RichTextarea'

interface TicketFormProps {
  ticket?: Ticket
  projectId?: string
  members?: ProjectMember[]
  onSubmit: (data: CreateTicketPayload | UpdateTicketPayload) => Promise<void>
  onCancel: () => void
}

const TICKET_TYPES = [
  { id: 1, name: 'BUG' },
  { id: 2, name: 'TASK' },
  { id: 3, name: 'FEATURE' },
]

const STATUSES: TicketStatus[] = ['todo', 'in_progress', 'in_review', 'done']
const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'critical']

export default function TicketForm({ ticket, projectId, members = [], onSubmit, onCancel }: TicketFormProps) {
  const [form, setForm] = useState({
    title: ticket?.title ?? '',
    description: ticket?.description ?? '',
    ticket_type_id: ticket?.ticket_type_id ?? 2,
    status: ticket?.status ?? 'todo',
    priority: ticket?.priority ?? 'medium',
    due_date: ticket?.due_date ? ticket.due_date.slice(0, 10) : '',
    assigned_to: ticket?.assigned_to ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (ticket) {
      setForm({
        title: ticket.title,
        description: ticket.description ?? '',
        ticket_type_id: ticket.ticket_type_id,
        status: ticket.status,
        priority: ticket.priority,
        due_date: ticket.due_date ? ticket.due_date.slice(0, 10) : '',
        assigned_to: ticket.assigned_to ?? '',
      })
    }
  }, [ticket])

  const set = (field: string, value: string | number) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedTitle = form.title.trim()
    if (!trimmedTitle) {
      setError('Title cannot be empty')
      return
    }

    setLoading(true)
    try {
      const payload = {
        ...form,
        title: trimmedTitle,
        due_date: form.due_date || null,
        assigned_to: form.assigned_to || null,
        ...(projectId ? { project_id: projectId } : {}),
      }
      await onSubmit(payload)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg || 'Failed to save ticket')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <RichTextarea
          rows={5}
          value={form.description}
          onChange={(v) => set('description', v)}
          placeholder="Describe the ticket… (supports Markdown)"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            value={form.ticket_type_id}
            onChange={(e) => set('ticket_type_id', Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {TICKET_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <select
            value={form.priority}
            onChange={(e) => set('priority', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Due date</label>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => set('due_date', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
        <select
          value={form.assigned_to}
          onChange={(e) => set('assigned_to', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.user_id} value={m.user_id}>{m.name}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
        >
          {ticket ? 'Save changes' : 'Create ticket'}
        </button>
      </div>
    </form>
  )
}
