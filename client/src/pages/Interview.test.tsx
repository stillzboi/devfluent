import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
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

it('adds a new recording to the answer instead of erasing it', async () => {
  type Result = { isFinal: boolean; 0: { transcript: string } }
  class FakeRecognition {
    static last: FakeRecognition
    onresult: ((event: { resultIndex: number; results: Result[] }) => void) | null = null
    onend: (() => void) | null = null
    constructor() {
      FakeRecognition.last = this
    }
    start() {}
    stop() {
      this.onend?.()
    }
    abort() {}
    hear(transcript: string) {
      this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] })
    }
  }
  vi.stubGlobal('SpeechRecognition', FakeRecognition)
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter><Interview /></MemoryRouter>
    </QueryClientProvider>,
  )

  const answer = screen.getByRole('textbox')
  await user.type(answer, 'I led the project.')
  for (const sentence of ['I fixed the bug.', 'We saved money.']) {
    await user.click(screen.getByRole('button', { name: /Speak Answer/ }))
    act(() => FakeRecognition.last.hear(sentence))
    await user.click(screen.getByRole('button', { name: /Stop/ }))
  }
  expect(answer).toHaveValue('I led the project. I fixed the bug. We saved money.')
  vi.unstubAllGlobals()
})
