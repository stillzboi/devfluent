import { beforeEach, describe, expect, it, vi } from 'vitest'

const { rpcMock, generateJSONMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  generateJSONMock: vi.fn(),
}))

vi.mock('../config/supabase.js', () => ({ supabaseAdmin: { rpc: rpcMock } }))
vi.mock('./ai/aiClient.js', () => ({
  AIServiceError: class extends Error {},
  generateJSON: generateJSONMock,
}))
vi.mock('./learnerContext.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./learnerContext.js')>()),
  buildLearnerContext: async () => ({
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
    saveTranscripts: false,
  }),
}))

const { evaluateInterview } = await import('./interviewEvaluationService.js')
const { evaluateSpeaking } = await import('./speakingEvaluationService.js')
const { evaluateWriting } = await import('./writingEvaluationService.js')

const id = '00000000-0000-4000-8000-000000000721'
const disclaimer = 'Estimated score, not an official result.'

// Same shape that save_evaluation_atomically returns from the stored row.
function storedResult(_name: string, args: Record<string, unknown>) {
  const evaluation = args.p_evaluation as Record<string, Record<string, unknown>>
  const data = {
    speaking: () => {
      const scores = { ...evaluation.scores }
      delete scores.durationSeconds
      return { sessionId: id, ...scores, ...evaluation.feedback }
    },
    writing: () => ({
      submissionId: id,
      scores: evaluation.scores.criteria,
      estimatedBand: evaluation.scores.estimatedBand,
      wordCount: evaluation.word_count,
      ...evaluation.feedback,
    }),
    interview: () => ({ ...evaluation.evaluation, sessionId: id }),
  }[args.p_evaluation_type as 'speaking' | 'writing' | 'interview']()
  return Promise.resolve({ data: JSON.parse(JSON.stringify(data)), error: null })
}

describe('evaluations when transcripts are not saved', () => {
  beforeEach(() => {
    rpcMock.mockReset().mockImplementation(storedResult)
    generateJSONMock.mockReset()
  })

  it('still shows the interview feedback without storing it', async () => {
    generateJSONMock.mockResolvedValue({
      answers: [{
        index: 0,
        situationTaskMet: true,
        actionMet: true,
        resultMet: false,
        comments: ['Add a result.'],
        improvedResponse: 'I fixed it.',
        languageErrors: [],
      }],
      summary: 'Clear answer.',
      estimatedCEFR: 'B1',
      strengths: ['Structure'],
      suggestions: ['Quantify'],
      disclaimer,
    })

    const result = await evaluateInterview('user', id, {
      track: 'behavioral',
      answers: [{ question: 'Q1', transcript: 'my private answer' }],
    })

    expect(result).toMatchObject({ sessionId: id, summary: 'Clear answer.', suggestions: ['Quantify'] })
    expect(result.answers).toHaveLength(1)
    expect(JSON.stringify(rpcMock.mock.calls)).not.toContain('private answer')
    expect(JSON.stringify(rpcMock.mock.calls)).not.toContain('Clear answer.')
  })

  it('still shows the speaking suggestion', async () => {
    generateJSONMock.mockResolvedValue({
      fluency: 6, grammar: 6, vocabulary: 6, estimatedBand: 6, estimatedCEFR: 'B1',
      b2UpgradeSuggestion: 'Use linking words.', corrections: [], disclaimer,
    })
    const result = await evaluateSpeaking('user', id, {
      prompt: 'P', transcript: 'T', durationSeconds: 30,
    })
    expect(result.b2UpgradeSuggestion).toBe('Use linking words.')
  })

  it('still shows the writing suggestions and word count', async () => {
    generateJSONMock.mockResolvedValue({
      scores: { 'Task Response': 6, Coherence: 6, 'Lexical Resource': 6, Grammar: 6 },
      estimatedBand: 6, suggestions: ['a', 'b', 'c'], corrections: [], disclaimer,
    })
    const result = await evaluateWriting('user', id, {
      examMode: 'toefl', prompt: 'P', response: 'one two three',
    })
    expect(result).toMatchObject({ suggestions: ['a', 'b', 'c'], wordCount: 3 })
  })
})
