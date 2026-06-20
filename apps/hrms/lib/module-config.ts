import { eq } from 'drizzle-orm'
import { db, hrModuleConfig } from '@apotsa/db'

export interface ModuleConfig {
  helpdeskEnabled: boolean
  recruitmentEnabled: boolean
}

const DEFAULTS: ModuleConfig = { helpdeskEnabled: true, recruitmentEnabled: true }

export async function getModuleConfig(companyId: string): Promise<ModuleConfig> {
  try {
    const [row] = await db.select().from(hrModuleConfig).where(eq(hrModuleConfig.companyId, companyId)).limit(1)
    if (!row) return DEFAULTS
    return { helpdeskEnabled: row.helpdeskEnabled, recruitmentEnabled: row.recruitmentEnabled }
  } catch {
    return DEFAULTS
  }
}
