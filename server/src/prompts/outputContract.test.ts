import { expect, it } from 'vitest'
import type { LearnerContext } from '../services/learnerContext.js'

process.env.SUPABASE_URL = 'https://example.supabase.co'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'

const { interviewSystemPrompt } = await import('./interview.js')
const { speakingSystemPrompt } = await import('./speaking.js')
const { writingSystemPrompt } = await import('./writing.js')

const context: LearnerContext = {
  currentLevel: 'B1',
  targetLevel: 'B2',
  dailyGoalMinutes: 30,
  goals: ['interviews'],
  examTarget: 'none',
  focusSkills: ['speaking', 'listening', 'writing', 'vocab_grammar'],
  softwareArea: 'backend',
  interests: [],
  correctionStyle: 'major_errors',
  explanationLanguage: 'english_only',
  tone: 'friendly',
  replyLength: 'medium',
  accent: 'us',
  saveTranscripts: true,
}

// Strict schemas reject the whole evaluation when a field is missing, so the
// prompt has to name every field the server validates.
it('asks for every field the interview schema requires', () => {
  const prompt = interviewSystemPrompt(context)
  for (const field of ['index', 'category', 'original', 'corrected', 'explanation']) {
    expect(prompt).toMatch(new RegExp(`\\b${field}\\b`))
  }
  expect(prompt).toContain('starting at 0')
})

it('asks for half-band scores, the only ones the score schema accepts', () => {
  expect(speakingSystemPrompt(context)).toContain('0.5 increments')
  expect(writingSystemPrompt(context, 'toefl')).toContain('0.5 increments')
})
