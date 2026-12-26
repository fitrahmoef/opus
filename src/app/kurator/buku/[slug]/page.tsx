import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteBook, submitBook } from '@/app/kurator/buku/actions'
import { CuratorForm, type FormGroup } from '@/components/curator/CuratorForm'
import { DeleteButton } from '@/components/curator/DeleteButton'
import { findBook, PROVINCES } from '@/lib/books'
import { GENRES, type Book } from '@/lib/bookTypes'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { imageUrl, listImageVersions } from '@/lib/images'

export const metadata: Metadata = { title: 'Sunting buku', robots: { index: false } }

const MIN_CHAPTER_SLOTS = 3

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ baru?: string }>
}

export default async function EditBookPage({ params, searchParams }: PageProps) {
  await requireCurator()
  const { slug } = await params
  const db = await getDatabase()
  const book = slug === 'baru' ? null : await findBook(db, slug)
  if (!book && slug !== 'baru') notFound()
  const photo = book ? imageUrl(await listImageVersions(db), `buku/${book.slug}`) : null

  return (
    <div className="narrow-page">
      <Link href="/kurator/buku" className="back-link">
        Kembali ke daftar buku
      </Link>
      <h1>{book?.title ?? 'Buku baru'}</h1>
      {(await searchParams).baru && <p className="notice">Buku baru sudah masuk ke rak.</p>}
      {book && (
        <p className="lead">
          <Link href={`/buku/${book.slug}`}>Lihat di situs</Link>
        </p>
      )}
      <CuratorForm
        key={book?.slug ?? 'baru'}
        action={submitBook}
        hidden={{ slug: book?.slug ?? '' }}
        groups={[describeBook(book, photo), ...listChapters(book)]}
        submitLabel={book ? 'Simpan perubahan' : 'Tambahkan buku'}
      />
      {book && (
        <DeleteButton
          action={deleteBook}
          id={book.slug}
          label="Hapus buku"
          warning={`"${book.title}" hilang dari rak, dan pinjaman buku ini ikut dihapus.`}
        />
      )}
    </div>
  )
}

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }))

function describeBook(book: Book | null, photo: string | null): FormGroup {
  return {
    title: 'Tentang buku',
    fields: [
      { name: 'title', label: 'Judul', value: book?.title },
      {
        name: 'province',
        label: 'Provinsi',
        kind: 'select',
        value: book?.province ?? PROVINCES[0],
        options: toOptions([...PROVINCES].sort()),
        hint: 'Menentukan rak tempat buku ditaruh.',
      },
      { name: 'genre', label: 'Jenis', kind: 'select', value: book?.genre ?? GENRES[0], options: toOptions(GENRES) },
      { name: 'summary', label: 'Ringkasan', kind: 'textarea', rows: 3, value: book?.summary },
      { name: 'sourceName', label: 'Sumber bacaan', value: book?.source.name },
      { name: 'sourceUrl', label: 'Tautan sumber', value: book?.source.url },
      {
        name: 'foto',
        label: 'Gambar',
        kind: 'image',
        preview: photo,
        hint: 'Tampil di halaman buku. JPG, PNG, atau WebP, maksimal 2 MB.',
      },
      ...(photo ? [{ name: 'hapusFoto', label: 'Hapus gambar ini', kind: 'checkbox' as const }] : []),
    ],
  }
}

function listChapters(book: Book | null): FormGroup[] {
  const chapters = book?.chapters ?? []
  // Selalu ada satu tempat kosong untuk bab tambahan.
  return Array.from({ length: Math.max(MIN_CHAPTER_SLOTS, chapters.length + 1) }, (_, index) => ({
    title: `Bab ${index + 1}`,
    hint: index === chapters.length && index > 0 ? 'Boleh dikosongkan.' : undefined,
    fields: [
      { name: `babJudul${index + 1}`, label: 'Judul bab', value: chapters[index]?.title },
      {
        name: `babIsi${index + 1}`,
        label: 'Isi bab',
        kind: 'textarea' as const,
        rows: 10,
        value: chapters[index]?.text,
        hint: 'Pisahkan paragraf dengan satu baris kosong.',
      },
    ],
  }))
}
