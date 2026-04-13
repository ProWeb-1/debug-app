import { STATUS_CONFIG, ROLE_CONFIG } from '@/lib/constants'
import type { Message, Role } from '@/lib/types'

interface ThreadProps {
  messages: Message[]
  memberRoles: Record<string, Role> // author_id → role
  currentUserRole: Role
}

function Avatar({ name, role }: { name: string; role: Role }) {
  const cfg = ROLE_CONFIG[role]
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        background: cfg.bg,
        color: cfg.textColor,
        border: `0.5px solid ${cfg.borderColor}40`,
        fontSize: 10,
        fontWeight: 500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  )
}

export default function Thread({ messages, memberRoles, currentUserRole }: ThreadProps) {
  if (messages.length === 0) {
    return (
      <p style={{ fontSize: 13, color: 'var(--t3)', fontStyle: 'italic' }}>No activity yet.</p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {messages.map((msg) => {
        const authorName = msg.author?.name ?? msg.author?.email ?? 'Unknown'
        const authorRole = memberRoles[msg.author_id] ?? 'analyst'
        const rc = ROLE_CONFIG[authorRole]
        const isClient = currentUserRole === 'client'

        return (
          <div key={msg.id} style={{ display: 'flex', gap: 10 }}>
            <Avatar name={authorName} role={authorRole} />
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Header row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  marginBottom: 5,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)' }}>
                  {authorName}
                </span>
                <span style={{ fontSize: 11, color: 'var(--t3)' }}>
                  {new Date(msg.created_at).toLocaleString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <span
                  className="badge"
                  style={{
                    background: rc.bg,
                    color: rc.textColor,
                    borderColor: `${rc.borderColor}30`,
                    fontSize: 10,
                  }}
                >
                  {rc.label}
                </span>
                {/* Status transition */}
                {msg.status_from && msg.status_to && (
                  <>
                    <span
                      className="badge"
                      style={{
                        background: STATUS_CONFIG[msg.status_from].bg,
                        color: STATUS_CONFIG[msg.status_from].color,
                        borderColor: STATUS_CONFIG[msg.status_from].border,
                        fontSize: 10,
                      }}
                    >
                      {STATUS_CONFIG[msg.status_from].label}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--t3)' }}>→</span>
                    <span
                      className="badge"
                      style={{
                        background: STATUS_CONFIG[msg.status_to].bg,
                        color: STATUS_CONFIG[msg.status_to].color,
                        borderColor: STATUS_CONFIG[msg.status_to].border,
                        fontSize: 10,
                      }}
                    >
                      {STATUS_CONFIG[msg.status_to].label}
                    </span>
                  </>
                )}
              </div>

              {/* Message body */}
              {msg.message && (
                <div
                  style={{
                    fontSize: 13,
                    color: '#C0C0E0',
                    lineHeight: 1.65,
                    borderLeft: `2px solid ${rc.borderColor}`,
                    paddingLeft: 10,
                  }}
                >
                  {msg.message}
                </div>
              )}

              {/* Screenshots */}
              {!isClient && msg.screenshots && msg.screenshots.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  {msg.screenshots.map((ss) =>
                    ss.url ? (
                      <a key={ss.id} href={ss.url} target="_blank" rel="noreferrer">
                        <img
                          src={ss.url}
                          alt={ss.file_name}
                          style={{
                            maxHeight: 100,
                            maxWidth: 200,
                            borderRadius: 6,
                            border: '0.5px solid rgba(255,255,255,0.1)',
                            cursor: 'pointer',
                          }}
                        />
                      </a>
                    ) : (
                      <div
                        key={ss.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: '#111120',
                          border: '0.5px solid rgba(255,255,255,0.1)',
                          borderRadius: 6,
                          padding: '4px 8px',
                          fontSize: 11,
                          color: 'var(--t2)',
                        }}
                      >
                        {ss.file_name}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
