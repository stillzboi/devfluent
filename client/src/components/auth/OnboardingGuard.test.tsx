import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OnboardingGuard } from './OnboardingGuard'
import { getOnboardingStatus, startGuestWorkspace } from '../../services/onboarding'

const auth = vi.hoisted(() => ({ user: { id: 'test-user', is_anonymous: false } }))

vi.mock('../../services/onboarding', () => ({
  startGuestWorkspace: vi.fn(),
  getOnboardingStatus: vi.fn(),
  completeOnboarding: vi.fn(),
  getPlacementQuestions: vi.fn(),
  submitPlacementAnswers: vi.fn(),
}))
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }))

const mockedGetOnboardingStatus = vi.mocked(getOnboardingStatus)

function renderGuard(initialPath: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<OnboardingGuard />}>
            <Route path="/onboarding" element={<p>Onboarding page</p>} />
            <Route path="/path" element={<p>Study path</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('OnboardingGuard', () => {
  beforeEach(() => {
    mockedGetOnboardingStatus.mockReset()
    auth.user.is_anonymous = false
  })

  it('prepares a guest workspace instead of asking the setup questions', async () => {
    auth.user.is_anonymous = true
    vi.mocked(startGuestWorkspace).mockResolvedValue({ completed: true })

    renderGuard('/path')

    expect(screen.getByRole('status')).toHaveTextContent('Preparing your guest workspace')
    expect(await screen.findByText('Study path')).toBeInTheDocument()
    expect(mockedGetOnboardingStatus).not.toHaveBeenCalled()
  })

  it('redirects an incomplete account to onboarding', async () => {
    mockedGetOnboardingStatus.mockResolvedValue({ completed: false })

    renderGuard('/path')

    expect(await screen.findByText('Onboarding page')).toBeInTheDocument()
  })

  it('redirects completed accounts away from onboarding to the study path', async () => {
    mockedGetOnboardingStatus.mockResolvedValue({ completed: true })

    renderGuard('/onboarding')

    expect(await screen.findByText('Study path')).toBeInTheDocument()
  })
})
