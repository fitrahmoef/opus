'use client'

import { useEffect } from 'react'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <div className="narrow-page">
      <h1>Halaman gagal dimuat</h1>
      <p className="lead">Koneksi ke koleksi terputus. Muat ulang untuk mencoba lagi.</p>
      <button type="button" className="button" onClick={reset}>
        Muat ulang
      </button>
    </div>
  )
}
