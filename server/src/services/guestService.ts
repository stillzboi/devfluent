import { supabaseAdmin } from '../config/supabase.js'
import { completeOnboarding, getOnboardingStatus } from './onboardingService.js'

const guestProfile: Parameters<typeof completeOnboarding>[1] = {
  currentLevel: 'B1',
  targetLevel: 'B2',
  dailyGoalMinutes: 30,
  preferences: {
    goals: ['remote_job', 'interviews'],
    examTarget: 'none',
    examTargetScore: null,
    examDate: null,
    levelSource: 'self',
    focusSkills: ['speaking', 'vocab_grammar', 'writing', 'listening'],
    softwareArea: 'fullstack',
    interests: ['code reviews', 'incidents'],
    aboutMe: null,
    studyDays: [1, 2, 3, 4, 5],
    correctionStyle: 'every_error',
    explanationLanguage: 'english_only',
    tone: 'friendly',
    replyLength: 'medium',
    accent: 'us',
    saveTranscripts: true,
  },
}

const sampleCards = [
  {
    term: 'roll back',
    definition: 'To return a system to its previous version.',
    example: 'We had to roll back the release after the error rate went up.',
    deck: 'Incidents',
    ease_factor: 2.5,
    interval_days: 6,
    repetitions: 2,
  },
  {
    term: 'trade-off',
    definition: 'Giving up one advantage to gain another.',
    example: 'Caching is a trade-off between speed and freshness.',
    deck: 'Code reviews',
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
  },
  {
    term: 'bottleneck',
    definition: 'The slowest part, which limits everything else.',
    example: 'The database is the bottleneck, not the API.',
    deck: 'Code reviews',
    ease_factor: 2.36,
    interval_days: 14,
    repetitions: 3,
  },
  {
    term: 'to be blocked by',
    definition: 'Unable to continue until something else is done.',
    example: 'I am blocked by the missing API credentials.',
    deck: 'Standups',
    ease_factor: 2.5,
    interval_days: 1,
    repetitions: 1,
  },
]

const samplePatterns = [
  {
    category: 'tense',
    example: 'Yesterday I have deployed the fix.',
    correction: 'Yesterday I deployed the fix.',
  },
  {
    category: 'preposition',
    example: 'The build depends of the database.',
    correction: 'The build depends on the database.',
  },
  {
    category: 'article',
    example: 'I opened ticket for it.',
    correction: 'I opened a ticket for it.',
  },
]

const uniqueViolation = '23505'

function throwOnError(error: { message: string } | null, operation: string): void {
  if (!error) return
  console.error('[database] guest workspace query failed', { operation })
  throw new Error('Unable to prepare the guest workspace.')
}

/** Gives a new guest a finished profile and sample data, so no page starts empty. */
export async function prepareGuestWorkspace(userId: string) {
  const status = await getOnboardingStatus(userId)
  if (status.completed) return status

  const { error: cardsError } = await supabaseAdmin
    .from('vocab_cards')
    .insert(sampleCards.map((card) => ({ ...card, user_id: userId })))

  // A repeated request finds the cards already there. The insert is all or nothing.
  if (cardsError?.code !== uniqueViolation) {
    throwOnError(cardsError, 'add sample cards')
    const { error: patternsError } = await supabaseAdmin.rpc('record_error_patterns', {
      p_user_id: userId,
      p_patterns: samplePatterns,
    })
    throwOnError(patternsError, 'add sample error patterns')
  }

  // Last, so a failure above is retried on the next visit.
  return completeOnboarding(userId, guestProfile)
}
