import { findArchiveById, findRecording } from '@/lib/archives'
import { getCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const db = await getDatabase()
  const archive = await findArchiveById(db, id)

  // Rekaman yang belum disetujui hanya boleh didengar kurator.
  const isAllowed = archive?.verificationStatus === 'verified' || (await getCurator()) !== null
  const recording = archive && isAllowed ? await findRecording(db, id) : null
  if (!recording) return new Response('Rekaman tidak ditemukan', { status: 404 })

  return new Response(recording.data, {
    headers: {
      'Content-Type': recording.mime,
      'Content-Length': String(recording.data.byteLength),
      'Cache-Control': 'private, max-age=3600',
    },
  })
}
