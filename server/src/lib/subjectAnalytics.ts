export interface SubjectQueryParams {
  search?: unknown
  dept?: unknown
  year?: unknown
  sem?: unknown
  type?: unknown
}

export interface BranchBreakdownItem {
  branch: string
  avgScore: number
  count: number
}

/**
 * Builds the Prisma `where` clause for approved subjects, enabling PostgreSQL
 * case-insensitive matching across title, acronym, and aliases.
 */
export function buildSubjectWhere(params: SubjectQueryParams): Record<string, any> {
  const where: Record<string, any> = { status: 'approved' }

  if (typeof params.dept === 'string' && params.dept.trim()) {
    where.departments = { contains: params.dept.trim() }
  }
  if (typeof params.year === 'string' && params.year.trim()) {
    const parsedYear = parseInt(params.year, 10)
    if (!Number.isNaN(parsedYear)) where.typicalYear = parsedYear
  }
  if (typeof params.sem === 'string' && params.sem.trim()) {
    const parsedSem = parseInt(params.sem, 10)
    if (!Number.isNaN(parsedSem)) where.typicalSem = parsedSem
  }
  if (typeof params.type === 'string' && params.type.trim()) {
    where.subjectType = params.type.trim()
  }
  if (typeof params.search === 'string') {
    const q = params.search.trim()
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { acronym: { contains: q, mode: 'insensitive' } },
        { aliases: { contains: q, mode: 'insensitive' } },
      ]
    }
  }

  return where
}

/**
 * Aggregates average overall ratings segmented by student branch, sorted by
 * vote volume descending.
 */
export function computeBranchBreakdown(
  ratings: Array<{ overall: number; user?: { branch?: string | null } | null }>
): BranchBreakdownItem[] {
  const branchMap: Record<string, { total: number; count: number }> = {}
  for (const r of ratings) {
    const branch = r.user?.branch?.trim() || 'General / Other'
    if (!branchMap[branch]) branchMap[branch] = { total: 0, count: 0 }
    branchMap[branch].total += r.overall
    branchMap[branch].count += 1
  }

  return Object.entries(branchMap)
    .map(([branch, d]) => ({
      branch,
      avgScore: parseFloat((d.total / d.count).toFixed(2)),
      count: d.count,
    }))
    .sort((a, b) => b.count - a.count)
}
