import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getIssues, getMembers, getUserRole, getProject, getRound } from '@/lib/actions'
import IssueListClient from './IssueListClient'
import type { Role } from '@/lib/types'

export default async function RoundPage({
  params,
}: {
  params: Promise<{ id: string; roundId: string }>
}) {
  const { id, roundId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [project, round, role] = await Promise.all([
    getProject(id),
    getRound(roundId),
    getUserRole(id),
  ])

  if (!project || !round || !role) notFound()

  const [issues, members] = await Promise.all([
    getIssues(roundId),
    getMembers(id),
  ])

  const memberRoles: Record<string, Role> = {}
  members.forEach((m: any) => { memberRoles[m.profile_id] = m.role })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: '#0A0A16',
        borderBottom: '0.5px solid var(--border)',
        padding: '0 20px',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/projects" style={{ textDecoration: 'none', display: 'flex' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 0L16 8L8 16L0 8Z" fill="#5090F8" />
            </svg>
          </Link>
          <span style={{ color: 'var(--t3)', fontSize: 13 }}>/</span>
          <Link href={`/projects/${id}`} style={{ textDecoration: 'none' }}>
            <span style={{ fontSize: 13, color: 'var(--t2)' }}>{project.name}</span>
          </Link>
          <span style={{ color: 'var(--t3)', fontSize: 13 }}>/</span>
          <span style={{ fontSize: 13, color: 'var(--t1)', fontWeight: 500 }}>
            {round.label ?? `Round ${round.number}`}
          </span>
          <span className="badge" style={{
            background: round.completed_at ? '#0A1C10' : '#0C1A38',
            color: round.completed_at ? '#48C878' : 'var(--blue)',
            borderColor: round.completed_at ? 'rgba(72,200,120,0.3)' : 'rgba(80,144,248,0.3)',
            marginLeft: 4,
          }}>
            {round.completed_at ? 'Complete' : 'Active'}
          </span>
        </div>
        <span className="badge" style={{
          background: '#1C1C3A',
          color: 'var(--blue)',
          borderColor: 'rgba(80,144,248,0.25)',
        }}>
          {role}
        </span>
      </header>

      <IssueListClient
        initialIssues={issues}
        projectId={id}
        roundId={roundId}
        role={role}
        memberRoles={memberRoles}
        currentUserId={user.id}
      />
    </div>
  )
}
