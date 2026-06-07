export type InvitationStatus = 'pending' | 'accepted' | 'expired';
export type InvitationRole = 'manager' | 'employee';

export interface Invitation {
  id: string;
  email: string;
  project_id: string;
  role: InvitationRole;
  status: InvitationStatus;
  token: string;
  expires_at: Date;
  invited_by: string;
  created_at: Date;
}
