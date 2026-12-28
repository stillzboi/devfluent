import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Auth from './Auth'

const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  isPasswordRecovery: false,
}))

vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }))
vi.mock('../services/auth', () => ({
  authService: { signIn: vi.fn(), signUp: vi.fn(), resetPassword: vi.fn(), updatePassword: vi.fn() },
}))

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

describe('Auth', () => {
  beforeEach(() => {
    auth.user = null
    auth.isPasswordRecovery = false
  })

  it('redirects signed-in users to the study path', () => {
    auth.user = { id: 'test-user' }
    renderLogin()
    expect(screen.getByText('Study path')).toBeInTheDocument()
  })

  it('keeps the recovery form for a signed-in recovery session', () => {
    auth.user = { id: 'test-user' }
    auth.isPasswordRecovery = true
    renderLogin()
    expect(screen.getByRole('heading', { name: 'Choose a new password' })).toBeInTheDocument()
  })

  it('focuses the first invalid field, described by its error', async () => {
    const user = renderLogin()
    await user.click(screen.getByRole('button', { name: 'Sign in to Workspace' }))
    const email = screen.getByLabelText('Email address')
    expect(email).toHaveFocus()
    expect(email).toHaveAccessibleDescription('Enter a valid email address.')
    await user.type(email, 'a')
    expect(email).toHaveFocus()
  })

  it('hides the password again when switching modes', async () => {
    const user = renderLogin()
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('tab', { name: 'Create Account' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  })

  it('associates the recovery error with the password field', async () => {
    auth.isPasswordRecovery = true
    const user = renderLogin()
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    const password = screen.getByLabelText('New password')
    expect(password).toBeInvalid()
    expect(password).toHaveFocus()
    expect(password).toHaveAccessibleDescription('Password must be at least 8 characters.')
  })
})
