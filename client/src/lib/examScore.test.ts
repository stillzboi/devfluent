import { describe, expect, it } from 'vitest'
import { getExamScoreError } from './examScore'

describe('getExamScoreError', () => {
  it.each([
    ['ielts', 7.5, true],
    ['ielts', 7.3, false],
    ['ielts', 95, false],
    ['toefl', 120, true],
    ['toefl', 121, false],
    ['toefl', -1, false],
    ['toefl', null, true],
    ['none', 500, true],
  ] as const)('%s %s valid: %s', (target, score, isValid) => {
    expect(getExamScoreError(target, score) === undefined).toBe(isValid)
  })
})
