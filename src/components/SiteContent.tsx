'use client'

import { createContext, useContext, useMemo } from 'react'
import { createTranslate, type TextOverrides, type Translate } from '@/data/siteText'

interface ContextValue {
  t: Translate
  logoUrl: string | null
}

const SiteContext = createContext<ContextValue>({ t: createTranslate({}), logoUrl: null })

interface SiteContentProviderProps {
  texts: TextOverrides
  logoUrl: string | null
  children: React.ReactNode
}

export function SiteContentProvider({ texts, logoUrl, children }: SiteContentProviderProps) {
  const value = useMemo(() => ({ t: createTranslate(texts), logoUrl }), [texts, logoUrl])
  return <SiteContext value={value}>{children}</SiteContext>
}

export const useText = () => useContext(SiteContext).t
export const useLogo = () => useContext(SiteContext).logoUrl
