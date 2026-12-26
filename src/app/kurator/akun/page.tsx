import type { Metadata } from 'next'
import { deleteCurator, submitCurator } from '@/app/kurator/akun/actions'
import { CuratorForm } from '@/components/curator/CuratorForm'
import { DeleteButton } from '@/components/curator/DeleteButton'
import { listCurators, MAIN_CURATOR_ID } from '@/lib/curators'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'

export const metadata: Metadata = { title: 'Akun kurator', robots: { index: false } }

export default async function CuratorAccountsPage() {
  const current = await requireCurator()
  const curators = await listCurators(await getDatabase())
  return (
    <div className="narrow-page">
      <h1>Akun kurator</h1>
      <p className="lead">Setiap kurator punya nama pengguna sendiri dan bisa mengubah seluruh isi situs.</p>
      <ul className="curator-list">
        {curators.map(({ id, username }) => (
          <li key={id}>
            <span>
              {username}
              <small>
                {id === MAIN_CURATOR_ID ? 'Akun utama, sandinya diatur di server' : 'Kurator'}
                {id === current.id && ', sedang kamu pakai'}
              </small>
            </span>
            {id !== MAIN_CURATOR_ID && id !== current.id && (
              <DeleteButton
                action={deleteCurator}
                id={id}
                label="Hapus"
                warning={`${username} langsung keluar dan tidak bisa masuk lagi.`}
              />
            )}
          </li>
        ))}
      </ul>
      <CuratorForm
        action={submitCurator}
        groups={[
          {
            title: 'Tambah kurator',
            fields: [
              { name: 'username', label: 'Nama pengguna', hint: '3 sampai 20 huruf, angka, atau garis bawah' },
              { name: 'password', label: 'Kata sandi', kind: 'password', hint: 'Minimal 8 karakter' },
              { name: 'repeat', label: 'Ulangi kata sandi', kind: 'password' },
            ],
          },
        ]}
        submitLabel="Tambahkan kurator"
      />
    </div>
  )
}
