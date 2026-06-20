import { notFound } from 'next/navigation'
import { requireUser } from '@apotsa/auth'
import {
  db, users, employeeProfiles, departments, designations, branches, businessUnits, grades, shifts, documents,
} from '@apotsa/db'
import { eq, and, desc } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { ProfileClient } from './ProfileClient'

export default async function EmployeeProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'

  const managers = alias(users, 'managers')

  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      employeeCode: employeeProfiles.employeeCode,
      employmentType: employeeProfiles.employmentType,
      employmentStatus: employeeProfiles.employmentStatus,
      dateOfJoining: employeeProfiles.dateOfJoining,
      probationEndDate: employeeProfiles.probationEndDate,
      confirmationDate: employeeProfiles.confirmationDate,
      resignationDate: employeeProfiles.resignationDate,
      lastWorkingDate: employeeProfiles.lastWorkingDate,
      personalEmail: employeeProfiles.personalEmail,
      personalPhone: employeeProfiles.personalPhone,
      emergencyContactName: employeeProfiles.emergencyContactName,
      emergencyContactPhone: employeeProfiles.emergencyContactPhone,
      panNumber: employeeProfiles.panNumber,
      aadhaarNumber: employeeProfiles.aadhaarNumber,
      uan: employeeProfiles.uan,
      pfNumber: employeeProfiles.pfNumber,
      esicNumber: employeeProfiles.esicNumber,
      departmentId: employeeProfiles.departmentId,
      departmentName: departments.name,
      designationId: employeeProfiles.designationId,
      designationName: designations.name,
      branchId: employeeProfiles.branchId,
      branchName: branches.name,
      businessUnitId: employeeProfiles.businessUnitId,
      businessUnitName: businessUnits.name,
      gradeId: employeeProfiles.gradeId,
      gradeName: grades.name,
      shiftId: employeeProfiles.shiftId,
      shiftName: shifts.name,
      reportingManagerId: employeeProfiles.reportingManagerId,
      reportingManagerName: managers.name,
    })
    .from(users)
    .leftJoin(employeeProfiles, eq(employeeProfiles.userId, users.id))
    .leftJoin(departments, eq(employeeProfiles.departmentId, departments.id))
    .leftJoin(designations, eq(employeeProfiles.designationId, designations.id))
    .leftJoin(branches, eq(employeeProfiles.branchId, branches.id))
    .leftJoin(businessUnits, eq(employeeProfiles.businessUnitId, businessUnits.id))
    .leftJoin(grades, eq(employeeProfiles.gradeId, grades.id))
    .leftJoin(shifts, eq(employeeProfiles.shiftId, shifts.id))
    .leftJoin(managers, eq(employeeProfiles.reportingManagerId, managers.id))
    .where(and(eq(users.id, id), eq(users.companyId, user.companyId)))
    .limit(1)

  if (!row) notFound()

  if (!canManage && row.id !== user.id) notFound()

  const [departmentOptions, designationOptions, branchOptions, businessUnitOptions, gradeOptions, shiftOptions, managerOptions] = canManage
    ? await Promise.all([
        db.select({ id: departments.id, name: departments.name }).from(departments).where(eq(departments.companyId, user.companyId)),
        db.select({ id: designations.id, name: designations.name }).from(designations).where(eq(designations.companyId, user.companyId)),
        db.select({ id: branches.id, name: branches.name }).from(branches).where(eq(branches.companyId, user.companyId)),
        db.select({ id: businessUnits.id, name: businessUnits.name }).from(businessUnits).where(eq(businessUnits.companyId, user.companyId)),
        db.select({ id: grades.id, name: grades.name }).from(grades).where(eq(grades.companyId, user.companyId)),
        db.select({ id: shifts.id, name: shifts.name }).from(shifts).where(eq(shifts.companyId, user.companyId)),
        db.select({ id: users.id, name: users.name }).from(users).where(eq(users.companyId, user.companyId)).orderBy(users.name),
      ])
    : [[], [], [], [], [], [], []]

  const employeeDocuments = await db
    .select()
    .from(documents)
    .where(and(eq(documents.companyId, user.companyId), eq(documents.userId, id)))
    .orderBy(desc(documents.createdAt))

  return (
    <ProfileClient
      employee={row}
      canManage={canManage}
      departmentOptions={departmentOptions}
      designationOptions={designationOptions}
      branchOptions={branchOptions}
      businessUnitOptions={businessUnitOptions}
      gradeOptions={gradeOptions}
      shiftOptions={shiftOptions}
      managerOptions={managerOptions}
      documents={employeeDocuments}
    />
  )
}
