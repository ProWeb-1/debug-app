import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProjects } from '@/lib/actions'
import NewProjectButton from './NewProjectButton'

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const projects = await getProjects()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0' }}>
      {/* Top bar */}
      <header
        style={{
          background: '#0A0A16',
          borderBottom: '0.5px solid var(--border)',
          padding: '0 24px',
          height: '52px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 0L16 8L8 16L0 8Z" fill="#5090F8" />
          </svg>
          <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--t1)' }}>
            Debug tracker
          </span>
          <span
            style={{
              fontSize: '10px',
              padding: '1px 6px',
              borderRadius: '4px',
              background: '#1C1C3A',
              color: 'var(--blue)',
              border: '0.5px solid rgba(80,144,248,0.3)',
            }}
          >
            beta
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '12px', color: 'var(--t3)' }}>{user.email}</span>
          <LogoutButton />
        </div>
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
          <h1 style={{ fontSize: '20px', fontWeight: 500, color: 'var(--t1)', margin: 0 }}>
            Projects
          </h1>
          <NewProjectButton />
        </div>

        {projects.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--surface)',
              borderRadius: '10px',
              border: '0.5px solid var(--border)',
            }}
          >
            <p style={{ fontSize: '14px', color: 'var(--t2)', margin: '0 0 16px' }}>
              No projects yet. Create your first one to get started.
            </p>
            <NewProjectButton primary />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {projects.map((project: any) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                style={{ textDecoration: 'none' }}
              >
                <div className="issue-card" style={{
                  borderRadius: '10px',
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div>
                    <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--t1)', margin: '0 0 4px' }}>
                      {project.name}
                    </p>
                    {project.description && (
                      <p style={{ fontSize: '12px', color: 'var(--t2)', margin: 0 }}>
                        {project.description}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      className="badge"
                      style={{
                        background: '#0C1A38',
                        color: 'var(--blue)',
                        borderColor: 'rgba(80,144,248,0.3)',
                        fontSize: '11px',
                      }}
                    >
                      {project.member_role}
                    </span>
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
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function LogoutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        style={{
          background: 'none',
          border: '0.5px solid var(--border-em)',
          borderRadius: '6px',
          color: 'var(--t2)',
          fontSize: '12px',
          padding: '4px 10px',
          cursor: 'pointer',
        }}
      >
        Sign out
      </button>
    </form>
  )
}
