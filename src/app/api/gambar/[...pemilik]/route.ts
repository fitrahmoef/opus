import { getDatabase } from '@/lib/db'
import { findImage } from '@/lib/images'

export async function GET(_request: Request, { params }: { params: Promise<{ pemilik: string[] }> }) {
  const image = await findImage(await getDatabase(), (await params).pemilik.join('/'))
  if (!image) return new Response('Gambar tidak ditemukan', { status: 404 })
  return new Response(image.data, {
    headers: {
      'Content-Type': image.mime,
      'Content-Length': String(image.data.byteLength),
      // Alamatnya berganti setiap gambar diganti, jadi aman disimpan lama.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
