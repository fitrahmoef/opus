import { NextResponse, type NextRequest } from 'next/server'
import { createBookPdf } from '@/lib/bookPdf'
import { findBook } from '@/lib/books'
import { getDatabase } from '@/lib/db'
import { listLoans } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const book = await findBook(await getDatabase(), slug)
  if (!book) return new NextResponse('Buku tidak ditemukan', { status: 404 })

  const reader = await getReader()
  if (!reader) return NextResponse.redirect(new URL(`/akun?kembali=/buku/${slug}`, request.nextUrl.origin))
  const loan = (await listLoans(await getDatabase(), reader.id)).find((item) => item.slug === slug)
  if (!loan) return NextResponse.redirect(new URL(`/buku/${slug}`, request.nextUrl.origin))

  const pdf = await createBookPdf(book, reader.name, loan.dueAt)
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${slug}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
