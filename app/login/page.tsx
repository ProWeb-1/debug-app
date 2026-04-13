'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          background: 'var(--surface)',
          border: '0.5px solid var(--border-em)',
          borderRadius: '12px',
          padding: '32px',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 0L18 9L9 18L0 9Z" fill="#5090F8" />
          </svg>
          <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--t1)' }}>
            Debug tracker
          </span>
          <span
            style={{
              fontSize: '10px',
              padding: '1px 7px',
              borderRadius: '4px',
              background: '#1C1C3A',
              color: 'var(--blue)',
              border: '0.5px solid rgba(80,144,248,0.3)',
            }}
          >
            beta
          </span>
        </div>

        {sent ? (
          <div>
            <div
              style={{
                background: '#0A1C10',
                border: '0.5px solid rgba(72,200,120,0.3)',
                borderRadius: '8px',
                padding: '14px',
                marginBottom: '16px',
              }}
            >
              <p style={{ fontSize: '14px', color: 'var(--green)', margin: 0, lineHeight: 1.5 }}>
                Magic link sent to <strong>{email}</strong>
              </p>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--t2)', margin: 0, lineHeight: 1.6 }}>
              Check your email and click the link to sign in. You can close this tab.
            </p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: '14px', color: 'var(--t2)', margin: '0 0 20px', lineHeight: 1.5 }}>
              Enter your email to receive a magic link — no password needed.
            </p>
            <form onSubmit={handleSubmit}>
              <label
                style={{ display: 'block', fontSize: '12px', color: 'var(--t2)', marginBottom: '6px' }}
              >
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@agency.com"
                required
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  marginBottom: '12px',
                  fontSize: '14px',
                }}
              />
              {error && (
                <p style={{ fontSize: '12px', color: 'var(--red)', margin: '0 0 10px' }}>{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: loading ? '#1C2848' : '#0C1830',
                  color: 'var(--blue)',
                  border: '0.5px solid rgba(80,144,248,0.4)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Sending…' : 'Send magic link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
