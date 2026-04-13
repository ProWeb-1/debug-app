'use client'

import { useState } from 'react'
import { inviteMember } from '@/lib/actions'
import type { Role } from '@/lib/types'

export default function InviteForm({ projectId }: { projectId: string }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('dev')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await inviteMember(projectId, email, role)
      setSent(true)
      setEmail('')
    } catch (err: any) {
      setError(err.message ?? 'Failed to send invite')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 10, marginBottom: 10 }}>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setSent(false) }}
          placeholder="colleague@agency.com"
          required
          style={{ padding: '8px 10px' }}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          style={{ padding: '8px 10px' }}
        >
          <option value="analyst">Analyst</option>
          <option value="dev">Dev agency</option>
          <option value="client">Client</option>
        </select>
      </div>

      {/* Role description */}
      <p style={{ fontSize: 12, color: 'var(--t3)', margin: '0 0 12px', lineHeight: 1.5 }}>
        {role === 'analyst' && 'Can log issues, verify fixes, attach screenshots, and manage members.'}
        {role === 'dev' && 'Can update issue status, post responses, and attach screenshots. Cannot log or verify issues.'}
        {role === 'client' && 'Read-only view with simplified status labels. Cannot post or change anything.'}
      </p>

      {error && <p style={{ fontSize: 12, color: 'var(--red)', margin: '0 0 10px' }}>{error}</p>}

      {sent && (
        <p style={{ fontSize: 12, color: '#48C878', margin: '0 0 10px' }}>
          Invite sent to {email}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: '8px 18px',
          background: '#0C1830',
          color: 'var(--blue)',
          border: '0.5px solid rgba(80,144,248,0.4)',
          borderRadius: 7,
          fontSize: 13,
          fontWeight: 500,
          opacity: loading ? 0.7 : 1,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Sending…' : 'Send invite'}
      </button>
    </form>
  )
}
