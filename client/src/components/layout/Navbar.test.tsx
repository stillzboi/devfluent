import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Navbar from './Navbar'

vi.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ signOut: vi.fn() }) }))
vi.mock('../../hooks/useProgressSummary', () => ({
  useProgressSummary: () => ({ data: undefined, isError: false, isLoading: false }),
}))

describe('Navbar user menu', () => {
  it('closes with Escape and with a click outside', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Navbar /><p>Page</p></MemoryRouter>)
    const button = screen.getByRole('button', { name: 'Account' })

    await user.click(button)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(button).toHaveFocus()

    await user.click(button)
    await user.click(screen.getByText('Page'))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
