import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render } from '@testing-library/react'
import type { Session } from '@supabase/supabase-js'
import { expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthContext'

const auth = vi.hoisted(() => ({
  emit: undefined as unknown as (event: string, session: unknown) => void,
}))
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (callback: typeof auth.emit) => {
        auth.emit = callback
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
      getSession: () => new Promise(() => {}),
    },
  },
}))

const session = (id: string) => ({ user: { id } }) as Session

it('forgets the previous learner data when the account changes', () => {
  const queryClient = new QueryClient()
  render(
    <QueryClientProvider client={queryClient}><AuthProvider /></QueryClientProvider>,
  )
  act(() => auth.emit('SIGNED_IN', session('ana')))
  queryClient.setQueryData(['chat', 'conversations'], ['private chat'])

  act(() => auth.emit('TOKEN_REFRESHED', session('ana')))
  expect(queryClient.getQueryData(['chat', 'conversations'])).toEqual(['private chat'])

  act(() => auth.emit('SIGNED_OUT', null))
  act(() => auth.emit('SIGNED_IN', session('luis')))
  expect(queryClient.getQueryData(['chat', 'conversations'])).toBeUndefined()
})
