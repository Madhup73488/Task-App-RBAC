import { Comment } from '../types/comment.types'
import { useState } from 'react'
import { commentService } from '../services/misc.service'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import ConfirmModal from './ConfirmModal'

interface CommentListProps {
  ticketId: string
  comments: Comment[]
  onAdded: () => void
}

export default function CommentList({ ticketId, comments, onAdded }: CommentListProps) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  /** Returns true if the current user is allowed to delete the given comment. */
  const canDelete = (comment: Comment): boolean => {
    if (!user) return false
    if (user.role === 'super_admin') return true
    if (user.role === 'manager') return comment.user_role !== 'super_admin'
    // employee: only own comments
    return comment.user_id === user.id
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    try {
      await commentService.create(ticketId, text.trim())
      setText('')
      onAdded()
      showToast('Comment added')
    } catch {
      showToast('Failed to post comment', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (comment: Comment) => {
    if (!canDelete(comment)) {
      if (comment.user_role === 'super_admin') {
        showToast('You cannot delete a comment made by an admin.', 'error')
      } else {
        showToast('You can only delete your own comments.', 'error')
      }
      return
    }
    setConfirmId(comment.id)
  }

  const handleConfirmDelete = async () => {
    if (!confirmId) return
    try {
      await commentService.delete(confirmId)
      onAdded()
      showToast('Comment deleted')
    } catch {
      showToast('Failed to delete comment', 'error')
    } finally {
      setConfirmId(null)
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Comments ({comments.length})</h3>

      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
              {c.user_name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-gray-800">{c.user_name}</span>
                  {c.user_role === 'super_admin' && (
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-indigo-100 text-indigo-700 uppercase tracking-wide">
                      Admin
                    </span>
                  )}
                  {c.user_role === 'manager' && (
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-blue-100 text-blue-700 uppercase tracking-wide">
                      Manager
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">
                    {new Date(c.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  {/* Show delete for own + permission-based; clicking shows message for restricted */}
                  {(canDelete(c) || user?.id === c.user_id) && (
                    <button
                      onClick={() => handleDeleteClick(c)}
                      className="text-xs text-red-400 hover:text-red-600 transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.comment}</p>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Post
        </button>
      </form>

      <ConfirmModal
        isOpen={confirmId !== null}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This cannot be undone."
        confirmText="Delete Comment"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  )
}

