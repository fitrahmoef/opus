'use client'

import { useActionState } from 'react'
import { login } from '@/app/kurator/actions'
import { Field } from '@/components/Field'

export function LoginForm() {
  const [state, action, isPending] = useActionState(login, { error: null })
  return (
    <form action={action} className="form">
      <Field name="passcode" label="Kata sandi" error={state.error ?? undefined}>
        {(field) => <input {...field} type="password" autoComplete="current-password" required />}
      </Field>
      <button className="button" disabled={isPending}>
        {isPending ? 'Memeriksa...' : 'Masuk'}
      </button>
    </form>
  )
}
