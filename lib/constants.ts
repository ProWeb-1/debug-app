import type { IssueStatus, Severity, Role } from './types'

export const STATUS_CONFIG: Record<
  IssueStatus,
  { label: string; clientLabel: string; bg: string; color: string; border: string }
> = {
  OPEN: {
    label: 'Open',
    clientLabel: 'Under investigation',
    bg: '#18182C',
    color: '#8888B8',
    border: 'rgba(136,136,184,0.3)',
  },
  IN_PROGRESS: {
    label: 'In progress',
    clientLabel: 'Being worked on',
    bg: '#0C1A38',
    color: '#5090F8',
    border: 'rgba(80,144,248,0.35)',
  },
  FIXED: {
    label: 'Fixed — pending verification',
    clientLabel: 'Fix awaiting sign-off',
    bg: '#1C1200',
    color: '#E8A030',
    border: 'rgba(232,160,48,0.35)',
  },
  VERIFIED: {
    label: 'Verified',
    clientLabel: 'Confirmed working',
    bg: '#0A1C10',
    color: '#48C878',
    border: 'rgba(72,200,120,0.35)',
  },
  WONT_FIX: {
    label: "Won't fix",
    clientLabel: 'Deferred — see notes',
    bg: '#1C0808',
    color: '#E05858',
    border: 'rgba(224,88,88,0.35)',
  },
  WORKAROUND: {
    label: 'Workaround',
    clientLabel: 'Resolved with alternative',
    bg: '#130C26',
    color: '#9B7FE0',
    border: 'rgba(155,127,224,0.35)',
  },
  NEEDS_CLARIFICATION: {
    label: 'Needs clarification',
    clientLabel: 'Waiting on input',
    bg: '#1C0E04',
    color: '#E87840',
    border: 'rgba(232,120,64,0.35)',
  },
}

export const SEVERITY_CONFIG: Record<
  Severity,
  { label: string; bg: string; color: string; border: string }
> = {
  P1: { label: 'P1 blocker', bg: '#1C0808', color: '#E05858', border: 'rgba(224,88,88,0.35)' },
  P2: { label: 'P2 major', bg: '#1C1200', color: '#E8A030', border: 'rgba(232,160,48,0.35)' },
  P3: { label: 'P3 minor', bg: '#18182C', color: '#7878A8', border: 'rgba(120,120,168,0.3)' },
}

export const ROLE_CONFIG: Record<
  Role,
  { label: string; borderColor: string; bg: string; textColor: string }
> = {
  analyst: { label: 'Analyst', borderColor: '#5090F8', bg: '#0C1A38', textColor: '#5090F8' },
  dev: { label: 'Dev agency', borderColor: '#E8A030', bg: '#1C1200', textColor: '#E8A030' },
  client: { label: 'Client', borderColor: '#48C878', bg: '#0A1C10', textColor: '#48C878' },
}

// Which statuses each role can transition TO from a given status
export const ALLOWED_TRANSITIONS: Record<Role, Partial<Record<IssueStatus, IssueStatus[]>>> = {
  analyst: {
    FIXED: ['VERIFIED', 'OPEN'],
  },
  dev: {
    OPEN: ['IN_PROGRESS', 'FIXED', 'WONT_FIX', 'WORKAROUND', 'NEEDS_CLARIFICATION'],
    IN_PROGRESS: ['FIXED', 'WONT_FIX', 'WORKAROUND', 'NEEDS_CLARIFICATION'],
    NEEDS_CLARIFICATION: ['IN_PROGRESS', 'FIXED', 'WONT_FIX', 'WORKAROUND'],
  },
  client: {},
}

export const STORAGE_BUCKET = 'screenshots'
