import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import Interview from './Interview'
import { interviewQuestions } from '../content/interviewQuestions'

vi.mock('../lib/supabase', () => ({ supabase: {} }))
vi.mock('../services/preferences', () => ({ getPreferences: vi.fn(() => new Promise(() => {})) }))
vi.mock('../services/interview', () => ({ evaluateInterview: vi.fn() }))

it('numbers the questions from 1 to 5 in order', async () => {
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter><Interview /></MemoryRouter>
    </QueryClientProvider>,
  )

  for (const [index, { prompt }] of interviewQuestions.behavioral.entries()) {
    expect(screen.getByText(`${index + 1} of 5`)).toBeInTheDocument()
    expect(screen.getByText(`“${prompt}”`)).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '2500')
    await user.click(screen.getByRole('button', { name: /Next Question|Finish Interview/ }))
  }
  expect(screen.getByText(new RegExp(`^Q1\\. ${interviewQuestions.behavioral[0].prompt.slice(0, 20)}`)))
    .toBeInTheDocument()
})
