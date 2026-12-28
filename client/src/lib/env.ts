const requiredEnv = {
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
}

export function getMissingEnv(env: Record<string, string | undefined> = requiredEnv): string[] {
  return Object.keys(env).filter((name) => !env[name]?.trim())
}
