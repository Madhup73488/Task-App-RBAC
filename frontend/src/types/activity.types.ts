export type ActivityActionType =
  | 'TICKET_CREATED'
  | 'TICKET_UPDATED'
  | 'TICKET_DELETED'
  | 'STATUS_CHANGED'
  | 'ASSIGNEE_CHANGED'
  | 'PRIORITY_CHANGED'
  | 'COMMENT_ADDED'
  | 'COMMENT_DELETED'

export interface Activity {
  id: string
  ticket_id: string
  user_id: string
  user_name: string
  action_type: ActivityActionType
  old_value: string | null
  new_value: string | null
  created_at: string
}
