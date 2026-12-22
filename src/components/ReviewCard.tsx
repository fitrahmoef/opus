'use client'

import { startTransition, useActionState, useId } from 'react'
import { submitReview, type ReviewState } from '@/app/kurator/actions'
import { CATEGORY_CLASS } from '@/lib/category'
import type { Archive } from '@/lib/types'

const INITIAL_STATE: ReviewState = { errors: {}, message: null }

const EDITABLE_FIELDS = [
  { name: 'title', label: 'Judul', rows: 1 },
  { name: 'summary', label: 'Ringkasan', rows: 2 },
  { name: 'contentLocal', label: 'Teks bahasa daerah', rows: 4 },
  { name: 'contentId', label: 'Teks bahasa Indonesia', rows: 4 },
  { name: 'sourceName', label: 'Sumber', rows: 1 },
  { name: 'curatorNote', label: 'Catatan untuk kontributor', rows: 2 },
] as const

export function ReviewCard({ archive }: { archive: Archive }) {
  const [state, dispatch, isPending] = useActionState(submitReview, INITIAL_STATE)
  const formId = useId()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { submitter } = event.nativeEvent as SubmitEvent
    const formData = new FormData(event.currentTarget, submitter)
    startTransition(() => dispatch(formData))
  }

  return (
    <form
      className={`review-card form ${CATEGORY_CLASS[archive.category]}`}
      aria-label={`Periksa ${archive.title}`}
      action={dispatch}
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="id" value={archive.id} />
      <p>
        {archive.category} dari {archive.region}, bahasa {archive.language}. Dikirim oleh{' '}
        {archive.contributorName}, lisensi {archive.licenseType}
        {archive.recordedYear ? `, dicatat tahun ${archive.recordedYear}` : ''}.
      </p>
      {archive.audioUrl && <audio controls preload="none" src={archive.audioUrl} />}

      {EDITABLE_FIELDS.map(({ name, label, rows }) => {
        const id = `${formId}-${name}`
        const error = state.errors[name]
        return (
          <div className="field" key={name}>
            <label htmlFor={id}>{label}</label>
            <textarea
              id={id}
              name={name}
              rows={rows}
              defaultValue={archive[name] ?? ''}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-pesan` : undefined}
            />
            {error && (
              <p id={`${id}-pesan`} className="field-error">
                {error}
              </p>
            )}
          </div>
        )
      })}

      <div role="status">{state.message && <p className="form-message">{state.message}</p>}</div>
      <div className="actions">
        <button className="button" name="decision" value="approve" disabled={isPending}>
          Setujui dan terbitkan
        </button>
        <button className="button button-outline" name="decision" value="revise" disabled={isPending}>
          Simpan revisi
        </button>
        <button className="button button-danger" name="decision" value="reject" disabled={isPending}>
          Tolak
        </button>
      </div>
    </form>
  )
}
