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
