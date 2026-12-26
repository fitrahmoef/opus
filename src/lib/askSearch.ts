import type { Book } from '@/lib/bookTypes'
import type { Archive } from '@/lib/types'

export interface Passage {
  title: string
  href: string
  /** Daerah, bahasa, dan jenis. Lebih berbobot daripada isi. */
  labels: string
  text: string
}

const GUIDES: Passage[] = [
  {
    title: 'Perpustakaan',
    href: '/perpustakaan',
    labels: 'cara pinjam meminjam buku unduh pdf rak kembalikan perpustakaan',
    text: 'Bab pertama setiap buku bebas dibaca. Untuk membaca lanjutannya atau mengunduh PDF, masuk dulu lalu tekan Pinjam buku. Batasnya tiga buku selama tujuh hari, dan buku bisa dikembalikan lebih awal.',
  },
  {
    title: 'Akun',
    href: '/akun',
    labels: 'cara daftar masuk login akun google kata sandi',
    text: 'Daftar dan masuk ada di halaman Akun, memakai nama pengguna dan kata sandi atau akun Google. Setelah masuk, halaman ini menampilkan buku pinjaman, sisa hari, dan arsip tersimpan.',
  },
  {
    title: 'Kontribusi',
    href: '/kontribusi',
    labels: 'cara kirim mengirim kontribusi menambah arsip rekaman suara kurator',
    text: 'Siapa pun bisa mengirim cerita, ungkapan, atau tradisi lewat halaman Kontribusi, lengkap dengan rekaman suara. Kurator memeriksa kiriman sebelum tampil di koleksi.',
  },
  {
    title: 'Jelajah',
    href: '/jelajah',
    labels: 'planet jelajah 3d pameran main berjalan berlayar joystick',
    text: 'Halaman Jelajah berisi planet 3D berbentuk kepulauan Indonesia dengan tujuh pameran. Gerakkan tokoh dengan papan ketik di laptop atau joystick di ponsel.',
  },
]

export function toPassages(archives: readonly Archive[], books: readonly Book[]): Passage[] {
  return [
    ...archives.map((archive) => ({
      title: archive.title,
      href: `/arsip/${archive.slug}`,
      labels: `arsip ${archive.region} ${archive.language} ${archive.category}`,
      text: [archive.summary, archive.contentLocal, archive.contentId].filter(Boolean).join('\n'),
    })),
    // Isi bab lanjutan tidak ikut karena hanya untuk peminjam.
    ...books.map((book) => ({
      title: book.title,
      href: `/buku/${book.slug}`,
      labels: `buku ${book.province} ${book.genre}`,
      text: [
        book.summary,
        `Judul bab berikutnya, khusus peminjam: ${book.chapters.slice(1).map(({ title }) => title).join('; ')}`,
        book.chapters[0].text,
      ].join('\n'),
    })),
    ...GUIDES,
  ]
}

const STOPWORDS = new Set(
  `ada adalah akan aku apa apakah atau bagaimana bagi bisa boleh ceritakan coba dalam dan dari dengan di dia
  dong gimana hai halo ini itu jelaskan juga ka kah kak kalau kamu kapan karena ke kenapa kok lagi mana mau
  mengapa nya oleh opus pada para saja sama saya sebuah sebutkan seperti siapa sih soal tahu tentang tolong
  untuk yang ya arti artinya maksud maksudnya`.split(/\s+/),
)

function toWords(text: string): string[] {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1)
}

/** Imbuhan sederhana: "legendanya" tetap bertemu "legenda". */
function isSameWord(left: string, right: string): boolean {
  if (left === right) return true
  const [short, long] = left.length < right.length ? [left, right] : [right, left]
  return short.length >= 4 && long.length - short.length <= 3 && long.startsWith(short)
}

export function searchPassages(
  passages: readonly Passage[],
  question: string,
  options: { previousQuestion?: string; currentPath?: string } = {},
  count = 4,
): Passage[] {
  const terms = new Map<string, number>()
  for (const word of toWords(options.previousQuestion ?? '')) terms.set(word, 0.4)
  for (const word of toWords(question)) terms.set(word, 1)
  for (const word of STOPWORDS) terms.delete(word)

  const indexed = passages.map((passage) => ({
    passage,
    fields: [
      { words: new Set(toWords(passage.title)), weight: 4 },
      { words: new Set(toWords(passage.labels)), weight: 3 },
      { words: new Set(toWords(passage.text)), weight: 1 },
    ],
  }))
  const scores = new Map<Passage, number>()
  for (const [term, weight] of terms) {
    const hits = indexed.flatMap(({ passage, fields }) => {
      const field = fields.find(({ words }) => [...words].some((word) => isSameWord(word, term)))
      return field ? [{ passage, points: field.weight }] : []
    })
    // Kata yang muncul di mana-mana hampir tidak membedakan apa pun.
    const rarity = Math.log(1 + passages.length / (hits.length || 1))
    for (const { passage, points } of hits) {
      scores.set(passage, (scores.get(passage) ?? 0) + points * rarity * weight)
    }
  }

  const ranked = [...scores].sort((a, b) => b[1] - a[1])
  const best = ranked[0]?.[1] ?? 0
  const found = ranked.filter(([, score]) => score >= best * 0.35).map(([passage]) => passage)
  const current = passages.find(({ href }) => href === options.currentPath)
  return [...new Set(current ? [current, ...found] : found)].slice(0, count)
}
