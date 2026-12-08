export interface PersonaRatingSample {
  overall: number
  statusTag: string
  createdAt: Date | string
}

/**
 * Classifies a student reviewer's critic persona from their historical ratings.
 */
export function computeCriticPersona(ratings: PersonaRatingSample[]): string {
  if (ratings.length === 0) return 'The Connoisseur'

  const avg = ratings.reduce((s, r) => s + r.overall, 0) / ratings.length
  if (avg >= 8.5) return 'The Optimist'
  if (avg <= 4.5) return 'The Realist'

  const stddev = Math.sqrt(
    ratings.reduce((s, r) => s + Math.pow(r.overall - avg, 2), 0) / ratings.length
  )
  if (stddev >= 2.5) return 'The Chaos Agent'

  const backlogCount = ratings.filter((r) => r.statusTag === 'Got a Backlog').length
  if (backlogCount >= 3) return 'The Phoenix'

  if (ratings.length >= 15) return 'The Veteran'

  const nightCount = ratings.filter((r) => {
    const hour = new Date(r.createdAt).getHours()
    return hour >= 0 && hour < 5
  }).length
  if (nightCount > ratings.length / 2) return 'The Night-Before Critic'

  return 'The Connoisseur'
}
