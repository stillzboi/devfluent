import type { OnboardingDraft } from '../types/onboarding'

export function getExamScoreError(
  examTarget: OnboardingDraft['examTarget'],
  score: number | null,
): string | undefined {
  if (score === null || examTarget === 'none') return undefined
  if (examTarget === 'ielts') {
    return score >= 0 && score <= 9 && Number.isInteger(score * 2)
      ? undefined
      : 'Enter an IELTS score from 0 to 9, in steps of 0.5.'
  }
  return score >= 0 && score <= 120 && Number.isInteger(score)
    ? undefined
    : 'Enter a TOEFL score from 0 to 120, without decimals.'
}
