'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import { submitContribution, type ContributionState } from '@/app/kontribusi/actions'
import { AudioRecorder } from '@/components/AudioRecorder'
import { Field } from '@/components/Field'
import { useText } from '@/components/SiteContent'
import { CATEGORIES } from '@/lib/types'
import { LICENSES } from '@/lib/validation'

const INITIAL_STATE: ContributionState = { errors: {}, message: null }

export function ContributionForm() {
  const t = useText()
  const [state, dispatch, isPending] = useActionState(submitContribution, INITIAL_STATE)
  const [recording, setRecording] = useState<Blob | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const { errors } = state

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  // Atribut action dipakai bila formulir dikirim sebelum hidrasi selesai. Setelah itu
  // pengiriman ditangani manual, karena React mengosongkan formulir seusai action
  // padahal isian harus bertahan ketika ada kolom yang salah.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    if (recording) formData.set('recording', recording, 'rekaman')
    startTransition(() => dispatch(formData))
  }

  return (
    <form ref={formRef} className="form" action={dispatch} onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>{t('kontribusi.bagianArsip')}</legend>
        <Field name="title" label={t('kontribusi.namaArsip')} error={errors.title}>
          {(field) => <input {...field} maxLength={100} />}
        </Field>
        <Field name="category" label={t('kontribusi.kategori')} error={errors.category}>
          {(field) => (
            <select {...field} defaultValue="">
              <option value="" disabled>
                {t('kontribusi.pilihKategori')}
              </option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          )}
        </Field>
        <div className="field-row">
          <Field name="region" label={t('kontribusi.daerah')} hint={t('kontribusi.contohDaerah')} error={errors.region}>
            {(field) => <input {...field} maxLength={60} />}
          </Field>
          <Field name="language" label={t('kontribusi.bahasa')} hint={t('kontribusi.contohBahasa')} error={errors.language}>
            {(field) => <input {...field} maxLength={60} />}
          </Field>
        </div>
        <Field name="summary" label={t('kontribusi.ringkasan')} hint={t('kontribusi.petunjukRingkasan')} error={errors.summary}>
          {(field) => <textarea {...field} rows={2} maxLength={300} />}
        </Field>
      </fieldset>

      <fieldset>
        <legend>{t('kontribusi.bagianIsi')}</legend>
        <Field
          name="contentLocal"
          label={t('kontribusi.teksDaerah')}
          hint={t('kontribusi.petunjukTeks')}
          error={errors.contentLocal}
        >
          {(field) => <textarea {...field} rows={5} maxLength={4000} />}
        </Field>
        <Field name="contentId" label={t('kontribusi.teksIndonesia')} error={errors.contentId}>
          {(field) => <textarea {...field} rows={5} maxLength={4000} />}
        </Field>
        <AudioRecorder recording={recording} onChange={setRecording} error={errors.recording} />
      </fieldset>

      <fieldset>
        <legend>{t('kontribusi.bagianAsal')}</legend>
        <Field name="sourceName" label={t('kontribusi.sumber')} hint={t('kontribusi.petunjukSumber')} error={errors.sourceName}>
          {(field) => <input {...field} maxLength={200} />}
        </Field>
        <div className="field-row">
          <Field name="recordedYear" label={t('kontribusi.tahun')} error={errors.recordedYear}>
            {(field) => <input {...field} inputMode="numeric" maxLength={4} />}
          </Field>
          <Field name="licenseType" label={t('kontribusi.lisensi')} error={errors.licenseType}>
            {(field) => (
              <select {...field} defaultValue="CC BY 4.0">
                {LICENSES.map((license) => (
                  <option key={license}>{license}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <Field
          name="contributorName"
          label={t('kontribusi.namamu')}
          hint={t('kontribusi.petunjukNama')}
          error={errors.contributorName}
        >
          {(field) => <input {...field} autoComplete="name" maxLength={80} />}
        </Field>
      </fieldset>

      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {state.message && (
        <p role="alert" className="form-message">
          {state.message}
        </p>
      )}
      <button type="submit" className="button" disabled={isPending}>
        {isPending ? 'Mengirim...' : t('kontribusi.kirim')}
      </button>
    </form>
  )
}
