import { ProjectMember } from '../types/project.types'
import { RoleBadge } from './Badge'

interface MemberListProps {
  members: ProjectMember[]
  canRemove?: boolean
  onRemove?: (userId: string) => void
}

export default function MemberList({ members, canRemove, onRemove }: MemberListProps) {
  if (members.length === 0) {
    return <p className="text-sm text-gray-400 py-4 text-center">No members yet</p>
  }

  const sortedMembers = [...members].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <ul className="divide-y divide-gray-100">
      {sortedMembers.map((m) => (
        <li key={m.user_id} className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold shrink-0">
              {m.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{m.name}</p>
              <p className="text-xs text-gray-400">{m.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RoleBadge role={m.role as 'super_admin' | 'manager' | 'employee'} />
            {canRemove && onRemove && (
              <button
                onClick={() => onRemove(m.user_id)}
                className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
              >
                Remove
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
