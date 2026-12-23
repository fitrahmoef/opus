'use client'

import { useActionState } from 'react'
import { enterAccount } from '@/app/akun/actions'
import { Field } from '@/components/Field'

export function AccountForm({ returnPath }: { returnPath: string }) {
  const [state, action, isPending] = useActionState(enterAccount, { username: '', errors: {}, message: null })
  return (
    <form action={action} className="form">
      <input type="hidden" name="kembali" value={returnPath} />
      <Field name="username" label="Nama pengguna" error={state.errors.username}>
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
      <Field name="password" label="Kata sandi" hint="Minimal 8 karakter" error={state.errors.password}>
        {(field) => <input {...field} type="password" autoComplete="current-password" required />}
      </Field>
      {state.message && (
        <p className="form-message" role="alert">
          {state.message}
        </p>
      )}
      <div className="actions">
        <button className="button" name="intent" value="masuk" disabled={isPending}>
          Masuk
        </button>
        <button className="button button-outline" name="intent" value="daftar" disabled={isPending}>
          Buat akun baru
        </button>
      </div>
    </form>
  )
}
