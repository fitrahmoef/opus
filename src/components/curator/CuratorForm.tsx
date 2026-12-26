'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import { Field } from '@/components/Field'
import type { FormState } from '@/lib/curatorForms'

/** Vercel menolak kiriman di atas 4,5 MB, dan batas formulir di next.config 3 MB. */
const MAX_UPLOAD_BYTES = 2.6 * 1024 * 1024

export interface FormField {
  name: string
  label: string
  hint?: string
  kind?: 'text' | 'textarea' | 'select' | 'color' | 'password' | 'image' | 'audio' | 'checkbox'
  value?: string | null
  rows?: number
  options?: { value: string; label: string }[]
  /** Gambar yang sedang dipakai. */
  preview?: string | null
}

export interface FormGroup {
  title: string
  hint?: string
  fields: FormField[]
}

interface CuratorFormProps {
  action: (previous: FormState, formData: FormData) => Promise<FormState>
  groups: FormGroup[]
  submitLabel: string
  hidden?: Record<string, string>
  children?: React.ReactNode
}

export function CuratorForm({ action, groups, submitLabel, hidden = {}, children }: CuratorFormProps) {
  const [state, dispatch, isPending] = useActionState(action, { errors: {}, message: null })
  const [sizeMessage, setSizeMessage] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const message = sizeMessage ?? state.message

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  // Dikirim manual karena React mengosongkan formulir seusai action.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const uploadSize = [...formData.values()].reduce((sum, value) => sum + (value instanceof File ? value.size : 0), 0)
    if (uploadSize > MAX_UPLOAD_BYTES) {
      setSizeMessage('Berkasnya terlalu besar. Kirim satu per satu, masing-masing maksimal 2 MB.')
      return
    }
    setSizeMessage(null)
    startTransition(() => dispatch(formData))
  }

  return (
    <form ref={formRef} className="form curator-form" action={dispatch} onSubmit={handleSubmit} noValidate>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      {groups.map(({ title, hint, fields }) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {hint && <p>{hint}</p>}
          {fields.map((field) => (
            <CuratorField key={field.name} field={field} error={state.errors[field.name]} />
          ))}
        </fieldset>
      ))}
      <div className="curator-save">
        <button className="button" disabled={isPending}>
          {isPending ? 'Menyimpan...' : submitLabel}
        </button>
        <p role="status" className={state.isSaved && !sizeMessage ? 'form-saved' : 'form-message'}>
          {message}
        </p>
      </div>
    </form>
  )
}

function CuratorField({ field, error }: { field: FormField; error?: string }) {
  const { name, label, hint, kind = 'text', value, rows = 4, options = [], preview } = field
  if (kind === 'checkbox') {
    return (
      <label className="check">
        <input type="checkbox" name={name} />
        {label}
      </label>
    )
  }
  return (
    <Field name={name} label={label} hint={hint} error={error}>
      {(props) => {
        if (kind === 'textarea') return <textarea {...props} rows={rows} defaultValue={value ?? ''} />
        if (kind === 'select') {
          return (
            <select {...props} defaultValue={value ?? ''}>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )
        }
        if (kind === 'image' || kind === 'audio') {
          return (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {preview && <img className="curator-preview" src={preview} alt={`${label} saat ini`} />}
              <input {...props} type="file" accept={kind === 'image' ? 'image/jpeg,image/png,image/webp' : 'audio/*'} />
            </>
          )
        }
        return (
          <input
            {...props}
            type={kind}
            defaultValue={value ?? ''}
            autoComplete={kind === 'password' ? 'new-password' : 'off'}
          />
        )
      }}
    </Field>
  )
}
