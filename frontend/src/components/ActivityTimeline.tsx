import { Activity } from '../types/activity.types'

interface ActivityTimelineProps {
  activities: Activity[]
}

const actionLabel: Record<string, string> = {
  TICKET_CREATED: 'created this ticket',
  TICKET_UPDATED: 'updated this ticket',
  TICKET_DELETED: 'deleted this ticket',
  STATUS_CHANGED: 'changed status',
  ASSIGNEE_CHANGED: 'changed assignee',
  PRIORITY_CHANGED: 'changed priority',
  COMMENT_ADDED: 'added a comment',
  COMMENT_DELETED: 'deleted a comment',
}

export default function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-400 py-4 text-center">No activity yet</p>
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">Activity</h3>
      <ul className="space-y-2">
        {activities.map((a) => (
          <li key={a.id} className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
              {a.user_name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700">
                <span className="font-medium">{a.user_name}</span>{' '}
                {actionLabel[a.action_type] ?? a.action_type}
                {a.old_value && a.new_value && (
                  <span className="text-gray-500">
                    {' '}from <span className="font-medium">{a.old_value}</span> to <span className="font-medium">{a.new_value}</span>
                  </span>
                )}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(a.created_at).toLocaleString('en-US', {
                  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
