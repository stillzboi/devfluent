import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthContext'
import { useAuth } from '../hooks/useAuth'

const client = vi.hoisted(() => ({
  openedFromRecoveryLink: false,
  signOut: vi.fn(),
  emit: (() => {}) as (event: AuthChangeEvent, session: Session | null) => void,
}))

vi.mock('../lib/supabase', () => ({
  get openedFromRecoveryLink() {
    return client.openedFromRecoveryLink
  },
  supabase: {
    auth: {
      onAuthStateChange: (callback: typeof client.emit) => {
        client.emit = callback
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      },
      signOut: client.signOut,
      getSession: () => new Promise(() => {}),
    },
  },
}))

function RecoveryState() {
  return <p>{useAuth().isPasswordRecovery ? 'recovery' : 'normal'}</p>
}

function SignOutButton() {
  const { signOut } = useAuth()
  return <button onClick={() => void signOut()} type="button">Sign out</button>
}

let queryClient: QueryClient

function renderProvider(children?: ReactNode) {
  queryClient = new QueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>,
  )
}

const session = { user: { id: 'test-user' } } as Session

describe('AuthProvider password recovery', () => {
  beforeEach(() => {
    client.openedFromRecoveryLink = false
  })

  it.each([
    [true, session, 'recovery'],
    [true, null, 'normal'],
    [false, session, 'normal'],
  ])('recovery link %s reports %s as %s', (openedFromLink, initialSession, expected) => {
    client.openedFromRecoveryLink = openedFromLink
    renderProvider(<RecoveryState />)
    act(() => client.emit('INITIAL_SESSION', initialSession))
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('leaves recovery once the password is updated', () => {
    client.openedFromRecoveryLink = true
    renderProvider(<RecoveryState />)
    act(() => client.emit('INITIAL_SESSION', session))
    act(() => client.emit('USER_UPDATED', session))
    expect(screen.getByText('normal')).toBeInTheDocument()
  })
})

describe('AuthProvider sign out', () => {
  it('ends only this session and removes the drafts and cached data of the user', async () => {
    client.signOut.mockResolvedValue({ error: null })
    localStorage.setItem('devfluent:writing:test-user:toefl', 'private')
    localStorage.setItem('devfluent:writing:toefl', 'legacy')
    localStorage.setItem('devfluent:writing:other-user:toefl', 'keep')
    renderProvider(<SignOutButton />)
    act(() => client.emit('INITIAL_SESSION', session))
    queryClient.setQueryData(['preferences'], 'cached')

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    act(() => client.emit('SIGNED_OUT', null))

    expect(client.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(localStorage.getItem('devfluent:writing:test-user:toefl')).toBeNull()
    expect(localStorage.getItem('devfluent:writing:toefl')).toBeNull()
    expect(localStorage.getItem('devfluent:writing:other-user:toefl')).toBe('keep')
    expect(queryClient.getQueryData(['preferences'])).toBeUndefined()
  })
})

describe('AuthProvider cached data', () => {
  it('forgets the previous learner data only when the account changes', () => {
    renderProvider()
    act(() => client.emit('SIGNED_IN', session))
    queryClient.setQueryData(['chat', 'conversations'], ['private chat'])

    act(() => client.emit('TOKEN_REFRESHED', session))
    expect(queryClient.getQueryData(['chat', 'conversations'])).toEqual(['private chat'])

    act(() => client.emit('SIGNED_IN', { user: { id: 'other-user' } } as Session))
    expect(queryClient.getQueryData(['chat', 'conversations'])).toBeUndefined()
  })
})
