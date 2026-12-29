import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  vi.stubEnv('VITE_ENABLE_GUEST', 'true')
  return {
    auth: { user: null as { id: string; is_anonymous?: boolean } | null, isPasswordRecovery: false },
    signInAsGuest: vi.fn(),
  }
})

vi.mock('../hooks/useAuth', () => ({ useAuth: () => mocks.auth }))
vi.mock('../services/auth', () => ({ authService: { signInAsGuest: mocks.signInAsGuest } }))

const { default: Auth } = await import('./Auth')

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="/path" element={<p>Study path</p>} />
      </Routes>
    </MemoryRouter>,
  )
  return userEvent.setup()
}

describe('Guest access', () => {
  beforeEach(() => {
    mocks.auth.user = null
    mocks.signInAsGuest.mockReset()
  })

  it('opens the study path without asking for an email', async () => {
    mocks.signInAsGuest.mockResolvedValue(undefined)
    const user = renderLogin()
    await user.click(screen.getByRole('button', { name: 'Explore as a guest' }))
    expect(await screen.findByText('Study path')).toBeInTheDocument()
  })

  it('offers an account when guest access fails', async () => {
    mocks.signInAsGuest.mockRejectedValue(new Error('Anonymous sign-ins are disabled'))
    const user = renderLogin()
    await user.click(screen.getByRole('button', { name: 'Explore as a guest' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('create a free account')
  })

  it('lets a guest reach the account form and go back, without a second guest session', () => {
    mocks.auth.user = { id: 'guest', is_anonymous: true }
    renderLogin()
    expect(screen.getByRole('tab', { name: 'Create Account' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the guest workspace' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Explore as a guest' })).not.toBeInTheDocument()
  })
})
