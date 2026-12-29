import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import { it } from 'vitest'
import { aiRateLimit, suggestionsRateLimit } from './aiRateLimit.js'

it('does not count suggestion reads as AI requests', async () => {
  const app = express()
  app.get('/suggestions', suggestionsRateLimit, (_request, response) => response.json({}))
  app.get('/chat', aiRateLimit, (_request, response) => response.json({}))

  for (let count = 0; count < 25; count += 1) {
    assert.equal((await request(app).get('/suggestions')).status, 200)
  }
  assert.equal((await request(app).get('/chat')).status, 200)
})

function guestApp() {
  const app = express()
  app.get('/chat/:id', (incoming, _response, next) => {
    Object.assign(incoming, { user: { id: incoming.params.id, is_anonymous: true } })
    next()
  }, aiRateLimit, (_request, response) => response.json({}))
  return app
}

it('limits each guest, and all guests together, without affecting accounts', async () => {
  const guests = guestApp()

  for (let guest = 0; guest < 6; guest += 1) {
    for (let count = 0; count < 10; count += 1) {
      assert.equal((await request(guests).get(`/chat/guest-${guest}`)).status, 200)
    }
    const overOwnLimit = await request(guests).get(`/chat/guest-${guest}`)
    assert.equal(overOwnLimit.status, 429)
    assert.equal(overOwnLimit.body.code, 'GUEST_AI_RATE_LIMITED')
  }

  const newGuest = await request(guests).get('/chat/one-more-guest')
  assert.equal(newGuest.status, 429)
  assert.equal(newGuest.body.code, 'GUEST_AI_DAILY_LIMIT')

  const accounts = express()
  accounts.get('/chat', (incoming, _response, next) => {
    Object.assign(incoming, { user: { id: 'account', is_anonymous: false } })
    next()
  }, aiRateLimit, (_request, response) => response.json({}))
  assert.equal((await request(accounts).get('/chat')).status, 200)
})
