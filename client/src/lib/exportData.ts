import { ForecastResult, Subject } from '../types'

interface WatchlistExportPayload {
  title: string
  slug: string
  description: string | null
  curator: {
    username: string
    branch: string | null
  }
  subjects: Subject[]
}

/**
 * Escapes a single CSV cell per RFC 4180 and prefixes spreadsheet formula
 * triggers (`=`, `+`, `-`, `@`) to prevent CSV formula injection.
 */
function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = String(raw ?? '')
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

/**
 * Serializes a curated watchlist and its subjects into formatted JSON.
 */
export function formatWatchlistJson(list: WatchlistExportPayload): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    source: 'EngiRate',
    watchlist: {
      title: list.title,
      slug: list.slug,
      description: list.description,
      curator: list.curator.username,
      curatorBranch: list.curator.branch,
      subjectCount: list.subjects.length,
      subjects: list.subjects.map((s, idx) => ({
        order: idx + 1,
        acronym: s.acronym,
        title: s.title,
        slug: s.slug,
        semester: s.typicalSem,
        type: s.subjectType,
        censorRating: s.censorRating,
        weightedScore: s.weightedScore,
        avgSurvival: s.avgSurvival,
        avgBrainMelt: s.avgBrainMelt,
        tagline: s.tagline,
      })),
    },
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * Serializes a semester forecast breakdown into an RFC-4180 CSV spreadsheet.
 */
export function formatForecastCsv(forecast: ForecastResult): string {
  const header = [
    'Acronym',
    'Subject Title',
    'Censor Rating',
    'Weighted Score (/10)',
    'Avg Survival (/10)',
    'Avg Brain Melt (/10)',
    'Forecast Title',
    'Genre',
    'Composite Survival Index (/10)',
    'Estimated Sleep (hrs/night)',
  ]

  const rows = forecast.subjects.map((sub) => [
    escapeCsvCell(sub.acronym),
    escapeCsvCell(sub.title),
    escapeCsvCell(sub.censorRating),
    escapeCsvCell(sub.weightedScore.toFixed(2)),
    escapeCsvCell(sub.avgSurvival.toFixed(2)),
    escapeCsvCell(sub.avgBrainMelt.toFixed(2)),
    escapeCsvCell(forecast.title),
    escapeCsvCell(forecast.genre),
    escapeCsvCell(forecast.survivalIndex),
    escapeCsvCell(forecast.predictedSleepHours),
  ])

  return [header.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n')
}

/**
 * Triggers a browser download for a UTF-8 text payload.
 */
export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
