import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { projectService } from '../services/project.service'
import { ticketService } from '../services/ticket.service'
import { Project } from '../types/project.types'
import { Ticket } from '../types/ticket.types'
import { StatusBadge, PriorityBadge } from '../components/Badge'
import { SkeletonDashboard } from '../components/Skeleton'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import { useToast } from '../context/ToastContext'

export default function DashboardPage() {
  const { user, updateNotificationPreference } = useAuth()
  const { showToast } = useToast()
  const [projects, setProjects] = useState<Project[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [savingNotifications, setSavingNotifications] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [p, t] = await Promise.all([projectService.list(), ticketService.list()])
        setProjects(p.data.data)
        setTickets(t.data.data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleNotificationToggle = async () => {
    if (!user) return

    setSavingNotifications(true)
    try {
      const updated = await updateNotificationPreference(!user.notify_on_assign)
      showToast(
        updated.notify_on_assign
          ? 'Assignment emails enabled.'
          : 'Assignment emails disabled.',
        'success',
      )
    } catch {
      showToast('Could not update notification preference.', 'error')
    } finally {
      setSavingNotifications(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col flex-1 overflow-auto">
        <PageHeader>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user?.name}</p>
          </div>
        </PageHeader>
        <SkeletonDashboard />
      </div>
    )
  }

  const openTickets = tickets.filter((t) => t.status !== 'done')

  const stats = [
    { label: 'Total Projects', value: projects.length, color: 'bg-blue-50 text-blue-700' },
    { label: 'My Tickets', value: tickets.length, color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Open Tickets', value: openTickets.length, color: 'bg-amber-50 text-amber-700' },
  ]

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <PageHeader>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user?.name}</p>
        </div>
      </PageHeader>

      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900">Assignment notifications</p>
            <p className="text-sm text-gray-500 mt-1">
              Get email alerts when a ticket is assigned to you.
            </p>
          </div>
          <button
            type="button"
            onClick={handleNotificationToggle}
            disabled={!user || savingNotifications}
            className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              user?.notify_on_assign
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {savingNotifications ? 'Saving...' : user?.notify_on_assign ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-3 md:p-5">
              <p className="text-xs md:text-sm text-gray-500 truncate">{s.label}</p>
              <p className={`text-2xl md:text-3xl font-bold mt-1 ${s.color.split(' ')[1]}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Recent Projects */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Recent Projects</h2>
              <Link to="/projects" className="text-sm text-primary-600 hover:underline">
                View all
              </Link>
            </div>
            {projects.length === 0 ? (
              <div className="px-5 py-8">
                <EmptyState
                  title="No projects yet"
                  description="Start by creating a project from the projects page so you can begin tracking work."
                  actionLabel="View projects"
                  actionLink="/projects"
                />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {projects.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/projects/${p.id}`}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold shrink-0">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p title={p.name} className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                        <p className="text-xs text-gray-400 truncate">{p.description || 'No description'}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* My Recent Tickets */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">My Tickets</h2>
              <Link to="/tickets" className="text-sm text-primary-600 hover:underline">
                View all
              </Link>
            </div>
            {tickets.length === 0 ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">No tickets assigned</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {tickets.slice(0, 5).map((t) => (
                  <li key={t.id}>
                    <Link
                      to={`/tickets/${t.id}`}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{t.title}</p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{t.ticket_type_name || ''}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <PriorityBadge priority={t.priority} />
                        <StatusBadge status={t.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
