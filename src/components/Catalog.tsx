'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Leaf } from '@/components/Leaf'
import { useText } from '@/components/SiteContent'
import { useSavedArchives } from '@/components/useSavedArchives'
import { filterArchives, parseFilter, serializeFilter, type CatalogFilter } from '@/lib/catalog'
import { CATEGORIES, type ArchiveSummary } from '@/lib/types'

const EMPTY_FILTER: CatalogFilter = { query: '', category: null, region: null, savedOnly: false }

export function Catalog({ archives }: { archives: ArchiveSummary[] }) {
  const t = useText()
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
        <h1>{t('beranda.judul')}</h1>
        <div>
          <p>
            {t('beranda.pengantar')}
          </p>
          <Link className="button button-light" href="/jelajah">
            {t('beranda.tombolPlanet')}
          </Link>
        </div>
      </div>

      <search className="filters">
        <label className="search-field">
          <span>{t('beranda.cari')}</span>
          <input
            type="search"
            value={filter.query}
            placeholder={t('beranda.contohCari')}
            onChange={(event) => applyFilter({ query: event.target.value })}
          />
        </label>

        <label className="region-field">
          <span>{t('beranda.daerah')}</span>
          <select
            value={filter.region ?? ''}
            onChange={(event) => applyFilter({ region: event.target.value || null })}
          >
            <option value="">{t('beranda.semuaDaerah')}</option>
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
            {t('beranda.semua')}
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
            {t('beranda.tersimpan', { jumlah: savedSlugs.length })}
          </button>
        </div>
      </search>

      <p className="result-count" role="status">
        {t('beranda.hasil', { tampil: visibleArchives.length, semua: archives.length, provinsi: visibleRegions.size })}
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
          <h2>{filter.savedOnly && savedSlugs.length === 0 ? t('beranda.simpananKosongJudul') : t('beranda.tidakCocokJudul')}</h2>
          <p>
            {filter.savedOnly && savedSlugs.length === 0
              ? t('beranda.simpananKosongIsi')
              : t('beranda.tidakCocokIsi')}
          </p>
          {isFiltered && (
            <button type="button" className="button" onClick={() => applyFilter(EMPTY_FILTER)}>
              {t('beranda.hapusFilter')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
