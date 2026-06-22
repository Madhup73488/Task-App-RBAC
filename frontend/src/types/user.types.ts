export type UserRole = 'super_admin' | 'manager' | 'employee'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  notify_on_assign: boolean
  created_at: string
}
