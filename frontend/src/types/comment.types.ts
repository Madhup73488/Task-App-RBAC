export interface Comment {
  id: string
  ticket_id: string
  user_id: string
  user_name: string
  user_email: string
  user_role: 'super_admin' | 'manager' | 'employee'
  comment: string
  created_at: string
}
