import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import Vocabulary from './Vocabulary'
import { getDueCards, getVocabStats, reviewVocabCard, type VocabCard } from '../services/vocab'

vi.mock('../services/vocab', () => ({
  getDueCards: vi.fn(),
  getVocabStats: vi.fn(),
  reviewVocabCard: vi.fn(),
  createVocabCard: vi.fn(),
  generateVocabCards: vi.fn(),
}))
vi.mock('../services/preferences', () => ({ getPreferences: vi.fn(() => new Promise(() => {})) }))

function card(id: string): VocabCard {
  return {
    id, term: `term-${id}`, definition: `definition-${id}`, example: null, deck: null,
    ease_factor: 2.5, interval_days: 0, repetitions: 0, due_at: '', created_at: '',
  }
}

it('keeps the next answer hidden while the statistics are still loading', async () => {
  const stats = { dueToday: 2, total: 2, mastered: 0, retentionPercent: 0, reviewCount: 0 }
  vi.mocked(getDueCards).mockResolvedValueOnce([card('1'), card('2')]).mockResolvedValue([card('2')])
  // The second statistics request never finishes, like a slow connection.
  vi.mocked(getVocabStats).mockResolvedValueOnce(stats).mockReturnValue(new Promise(() => {}))
  vi.mocked(reviewVocabCard).mockResolvedValue(card('1'))
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}><Vocabulary /></QueryClientProvider>,
  )

  await user.click(await screen.findByRole('button', { name: 'Show Answer' }))
  expect(screen.getByText('definition-1')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Good' }))

  expect(await screen.findByRole('heading', { name: 'term-2' })).toBeInTheDocument()
  expect(screen.queryByText('definition-2')).not.toBeInTheDocument()
})
