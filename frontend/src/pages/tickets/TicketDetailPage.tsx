import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { ticketService, UpdateTicketPayload } from '../../services/ticket.service'
import { commentService, activityService } from '../../services/misc.service'
import { projectService } from '../../services/project.service'
import { Ticket } from '../../types/ticket.types'
import { Comment } from '../../types/comment.types'
import { Activity } from '../../types/activity.types'
import { ProjectMember } from '../../types/project.types'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import PageHeader from '../../components/PageHeader'
import { SkeletonDetailPanel } from '../../components/Skeleton'
import { StatusBadge, PriorityBadge } from '../../components/Badge'
import CommentList from '../../components/CommentList'
import ActivityTimeline from '../../components/ActivityTimeline'
import TicketForm from '../../components/TicketForm'
import ConfirmModal from '../../components/ConfirmModal'

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [activeTab, setActiveTab] = useState<'comments' | 'activity'>('comments')

  const load = useCallback(async () => {
    if (!id) return
    try {
      const [ticketRes, commentsRes, activitiesRes] = await Promise.all([
        ticketService.get(id),
        commentService.list(id),
        activityService.list(id),
      ])
      const t = ticketRes.data.data
      setTicket(t)
      setComments(commentsRes.data.data)
      setActivities(activitiesRes.data.data)
      // Fetch project members so the assignee dropdown is populated
      const membersRes = await projectService.getMembers(t.project_id)
      setMembers(membersRes.data.data)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  // Employees can edit tickets assigned to or created by them
  const canEdit =
    user?.role === 'super_admin' ||
    user?.role === 'manager' ||
    (user?.role === 'employee' &&
      ticket !== null &&
      (ticket.assigned_to === user.id || ticket.created_by === user.id))

  // Only admins/managers can delete
  const canDelete = user?.role === 'super_admin' || user?.role === 'manager'

  const handleUpdate = async (data: UpdateTicketPayload) => {
    if (!id) return
    try {
      const res = await ticketService.update(id, data)
      setTicket(res.data.data)
      setEditing(false)
      showToast('Ticket updated successfully')
      const activitiesRes = await activityService.list(id)
      setActivities(activitiesRes.data.data)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      showToast(msg || 'Failed to update ticket', 'error')
    }
  }

  const handleDelete = async () => {
    if (!id) return
    try {
      await ticketService.delete(id)
      showToast('Ticket deleted')
      navigate(-1)
    } catch {
      showToast('Failed to delete ticket', 'error')
    } finally {
      setConfirmDelete(false)
    }
  }

  const reloadComments = async () => {
    if (!id) return
    const [commentsRes, activitiesRes] = await Promise.all([
      commentService.list(id),
      activityService.list(id),
    ])
    setComments(commentsRes.data.data)
    setActivities(activitiesRes.data.data)
  }

  if (loading) {
    return (
      <div className="flex flex-col flex-1 overflow-auto">
        <SkeletonDetailPanel />
      </div>
    )
  }

  if (!ticket) {
    return <div className="p-6 text-gray-500">Ticket not found.</div>
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <PageHeader>
        <div className="flex items-center gap-3 w-full">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-sm shrink-0">← Back</button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-semibold text-gray-900 truncate">{ticket.title}</h1>
          </div>
          <div className="flex gap-2 shrink-0">
            {canEdit && (
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium rounded-lg"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </PageHeader>

      <div className="p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex gap-2 mb-3 flex-wrap">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
                {ticket.ticket_type_name && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                    {ticket.ticket_type_name}
                  </span>
                )}
              </div>
              {ticket.description ? (
                <div className="prose prose-sm max-w-none text-gray-700">
                  <ReactMarkdown>{ticket.description}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm text-gray-400">No description provided.</p>
              )}
            </div>

            {/* Tabs */}
            <div>
              <div className="flex gap-1 border-b border-gray-200 mb-4">
                {(['comments', 'activity'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                      activeTab === tab
                        ? 'border-primary-600 text-primary-700'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'comments' && (
                <CommentList
                  ticketId={id!}
                  comments={comments}
                  onAdded={reloadComments}
                />
              )}
              {activeTab === 'activity' && (
                <ActivityTimeline activities={activities} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Status</dt>
                  <dd><StatusBadge status={ticket.status} /></dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Priority</dt>
                  <dd><PriorityBadge priority={ticket.priority} /></dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Assignee</dt>
                  <dd className="text-gray-700 text-xs">
                    {ticket.assigned_to_name ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[9px] font-bold shrink-0">
                          {ticket.assigned_to_name.charAt(0).toUpperCase()}
                        </div>
                        {ticket.assigned_to_name}
                      </div>
                    ) : (
                      <span className="text-gray-400">Unassigned</span>
                    )}
                  </dd>
                </div>
                {ticket.due_date && (
                  <div className="flex justify-between items-center">
                    <dt className="text-gray-500">Due date</dt>
                    <dd className={`text-xs font-semibold ${new Date(ticket.due_date) < new Date() ? 'text-red-600' : 'text-gray-700'}`}>
                      {new Date(ticket.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-gray-500">Created</dt>
                  <dd className="text-gray-700">
                    {new Date(ticket.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:px-4"
          onClick={(e) => { if (e.currentTarget === e.target) setEditing(false) }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-xl shadow-xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-base font-semibold text-gray-900">Edit Ticket</h2>
              <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="p-6">
              <TicketForm
                ticket={ticket}
                members={members}
                onSubmit={(data) => handleUpdate(data as UpdateTicketPayload)}
                onCancel={() => setEditing(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={confirmDelete}
        title="Delete Ticket"
        message="Are you sure you want to delete this ticket? This action cannot be undone."
        confirmText="Delete Ticket"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

