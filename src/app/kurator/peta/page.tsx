import type { Metadata } from 'next'
import Link from 'next/link'
import { deleteMapAsset, submitMapAsset } from '@/app/kurator/peta/actions'
import { CuratorForm, type FormField } from '@/components/curator/CuratorForm'
import { DeleteButton } from '@/components/curator/DeleteButton'
import { MapPicker } from '@/components/curator/MapPicker'
import { COASTLINES } from '@/immersive/world/nusantara'
import { listArchives } from '@/lib/archives'
import { PROVINCES } from '@/lib/books'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { imageUrl, listImageVersions } from '@/lib/images'
import { listMapAssets } from '@/lib/mapAssets'
import { MAP_MODELS, suggestPlace, type MapAsset } from '@/lib/mapPlaces'
import type { Archive } from '@/lib/types'

export const metadata: Metadata = { title: 'Aset di peta', robots: { index: false } }

export default async function ManageMapPage({ searchParams }: { searchParams: Promise<{ ubah?: string; tersimpan?: string }> }) {
  await requireCurator()
  const { ubah, tersimpan } = await searchParams
  const db = await getDatabase()
  const [assets, archives, images] = await Promise.all([listMapAssets(db), listArchives(db, 'verified'), listImageVersions(db)])
  const editing = assets.find(({ id }) => id === ubah) ?? null
  const photo = editing ? imageUrl(images, `peta/${editing.id}`) : null

  return (
    <div className="narrow-page">
      <h1>Aset budaya di peta</h1>
      <p className="lead">
        Tambahkan rumah adat, alat musik, perahu, atau papan bergambar ke planet Nusantara. Pengunjung bisa mendatanginya
        di <Link href="/jelajah">halaman Jelajah</Link>.
      </p>
      {tersimpan && <p className="notice">Aset tersimpan dan sudah tampil di planet.</p>}

      <h2 className="curator-subheading">{editing ? `Ubah ${editing.name}` : 'Tambah aset'}</h2>
      {editing && (
        <p className="curator-visit">
          <Link href="/kurator/peta">Batal, tambah aset baru</Link>
        </p>
      )}
      <CuratorForm
        key={editing?.id ?? `baru-${assets.length}`}
        action={submitMapAsset}
        hidden={{ id: editing?.id ?? '' }}
        groups={[{ title: 'Keterangan', fields: listFields(editing, archives, photo) }]}
        submitLabel={editing ? 'Simpan perubahan' : 'Taruh di planet'}
      >
        <MapPicker
          initial={editing ? [editing.east, editing.north] : suggestPlace(assets)}
          others={assets.filter(({ id }) => id !== editing?.id)}
        >
          {Object.values(COASTLINES)
            .flat()
            .map((points, index) => (
              <polygon key={index} points={points.map(([x, y]) => `${x},${-y}`).join(' ')} />
            ))}
        </MapPicker>
      </CuratorForm>

      {assets.length > 0 && (
        <>
          <h2 className="curator-subheading">{assets.length} aset di planet</h2>
          <ul className="curator-list">
            {assets.map((asset) => (
              <li key={asset.id}>
                <span>
                  <Link href={`/kurator/peta?ubah=${asset.id}`}>{asset.name}</Link>
                  <small>{[asset.region, MAP_MODELS[asset.model]].filter(Boolean).join(', ')}</small>
                </span>
                <DeleteButton
                  action={deleteMapAsset}
                  id={asset.id}
                  label="Hapus"
                  warning={`"${asset.name}" beserta fotonya hilang dari planet.`}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function listFields(asset: MapAsset | null, archives: Archive[], photo: string | null): FormField[] {
  return [
    { name: 'name', label: 'Nama aset', value: asset?.name, hint: 'Misalnya Rumah Gadang Minangkabau' },
    {
      name: 'model',
      label: 'Bentuk 3D',
      kind: 'select',
      value: asset?.model ?? 'rumah-gadang',
      options: Object.entries(MAP_MODELS).map(([value, label]) => ({ value, label })),
      hint: 'Pilih Papan bergambar kalau bentuk yang dicari belum ada. Fotonya dipasang di papan.',
    },
    {
      name: 'region',
      label: 'Provinsi',
      kind: 'select',
      value: asset?.region ?? '',
      options: [{ value: '', label: 'Tidak diisi' }, ...[...PROVINCES].sort().map((name) => ({ value: name, label: name }))],
    },
    { name: 'description', label: 'Keterangan', kind: 'textarea', value: asset?.description },
    { name: 'sourceName', label: 'Sumber', value: asset?.sourceName, hint: 'Buku, lembaga, atau media yang memuat keterangan di atas' },
    { name: 'sourceUrl', label: 'Tautan sumber', value: asset?.sourceUrl },
    {
      name: 'archiveSlug',
      label: 'Arsip terkait',
      kind: 'select',
      value: asset?.archiveSlug ?? '',
      options: [{ value: '', label: 'Tidak ada' }, ...archives.map(({ slug, title }) => ({ value: slug, label: title }))],
    },
    {
      name: 'foto',
      label: 'Foto (boleh kosong)',
      kind: 'image',
      preview: photo,
      hint: 'JPG, PNG, atau WebP, maksimal 2 MB. Pakai foto yang boleh disebarkan.',
    },
    ...(photo ? [{ name: 'hapusFoto', label: 'Hapus foto ini', kind: 'checkbox' as const }] : []),
  ]
}
