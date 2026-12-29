import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Button } from '../ui'
import { LoadingScreen } from './LoadingScreen'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('mentions the sleeping server only when loading takes long', () => {
  render(<LoadingScreen detail="Getting your study plan." title="Opening your workspace" />)
  const status = screen.getByRole('status')
  expect(status).toHaveTextContent('Opening your workspace')
  expect(status).toHaveTextContent('Getting your study plan.')

  act(() => vi.advanceTimersByTime(5000))
  expect(status).toHaveTextContent('The server may be waking up')
})

it('marks a loading button as busy and keeps its label', () => {
  render(<Button isLoading>Saving…</Button>)
  expect(screen.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true')
})
