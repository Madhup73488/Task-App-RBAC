export interface Project {
  id: string;
  name: string;
  description: string | null;
  manager_id: string;
  created_by: string;
  created_at: Date;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  joined_at: Date;
}
