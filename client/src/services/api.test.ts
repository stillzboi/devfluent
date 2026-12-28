import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from './api'

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  refreshSession: vi.fn(),
  signOut: vi.fn(),
}))
vi.mock('../lib/supabase', () => ({ supabase: { auth } }))

const fetchMock = vi.fn()
const unauthorized = () =>
  new Response(JSON.stringify({ error: 'The access token is invalid or expired.' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  })

describe('apiFetch with a rejected token', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.stubGlobal('fetch', fetchMock)
    auth.getSession.mockResolvedValue({ data: { session: { access_token: 'old' } }, error: null })
    auth.signOut.mockResolvedValue({ error: null })
  })

  it('retries once with a renewed token', async () => {
    auth.refreshSession.mockResolvedValue({ data: { session: { access_token: 'new' } }, error: null })
    const tokens: (string | null)[] = []
    fetchMock.mockImplementation(async (_url: string, init: { headers: Headers }) => {
      tokens.push(init.headers.get('Authorization'))
      return tokens.length === 1 ? unauthorized() : Response.json({ ok: true })
    })

    expect(await apiFetch('/api/me')).toEqual({ ok: true })
    expect(tokens).toEqual(['Bearer old', 'Bearer new'])
    expect(auth.signOut).not.toHaveBeenCalled()
  })

  it('signs out locally when the session no longer exists', async () => {
    auth.refreshSession.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError('Refresh token not found', 400, 'refresh_token_not_found'),
    })
    fetchMock.mockResolvedValue(unauthorized())

    await expect(apiFetch('/api/me')).rejects.toThrow('invalid or expired')
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
  })

  it('keeps the session when Supabase is unreachable', async () => {
    auth.refreshSession.mockResolvedValue({
      data: { session: null },
      error: new AuthRetryableFetchError('Failed to fetch', 0),
    })
    fetchMock.mockResolvedValue(unauthorized())

    await expect(apiFetch('/api/me')).rejects.toThrow('invalid or expired')
    expect(auth.signOut).not.toHaveBeenCalled()
  })
})
