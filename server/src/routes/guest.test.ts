import type { NextFunction, Request, Response } from 'express'
import request from 'supertest'
import { beforeEach, expect, it, vi } from 'vitest'

process.env.SUPABASE_URL = 'https://example.supabase.co'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'

const mocks = vi.hoisted(() => ({
  user: { id: 'guest', is_anonymous: true },
  prepare: vi.fn(async () => ({ completed: true })),
  suggestions: vi.fn(async () => []),
}))

vi.mock('../middleware/requireAuth.js', () => ({
  requireAuth: (incoming: Request, _response: Response, next: NextFunction) => {
    Object.assign(incoming, { user: mocks.user })
    next()
  },
}))
vi.mock('../services/guestService.js', () => ({ prepareGuestWorkspace: mocks.prepare }))
vi.mock('../services/profileSuggestionService.js', () => ({
  getProfileSuggestions: mocks.suggestions,
  acceptProfileSuggestion: vi.fn(),
  dismissProfileSuggestion: vi.fn(),
  toProfileSuggestionError: () => undefined,
}))

const { app } = await import('../app.js')

beforeEach(() => {
  vi.clearAllMocks()
  mocks.user.is_anonymous = true
})

it('prepares a workspace for the guest in the token', async () => {
  const response = await request(app).post('/api/guest/start')
  expect(response.status).toBe(200)
  expect(response.body).toEqual({ completed: true })
  expect(mocks.prepare).toHaveBeenCalledWith('guest')
})

it('never touches a real account', async () => {
  mocks.user.is_anonymous = false
  expect((await request(app).post('/api/guest/start')).status).toBe(403)
  expect(mocks.prepare).not.toHaveBeenCalled()
})

it('does not generate suggestions for guests, since that can call the AI', async () => {
  const response = await request(app).get('/api/suggestions')
  expect(response.body).toEqual({ suggestions: [] })
  expect(mocks.suggestions).not.toHaveBeenCalled()
})
