'use client'

import { useActionState } from 'react'
import { enterAccount } from '@/app/akun/actions'
import { Field } from '@/components/Field'

interface AccountFormProps {
  intent: 'masuk' | 'daftar'
  returnPath: string
}

export function AccountForm({ intent, returnPath }: AccountFormProps) {
  const isNew = intent === 'daftar'
  const [state, action, isPending] = useActionState(enterAccount, { username: '', errors: {}, message: null })
  return (
    <form action={action} className="form">
      <input type="hidden" name="kembali" value={returnPath} />
      <input type="hidden" name="intent" value={intent} />
      <Field
        name="username"
        label={isNew ? 'Pilih nama pengguna' : 'Nama pengguna'}
        hint={isNew ? '3 sampai 20 huruf, angka, atau garis bawah' : undefined}
        error={state.errors.username}
      >
        {(field) => (
          <input
            {...field}
            defaultValue={state.username}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        )}
      </Field>
      <Field
        name="password"
        label={isNew ? 'Buat kata sandi' : 'Kata sandi'}
        hint={isNew ? 'Minimal 8 karakter' : undefined}
        error={state.errors.password}
      >
        {(field) => (
          <input {...field} type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required />
        )}
      </Field>
      {isNew && (
        <Field name="repeat" label="Ulangi kata sandi" error={state.errors.repeat}>
          {(field) => <input {...field} type="password" autoComplete="new-password" required />}
        </Field>
      )}
      {state.message && (
        <p className="form-message" role="alert">
          {state.message}
        </p>
      )}
      <div className="actions">
        <button className="button" disabled={isPending}>
          {isNew ? 'Buat akun' : 'Masuk'}
        </button>
      </div>
    </form>
  )
}
