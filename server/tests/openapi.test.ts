import { describe, it, expect } from 'vitest'
import { OPENAPI_SPEC } from '../src/lib/openapi'

describe('OpenAPI 3.0 Specification', () => {
  it('exposes valid OpenAPI 3.0.3 metadata and servers', () => {
    expect(OPENAPI_SPEC.openapi).toBe('3.0.3')
    expect(OPENAPI_SPEC.info.title).toBe('EngiRate API')
    expect(OPENAPI_SPEC.servers.length).toBeGreaterThanOrEqual(2)
  })

  it('documents core public and authenticated endpoints', () => {
    const paths = Object.keys(OPENAPI_SPEC.paths)
    expect(paths).toContain('/api/health')
    expect(paths).toContain('/api/subjects')
    expect(paths).toContain('/api/ratings/subjects/{subjectId}/rate')
    expect(paths).toContain('/api/reviews/subjects/{subjectId}')
    expect(paths).toContain('/api/charts/top')
    expect(paths).toContain('/api/forecast')
    expect(paths).toContain('/api/admin/stats')
  })
})
