import { lines, PUBLIC_DOMAIN, TEAM_TEXT, type SeedArchive } from '@/data/archives/shared'

export const KALIMANTAN_ARCHIVES: SeedArchive[] = [
  {
    slug: 'isen-mulang',
    title: 'Isen Mulang dan rumah bersama',
    category: 'Bahasa & Audio',
    region: 'Kalimantan Tengah',
    language: 'Dayak Ngaju',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Tiga ungkapan yang sering terdengar di Kalimantan Tengah, dari semboyan provinsi sampai cara hidup di rumah betang.',
    contentLocal: lines(
      'Isen mulang',
      'Huma betang',
      'Belom bahadat',
    ),
    contentId: lines(
      'Pantang mundur',
      'Rumah besar yang dihuni banyak keluarga',
      'Hidup beradat',
    ),
    sourceName: 'Lambang Provinsi Kalimantan Tengah; tradisi lisan Dayak Ngaju',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Lambang_Kalimantan_Tengah',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Apa arti "isen mulang"?',
        options: ['Selamat datang', 'Pantang mundur', 'Mari makan', 'Terima kasih'],
        answerIndex: 1,
        explanation: 'Ungkapan ini menjadi semboyan Provinsi Kalimantan Tengah.',
      },
      {
        question: 'Siapa yang tinggal di huma betang?',
        options: ['Satu orang', 'Hanya tamu', 'Banyak keluarga', 'Hanya kepala adat'],
        answerIndex: 2,
        explanation: 'Rumah betang memanjang dan dihuni bersama.',
      },
      {
        question: '"Belom bahadat" mengajak orang untuk apa?',
        options: ['Hidup beradat', 'Pindah rumah', 'Berdagang', 'Berburu'],
        answerIndex: 0,
        explanation: '"Belom" berarti hidup, "bahadat" berarti beradat.',
      },
    ],
  },
  {
    slug: 'waja-sampai-kaputing',
    title: 'Waja sampai kaputing',
    category: 'Bahasa & Audio',
    region: 'Kalimantan Selatan',
    language: 'Banjar',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Semboyan yang dikaitkan dengan Pangeran Antasari dalam Perang Banjar, dan masih dipakai untuk pekerjaan sehari-hari.',
    contentLocal: lines(
      'Haram manyarah,',
      'waja sampai kaputing.',
    ),
    contentId: lines(
      'Pantang menyerah,',
      'teguh seperti baja sampai ke ujungnya.',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Waja sampai kaputing',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Waja_sampai_kaputing',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Apa arti "waja"?',
        options: ['Kayu', 'Baja', 'Emas', 'Air'],
        answerIndex: 1,
        explanation: 'Baja melambangkan kekuatan dan ketahanan.',
      },
      {
        question: 'Kepada siapa semboyan ini dikaitkan?',
        options: ['Pangeran Antasari', 'Sam Ratulangi', 'Pattimura', 'Teuku Umar'],
        answerIndex: 0,
        explanation: 'Pangeran Antasari memimpin perlawanan dalam Perang Banjar.',
      },
      {
        question: 'Apa pesan "sampai kaputing"?',
        options: ['Berangkat pagi', 'Pulang cepat', 'Menuntaskan sampai akhir', 'Berbagi tugas'],
        answerIndex: 2,
        explanation: '"Kaputing" berarti ujung atau akhir.',
      },
    ],
  },
  {
    slug: 'erau-kutai',
    title: 'Erau, pesta riuh di Tenggarong',
    category: 'Tradisi',
    region: 'Kalimantan Timur',
    language: 'Kutai',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Perayaan Kesultanan Kutai ini bermula dari upacara seorang anak raja yang pertama kali menginjak tanah.',
    contentLocal: lines(
      'Eroh',
      'Tijak tanah',
      'Mandi ke tepian',
    ),
    contentId: lines(
      'Ramai, riuh, penuh sukacita',
      'Upacara pertama kali menginjak tanah',
      'Upacara mandi di tepi sungai',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Erau',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Erau',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Kata Kutai "eroh" menggambarkan suasana apa?',
        options: ['Sepi', 'Tegang', 'Ramai penuh sukacita', 'Sedih'],
        answerIndex: 2,
        explanation: 'Dari kata itulah nama Erau berasal.',
      },
      {
        question: 'Di kota mana Erau dipusatkan?',
        options: ['Tenggarong', 'Balikpapan', 'Bontang', 'Samarinda'],
        answerIndex: 0,
        explanation: 'Tenggarong adalah pusat Kesultanan Kutai Kartanegara.',
      },
      {
        question: 'Erau pertama diadakan untuk siapa?',
        options: ['Tamu Belanda', 'Aji Batara Agung Dewa Sakti', 'Para pedagang', 'Pembuat perahu'],
        answerIndex: 1,
        explanation: 'Upacara itu digelar ketika ia berusia lima tahun.',
      },
    ],
  },
  {
    slug: 'iraw-tengkayu',
    title: 'Iraw Tengkayu, perahu tujuh haluan',
    category: 'Tradisi',
    region: 'Kalimantan Utara',
    language: 'Tidung',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Orang Tidung di Tarakan mengarak perahu hias keliling kota, lalu menghanyutkannya ke laut.',
    contentLocal: lines(
      'Iraw',
      'Tengkayu',
      'Padaw tuju dulung',
    ),
    contentId: lines(
      'Perayaan atau pesta',
      'Pulau kecil yang dikelilingi laut',
      'Perahu tujuh haluan',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Iraw Tengkayu',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Iraw_Tengkayu',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Pulau apa yang dimaksud "tengkayu"?',
        options: ['Nunukan', 'Tarakan', 'Sebatik', 'Derawan'],
        answerIndex: 1,
        explanation: 'Tengkayu berarti pulau kecil, dan yang dimaksud adalah Tarakan.',
      },
      {
        question: 'Angka tujuh pada perahu melambangkan apa?',
        options: ['Jumlah raja', 'Jumlah sungai', 'Jumlah penari', 'Hari dalam seminggu'],
        answerIndex: 3,
        explanation: 'Tujuh hari yang berulang menggambarkan perjalanan hidup.',
      },
      {
        question: 'Apa warna yang dipasang paling atas?',
        options: ['Kuning', 'Hitam', 'Biru', 'Putih'],
        answerIndex: 0,
        explanation: 'Bagi orang Tidung, kuning melambangkan kehormatan.',
      },
    ],
  },
]
