'use client'

import { useState, useRef } from 'react'
import { ALLOWED_TRANSITIONS, STATUS_CONFIG } from '@/lib/constants'
import { postMessage, uploadScreenshot } from '@/lib/actions'
import type { Role, IssueStatus } from '@/lib/types'

interface ComposeBoxProps {
  issueId: string
  roundId: string
  projectId: string
  currentStatus: IssueStatus
  role: Role
}

interface PendingFile {
  file: File
  preview: string
}

export default function ComposeBox({
  issueId,
  roundId,
  projectId,
  currentStatus,
  role,
}: ComposeBoxProps) {
  const [message, setMessage] = useState('')
  const [statusTo, setStatusTo] = useState<IssueStatus | ''>('')
  const [pending, setPending] = useState<PendingFile[]>([])
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const availableTransitions = ALLOWED_TRANSITIONS[role]?.[currentStatus] ?? []

  if (role === 'client') return null

  function handleFiles(files: FileList | null) {
    if (!files) return
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = (e) =>
        setPending((prev) => [...prev, { file, preview: e.target?.result as string }])
      reader.readAsDataURL(file)
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim() && !statusTo && pending.length === 0) return
    setLoading(true)

    try {
      // Upload screenshots first
      let uploadedPaths: string[] = []
      if (pending.length > 0) {
        const fd = new FormData()
        pending.forEach((p) => fd.append('files', p.file))
        uploadedPaths = await uploadScreenshot(projectId, issueId, fd)
      }

      await postMessage(
        issueId,
        roundId,
        projectId,
        message.trim(),
        (statusTo as IssueStatus) || null,
        uploadedPaths
      )

      setMessage('')
      setStatusTo('')
      setPending([])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const noActMsg =
    role === 'analyst'
      ? 'Awaiting dev to mark as Fixed before you can verify.'
      : 'No status actions available.'

  return (
    <div
      style={{
        marginTop: 14,
        paddingTop: 14,
        borderTop: '0.5px solid var(--border)',
      }}
    >
      <p className="section-label">Add update</p>

      {/* Screenshot previews */}
      {pending.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          {pending.map((p, i) => (
            <div key={i} style={{ position: 'relative', display: 'inline-block' }}>
              <img
                src={p.preview}
                alt="preview"
                style={{
                  height: 56,
                  borderRadius: 6,
                  border: '0.5px solid rgba(255,255,255,0.12)',
                }}
              />
              <button
                type="button"
                onClick={() => setPending((prev) => prev.filter((_, j) => j !== i))}
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  background: 'var(--red)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: 16,
                  height: 16,
                  fontSize: 10,
                  cursor: 'pointer',
                  padding: 0,
                  lineHeight: '16px',
                  fontWeight: 500,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message, question, or finding…"
          style={{
            width: '100%',
            minHeight: 64,
            padding: '8px 10px',
            resize: 'vertical',
            marginBottom: 8,
            display: 'block',
          }}
        />
        <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Screenshot button */}
          <label
            style={{
              fontSize: 12,
              padding: '6px 11px',
              cursor: 'pointer',
              borderRadius: 7,
              border: '0.5px solid var(--border-em)',
              background: '#141428',
              color: 'var(--t2)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 1v10M1 6h10"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            Screenshot
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              style={{ display: 'none' }}
            />
          </label>

          {/* Status select */}
          {availableTransitions.length > 0 ? (
            <select
              value={statusTo}
              onChange={(e) => setStatusTo(e.target.value as IssueStatus | '')}
              style={{ flex: 1, minWidth: 0, padding: '6px 10px', fontSize: 12 }}
            >
              <option value="">No status change</option>
              {availableTransitions.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          ) : (
            <span
              style={{
                fontSize: 12,
                color: 'var(--t3)',
                flex: 1,
                lineHeight: 1.4,
              }}
            >
              {noActMsg}
            </span>
          )}

          {/* Post button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              fontSize: 12,
              padding: '6px 16px',
              borderRadius: 7,
              border: '0.5px solid rgba(80,144,248,0.4)',
              background: '#0C1830',
              color: 'var(--blue)',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
