import { describe, it, expect } from 'vitest'
import { buildSubjectWhere, computeBranchBreakdown } from '../src/lib/subjectAnalytics'

describe('Subject Search Filter Builder (PostgreSQL)', () => {
  it('applies case-insensitive matching across title, acronym, and aliases', () => {
    const where = buildSubjectWhere({ search: '  dsa ' })

    expect(where.status).toBe('approved')
    expect(where.OR).toEqual([
      { title: { contains: 'dsa', mode: 'insensitive' } },
      { acronym: { contains: 'dsa', mode: 'insensitive' } },
      { aliases: { contains: 'dsa', mode: 'insensitive' } },
    ])
  })

  it('ignores blank search strings and non-numeric year/sem filters', () => {
    const where = buildSubjectWhere({ search: '   ', year: 'abc', sem: '' })

    expect(where).toEqual({ status: 'approved' })
  })

  it('parses valid numeric year/sem and department filters', () => {
    const where = buildSubjectWhere({ dept: 'CSE', year: '3', sem: '5', type: 'Core' })

    expect(where).toEqual({
      status: 'approved',
      departments: { contains: 'CSE' },
      typicalYear: 3,
      typicalSem: 5,
      subjectType: 'Core',
    })
  })
})

describe('Departmental Branch Breakdown Aggregator', () => {
  it('computes rounded averages per branch sorted by vote count descending', () => {
    const breakdown = computeBranchBreakdown([
      { overall: 8, user: { branch: 'CSE' } },
      { overall: 9, user: { branch: 'CSE' } },
      { overall: 7, user: { branch: 'CSE' } },
      { overall: 4, user: { branch: 'ECE' } },
      { overall: 6, user: { branch: 'ECE' } },
      { overall: 5, user: { branch: null } },
    ])

    expect(breakdown).toEqual([
      { branch: 'CSE', avgScore: 8, count: 3 },
      { branch: 'ECE', avgScore: 5, count: 2 },
      { branch: 'General / Other', avgScore: 5, count: 1 },
    ])
  })

  it('returns an empty array when there are no ratings', () => {
    expect(computeBranchBreakdown([])).toEqual([])
  })
})
