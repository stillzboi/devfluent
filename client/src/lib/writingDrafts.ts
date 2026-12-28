import type { WritingMode } from '../types/writing'

const modes: WritingMode[] = ['toefl', 'ielts']

export function getWritingDraftKey(userId: string, mode: WritingMode) {
  return `devfluent:writing:${userId}:${mode}`
}

export function clearWritingDrafts(userId: string) {
  try {
    for (const mode of modes) {
      window.localStorage.removeItem(getWritingDraftKey(userId, mode))
      // Older versions saved drafts without the user, so anyone on this browser could read them.
      window.localStorage.removeItem(`devfluent:writing:${mode}`)
    }
  } catch {
    // Storage can be blocked. Signing out must still work.
  }
}
