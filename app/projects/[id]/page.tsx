import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getRounds, getUserRole, getProject } from '@/lib/actions'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [project, role, rounds] = await Promise.all([
    getProject(id),
    getUserRole(id),
    getRounds(id),
  ])

  if (!project || !role) notFound()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header
        style={{
          background: '#0A0A16',
          borderBottom: '0.5px solid var(--border)',
          padding: '0 24px',
          height: '52px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <Link href="/projects" style={{ textDecoration: 'none', display: 'flex' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 0L16 8L8 16L0 8Z" fill="#5090F8" />
          </svg>
        </Link>
        <span style={{ color: 'var(--t3)', fontSize: '13px' }}>/</span>
        <Link href="/projects" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '13px', color: 'var(--t2)' }}>Projects</span>
        </Link>
        <span style={{ color: 'var(--t3)', fontSize: '13px' }}>/</span>
        <span style={{ fontSize: '13px', color: 'var(--t1)', fontWeight: 500 }}>{project.name}</span>
        <span
          className="badge"
          style={{
            background: '#0C1A38',
            color: 'var(--blue)',
            borderColor: 'rgba(80,144,248,0.3)',
            marginLeft: '4px',
          }}
        >
          {role}
        </span>
      </header>

      <main style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 500, color: 'var(--t1)', margin: '0 0 4px' }}>
              {project.name}
            </h1>
            {project.description && (
              <p style={{ fontSize: '13px', color: 'var(--t2)', margin: 0 }}>
                {project.description}
              </p>
            )}
          </div>
          {role === 'analyst' && (
            <Link
              href={`/projects/${id}/members`}
              style={{
                fontSize: '12px',
                color: 'var(--t2)',
                border: '0.5px solid var(--border-em)',
                borderRadius: '7px',
                padding: '5px 12px',
                textDecoration: 'none',
              }}
            >
              Manage members
            </Link>
          )}
        </div>

        {rounds.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'var(--surface)',
            borderRadius: '10px',
            border: '0.5px solid var(--border)',
          }}>
            <p style={{ fontSize: '14px', color: 'var(--t2)', margin: 0 }}>
              No rounds yet. One was created automatically — refresh if you don't see it.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {rounds.map((round: any) => {
              const total = round.issue_count?.[0]?.count ?? 0
              const verified = round.verified_count?.[0]?.count ?? 0
              const pct = total > 0 ? Math.round((verified / total) * 100) : 0

              return (
                <Link
                  key={round.id}
                  href={`/projects/${id}/rounds/${round.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div className="issue-card" style={{ borderRadius: '10px', padding: '16px 18px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: total > 0 ? '10px' : 0,
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--t1)' }}>
                          {round.label ?? `Round ${round.number}`}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--t3)', marginLeft: '10px' }}>
                          {total} issue{total !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {round.completed_at ? (
                          <span className="badge" style={{
                            background: '#0A1C10',
                            color: '#48C878',
                            borderColor: 'rgba(72,200,120,0.3)',
                          }}>
                            Complete
                          </span>
                        ) : (
                          <span className="badge" style={{
                            background: '#0C1A38',
                            color: 'var(--blue)',
                            borderColor: 'rgba(80,144,248,0.3)',
                          }}>
                            Active
                          </span>
                        )}
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path
                            d="M5 3l4 4-4 4"
                            stroke="#4A4A68"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                    {total > 0 && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--t3)' }}>
                            {verified} of {total} verified
                          </span>
                          <span style={{ fontSize: '11px', color: '#48C878' }}>{pct}%</span>
                        </div>
                        <div style={{ background: '#111120', borderRadius: '20px', height: '4px', overflow: 'hidden' }}>
                          <div style={{
                            background: '#48C878',
                            height: '100%',
                            width: `${pct}%`,
                            borderRadius: '20px',
                          }} />
                        </div>
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
