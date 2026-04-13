import { STATUS_CONFIG } from '@/lib/constants'
import type { IssueStatus, Role } from '@/lib/types'

interface StatusBadgeProps {
  status: IssueStatus
  role?: Role
}

export default function StatusBadge({ status, role }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status]
  const label = role === 'client' ? cfg.clientLabel : cfg.label
  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    >
      {label}
    </span>
  )
}
