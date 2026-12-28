import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

const requiredEnv = ['VITE_API_URL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']

function assertBuildEnv(mode: string) {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  const missing = requiredEnv.filter((name) => !env[name]?.trim())
  if (missing.length > 0) {
    throw new Error(`Missing environment variables for the client build: ${missing.join(', ')}`)
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build') assertBuildEnv(mode)

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
    },
  }
})
