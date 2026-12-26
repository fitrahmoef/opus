'use client'

import Link from 'next/link'
import { useId } from 'react'
import { SaveButton } from '@/components/SaveButton'
import { useText } from '@/components/SiteContent'
import { VerifiedBadge } from '@/components/VerifiedBadge'
import { CATEGORY_CLASS } from '@/lib/category'
import type { ArchiveSummary } from '@/lib/types'

interface LeafProps {
  archive: ArchiveSummary
  isOpen: boolean
  onToggle: () => void
}

export function Leaf({ archive, isOpen, onToggle }: LeafProps) {
  const t = useText()
  const panelId = useId()
  return (
    <li className={`leaf ${CATEGORY_CLASS[archive.category]}`} data-open={isOpen}>
      <h2>
        <button
          type="button"
          className="leaf-face"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="leaf-title">{archive.title}</span>
          <span className="leaf-origin">
            <span>{archive.region}</span>
            <span>{archive.category}</span>
          </span>
          <span className="leaf-motif" aria-hidden="true" />
        </button>
      </h2>

      <div id={panelId} className="leaf-panel" inert={!isOpen}>
        <div className="leaf-panel-inner">
          <div className="leaf-content">
            <div>
              {archive.openingLine && (
                <p className="leaf-opening">
                  {archive.openingLine}
                  <span>{t('beranda.bahasa', { bahasa: archive.language })}</span>
                </p>
              )}
              <p>{archive.summary}</p>
            </div>
            <div className="leaf-actions">
              <VerifiedBadge />
              <Link className="button" href={`/arsip/${archive.slug}`}>
                {t('beranda.bacaArsip')}
              </Link>
              {archive.hasQuiz && (
                <Link className="button button-outline" href={`/kuis/${archive.slug}`}>
                  {t('beranda.ikutiKuis')}
                </Link>
              )}
              <SaveButton slug={archive.slug} />
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}
