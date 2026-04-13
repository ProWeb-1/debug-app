'use client'

import type { Issue } from '@/lib/types'

export default function ClientOverview({ issues }: { issues: Issue[] }) {
  const total = issues.length
  const verified = issues.filter((i) => i.status === 'VERIFIED').length
  const pct = total > 0 ? Math.round((verified / total) * 100) : 0
  const p1Open = issues.filter((i) => i.severity === 'P1' && i.status !== 'VERIFIED').length
  const inProgress = issues.filter((i) => i.status === 'IN_PROGRESS' || i.status === 'FIXED').length
  const workarounds = issues.filter((i) => i.status === 'WORKAROUND').length

  return (
    <div style={{
      background: 'var(--surface)',
      border: '0.5px solid var(--border)',
      borderRadius: 10,
      padding: 18,
    }}>
      <p className="section-label">Round progress</p>

      {/* Progress bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
          <span style={{ fontSize: 13, color: '#C0C0E0' }}>{verified} of {total} events confirmed working</span>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#48C878' }}>{pct}%</span>
        </div>
        <div style={{ background: '#111120', borderRadius: 20, height: 6, overflow: 'hidden' }}>
          <div style={{
            background: '#48C878',
            height: '100%',
            width: `${pct}%`,
            borderRadius: 20,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[
          { l: 'Blockers open', v: p1Open, c: p1Open > 0 ? '#E05858' : '#48C878' },
          { l: 'In progress', v: inProgress, c: '#5090F8' },
          { l: 'Workarounds', v: workarounds, c: '#9B7FE0' },
        ].map((s) => (
          <div key={s.l} style={{
            background: '#111120',
            borderRadius: 8,
            padding: '10px 12px',
            border: '0.5px solid rgba(255,255,255,0.05)',
          }}>
            <p style={{ fontSize: 11, color: 'var(--t2)', margin: '0 0 4px' }}>{s.l}</p>
            <p style={{ fontSize: 22, fontWeight: 500, color: s.c, margin: 0 }}>{s.v}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
