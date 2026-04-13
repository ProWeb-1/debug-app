'use client'

import { useState, useEffect, useCallback } from 'react'
import { STATUS_CONFIG, SEVERITY_CONFIG, ROLE_CONFIG } from '@/lib/constants'
import { getMessages } from '@/lib/actions'
import type { Issue, Message, Role, IssueStatus, Severity } from '@/lib/types'
import StatusBadge from '@/components/ui/StatusBadge'
import SeverityBadge from '@/components/ui/SeverityBadge'
import Thread from '@/components/Thread'
import ComposeBox from '@/components/ComposeBox'
import NewIssueModal from './NewIssueModal'
import ClientOverview from './ClientOverview'

interface Props {
  initialIssues: Issue[]
  projectId: string
  roundId: string
  role: Role
  memberRoles: Record<string, Role>
  currentUserId: string
}

export default function IssueListClient({
  initialIssues,
  projectId,
  roundId,
  role,
  memberRoles,
  currentUserId,
}: Props) {
  const [issues, setIssues] = useState<Issue[]>(initialIssues)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [filterStatus, setFilterStatus] = useState<IssueStatus | ''>('')
  const [filterSeverity, setFilterSeverity] = useState<Severity | ''>('')
  const [showNewIssue, setShowNewIssue] = useState(false)

  const selectedIssue = issues.find((i) => i.id === selectedId) ?? null

  const loadMessages = useCallback(async (issueId: string) => {
    setLoadingMessages(true)
    try {
      const msgs = await getMessages(issueId)
      setMessages(msgs as Message[])
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  useEffect(() => {
    if (selectedId) loadMessages(selectedId)
    else setMessages([])
  }, [selectedId, loadMessages])

  // Reload messages + issue status after a post
  function handlePosted() {
    if (selectedId) loadMessages(selectedId)
    // Optimistically bump message_count — full refetch would need router.refresh()
    // The real status update will show on next navigation; for now we update locally
    setIssues((prev) =>
      prev.map((i) => (i.id === selectedId ? { ...i, message_count: (i.message_count ?? 0) + 1 } : i))
    )
  }

  const filtered = issues.filter((i) => {
    if (filterStatus && i.status !== filterStatus) return false
    if (filterSeverity && i.severity !== filterSeverity) return false
    return true
  })

  const isClient = role === 'client'

  // Stats
  const total = issues.length
  const verified = issues.filter((i) => i.status === 'VERIFIED').length
  const p1Open = issues.filter((i) => i.severity === 'P1' && i.status !== 'VERIFIED').length
  const pendingCheck = issues.filter((i) => i.status === 'FIXED').length
  const needInput = issues.filter((i) => i.status === 'NEEDS_CLARIFICATION').length

  return (
    <div style={{ flex: 1, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>

      {/* Info bar */}
      <div style={{
        background: '#0D1830',
        border: '0.5px solid rgba(80,144,248,0.2)',
        borderRadius: 7,
        padding: '8px 12px',
        fontSize: 12,
        color: 'var(--blue)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="0.8" />
          <path d="M6.5 6v3.5M6.5 4v.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </svg>
        <span>
          <strong>{ROLE_CONFIG[role].label}</strong> —{' '}
          {isClient
            ? 'Read-only progress view'
            : role === 'analyst'
            ? 'Log issues · verify Fixed issues · attach screenshots'
            : 'Update status · respond to issues · attach screenshots'}
        </span>
      </div>

      {/* Client overview card */}
      {isClient && !selectedId && (
        <ClientOverview issues={issues} />
      )}

      {/* Stats row — analyst + dev only */}
      {!isClient && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {[
            { l: 'Total', v: total, c: 'var(--t1)' },
            { l: 'Verified', v: verified, c: '#48C878' },
            { l: 'Open blockers', v: p1Open, c: '#E05858' },
            { l: 'Pending check', v: pendingCheck, c: '#E8A030' },
            { l: 'Need input', v: needInput, c: '#E87840' },
          ].map((s) => (
            <div key={s.l} style={{
              background: '#111120',
              borderRadius: 8,
              padding: '10px 12px',
              border: '0.5px solid rgba(255,255,255,0.05)',
            }}>
              <p style={{ fontSize: 11, color: 'var(--t2)', margin: '0 0 4px' }}>{s.l}</p>
              <p style={{ fontSize: 20, fontWeight: 500, color: s.c, margin: 0 }}>{s.v}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters + new issue */}
      {!isClient && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as IssueStatus | '')}
            style={{ fontSize: 12, padding: '6px 10px' }}
          >
            <option value="">All statuses</option>
            {(Object.keys(STATUS_CONFIG) as IssueStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value as Severity | '')}
            style={{ fontSize: 12, padding: '6px 10px' }}
          >
            <option value="">All severities</option>
            {(['P1', 'P2', 'P3'] as Severity[]).map((s) => (
              <option key={s} value={s}>{SEVERITY_CONFIG[s].label}</option>
            ))}
          </select>
          {role === 'analyst' && (
            <button
              onClick={() => setShowNewIssue(true)}
              style={{
                marginLeft: 'auto',
                fontSize: 12,
                padding: '6px 14px',
                background: '#0C1830',
                color: 'var(--blue)',
                border: '0.5px solid rgba(80,144,248,0.4)',
                borderRadius: 7,
                fontWeight: 500,
              }}
            >
              + Log issue
            </button>
          )}
        </div>
      )}

      {/* Main list + detail pane */}
      <div style={{
        display: 'flex',
        gap: 14,
        flex: 1,
        minHeight: 0,
        alignItems: 'flex-start',
      }}>
        {/* Issue list */}
        <div style={{
          width: selectedId ? '36%' : '100%',
          flexShrink: 0,
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 220px)',
        }}>
          {filtered.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--t3)',
              fontSize: 13,
              background: 'var(--surface)',
              borderRadius: 10,
              border: '0.5px solid var(--border)',
            }}>
              {issues.length === 0 ? 'No issues logged yet.' : 'No issues match filters.'}
            </div>
          ) : (
            filtered.map((issue) => (
              <div
                key={issue.id}
                className={`issue-card${selectedId === issue.id ? ' selected' : ''}`}
                onClick={() => setSelectedId(selectedId === issue.id ? null : issue.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5, flexWrap: 'wrap' }}>
                  <code style={{ fontSize: 11, color: 'var(--t3)', fontFamily: 'monospace' }}>
                    DBG-{String(issue.issue_number).padStart(3, '0')}
                  </code>
                  <code style={{ fontSize: 13, fontWeight: 500, color: '#C8C8F0', fontFamily: 'monospace' }}>
                    {issue.event_name}
                  </code>
                  <SeverityBadge severity={issue.severity} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {!isClient && (
                    <span style={{ fontSize: 12, color: '#6060A0' }}>↳ {issue.param}</span>
                  )}
                  <StatusBadge status={issue.status} role={role} />
                  <span style={{ fontSize: 11, color: 'var(--t3)' }}>
                    {issue.message_count ?? 0} msg{(issue.message_count ?? 0) !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detail panel */}
        {selectedId && selectedIssue && (
          <div style={{
            flex: 1,
            minWidth: 0,
            background: 'var(--surface)',
            border: '0.5px solid var(--border)',
            borderRadius: 10,
            padding: 16,
            maxHeight: 'calc(100vh - 220px)',
            overflowY: 'auto',
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  <code style={{ fontSize: 11, color: 'var(--t3)' }}>
                    DBG-{String(selectedIssue.issue_number).padStart(3, '0')}
                  </code>
                  <SeverityBadge severity={selectedIssue.severity} />
                  <StatusBadge status={selectedIssue.status} role={role} />
                </div>
                <code style={{ fontSize: 15, fontWeight: 500, color: '#C8C8F0', fontFamily: 'monospace' }}>
                  {selectedIssue.event_name}
                </code>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                style={{ fontSize: 18, color: 'var(--t3)', background: 'none', border: 'none', padding: 0, lineHeight: 1, flexShrink: 0 }}
              >
                ×
              </button>
            </div>

            {/* Fields */}
            <p className="field-label">Description</p>
            <p className="field-value">{selectedIssue.description}</p>

            {!isClient && (
              <>
                <p className="field-label">Parameter affected</p>
                <p style={{ fontFamily: 'monospace', fontSize: 12, margin: '0 0 12px', color: '#A8BEFF' }}>
                  {selectedIssue.param}
                </p>

                {selectedIssue.expected && (
                  <>
                    <p className="field-label">Expected</p>
                    <div className="code-block">{selectedIssue.expected}</div>
                  </>
                )}

                {selectedIssue.actual && (
                  <>
                    <p className="field-label">Actual</p>
                    <div className="code-block">{selectedIssue.actual}</div>
                  </>
                )}

                {selectedIssue.reproduce && (
                  <>
                    <p className="field-label">How to reproduce</p>
                    <p className="field-value">{selectedIssue.reproduce}</p>
                  </>
                )}
              </>
            )}

            <hr className="divider" />

            {/* Thread */}
            <p className="section-label">
              Activity{' '}
              <span style={{ fontWeight: 400, color: 'var(--t3)' }}>
                {messages.length}
              </span>
            </p>

            {loadingMessages ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[1, 2].map((i) => (
                  <div key={i} style={{ display: 'flex', gap: 10 }}>
                    <div className="skeleton" style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div className="skeleton" style={{ height: 12, width: '40%' }} />
                      <div className="skeleton" style={{ height: 40 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Thread messages={messages} memberRoles={memberRoles} currentUserRole={role} />
            )}

            {/* Compose */}
            <ComposeBox
              key={`${selectedId}-${messages.length}`}
              issueId={selectedId}
              roundId={roundId}
              projectId={projectId}
              currentStatus={selectedIssue.status}
              role={role}
            />
          </div>
        )}
      </div>

      {/* New issue modal */}
      {showNewIssue && (
        <NewIssueModal
          roundId={roundId}
          projectId={projectId}
          onClose={() => setShowNewIssue(false)}
          onCreated={(issue) => {
            setIssues((prev) => [...prev, issue as Issue])
            setShowNewIssue(false)
          }}
        />
      )}
    </div>
  )
}
