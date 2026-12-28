const storageKey = 'devfluent:chunk-reload-at'
const retryWindowMs = 60_000

// After a new deploy, an open tab can request page chunks that no longer exist.
// Reload once to pick up the new version, without looping if the failure persists.
export function reloadOnStaleChunk(reload: () => void = () => window.location.reload()) {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const lastReload = Number(window.sessionStorage.getItem(storageKey) ?? 0)
      if (Date.now() - lastReload < retryWindowMs) return
      window.sessionStorage.setItem(storageKey, String(Date.now()))
    } catch {
      return
    }
    event.preventDefault()
    reload()
  })
}
