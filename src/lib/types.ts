export const CATEGORIES = ['Naskah', 'Bahasa & Audio', 'Kriya', 'Tradisi'] as const
export type Category = (typeof CATEGORIES)[number]

export type VerificationStatus = 'pending' | 'verified' | 'rejected'

export interface QuizQuestion {
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

export interface Archive {
  id: string
  slug: string
  title: string
  category: Category
  region: string
  language: string
  /** Tag BCP 47 untuk pelafalan, misalnya jv-ID atau su-ID. */
  speechLang: string
  /** Petikan aksara asli yang ditampilkan besar di halaman detail. */
  script: string | null
  summary: string
  contentLocal: string
  contentId: string
  audioUrl: string | null
  sourceName: string
  sourceUrl: string | null
  recordedYear: number | null
  licenseType: string
  verificationStatus: VerificationStatus
  contributorName: string | null
  curatorNote: string | null
  quiz: QuizQuestion[]
  createdAt: string
  updatedAt: string
}

export type ArchiveSummary = Pick<
  Archive,
  'slug' | 'title' | 'category' | 'region' | 'language' | 'summary'
> & { openingLine: string; hasQuiz: boolean; hasRecording: boolean }

export interface Recording {
  mime: string
  data: Uint8Array<ArrayBuffer>
}
