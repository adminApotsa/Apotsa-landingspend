import { requireRole } from '@apotsa/auth'
import { db, legalEntities, businessUnits, branches, locations, shifts, grades, designations } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { OrgClient } from './OrgClient'

export default async function OrgPage() {
  const user = await requireRole(['admin', 'hr_admin'])

  const [legalEntityRows, businessUnitRows, branchRows, locationRows, shiftRows, gradeRows, designationRows] = await Promise.all([
    db.select().from(legalEntities).where(eq(legalEntities.companyId, user.companyId)).orderBy(legalEntities.name),
    db.select().from(businessUnits).where(eq(businessUnits.companyId, user.companyId)).orderBy(businessUnits.name),
    db.select().from(branches).where(eq(branches.companyId, user.companyId)).orderBy(branches.name),
    db.select().from(locations).where(eq(locations.companyId, user.companyId)).orderBy(locations.name),
    db.select().from(shifts).where(eq(shifts.companyId, user.companyId)).orderBy(shifts.name),
    db.select().from(grades).where(eq(grades.companyId, user.companyId)).orderBy(grades.rank),
    db.select().from(designations).where(eq(designations.companyId, user.companyId)).orderBy(designations.name),
  ])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Org Structure</h1>
        <p className="text-stone-500 mt-1 text-sm">Legal entities, business units, branches, locations, shifts, grades & designations.</p>
      </div>
      <OrgClient
        legalEntities={legalEntityRows}
        businessUnits={businessUnitRows}
        branches={branchRows}
        locations={locationRows}
        shifts={shiftRows}
        grades={gradeRows}
        designations={designationRows}
      />
    </div>
  )
}
