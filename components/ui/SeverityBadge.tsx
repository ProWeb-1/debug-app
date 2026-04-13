import { SEVERITY_CONFIG } from '@/lib/constants'
import type { Severity } from '@/lib/types'

export default function SeverityBadge({ severity }: { severity: Severity }) {
  const cfg = SEVERITY_CONFIG[severity]
  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    >
      {cfg.label}
    </span>
  )
}
