import type { KeyboardEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { AuthForm } from '../components/auth/AuthForm'
import { SocialButtons } from '../components/auth/SocialButtons'
import AuthLayout from '../components/layout/AuthLayout'
import { useAuthForm } from '../hooks/useAuthForm'
import { Button, Card } from '../components/ui'
import { PasswordRecoveryForm } from '../components/auth/PasswordRecoveryForm'
import { useAuth } from '../hooks/useAuth'

// GitHub y Google se muestran solo cuando están configurados en Supabase.
const oauthEnabled = import.meta.env.VITE_ENABLE_OAUTH === 'true'
// Requiere activar "Anonymous sign-ins" en Supabase.
const guestEnabled = import.meta.env.VITE_ENABLE_GUEST === 'true'

export default function Auth() {
  const { isPasswordRecovery, user } = useAuth()
  const auth = useAuthForm()

  if (isPasswordRecovery) return <PasswordRecoveryForm />
  // Guests can still open this page to move to a real account.
  if (user && !user.is_anonymous) return <Navigate replace to="/path" />

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const tabs = Array.from(
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    )
    const currentIndex = tabs.indexOf(event.currentTarget)
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      nextIndex = (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      tabs[nextIndex].focus()
      tabs[nextIndex].click()
    }
  }

  return (
    <AuthLayout>
      <Card
        aria-label="Authentication"
        className="flex flex-col gap-gutter-lg"
        padding="lg"
        role="region"
      >
        <h1 className="sr-only">Sign in or create your DevFluent account</h1>
        <div
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1 rounded-md border border-light-outline-variant bg-light-surface-container p-1"
          role="tablist"
        >
          <button
            aria-controls="auth-form"
            aria-selected={auth.mode === 'signin'}
            className={`rounded-sm py-2 pointer-coarse:min-h-11 font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              auth.mode === 'signin'
                ? 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
            disabled={auth.isLoading}
            id="auth-tab-signin"
            onClick={() => auth.changeMode('signin')}
            onKeyDown={handleTabKeyDown}
            role="tab"
            tabIndex={auth.mode === 'signin' ? 0 : -1}
            type="button"
          >
            Sign In
          </button>
          <button
            aria-controls="auth-form"
            aria-selected={auth.mode === 'register'}
            className={`rounded-sm py-2 pointer-coarse:min-h-11 font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              auth.mode === 'register'
                ? 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
            disabled={auth.isLoading}
            id="auth-tab-register"
            onClick={() => auth.changeMode('register')}
            onKeyDown={handleTabKeyDown}
            role="tab"
            tabIndex={auth.mode === 'register' ? 0 : -1}
            type="button"
          >
            Create Account
          </button>
        </div>

        {oauthEnabled && (
          <>
            <SocialButtons
              disabled={auth.isLoading}
              onSelectProvider={auth.signInWithOAuth}
            />

            <div className="flex items-center gap-gutter-sm" role="separator">
              <span aria-hidden="true" className="flex-1 border-t border-light-outline-variant" />
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                or with email
              </span>
              <span aria-hidden="true" className="flex-1 border-t border-light-outline-variant" />
            </div>
          </>
        )}

        <AuthForm
          fieldErrors={auth.fieldErrors}
          isLoading={auth.isLoading}
          isSubmitting={auth.isLoading && !auth.isGuestLoading}
          mode={auth.mode}
          onFieldChange={auth.updateField}
          onForgotPassword={auth.resetPassword}
          onSubmit={auth.submit}
          onTogglePassword={auth.togglePasswordVisibility}
          showPassword={auth.showPassword}
          values={auth.values}
        />

        {auth.formError && (
          <p
            aria-live="assertive"
            className="rounded-default border border-light-error bg-light-error-container px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-error-container"
            role="alert"
          >
            {auth.formError}
          </p>
        )}
        {auth.statusMessage && (
          <p
            aria-live="polite"
            className="rounded-default border border-success bg-success-container px-gutter-md py-gutter-sm font-body text-body-sm text-on-success-container"
            role="status"
          >
            {auth.statusMessage}
          </p>
        )}

        {user?.is_anonymous ? (
          <Link
            className="self-center rounded-sm font-label text-label-md text-light-primary underline underline-offset-4 pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            to="/path"
          >
            Back to the guest workspace
          </Link>
        ) : guestEnabled && (
          <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-lg">
            <Button
              className="w-full py-3"
              disabled={auth.isLoading}
              isLoading={auth.isGuestLoading}
              onClick={() => void auth.signInAsGuest()}
              variant="secondary"
            >
              {auth.isGuestLoading ? 'Opening your workspace…' : 'Explore as a guest'}
            </Button>
            <p className="text-center font-body text-body-sm text-light-on-surface-variant">
              No email needed. Opens a private workspace with sample data.
            </p>
          </div>
        )}
      </Card>
    </AuthLayout>
  )
}
