'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createProject } from '@/lib/actions'

export default function NewProjectButton({ primary }: { primary?: boolean }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const project = await createProject(name, description)
      router.push(`/projects/${project.id}`)
    } catch (err) {
      console.error(err)
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          padding: primary ? '10px 18px' : '6px 14px',
          background: '#0C1830',
          color: 'var(--blue)',
          border: '0.5px solid rgba(80,144,248,0.4)',
          borderRadius: '8px',
          fontSize: primary ? '14px' : '13px',
          fontWeight: 500,
        }}
      >
        + New project
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '20px',
          }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '0.5px solid var(--border-em)',
              borderRadius: '12px',
              padding: '24px',
              width: '100%',
              maxWidth: '420px',
            }}
          >
            <h2
              style={{ fontSize: '16px', fontWeight: 500, color: 'var(--t1)', margin: '0 0 20px' }}
            >
              New project
            </h2>
            <form onSubmit={handleSubmit}>
              <label className="field-label" style={{ display: 'block', marginBottom: '5px' }}>
                Project name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Corp — Website Relaunch"
                required
                style={{ width: '100%', padding: '8px 10px', marginBottom: '14px' }}
              />
              <label className="field-label" style={{ display: 'block', marginBottom: '5px' }}>
                Description (optional)
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description"
                style={{ width: '100%', padding: '8px 10px', marginBottom: '20px' }}
              />
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{
                    padding: '8px 16px',
                    background: 'none',
                    border: '0.5px solid var(--border-em)',
                    borderRadius: '7px',
                    color: 'var(--t2)',
                    fontSize: '13px',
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
                    borderRadius: '7px',
                    fontSize: '13px',
                    fontWeight: 500,
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? 'Creating…' : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
