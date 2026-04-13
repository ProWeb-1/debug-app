'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from './supabase/server'
import { createAdminClient } from './supabase/admin'
import { ALLOWED_TRANSITIONS, STORAGE_BUCKET } from './constants'
import type { NewIssuePayload, IssueStatus, Role } from './types'

// ─── Auth helpers ─────────────────────────────────────────────────────────────

export async function getSession() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getCurrentProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const admin = createAdminClient()
  const { data } = await admin.from('profiles').select('*').eq('id', user.id).single()
  return data
}

export async function getUserRole(projectId: string): Promise<Role | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const admin = createAdminClient()
  const { data } = await admin
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('profile_id', user.id)
    .single()
  return data?.role ?? null
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export async function getProjects() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  const admin = createAdminClient()
  const { data } = await admin
    .from('project_members')
    .select('role, project:projects(*)')
    .eq('profile_id', user.id)
    .order('created_at', { referencedTable: 'projects', ascending: false })
  return (data ?? []).map((m: any) => ({ ...m.project, member_role: m.role }))
}

export async function getProject(projectId: string) {
  const admin = createAdminClient()
  const { data } = await admin.from('projects').select('*').eq('id', projectId).single()
  return data
}

export async function createProject(name: string, description: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const admin = createAdminClient()

  const { data: project, error } = await admin
    .from('projects')
    .insert({ name, description, created_by: user.id })
    .select()
    .single()

  if (error) throw error

  await admin.from('project_members').insert({
    project_id: project.id,
    profile_id: user.id,
    role: 'analyst',
  })

  await admin.from('rounds').insert({
    project_id: project.id,
    number: 1,
    label: 'Round 1',
  })

  revalidatePath('/projects')
  return project
}

// ─── Members / Invites ───────────────────────────────────────────────────────

export async function inviteMember(projectId: string, email: string, role: Role) {
  const admin = createAdminClient()

  const { data: existing } = await admin
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()

  if (existing) {
    await admin.from('project_members').insert({
      project_id: projectId,
      profile_id: existing.id,
      role,
    })
  }

  await admin.auth.admin.inviteUserByEmail(email, {
    data: { project_id: projectId, invited_role: role },
  })

  revalidatePath(`/projects/${projectId}`)
}

export async function getMembers(projectId: string) {
  const admin = createAdminClient()
  const { data } = await admin
    .from('project_members')
    .select('*, profile:profiles(*)')
    .eq('project_id', projectId)
  return data ?? []
}

// ─── Rounds ───────────────────────────────────────────────────────────────────

export async function getRounds(projectId: string) {
  const admin = createAdminClient()
  const { data } = await admin
    .from('rounds')
    .select('*, issue_count:issues(count), verified_count:issues(count)')
    .eq('project_id', projectId)
    .order('number', { ascending: true })
  return data ?? []
}

export async function getRound(roundId: string) {
  const admin = createAdminClient()
  const { data } = await admin.from('rounds').select('*').eq('id', roundId).single()
  return data
}

export async function createRound(projectId: string) {
  const admin = createAdminClient()
  const { data: existing } = await admin
    .from('rounds')
    .select('number')
    .eq('project_id', projectId)
    .order('number', { ascending: false })
    .limit(1)
    .single()

  const nextNumber = (existing?.number ?? 0) + 1

  const { data, error } = await admin
    .from('rounds')
    .insert({ project_id: projectId, number: nextNumber, label: `Round ${nextNumber}` })
    .select()
    .single()

  if (error) throw error
  revalidatePath(`/projects/${projectId}`)
  return data
}

// ─── Issues ───────────────────────────────────────────────────────────────────

export async function getIssues(roundId: string) {
  const admin = createAdminClient()
  const { data } = await admin
    .from('issues')
    .select('*, message_count:messages(count)')
    .eq('round_id', roundId)
    .order('created_at', { ascending: true })
  return (data ?? []).map((i: any) => ({
    ...i,
    message_count: i.message_count?.[0]?.count ?? 0,
  }))
}

export async function createIssue(roundId: string, projectId: string, payload: NewIssuePayload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const admin = createAdminClient()

  const { count } = await admin
    .from('issues')
    .select('*', { count: 'exact', head: true })
    .eq('round_id', roundId)

  const { data, error } = await admin
    .from('issues')
    .insert({
      round_id: roundId,
      issue_number: (count ?? 0) + 1,
      status: 'OPEN',
      created_by: user.id,
      ...payload,
    })
    .select()
    .single()

  if (error) throw error
  revalidatePath(`/projects/${projectId}/rounds/${roundId}`)
  return data
}

// ─── Messages & Status ────────────────────────────────────────────────────────

export async function getMessages(issueId: string) {
  const admin = createAdminClient()
  const { data } = await admin
    .from('messages')
    .select('*, author:profiles(*), screenshots(*)')
    .eq('issue_id', issueId)
    .order('created_at', { ascending: true })

  if (!data) return []

  return Promise.all(
    data.map(async (msg: any) => ({
      ...msg,
      screenshots: await Promise.all(
        (msg.screenshots ?? []).map(async (ss: any) => {
          const { data: urlData } = await admin.storage
            .from(STORAGE_BUCKET)
            .createSignedUrl(ss.file_path, 3600)
          return { ...ss, url: urlData?.signedUrl ?? null }
        })
      ),
    }))
  )
}

export async function postMessage(
  issueId: string,
  roundId: string,
  projectId: string,
  message: string,
  statusTo: IssueStatus | null,
  screenshotPaths: string[]
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const admin = createAdminClient()

  const role = await getUserRole(projectId)
  if (statusTo && role) {
    const { data: issue } = await admin.from('issues').select('status').eq('id', issueId).single()
    const currentStatus = issue?.status as IssueStatus
    const allowed = ALLOWED_TRANSITIONS[role]?.[currentStatus] ?? []
    if (!allowed.includes(statusTo)) throw new Error('Invalid status transition')
  }

  const { data: issueData } = await admin
    .from('issues')
    .select('status')
    .eq('id', issueId)
    .single()

  const { data: msg, error } = await admin
    .from('messages')
    .insert({
      issue_id: issueId,
      author_id: user.id,
      message: message || null,
      status_from: statusTo ? issueData?.status : null,
      status_to: statusTo ?? null,
    })
    .select()
    .single()

  if (error) throw error

  if (screenshotPaths.length > 0) {
    await admin.from('screenshots').insert(
      screenshotPaths.map((path) => ({
        message_id: msg.id,
        file_path: path,
        file_name: path.split('/').pop() ?? path,
      }))
    )
  }

  if (statusTo) {
    await admin.from('issues').update({ status: statusTo }).eq('id', issueId)
  }

  revalidatePath(`/projects/${projectId}/rounds/${roundId}`)
  return msg
}

// ─── Screenshot upload ────────────────────────────────────────────────────────

export async function uploadScreenshot(
  projectId: string,
  issueId: string,
  formData: FormData
): Promise<string[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const admin = createAdminClient()

  const files = formData.getAll('files') as File[]
  const paths: string[] = []

  for (const file of files) {
    if (!file.type.startsWith('image/')) continue
    const ext = file.name.split('.').pop()
    const path = `${projectId}/${issueId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    const { error } = await admin.storage
      .from(STORAGE_BUCKET)
      .upload(path, buffer, { contentType: file.type })

    if (!error) paths.push(path)
  }

  return paths
}
