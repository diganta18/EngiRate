import { describe, it, expect, vi } from 'vitest'
import { signToken, verifyToken, csrfProtection } from '../src/lib/auth'

describe('JWT Auth Token Utilities', () => {
  it('signs and verifies a valid user payload', () => {
    const payload = { userId: 42, username: 'nightbefore_critic', role: 'user' }
    const token = signToken(payload)

    expect(typeof token).toBe('string')
    expect(token.split('.')).toHaveLength(3)

    const decoded = verifyToken(token)
    expect(decoded.userId).toBe(42)
    expect(decoded.username).toBe('nightbefore_critic')
    expect(decoded.role).toBe('user')
  })

  it('rejects tampered or malformed tokens', () => {
    const token = signToken({ userId: 1, username: 'admin', role: 'admin' })
    const tampered = token.slice(0, -4) + 'xxxx'

    expect(() => verifyToken(tampered)).toThrow()
    expect(() => verifyToken('not.a.valid.jwt')).toThrow()
  })
})

describe('Double-Submit CSRF Protection Middleware', () => {
  it('blocks state-changing POST requests without a matching X-CSRF-Token header', () => {
    const req: any = { method: 'POST', cookies: { csrf_token: 'abc123' }, headers: {} }
    const json = vi.fn()
    const status = vi.fn(() => ({ json }))
    const res: any = { status, cookie: vi.fn() }
    const next = vi.fn()

    csrfProtection(req, res, next)

    expect(status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })

  it('allows state-changing POST requests when cookie and header CSRF tokens match', () => {
    const token = 'deadbeefcafebabe12345678'
    const req: any = {
      method: 'POST',
      cookies: { csrf_token: token },
      headers: { 'x-csrf-token': token },
    }
    const res: any = { status: vi.fn(), cookie: vi.fn() }
    const next = vi.fn()

    csrfProtection(req, res, next)

    expect(next).toHaveBeenCalledOnce()
  })
})
