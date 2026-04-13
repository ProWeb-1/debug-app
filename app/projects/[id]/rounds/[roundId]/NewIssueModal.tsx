'use client'

import { useState } from 'react'
import { createIssue } from '@/lib/actions'
import type { Issue, Severity } from '@/lib/types'

interface Props {
  roundId: string
  projectId: string
  onClose: () => void
  onCreated: (issue: Issue) => void
}

export default function NewIssueModal({ roundId, projectId, onClose, onCreated }: Props) {
  const [form, setForm] = useState({
    event_name: '',
    param: '',
    severity: 'P2' as Severity,
    description: '',
    expected: '',
    actual: '',
    reproduce: '',
  })
  const [loading, setLoading] = useState(false)

  function set(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const issue = await createIssue(roundId, projectId, form)
      onCreated(issue as Issue)
    } catch (err) {
      console.error(err)
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    marginBottom: 14,
    display: 'block',
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: 20,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border-em)',
        borderRadius: 12,
        padding: 24,
        width: '100%',
        maxWidth: 520,
        maxHeight: '90vh',
        overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, color: 'var(--t1)', margin: 0 }}>
            Log issue
          </h2>
          <button onClick={onClose} style={{ fontSize: 18, color: 'var(--t3)', background: 'none', border: 'none', padding: 0, lineHeight: 1 }}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Row: event + severity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 10 }}>
            <div>
              <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
                Event name <span style={{ color: 'var(--red)' }}>*</span>
              </label>
              <input
                value={form.event_name}
                onChange={(e) => set('event_name', e.target.value)}
                placeholder="e.g. purchase, add_to_cart"
                required
                style={{ ...inputStyle }}
              />
            </div>
            <div>
              <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>Severity</label>
              <select
                value={form.severity}
                onChange={(e) => set('severity', e.target.value)}
                style={{ ...inputStyle }}
              >
                <option value="P1">P1 blocker</option>
                <option value="P2">P2 major</option>
                <option value="P3">P3 minor</option>
              </select>
            </div>
          </div>

          <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
            Parameter affected <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input
            value={form.param}
            onChange={(e) => set('param', e.target.value)}
            placeholder="e.g. transaction_id, item_id"
            required
            style={{ ...inputStyle }}
          />

          <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
            Description <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="What is wrong and why it matters"
            required
            style={{ ...inputStyle, minHeight: 64, resize: 'vertical' }}
          />

          <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
            Expected (JSON)
          </label>
          <textarea
            value={form.expected}
            onChange={(e) => set('expected', e.target.value)}
            placeholder='{"transaction_id": "ORD-29481"}'
            style={{ ...inputStyle, minHeight: 52, resize: 'vertical', fontFamily: 'monospace', fontSize: 12, color: '#A8BEFF' }}
          />

          <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
            Actual (JSON or description)
          </label>
          <textarea
            value={form.actual}
            onChange={(e) => set('actual', e.target.value)}
            placeholder='{"transaction_id": undefined} or "Key absent"'
            style={{ ...inputStyle, minHeight: 52, resize: 'vertical', fontFamily: 'monospace', fontSize: 12, color: '#A8BEFF' }}
          />

          <label className="field-label" style={{ display: 'block', marginBottom: 5 }}>
            How to reproduce
          </label>
          <input
            value={form.reproduce}
            onChange={(e) => set('reproduce', e.target.value)}
            placeholder="URL, action, device/browser"
            style={{ ...inputStyle }}
          />

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 16px',
                background: 'none',
                border: '0.5px solid var(--border-em)',
                borderRadius: 7,
                color: 'var(--t2)',
                fontSize: 13,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '8px 16px',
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
              {loading ? 'Logging…' : 'Log issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
