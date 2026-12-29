import { beforeEach, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  insert: vi.fn(),
  rpc: vi.fn(),
  status: vi.fn(),
  complete: vi.fn(async () => ({ completed: true })),
}))

vi.mock('../config/supabase.js', () => ({
  supabaseAdmin: { from: () => ({ insert: mocks.insert }), rpc: mocks.rpc },
}))
vi.mock('./onboardingService.js', () => ({
  getOnboardingStatus: mocks.status,
  completeOnboarding: mocks.complete,
}))

const { prepareGuestWorkspace } = await import('./guestService.js')

beforeEach(() => {
  vi.clearAllMocks()
  mocks.status.mockResolvedValue({ completed: false })
  mocks.insert.mockResolvedValue({ error: null })
  mocks.rpc.mockResolvedValue({ error: null })
})

it('adds sample data owned by the guest, then completes the profile', async () => {
  expect(await prepareGuestWorkspace('guest')).toEqual({ completed: true })
  const cards = mocks.insert.mock.calls[0][0] as Array<{ user_id: string }>
  expect(cards.length).toBeGreaterThan(0)
  expect(cards.every((card) => card.user_id === 'guest')).toBe(true)
  expect(mocks.rpc).toHaveBeenCalledWith(
    'record_error_patterns',
    expect.objectContaining({ p_user_id: 'guest' }),
  )
  expect(mocks.complete).toHaveBeenCalledOnce()
})

it('changes nothing when the workspace is ready', async () => {
  mocks.status.mockResolvedValue({ completed: true })
  await prepareGuestWorkspace('guest')
  expect(mocks.insert).not.toHaveBeenCalled()
  expect(mocks.complete).not.toHaveBeenCalled()
})

it('finishes a repeated request without counting the sample errors twice', async () => {
  mocks.insert.mockResolvedValue({ error: { code: '23505', message: 'duplicate' } })
  expect(await prepareGuestWorkspace('guest')).toEqual({ completed: true })
  expect(mocks.rpc).not.toHaveBeenCalled()
})

it('leaves the profile unfinished when sample data fails, so it can be retried', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  mocks.insert.mockResolvedValue({ error: { code: '500', message: 'down' } })
  await expect(prepareGuestWorkspace('guest')).rejects.toThrow('guest workspace')
  expect(mocks.complete).not.toHaveBeenCalled()
})
