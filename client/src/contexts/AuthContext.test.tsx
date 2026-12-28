import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthContext'
import { useAuth } from '../hooks/useAuth'

const client = vi.hoisted(() => ({
  openedFromRecoveryLink: false,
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
      getSession: () => new Promise(() => {}),
    },
  },
}))

function RecoveryState() {
  return <p>{useAuth().isPasswordRecovery ? 'recovery' : 'normal'}</p>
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
    render(<AuthProvider><RecoveryState /></AuthProvider>)
    act(() => client.emit('INITIAL_SESSION', initialSession))
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('leaves recovery once the password is updated', () => {
    client.openedFromRecoveryLink = true
    render(<AuthProvider><RecoveryState /></AuthProvider>)
    act(() => client.emit('INITIAL_SESSION', session))
    act(() => client.emit('USER_UPDATED', session))
    expect(screen.getByText('normal')).toBeInTheDocument()
  })
})
