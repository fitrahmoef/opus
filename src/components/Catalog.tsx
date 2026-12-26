'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Leaf } from '@/components/Leaf'
import { useSavedArchives } from '@/components/useSavedArchives'
import { filterArchives, parseFilter, serializeFilter, type CatalogFilter } from '@/lib/catalog'
import { CATEGORIES, type ArchiveSummary } from '@/lib/types'

const EMPTY_FILTER: CatalogFilter = { query: '', category: null, region: null, savedOnly: false }

export function Catalog({ archives }: { archives: ArchiveSummary[] }) {
  const searchParams = useSearchParams()
  const [filter, setFilter] = useState(() => parseFilter(new URLSearchParams(searchParams)))
  const [openSlug, setOpenSlug] = useState<string | null>(archives[0]?.slug ?? null)
  const { savedSlugs } = useSavedArchives()

  const regions = [...new Set(archives.map((archive) => archive.region))].sort()
  const visibleArchives = filterArchives(archives, filter, savedSlugs)
  const visibleRegions = new Set(visibleArchives.map((archive) => archive.region))
  const isFiltered = serializeFilter(filter) !== ''

  function applyFilter(changes: Partial<CatalogFilter>) {
    const next = { ...filter, ...changes }
    const search = serializeFilter(next)
    setFilter(next)
    window.history.replaceState(null, '', search ? `/?${search}` : '/')
  }

  return (
    <div className="catalog">
      <div className="catalog-intro">
        <h1>Tarik satu bilah, baca satu warisan</h1>
        <div>
          <p>
            Dulu pengetahuan ditoreh di daun lontar lalu diikat tali. Koleksi ini disusun dengan cara
            yang sama: teks bahasa daerah, terjemahan, pelafalan, dan asal-usulnya.
          </p>
          <Link className="button button-light" href="/jelajah">
            Jelajahi planet 3D
          </Link>
        </div>
      </div>

      <search className="filters">
        <label className="search-field">
          <span>Cari di koleksi</span>
          <input
            type="search"
            value={filter.query}
            placeholder="Judul atau isi"
            onChange={(event) => applyFilter({ query: event.target.value })}
          />
        </label>

        <label className="region-field">
          <span>Daerah</span>
          <select
            value={filter.region ?? ''}
            onChange={(event) => applyFilter({ region: event.target.value || null })}
          >
            <option value="">Semua daerah</option>
            {regions.map((region) => (
              <option key={region}>{region}</option>
            ))}
          </select>
        </label>

        <div className="chips" role="group" aria-label="Kategori">
          <button
            type="button"
            className="chip"
            aria-pressed={filter.category === null}
            onClick={() => applyFilter({ category: null })}
          >
            Semua
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className="chip"
              aria-pressed={filter.category === category}
              onClick={() => applyFilter({ category })}
            >
              {category}
            </button>
          ))}
          <button
            type="button"
            className="chip chip-saved"
            aria-pressed={filter.savedOnly}
            onClick={() => applyFilter({ savedOnly: !filter.savedOnly })}
          >
            Tersimpan ({savedSlugs.length})
          </button>
        </div>
      </search>

      <p className="result-count" role="status">
        {visibleArchives.length} dari {archives.length} arsip, {visibleRegions.size} provinsi
      </p>

      {visibleArchives.length > 0 ? (
        <ul className="bundle">
          {visibleArchives.map((archive) => (
            <Leaf
              key={archive.slug}
              archive={archive}
              isOpen={openSlug === archive.slug}
              onToggle={() => setOpenSlug(openSlug === archive.slug ? null : archive.slug)}
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <h2>{filter.savedOnly && savedSlugs.length === 0 ? 'Belum ada simpanan' : 'Tidak ada bilah yang cocok'}</h2>
          <p>
            {filter.savedOnly && savedSlugs.length === 0
              ? 'Buka satu arsip lalu pilih Simpan agar mudah ditemukan lagi.'
              : 'Coba kata lain, atau hapus filter untuk melihat seluruh koleksi.'}
          </p>
          {isFiltered && (
            <button type="button" className="button" onClick={() => applyFilter(EMPTY_FILTER)}>
              Hapus filter
            </button>
          )}
        </div>
      )}
    </div>
  )
}
