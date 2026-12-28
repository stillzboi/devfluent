import type { NextFunction, Request, Response } from 'express'
import request from 'supertest'
import { expect, it, vi } from 'vitest'

process.env.SUPABASE_URL = 'https://example.supabase.co'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'

vi.mock('../middleware/requireAuth.js', () => ({
  requireAuth: (incoming: Request, _response: Response, next: NextFunction) => {
    Object.assign(incoming, { user: { id: 'learner' } })
    next()
  },
}))
vi.mock('../services/profileSuggestionService.js', () => ({
  getProfileSuggestions: async () => [],
  acceptProfileSuggestion: vi.fn(),
  dismissProfileSuggestion: vi.fn(),
  toProfileSuggestionError: () => undefined,
}))
vi.mock('../services/chatService.js', () => ({
  chatWithTutor: async () => ({ reply: 'Hi!' }),
  toChatError: () => undefined,
}))

const { app } = await import('../app.js')

it('opening Progress or Settings does not use up the AI request limit', async () => {
  for (let visit = 0; visit < 21; visit += 1) {
    expect((await request(app).get('/api/suggestions')).status).toBe(200)
  }
  expect((await request(app).post('/api/chat').send({ message: 'Hello' })).status).toBe(200)
})
