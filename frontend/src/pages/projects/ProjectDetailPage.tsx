import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { projectService, ProjectStats } from '../../services/project.service'
import { ticketService } from '../../services/ticket.service'
import { Project, ProjectMember } from '../../types/project.types'
import { Ticket } from '../../types/ticket.types'
import { Invitation } from '../../types/invitation.types'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import PageHeader from '../../components/PageHeader'
import { SkeletonDetailPanel } from '../../components/Skeleton'
import MemberList from '../../components/MemberList'
import TicketCard from '../../components/TicketCard'
import InviteModal from '../../components/InviteModal'
import TicketForm from '../../components/TicketForm'
import ConfirmModal from '../../components/ConfirmModal'
import { CreateTicketPayload } from '../../services/ticket.service'
import { setActiveProjectId } from '../../utils/storage'

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [project, setProject] = useState<Project | null>(null)
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [stats, setStats] = useState<ProjectStats | null>(null)
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [showInvite, setShowInvite] = useState(false)
  const [showTicketForm, setShowTicketForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'tickets' | 'members'>('tickets')
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false)
  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null)

  const canManage = user?.role === 'super_admin' || user?.role === 'manager'

  const load = async () => {
    if (!id) return
    try {
      const [projRes, membersRes, ticketsRes, statsRes, invRes] = await Promise.all([
        projectService.get(id),
        projectService.getMembers(id),
        ticketService.list(id),
        projectService.stats(id),
        canManage ? projectService.getInvitations(id) : Promise.resolve(undefined),
      ]) as [
        Awaited<ReturnType<typeof projectService.get>>,
        Awaited<ReturnType<typeof projectService.getMembers>>,
        Awaited<ReturnType<typeof ticketService.list>>,
        Awaited<ReturnType<typeof projectService.stats>>,
        Awaited<ReturnType<typeof projectService.getInvitations>> | undefined,
      ]

      setProject(projRes.data.data)
      setMembers(membersRes.data.data)
      setTickets(ticketsRes.data.data)
      setStats(statsRes.data.data)
      if (invRes) setInvitations(invRes.data.data.filter((i) => i.status === 'pending'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (id) {
      setActiveProjectId(id)
    }
  }, [id])

  const handleRemoveMember = async () => {
    if (!id || !removeMemberId) return
    try {
      await projectService.removeMember(id, removeMemberId)
      setMembers((prev) => prev.filter((m) => m.user_id !== removeMemberId))
      showToast('Member removed from project')
    } catch {
      showToast('Failed to remove member', 'error')
    } finally {
      setRemoveMemberId(null)
    }
  }

  const handleDeleteProject = async () => {
    if (!id) return
    try {
      await projectService.delete(id)
      showToast('Project deleted')
      navigate('/projects')
    } catch {
      showToast('Failed to delete project', 'error')
    } finally {
      setConfirmDeleteProject(false)
    }
  }

  const handleCreateTicket = async (data: CreateTicketPayload) => {
    try {
      await ticketService.create({ ...data, project_id: id! })
      setShowTicketForm(false)
      showToast('Ticket created')
      const res = await ticketService.list(id)
      setTickets(res.data.data)
    } catch {
      showToast('Failed to create ticket', 'error')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col flex-1 overflow-auto">
        <SkeletonDetailPanel />
      </div>
    )
  }

  if (!project) {
    return <div className="p-6 text-gray-500">Project not found.</div>
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <PageHeader>
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={() => navigate('/projects')} className="text-gray-400 hover:text-gray-600 text-sm shrink-0">← Back</button>
            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold shrink-0">
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 title={project.name} className="text-base md:text-xl font-semibold text-gray-900 truncate">{project.name}</h1>
              {project.description && <p title={project.description} className="text-xs md:text-sm text-gray-500 truncate">{project.description}</p>}
            </div>
          </div>
          {canManage && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowInvite(true)}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Invite
              </button>
              <button
                onClick={() => setConfirmDeleteProject(true)}
                className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </PageHeader>

      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          {(['tickets', 'members'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab} {tab === 'tickets' ? `(${tickets.length})` : `(${members.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'tickets' && (
          <div className="space-y-4">
            {stats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total tickets</p>
                  <p className="mt-3 text-3xl font-semibold text-gray-900">{stats.total_tickets}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To do</p>
                  <p className="mt-3 text-3xl font-semibold text-gray-900">{stats.todo}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">In progress</p>
                  <p className="mt-3 text-3xl font-semibold text-gray-900">{stats.in_progress}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Done</p>
                  <p className="mt-3 text-3xl font-semibold text-gray-900">{stats.done}</p>
                </div>
              </div>
            )}
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-gray-700">Tickets</h2>
              <button
                onClick={() => setShowTicketForm(true)}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg"
              >
                + New ticket
              </button>
            </div>
            {tickets.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">No tickets yet</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tickets.map((t) => <TicketCard key={t.id} ticket={t} />)}
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Members ({members.length})</h3>
              <MemberList
                members={members}
                canRemove={canManage}
                onRemove={(userId) => setRemoveMemberId(userId)}
              />
            </div>

            {canManage && invitations.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Pending Invitations ({invitations.length})</h3>
                <ul className="divide-y divide-gray-100">
                  {invitations.map((inv) => (
                    <li key={inv.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{inv.email}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Invited as <span className="font-medium capitalize">{inv.role}</span> · expires{' '}
                          {new Date(inv.expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                        Pending
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {showInvite && <InviteModal projectId={id!} onClose={() => setShowInvite(false)} />}

      {showTicketForm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:px-4"
          onClick={(e) => { if (e.currentTarget === e.target) setShowTicketForm(false) }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-xl shadow-xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-base font-semibold text-gray-900">New Ticket</h2>
              <button onClick={() => setShowTicketForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="p-6">
              <TicketForm
                projectId={id}
                members={members}
                onSubmit={(data) => handleCreateTicket(data as CreateTicketPayload)}
                onCancel={() => setShowTicketForm(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Remove member confirmation */}
      <ConfirmModal
        isOpen={removeMemberId !== null}
        title="Remove Member"
        message="Are you sure you want to remove this member from the project?"
        confirmText="Remove"
        onConfirm={handleRemoveMember}
        onCancel={() => setRemoveMemberId(null)}
      />

      {/* Delete project confirmation */}
      <ConfirmModal
        isOpen={confirmDeleteProject}
        title="Delete Project"
        message="Are you sure you want to delete this project? All tickets and data will be permanently removed. This action cannot be undone."
        confirmText="Delete Project"
        onConfirm={handleDeleteProject}
        onCancel={() => setConfirmDeleteProject(false)}
      />
    </div>
  )
}

