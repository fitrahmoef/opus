'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import { submitContribution, type ContributionState } from '@/app/kontribusi/actions'
import { AudioRecorder } from '@/components/AudioRecorder'
import { Field } from '@/components/Field'
import { CATEGORIES } from '@/lib/types'
import { LICENSES } from '@/lib/validation'

const INITIAL_STATE: ContributionState = { errors: {}, message: null }

export function ContributionForm() {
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
        <legend>Tentang arsip</legend>
        <Field name="title" label="Judul" error={errors.title}>
          {(field) => <input {...field} maxLength={100} />}
        </Field>
        <Field name="category" label="Kategori" error={errors.category}>
          {(field) => (
            <select {...field} defaultValue="">
              <option value="" disabled>
                Pilih kategori
              </option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          )}
        </Field>
        <div className="field-row">
          <Field name="region" label="Daerah asal" hint="Misalnya Jawa Barat" error={errors.region}>
            {(field) => <input {...field} maxLength={60} />}
          </Field>
          <Field name="language" label="Bahasa daerah" hint="Misalnya Sunda" error={errors.language}>
            {(field) => <input {...field} maxLength={60} />}
          </Field>
        </div>
        <Field name="summary" label="Ringkasan" hint="Satu atau dua kalimat, 20 sampai 300 karakter" error={errors.summary}>
          {(field) => <textarea {...field} rows={2} maxLength={300} />}
        </Field>
      </fieldset>

      <fieldset>
        <legend>Isi</legend>
        <Field
          name="contentLocal"
          label="Teks bahasa daerah (boleh kosong)"
          hint="Tulis satu kalimat per baris. Jika jumlah baris sama dengan terjemahan, keduanya tampil berpasangan."
          error={errors.contentLocal}
        >
          {(field) => <textarea {...field} rows={5} maxLength={4000} />}
        </Field>
        <Field name="contentId" label="Teks bahasa Indonesia" error={errors.contentId}>
          {(field) => <textarea {...field} rows={5} maxLength={4000} />}
        </Field>
        <AudioRecorder recording={recording} onChange={setRecording} error={errors.recording} />
      </fieldset>

      <fieldset>
        <legend>Asal-usul</legend>
        <Field name="sourceName" label="Sumber" hint="Nama narasumber, buku, atau lembaga. Sertakan tautannya kalau ada." error={errors.sourceName}>
          {(field) => <input {...field} maxLength={200} />}
        </Field>
        <div className="field-row">
          <Field name="recordedYear" label="Tahun dicatat (boleh kosong)" error={errors.recordedYear}>
            {(field) => <input {...field} inputMode="numeric" maxLength={4} />}
          </Field>
          <Field name="licenseType" label="Lisensi" error={errors.licenseType}>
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
          label="Namamu"
          hint="Ditampilkan di halaman arsip setelah terbit"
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
        {isPending ? 'Mengirim...' : 'Kirim kontribusi'}
      </button>
    </form>
  )
}
