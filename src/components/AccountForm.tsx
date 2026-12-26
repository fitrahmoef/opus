'use client'

import { useActionState } from 'react'
import { enterAccount } from '@/app/akun/actions'
import { Field } from '@/components/Field'
import { useText } from '@/components/SiteContent'

interface AccountFormProps {
  intent: 'masuk' | 'daftar'
  returnPath: string
}

export function AccountForm({ intent, returnPath }: AccountFormProps) {
  const t = useText()
  const isNew = intent === 'daftar'
  const [state, action, isPending] = useActionState(enterAccount, { username: '', errors: {}, message: null })
  return (
    <form action={action} className="form">
      <input type="hidden" name="kembali" value={returnPath} />
      <input type="hidden" name="intent" value={intent} />
      <Field
        name="username"
        label={isNew ? t('akun.namaBaru') : t('akun.nama')}
        hint={isNew ? t('akun.namaPetunjuk') : undefined}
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
        label={isNew ? t('akun.sandiBaru') : t('akun.sandi')}
        hint={isNew ? t('akun.sandiPetunjuk') : undefined}
        error={state.errors.password}
      >
        {(field) => (
          <input {...field} type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required />
        )}
      </Field>
      {isNew && (
        <Field name="repeat" label={t('akun.sandiUlang')} error={state.errors.repeat}>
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
          {isNew ? t('akun.buatAkun') : t('akun.tombolMasuk')}
        </button>
      </div>
    </form>
  )
}
