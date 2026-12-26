import { lines, PUBLIC_DOMAIN, TEAM_TEXT, type SeedArchive } from '@/data/archives/shared'

export const JAWA_ARCHIVES: SeedArchive[] = [
  {
    slug: 'pikukuh-baduy',
    title: 'Pikukuh Baduy, menjaga gunung dan lembah',
    category: 'Bahasa & Audio',
    region: 'Banten',
    language: 'Sunda',
    speechLang: 'su-ID',
    script: null,
    summary:
      'Aturan leluhur orang Kanekes di Kabupaten Lebak. Intinya: jangan mengubah yang sudah pas.',
    contentLocal: lines(
      'Gunung teu meunang dilebur,',
      'lebak teu meunang diruksak,',
      'lojor teu meunang dipotong,',
      'pondok teu meunang disambung.',
    ),
    contentId: lines(
      'Gunung tidak boleh dihancurkan,',
      'lembah tidak boleh dirusak,',
      'yang panjang tidak boleh dipotong,',
      'yang pendek tidak boleh disambung.',
    ),
    sourceName: 'Tradisi lisan Baduy; Wikipedia, Pikukuh Baduy',
    sourceUrl:
      'https://en.wikipedia.org/wiki/Pikukuh_Baduy',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Apa arti "teu meunang"?',
        options: ['Harus segera', 'Tidak boleh', 'Sudah selesai', 'Boleh saja'],
        answerIndex: 1,
        explanation: 'Setiap baris adalah larangan.',
      },
      {
        question: 'Apa arti "lebak"?',
        options: ['Lembah', 'Langit', 'Ladang', 'Laut'],
        answerIndex: 0,
        explanation: 'Lebak berarti lembah atau tanah rendah, dan juga menjadi nama kabupatennya.',
      },
      {
        question: 'Apa pesan dua baris terakhir?',
        options: ['Rajin menenun', 'Membangun jembatan', 'Berani merantau', 'Menerima sesuatu apa adanya'],
        answerIndex: 3,
        explanation: 'Yang panjang dan yang pendek dibiarkan seperti semula.',
      },
    ],
  },
  {
    slug: 'palang-pintu',
    title: 'Palang Pintu, silat dan pantun sebelum akad',
    category: 'Tradisi',
    region: 'DKI Jakarta',
    language: 'Betawi',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Pengantin laki-laki belum boleh masuk sebelum jawaranya menang silat dan pandai berpantun.',
    contentLocal: lines(
      'Rombongan penganten laki dicegat di depan rumah.',
      'Jawara dua pihak adu silat ame pantun.',
      'Kalo palangnye udeh kebuka, baru boleh masuk.',
    ),
    contentId: lines(
      'Rombongan pengantin laki-laki dihadang di depan rumah.',
      'Jawara kedua pihak beradu silat dan pantun.',
      'Kalau palangnya sudah terbuka, barulah boleh masuk.',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Buka palang pintu',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Buka_palang_pintu',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa saja yang diadu dalam Palang Pintu?',
        options: ['Lari dan renang', 'Silat dan pantun', 'Catur dan teka-teki', 'Masak dan jahit'],
        answerIndex: 1,
        explanation: 'Jawara harus kuat sekaligus pandai berbalas kata.',
      },
      {
        question: 'Apa arti kata Betawi "ame" dalam teks di atas?',
        options: ['Dan', 'Tetapi', 'Nenek', 'Rumah'],
        answerIndex: 0,
        explanation: '"Silat ame pantun" berarti silat dan pantun.',
      },
      {
        question: 'Siapa yang dihadang?',
        options: ['Penghulu', 'Tetangga', 'Rombongan pengantin laki-laki', 'Juru masak'],
        answerIndex: 2,
        explanation: 'Tradisi ini melambangkan ujian bagi pihak laki-laki.',
      },
    ],
  },
  {
    slug: 'reog-ponorogo',
    title: 'Reog Ponorogo dan topeng yang digigit',
    category: 'Tradisi',
    region: 'Jawa Timur',
    language: 'Jawa',
    speechLang: 'jv-ID',
    script: null,
    summary:
      'Topeng kepala singa berhias bulu merak ini beratnya puluhan kilogram, dan penarinya menahannya dengan gigi.',
    contentLocal: lines(
      'Réyog iku kesenian saka Ponorogo.',
      'Topèngé awujud sirah singa, dipaèsi wulu merak.',
      'Boboté nganti sèket kilogram.',
      'Penariné nyangga topèng nganggo untu.',
    ),
    contentId: lines(
      'Reog adalah kesenian dari Ponorogo.',
      'Topengnya berwujud kepala singa, dihiasi bulu merak.',
      'Beratnya sampai lima puluh kilogram.',
      'Penarinya menahan topeng dengan gigi.',
    ),
    sourceName: 'UNESCO, Reog Ponorogo performing art (Warisan Budaya Takbenda)',
    sourceUrl:
      'https://ich.unesco.org/en/USL/reog-ponorogo-performing-art-01969',
    recordedYear: 2024,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Hiasan apa yang ada di atas topeng Reog?',
        options: ['Daun lontar', 'Bulu merak', 'Kain batik', 'Bunga melati'],
        answerIndex: 1,
        explanation: '"Wulu merak" berarti bulu merak.',
      },
      {
        question: 'Apa arti kata Jawa "untu"?',
        options: ['Tangan', 'Leher', 'Gigi', 'Bahu'],
        answerIndex: 2,
        explanation: 'Penari menggigit penyangga di bagian dalam topeng.',
      },
      {
        question: 'Dari kabupaten mana Reog ini berasal?',
        options: ['Ponorogo', 'Malang', 'Jember', 'Tuban'],
        answerIndex: 0,
        explanation: 'Nama daerahnya melekat pada nama keseniannya.',
      },
    ],
  },
]
