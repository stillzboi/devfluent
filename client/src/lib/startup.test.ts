import { describe, expect, it, vi } from 'vitest'
import { reloadOnStaleChunk } from './chunkReload'
import { getMissingEnv } from './env'

describe('getMissingEnv', () => {
  it('lists undefined and blank variables', () => {
    expect(getMissingEnv({ A: 'value', B: undefined, C: ' ' })).toEqual(['B', 'C'])
  })
})

describe('reloadOnStaleChunk', () => {
  it('reloads only once when chunks keep failing', () => {
    window.sessionStorage.clear()
    const reload = vi.fn()
    reloadOnStaleChunk(reload)
    window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
    window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
