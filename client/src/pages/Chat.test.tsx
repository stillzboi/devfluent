import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Chat from './Chat'
import { getConversationMessages, getConversations, sendTutorMessage } from '../services/chat'

vi.mock('../lib/supabase', () => ({ supabase: {} }))
vi.mock('../services/chat', () => ({
  getConversations: vi.fn(),
  getConversationMessages: vi.fn(),
  sendTutorMessage: vi.fn(),
}))

const correction = {
  original: 'I has', corrected: 'I have', explanation: 'Agreement', category: 'grammar',
}

function renderChat() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><Chat /></MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Chat', () => {
  beforeEach(() => {
    vi.mocked(getConversations).mockResolvedValue([])
    vi.mocked(sendTutorMessage).mockResolvedValue({
      conversationId: 'c1', reply: 'Nice to meet you!', corrections: [correction], newVocabulary: [],
    })
  })

  it('shows the tutor reply when transcripts are not saved', async () => {
    vi.mocked(getConversationMessages).mockResolvedValue([])
    const user = userEvent.setup()
    renderChat()

    await user.type(screen.getByRole('textbox', { name: 'Reply in English' }), 'I has a job')
    await user.click(screen.getByRole('button', { name: /Send/ }))

    expect(await screen.findByText('Nice to meet you!')).toBeInTheDocument()
    expect(screen.getByText('I has a job')).toBeInTheDocument()
    expect(screen.getByText('1 items')).toBeInTheDocument()
  })

  it('does not repeat messages that the server saved', async () => {
    const created_at = '2026-12-28T20:00:00Z'
    vi.mocked(getConversationMessages).mockResolvedValue([
      { id: 'm1', role: 'user', content: 'I has a job', corrections: [], created_at },
      { id: 'm2', role: 'assistant', content: 'Nice to meet you!', corrections: [correction], created_at },
    ])
    const user = userEvent.setup()
    renderChat()

    await user.type(screen.getByRole('textbox', { name: 'Reply in English' }), 'I has a job')
    await user.click(screen.getByRole('button', { name: /Send/ }))

    await waitFor(() => expect(screen.getAllByText('Nice to meet you!')).toHaveLength(1))
    expect(screen.getAllByText('I has a job')).toHaveLength(1)
  })

  it('does not let the learner write more than the server accepts', () => {
    renderChat()
    expect(screen.getByRole('textbox', { name: 'Reply in English' })).toHaveAttribute('maxlength', '2000')
  })
})
