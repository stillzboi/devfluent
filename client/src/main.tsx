import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { StartupError } from './components/layout/StartupError'
import { reloadOnStaleChunk } from './lib/chunkReload'
import { getMissingEnv } from './lib/env'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element was not found.')
}

const root = createRoot(rootElement)

function render(content: ReactNode) {
  root.render(<StrictMode>{content}</StrictMode>)
}

reloadOnStaleChunk()

const missingEnv = getMissingEnv()

if (missingEnv.length > 0) {
  render(
    <StartupError
      details={missingEnv}
      message="Set these environment variables and restart or redeploy the app."
      title="DevFluent is not configured"
    />,
  )
} else {
  // Loaded on demand because the Supabase client throws when it is not configured.
  import('./AppRoot')
    .then(({ default: AppRoot }) => render(<AppRoot />))
    .catch(() => {
      render(
        <StartupError
          message="Check your connection and refresh the page to try again."
          title="DevFluent could not start"
        />,
      )
    })
}
