import { describe, it, expect } from 'vitest'
import { computeCriticPersona } from '../src/lib/persona'

describe('Critic Persona Classifier', () => {
  const noon = new Date('2026-12-01T12:00:00Z')
  const threeAm = new Date('2026-12-01T03:00:00')

  it('defaults to The Connoisseur when user has no ratings', () => {
    expect(computeCriticPersona([])).toBe('The Connoisseur')
  })

  it('identifies The Optimist and The Realist from extreme mean scores', () => {
    expect(
      computeCriticPersona([
        { overall: 9, statusTag: 'Survived', createdAt: noon },
        { overall: 9, statusTag: 'Certified Topper', createdAt: noon },
      ])
    ).toBe('The Optimist')

    expect(
      computeCriticPersona([
        { overall: 3, statusTag: 'Got a Backlog', createdAt: noon },
        { overall: 4, statusTag: 'Barely Escaped', createdAt: noon },
      ])
    ).toBe('The Realist')
  })

  it('identifies The Chaos Agent on high rating standard deviation', () => {
    expect(
      computeCriticPersona([
        { overall: 10, statusTag: 'Survived', createdAt: noon },
        { overall: 2, statusTag: 'Got a Backlog', createdAt: noon },
      ])
    ).toBe('The Chaos Agent')
  })

  it('identifies The Phoenix on 3+ backlogs', () => {
    expect(
      computeCriticPersona([
        { overall: 5, statusTag: 'Got a Backlog', createdAt: noon },
        { overall: 5, statusTag: 'Got a Backlog', createdAt: noon },
        { overall: 5, statusTag: 'Got a Backlog', createdAt: noon },
      ])
    ).toBe('The Phoenix')
  })

  it('identifies The Night-Before Critic when majority of ratings occur between midnight and 5 AM', () => {
    expect(
      computeCriticPersona([
        { overall: 7, statusTag: 'Survived', createdAt: threeAm },
        { overall: 6, statusTag: 'Survived', createdAt: threeAm },
        { overall: 7, statusTag: 'Survived', createdAt: noon },
      ])
    ).toBe('The Night-Before Critic')
  })
})
