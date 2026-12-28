import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import Progress from './Progress'

const summary = vi.hoisted(() => ({
  currentLevel: 'B1', levelProgress: 0, dailyStreak: 1, dailyGoalMinutes: 30, todayMinutes: 0,
  todayRemainingMinutes: 30, recentEstimatedScore: null, recentEvaluationsCount: 0, errorPatterns: [],
}))
vi.mock('../components/profileSuggestions/SuggestionsForYouCard', () => ({ SuggestionsForYouCard: () => null }))
vi.mock('../hooks/useProgressSummary', () => ({
  useProgressSummary: () => ({ data: summary, isLoading: false, isError: false }),
  useLogActivity: () => ({ mutate: vi.fn(), isPending: false, isError: false }),
}))

it.each([[0, '0 days'], [1, '1 day'], [2, '2 days']])('writes a streak of %i as "%s"', (streak, text) => {
  summary.dailyStreak = streak
  render(<MemoryRouter><Progress /></MemoryRouter>)
  expect(screen.getByText(text)).toBeInTheDocument()
})
