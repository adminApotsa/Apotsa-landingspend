import { redirect } from 'next/navigation'
import { requireRole } from '@apotsa/auth'
import { db, jobPostings, candidates, departments } from '@apotsa/db'
import { eq, desc } from 'drizzle-orm'
import { getModuleConfig } from '@/lib/module-config'
import { RecruitmentClient } from './RecruitmentClient'

export default async function RecruitmentPage() {
  const user = await requireRole(['admin', 'hr_admin'])
  const moduleConfig = await getModuleConfig(user.companyId)
  if (!moduleConfig.recruitmentEnabled) redirect('/dashboard')

  let postings: Array<{ id: string; title: string; departmentName: string | null; status: string; createdAt: Date }> = []
  let candidateList: Array<{ id: string; jobPostingId: string; name: string; email: string; phone: string | null; stage: string; notes: string | null }> = []
  let departmentOptions: Array<{ id: string; name: string }> = []

  try {
    const postingRows = await db
      .select({ id: jobPostings.id, title: jobPostings.title, departmentName: departments.name, status: jobPostings.status, createdAt: jobPostings.createdAt })
      .from(jobPostings)
      .leftJoin(departments, eq(jobPostings.departmentId, departments.id))
      .where(eq(jobPostings.companyId, user.companyId))
      .orderBy(desc(jobPostings.createdAt))
    postings = postingRows

    candidateList = await db
      .select({ id: candidates.id, jobPostingId: candidates.jobPostingId, name: candidates.name, email: candidates.email, phone: candidates.phone, stage: candidates.stage, notes: candidates.notes })
      .from(candidates)
      .where(eq(candidates.companyId, user.companyId))
      .orderBy(desc(candidates.createdAt))

    departmentOptions = await db.select({ id: departments.id, name: departments.name }).from(departments).where(eq(departments.companyId, user.companyId)).orderBy(departments.name)
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Recruitment</h1>
        <p className="text-stone-500 mt-1 text-sm">Job postings and candidate pipeline.</p>
      </div>
      <RecruitmentClient postings={postings} candidates={candidateList} departmentOptions={departmentOptions} />
    </div>
  )
}
