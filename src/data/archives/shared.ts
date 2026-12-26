import type { Archive } from '@/lib/types'

export type SeedArchive = Omit<
  Archive,
  | 'id'
  | 'audioUrl'
  | 'verificationStatus'
  | 'contributorName'
  | 'curatorNote'
  | 'createdAt'
  | 'updatedAt'
>

export const PUBLIC_DOMAIN = 'Domain publik'
export const TEAM_TEXT = 'Teks tim Opus, CC BY 4.0'

export const lines = (...items: string[]) => items.join('\n')
