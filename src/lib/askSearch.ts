import type { Book } from '@/lib/bookTypes'
import type { Archive } from '@/lib/types'

export interface Passage {
  title: string
  href: string
  // Daerah, bahasa, dan jenis. Lebih berbobot daripada isi.
  labels: string
  text: string
  // Jawaban singkat yang bisa ditampilkan apa adanya tanpa AI.
  summary: string
}

const guide = (title: string, href: string, labels: string, text: string): Passage => ({
  title,
  href,
  labels,
  text,
  summary: text,
})

export const ABOUT = guide(
  'Tentang Opus',
  '/',
  'sistem situs web website aplikasi opus tujuan fungsi kegunaan manfaat guna fitur dibuat pembuat harimau maskot kamu anda',
  'Opus adalah perpustakaan online untuk budaya dan literasi daerah Indonesia. Tujuannya menyimpan ungkapan, naskah, kriya, dan tradisi dalam bahasa aslinya, lengkap dengan terjemahan, pelafalan, dan sumbernya, serta memberi warga jalan untuk menambah koleksi. Isinya arsip dan 38 buku dari 38 provinsi, kuis, planet 3D, dan ruang perpustakaan 3D. Situs ini gratis, bisa dipakai siapa saja, dan dibuat untuk IT Competition 2026. Pemandunya Harimau Opus.',
)

const GUIDES: Passage[] = [
  ABOUT,
  guide(
    'Perpustakaan',
    '/perpustakaan',
    'cara pinjam meminjam buku unduh pdf rak kembalikan perpustakaan',
    'Bab pertama setiap buku bebas dibaca. Untuk membaca lanjutannya atau mengunduh PDF, masuk dulu lalu tekan Pinjam buku. Batasnya tiga buku selama tujuh hari, dan buku bisa dikembalikan lebih awal.',
  ),
  guide(
    'Akun',
    '/akun',
    'cara daftar masuk login akun google kata sandi',
    'Daftar dan masuk ada di halaman Akun, memakai nama pengguna dan kata sandi atau akun Google. Setelah masuk, halaman ini menampilkan buku pinjaman, sisa hari, arsip tersimpan, dan hasil kuis. Membaca arsip, menyimpannya, mengerjakan kuis, dan membuka bab pertama buku tidak perlu akun.',
  ),
  guide(
    'Kontribusi',
    '/kontribusi',
    'cara kirim mengirim kontribusi menambah arsip rekaman suara kurator verifikasi',
    'Siapa pun bisa mengirim cerita, ungkapan, atau tradisi lewat halaman Kontribusi, lengkap dengan rekaman suara. Kurator memeriksa kiriman sebelum tampil di koleksi, dan pengirim bisa memantau statusnya.',
  ),
  guide(
    'Jelajah',
    '/jelajah',
    'planet jelajah 3d pameran main berjalan berlayar joystick',
    'Halaman Jelajah berisi planet 3D berbentuk kepulauan Indonesia dengan tujuh pameran dan aset budaya dari 38 provinsi. Pilih provinsinya di bagian bawah layar. Gerakkan tokoh dengan papan ketik di laptop atau joystick di ponsel.',
  ),
  guide(
    'Koleksi',
    '/',
    'katalog koleksi cari menyaring filter simpan kuis dengar pelafalan',
    'Di halaman Koleksi, arsip bisa dicari, disaring menurut kategori dan daerah, lalu disimpan. Di dalam arsip ada tombol dengar di tiap baris, terjemahan, sumber, dan kuis tiga soal.',
  ),
  guide(
    'Privasi',
    '/privasi',
    'privasi data pribadi aman keamanan disimpan hapus',
    'Opus hanya menyimpan data yang diperlukan untuk akun, pinjaman, dan kiriman arsip. Opus tidak menyimpan isi obrolan dengan harimau, tetapi bila AI Gemini dicentang, pertanyaannya dikirim ke Google dan bisa dipakai Google untuk mengembangkan layanannya. Rincian dan cara menghapus data ada di halaman Privasi.',
  ),
]

export function toPassages(archives: readonly Archive[], books: readonly Book[]): Passage[] {
  return [
    ...archives.map((archive) => ({
      title: archive.title,
      href: `/arsip/${archive.slug}`,
      labels: `arsip ${archive.region} ${archive.language} ${archive.category}`,
      summary: archive.summary,
      text: [archive.summary, archive.contentLocal, archive.contentId].filter(Boolean).join('\n'),
    })),
    // Isi bab lanjutan tidak ikut karena hanya untuk peminjam.
    ...books.map((book) => ({
      title: book.title,
      href: `/buku/${book.slug}`,
      labels: `buku ${book.province} ${book.genre}`,
      summary: book.summary,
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
  dong gimana hai halo ini itu jelaskan juga ka kah kak kalau kapan karena ke kenapa kok lagi mana mau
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

// Imbuhan sederhana: "legendanya" tetap bertemu "legenda".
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
  const current = passages.find(({ href }) => /^\/(arsip|buku)\//.test(href) && href === options.currentPath)
  // Sapaan seperti "halo" tidak menyisakan kata kunci, jadi harimau memperkenalkan Opus.
  if (terms.size === 0 && !current) return passages.filter((passage) => passage === ABOUT)
  return current ? [...found.filter((passage) => passage !== current).slice(0, count - 1), current] : found.slice(0, count)
}
