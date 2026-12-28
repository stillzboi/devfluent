import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import WritingMock from './WritingMock'

vi.mock('../hooks/useWriting', () => ({
  useGradeWriting: () => ({
    data: undefined,
    error: null,
    isError: false,
    isPending: false,
    mutate: () => undefined,
    variables: undefined,
  }),
}))

const auth = vi.hoisted(() => ({ userId: 'ana' }))
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: { id: auth.userId } }) }))

beforeEach(() => {
  window.localStorage.clear()
  auth.userId = 'ana'
})

function renderWritingMock() {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <WritingMock />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('WritingMock', () => {
  it('counts words and disables Submit below the minimum', async () => {
    const user = userEvent.setup()
    renderWritingMock()

    const response = screen.getByRole('textbox', { name: 'Your Response' })
    const submit = screen.getByRole('button', { name: 'Submit for AI Grading' })

    expect(screen.getByText('0 / 100 words')).toBeInTheDocument()
    expect(submit).toBeDisabled()

    await user.type(response, 'one two three')

    expect(screen.getByText('3 / 100 words')).toBeInTheDocument()
    expect(submit).toBeDisabled()
  })

  it('restores the draft only for the account that wrote it', async () => {
    const user = userEvent.setup()
    const editor = () => screen.getByRole('textbox', { name: 'Your Response' })
    const first = renderWritingMock()
    await user.type(editor(), 'private draft')
    await waitFor(() => expect(screen.getByText('Auto-saved locally')).toBeInTheDocument())
    first.unmount()

    auth.userId = 'luis'
    const second = renderWritingMock()
    expect(editor()).toHaveValue('')
    second.unmount()

    auth.userId = 'ana'
    renderWritingMock()
    expect(editor()).toHaveValue('private draft')
  })
})
