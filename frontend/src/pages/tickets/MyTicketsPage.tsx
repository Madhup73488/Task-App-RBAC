import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ticketService } from '../../services/ticket.service'
import { projectService } from '../../services/project.service'
import { Ticket, TicketStatus, TicketPriority } from '../../types/ticket.types'
import { Project } from '../../types/project.types'
import PageHeader from '../../components/PageHeader'
import { SkeletonBoard, SkeletonGrid } from '../../components/Skeleton'
import { StatusBadge, PriorityBadge } from '../../components/Badge'

const COLUMNS: { status: TicketStatus; label: string; headerColor: string; dotColor: string }[] = [
  { status: 'todo', label: 'To Do', headerColor: 'bg-gray-200 text-gray-700', dotColor: 'bg-gray-400' },
  { status: 'in_progress', label: 'In Progress', headerColor: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  { status: 'in_review', label: 'In Review', headerColor: 'bg-yellow-100 text-yellow-700', dotColor: 'bg-yellow-500' },
  { status: 'done', label: 'Done', headerColor: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' },
]

const STATUSES: Array<{ value: TicketStatus | ''; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const PRIORITIES: Array<{ value: TicketPriority | ''; label: string }> = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const typeColor: Record<string, string> = {
  BUG: 'bg-red-100 text-red-700',
  TASK: 'bg-blue-100 text-blue-700',
  FEATURE: 'bg-green-100 text-green-700',
}

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('')
  const [assigneeFilter, setAssigneeFilter] = useState<string>('')
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('')
  const [view, setView] = useState<'board' | 'list'>('board')

  useEffect(() => {
    Promise.all([ticketService.list(), projectService.list()])
      .then(([ticketRes, projectRes]) => {
        setTickets(ticketRes.data.data)
        setProjects(projectRes.data.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const assigneeOptions = Array.from(
    new Map(
      tickets
        .map((t) => t.assigned_to_name ?? 'Unassigned')
        .filter((name) => name !== null)
        .map((name) => [name, name]),
    ).values(),
  )

  const filtered = tickets.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (priorityFilter && t.priority !== priorityFilter) return false
    if (assigneeFilter) {
      if (assigneeFilter === 'Unassigned') {
        if (t.assigned_to_name) return false
      } else if (t.assigned_to_name !== assigneeFilter) {
        return false
      }
    }
    return true
  })

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <PageHeader>
        <div className="flex items-center justify-between w-full gap-2">
          <div>
            <h1 className="text-lg md:text-xl font-semibold text-gray-900">My Tickets</h1>
            <p className="text-xs md:text-sm text-gray-500 mt-0.5">
              {filtered.length} ticket{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-center shrink-0">
            {projects.length === 1 ? (
              <Link
                to={`/projects/${projects[0].id}`}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg"
              >
                + Create ticket
              </Link>
            ) : (
              <Link
                to="/projects"
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg"
              >
                + Create ticket
              </Link>
            )}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TicketStatus | '')}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All assignees</option>
              {assigneeOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | '')}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {/* Board / List toggle */}
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              <button
                onClick={() => setView('board')}
                title="Board view"
                className={`px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  view === 'board' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                  <rect x="1" y="1" width="4" height="14" rx="1" />
                  <rect x="6" y="1" width="4" height="14" rx="1" />
                  <rect x="11" y="1" width="4" height="14" rx="1" />
                </svg>
                Board
              </button>
              <button
                onClick={() => setView('list')}
                title="List view"
                className={`px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  view === 'list' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 16 16">
                  <path strokeLinecap="round" d="M2 4h12M2 8h12M2 12h12" />
                </svg>
                List
              </button>
            </div>
          </div>
          <Link
            to="/projects"
            className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg"
          >
            + Create ticket
          </Link>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-auto p-3 md:p-6">
        {loading ? (
          view === 'board' ? <SkeletonBoard /> : <SkeletonGrid count={6} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-sm">No tickets match your filters</p>
          </div>
        ) : view === 'board' ? (
          /* ── Kanban board ── */
          <div className="flex gap-4 h-full overflow-x-auto pb-2">
            {COLUMNS.map((col) => {
              const colTickets = filtered.filter((t) => t.status === col.status)
              return (
                <div key={col.status} className="flex-shrink-0 w-[272px] flex flex-col">
                  {/* Column header */}
                  <div className={`flex items-center justify-between px-3 py-2 rounded-lg mb-2 ${col.headerColor}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                      <span className="text-xs font-semibold uppercase tracking-wide">{col.label}</span>
                    </div>
                    <span className="text-xs font-bold bg-white/60 rounded-full px-2 py-0.5">
                      {colTickets.length}
                    </span>
                  </div>
                  {/* Cards */}
                  <div className="flex flex-col gap-2 flex-1 overflow-y-auto pr-0.5">
                    {colTickets.map((t) => (
                      <Link
                        key={t.id}
                        to={`/tickets/${t.id}`}
                        className="block bg-white rounded-xl border border-gray-200 p-3.5 hover:shadow-md hover:border-primary-300 transition-all group"
                      >
                        {t.ticket_type_name && (
                          <span
                            className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded mb-2 ${
                              typeColor[t.ticket_type_name] ?? 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {t.ticket_type_name}
                          </span>
                        )}
                        <p className="text-sm font-medium text-gray-800 mb-2.5 group-hover:text-primary-700 line-clamp-2 leading-snug">
                          {t.title}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <PriorityBadge priority={t.priority} />
                        </div>
                      </Link>
                    ))}
                    {colTickets.length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
                        No tickets
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* ── List view (JIRA table style) ── */
          <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-28">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-36">
                    Assignee
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      {t.ticket_type_name && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            typeColor[t.ticket_type_name] ?? 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {t.ticket_type_name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/tickets/${t.id}`}
                        className="font-medium text-gray-800 hover:text-primary-700 transition-colors line-clamp-1"
                      >
                        {t.title}
                      </Link>
                      {t.description && (
                        <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{t.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-4 py-3">
                      {t.assigned_to_name ? (
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[9px] font-bold shrink-0">
                            {t.assigned_to_name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs text-gray-700 truncate max-w-[90px]">{t.assigned_to_name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(t.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

