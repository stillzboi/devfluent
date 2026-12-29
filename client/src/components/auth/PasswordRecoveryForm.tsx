import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../services/auth'
import AuthLayout from '../layout/AuthLayout'
import { Button, Card, Input } from '../ui'

export function PasswordRecoveryForm() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [formError, setFormError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setFormError('')
    if (password.length < 8) {
      flushSync(() => setPasswordError('Password must be at least 8 characters.'))
      document.getElementById('new-password')?.focus()
      return
    }

    setIsLoading(true)
    try {
      await authService.updatePassword(password)
      navigate('/path', { replace: true })
    } catch (updateError) {
      setFormError(
        updateError instanceof Error
          ? updateError.message
          : 'Unable to update your password. Request a new reset link.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout>
      <Card className="flex flex-col gap-gutter-lg" padding="lg">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">Choose a new password</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Enter a new password for your account.
          </p>
        </div>
        <form className="flex flex-col gap-gutter-md" noValidate onSubmit={submit}>
          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-md text-light-on-surface" htmlFor="new-password">
              New password
            </label>
            <Input
              autoComplete="new-password"
              disabled={isLoading}
              error={passwordError}
              id="new-password"
              minLength={8}
              onChange={(event) => {
                setPassword(event.currentTarget.value)
                setPasswordError('')
              }}
              required
              type="password"
              value={password}
            />
          </div>
          <Button isLoading={isLoading} disabled={isLoading} type="submit">
            {isLoading ? 'Please wait…' : 'Update password'}
          </Button>
        </form>
        {formError && <p className="font-body text-body-sm text-light-error" role="alert">{formError}</p>}
      </Card>
    </AuthLayout>
  )
}
