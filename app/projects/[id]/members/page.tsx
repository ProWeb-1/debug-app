import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getMembers, getUserRole } from '@/lib/actions'
import InviteForm from './InviteForm'
import { ROLE_CONFIG } from '@/lib/constants'
import type { Role } from '@/lib/types'
import Link from 'next/link'

export default async function MembersPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const role = await getUserRole(params.id)
  if (role !== 'analyst') notFound() // only analysts manage members

  const { data: project } = await supabase.from('projects').select('*').eq('id', params.id).single()
  if (!project) notFound()

  const members = await getMembers(params.id)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header style={{
        background: '#0A0A16',
        borderBottom: '0.5px solid var(--border)',
        padding: '0 24px',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <Link href="/projects" style={{ textDecoration: 'none', display: 'flex' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 0L16 8L8 16L0 8Z" fill="#5090F8" />
          </svg>
        </Link>
        <span style={{ color: 'var(--t3)', fontSize: 13 }}>/</span>
        <Link href={`/projects/${params.id}`} style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: 13, color: 'var(--t2)' }}>{project.name}</span>
        </Link>
        <span style={{ color: 'var(--t3)', fontSize: 13 }}>/</span>
        <span style={{ fontSize: 13, color: 'var(--t1)', fontWeight: 500 }}>Members</span>
      </header>

      <main style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: 'var(--t1)', margin: '0 0 24px' }}>
          Team members
        </h1>

        {/* Existing members */}
        <div style={{ marginBottom: 32 }}>
          {members.map((m: any) => {
            const rc = ROLE_CONFIG[m.role as Role]
            const name = m.profile?.name ?? m.profile?.email ?? 'Invited user'
            const ini = name.split(' ').map((p: string) => p[0]).join('').slice(0, 2).toUpperCase()
            return (
              <div key={m.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'var(--card)',
                border: '0.5px solid var(--border)',
                borderRadius: 10,
                padding: '12px 16px',
                marginBottom: 8,
              }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: rc.bg,
                  color: rc.textColor,
                  border: `0.5px solid ${rc.borderColor}40`,
                  fontSize: 12,
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {ini}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--t1)', margin: '0 0 2px' }}>{name}</p>
                  <p style={{ fontSize: 12, color: 'var(--t2)', margin: 0 }}>{m.profile?.email}</p>
                </div>
                <span className="badge" style={{
                  background: rc.bg,
                  color: rc.textColor,
                  borderColor: `${rc.borderColor}40`,
                }}>
                  {rc.label}
                </span>
              </div>
            )
          })}
        </div>

        {/* Invite form */}
        <div style={{
          background: 'var(--surface)',
          border: '0.5px solid var(--border-em)',
          borderRadius: 12,
          padding: 24,
        }}>
          <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--t1)', margin: '0 0 6px' }}>
            Invite a team member
          </p>
          <p style={{ fontSize: 13, color: 'var(--t2)', margin: '0 0 20px', lineHeight: 1.5 }}>
            They'll receive a magic link to access this project. Choose their role carefully — only analysts can log issues and verify.
          </p>
          <InviteForm projectId={params.id} />
        </div>
      </main>
    </div>
  )
}
