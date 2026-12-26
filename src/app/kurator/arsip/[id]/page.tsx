import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteArchive, submitArchive } from '@/app/kurator/arsip/actions'
import { CuratorForm, type FormGroup } from '@/components/curator/CuratorForm'
import { DeleteButton } from '@/components/curator/DeleteButton'
import { findArchiveById } from '@/lib/archives'
import { SPEECH_LANGUAGES, STATUS_LABELS } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { imageUrl, listImageVersions } from '@/lib/images'
import { CATEGORIES, type Archive } from '@/lib/types'

export const metadata: Metadata = { title: 'Sunting arsip', robots: { index: false } }

const MIN_QUIZ_SLOTS = 3

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ baru?: string }>
}

export default async function EditArchivePage({ params, searchParams }: PageProps) {
  await requireCurator()
  const { id } = await params
  const db = await getDatabase()
  const archive = id === 'baru' ? null : await findArchiveById(db, id)
  if (!archive && id !== 'baru') notFound()
  const photo = archive ? imageUrl(await listImageVersions(db), `arsip/${archive.id}`) : null

  return (
    <div className="narrow-page">
      <Link href="/kurator/arsip" className="back-link">
        Kembali ke daftar arsip
      </Link>
      <h1>{archive?.title ?? 'Arsip baru'}</h1>
      {(await searchParams).baru && <p className="notice">Arsip baru sudah tersimpan.</p>}
      {archive?.verificationStatus === 'verified' && (
        <p className="lead">
          <Link href={`/arsip/${archive.slug}`}>Lihat di situs</Link>
        </p>
      )}
      <CuratorForm
        key={archive?.id ?? 'baru'}
        action={submitArchive}
        hidden={{ id: archive?.id ?? '' }}
        groups={[...listGroups(archive, photo), ...listQuizGroups(archive)]}
        submitLabel={archive ? 'Simpan perubahan' : 'Tambahkan arsip'}
      />
      {archive && (
        <DeleteButton
          action={deleteArchive}
          id={archive.id}
          label="Hapus arsip"
          warning={`"${archive.title}" beserta foto, rekaman, dan kuisnya terhapus selamanya. Kalau hanya ingin menyembunyikan, ubah statusnya menjadi Menunggu.`}
        />
      )}
    </div>
  )
}

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

function listGroups(archive: Archive | null, photo: string | null): FormGroup[] {
  return [
    {
      title: 'Tentang arsip',
      fields: [
        { name: 'title', label: 'Judul', value: archive?.title },
        {
          name: 'verificationStatus',
          label: 'Status',
          kind: 'select',
          value: archive?.verificationStatus ?? 'verified',
          options: toOptions(STATUS_LABELS),
          hint: 'Hanya arsip berstatus Terbit yang tampil di situs.',
        },
        {
          name: 'category',
          label: 'Kategori',
          kind: 'select',
          value: archive?.category ?? CATEGORIES[0],
          options: CATEGORIES.map((category) => ({ value: category, label: category })),
        },
        { name: 'region', label: 'Provinsi', value: archive?.region },
        { name: 'language', label: 'Bahasa daerah', value: archive?.language },
        { name: 'summary', label: 'Ringkasan', kind: 'textarea', rows: 3, value: archive?.summary },
        {
          name: 'foto',
          label: 'Foto',
          kind: 'image',
          preview: photo,
          hint: 'JPG, PNG, atau WebP, maksimal 2 MB. Pakai foto yang boleh disebarkan.',
        },
        ...(photo ? [{ name: 'hapusFoto', label: 'Hapus foto ini', kind: 'checkbox' as const }] : []),
      ],
    },
    {
      title: 'Isi',
      hint: 'Suara bawaan hanya diputar selama teksnya belum diubah. Setelah diubah, teks dibacakan suara peramban.',
      fields: [
        { name: 'script', label: 'Aksara daerah (boleh kosong)', value: archive?.script },
        {
          name: 'contentLocal',
          label: 'Teks bahasa daerah (boleh kosong)',
          kind: 'textarea',
          rows: 6,
          value: archive?.contentLocal,
          hint: 'Satu kalimat per baris.',
        },
        { name: 'contentId', label: 'Teks bahasa Indonesia', kind: 'textarea', rows: 6, value: archive?.contentId },
        {
          name: 'speechLang',
          label: 'Suara pembaca',
          kind: 'select',
          value: archive?.speechLang ?? 'id-ID',
          options: toOptions(SPEECH_LANGUAGES),
        },
        { name: 'rekaman', label: 'Rekaman suara', kind: 'audio', hint: 'Maksimal 2 MB. Mengganti rekaman yang ada.' },
        ...(archive?.audioUrl ? [{ name: 'hapusRekaman', label: 'Hapus rekaman yang ada', kind: 'checkbox' as const }] : []),
      ],
    },
    {
      title: 'Asal-usul',
      fields: [
        { name: 'sourceName', label: 'Sumber', value: archive?.sourceName },
        { name: 'sourceUrl', label: 'Tautan sumber (boleh kosong)', value: archive?.sourceUrl },
        { name: 'recordedYear', label: 'Tahun dicatat (boleh kosong)', value: archive?.recordedYear?.toString() },
        { name: 'licenseType', label: 'Lisensi', value: archive?.licenseType ?? 'CC BY 4.0' },
        { name: 'contributorName', label: 'Nama kontributor (boleh kosong)', value: archive?.contributorName },
        {
          name: 'curatorNote',
          label: 'Catatan kurator (boleh kosong)',
          kind: 'textarea',
          rows: 2,
          value: archive?.curatorNote,
        },
      ],
    },
  ]
}

function listQuizGroups(archive: Archive | null): FormGroup[] {
  const quiz = archive?.quiz ?? []
  return Array.from({ length: Math.max(MIN_QUIZ_SLOTS, quiz.length) }, (_, index) => {
    const item = quiz[index]
    const number = index + 1
    return {
      title: `Kuis, soal ${number}`,
      hint: index === 0 ? 'Kosongkan pertanyaannya untuk menghapus soal.' : undefined,
      fields: [
        { name: `soal${number}`, label: 'Pertanyaan', value: item?.question },
        {
          name: `pilihan${number}`,
          label: 'Pilihan jawaban, satu per baris',
          kind: 'textarea' as const,
          value: item?.options.join('\n'),
        },
        {
          name: `benar${number}`,
          label: 'Nomor baris jawaban yang benar',
          value: item ? String(item.answerIndex + 1) : '',
        },
        { name: `penjelasan${number}`, label: 'Penjelasan', kind: 'textarea' as const, rows: 2, value: item?.explanation },
      ],
    }
  })
}
