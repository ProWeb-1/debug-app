export type Role = 'analyst' | 'dev' | 'client'

export type IssueStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'FIXED'
  | 'VERIFIED'
  | 'WONT_FIX'
  | 'WORKAROUND'
  | 'NEEDS_CLARIFICATION'

export type Severity = 'P1' | 'P2' | 'P3'

export interface Profile {
  id: string
  email: string
  name: string | null
  created_at: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  created_by: string
  created_at: string
  member_role?: Role
}

export interface ProjectMember {
  id: string
  project_id: string
  profile_id: string
  role: Role
  created_at: string
  profile?: Profile
}

export interface Round {
  id: string
  project_id: string
  number: number
  label: string | null
  created_at: string
  completed_at: string | null
  issue_count?: number
  verified_count?: number
}

export interface Issue {
  id: string
  round_id: string
  issue_number: number
  event_name: string
  param: string
  severity: Severity
  status: IssueStatus
  description: string
  expected: string | null
  actual: string | null
  reproduce: string | null
  created_by: string
  created_at: string
  message_count?: number
}

export interface Message {
  id: string
  issue_id: string
  author_id: string
  message: string | null
  status_from: IssueStatus | null
  status_to: IssueStatus | null
  created_at: string
  author?: Profile
  author_role?: Role
  screenshots?: Screenshot[]
}

export interface Screenshot {
  id: string
  message_id: string
  file_path: string
  file_name: string
  created_at: string
  url?: string
}

export interface NewIssuePayload {
  event_name: string
  param: string
  severity: Severity
  description: string
  expected: string
  actual: string
  reproduce: string
}

export interface PostMessagePayload {
  message: string
  status_to?: IssueStatus
  screenshots?: File[]
}
