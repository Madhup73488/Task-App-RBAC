export interface Project {
  id: string
  name: string
  description: string | null
  manager_id: string
  created_by: string
  created_at: string
}

export interface ProjectMember {
  id: string
  user_id: string
  name: string
  email: string
  role: string
  joined_at: string
}
