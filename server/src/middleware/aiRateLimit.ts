import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

function createUserRateLimit(limit: number, error: string, code: string) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (request) =>
      request.user?.id ?? ipKeyGenerator(request.ip ?? '127.0.0.1'),
    handler: (_request, response) => {
      response.status(429).json({ error, code })
    },
  })
}

export const aiRateLimit = createUserRateLimit(
  20,
  'AI request limit reached. Please try again later.',
  'AI_RATE_LIMITED',
)

// Pages load suggestions on every visit, so they must not use up the AI requests.
export const suggestionsRateLimit = createUserRateLimit(
  100,
  'Too many suggestion requests. Please try again later.',
  'SUGGESTIONS_RATE_LIMITED',
)
