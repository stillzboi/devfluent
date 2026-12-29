import type { RequestHandler } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

const fifteenMinutes = 15 * 60 * 1000
const oneDay = 24 * 60 * 60 * 1000

interface LimitOptions {
  windowMs?: number
  sharedKey?: string
}

function createRateLimit(
  limit: number,
  error: string,
  code: string,
  { windowMs = fifteenMinutes, sharedKey }: LimitOptions = {},
) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (request) =>
      sharedKey ?? request.user?.id ?? ipKeyGenerator(request.ip ?? '127.0.0.1'),
    handler: (_request, response) => {
      response.status(429).json({ error, code })
    },
  })
}

const accountLimit = createRateLimit(
  20,
  'AI request limit reached. Please try again later.',
  'AI_RATE_LIMITED',
)

const guestLimit = createRateLimit(
  10,
  'Guest AI limit reached. Try again in 15 minutes or create a free account.',
  'GUEST_AI_RATE_LIMITED',
)

// Anyone can open many guest sessions, so all of them also share one daily allowance.
const allGuestsLimit = createRateLimit(
  60,
  'The guest demo has used its AI requests for today. Create a free account to keep going.',
  'GUEST_AI_DAILY_LIMIT',
  { windowMs: oneDay, sharedKey: 'all-guests' },
)

export const aiRateLimit: RequestHandler = (request, response, next) => {
  if (!request.user?.is_anonymous) {
    void accountLimit(request, response, next)
    return
  }
  void guestLimit(request, response, (error?: unknown) => {
    if (error) {
      next(error)
      return
    }
    void allGuestsLimit(request, response, next)
  })
}

// Pages load suggestions on every visit, so they must not use up the AI requests.
export const suggestionsRateLimit = createRateLimit(
  100,
  'Too many suggestion requests. Please try again later.',
  'SUGGESTIONS_RATE_LIMITED',
)
