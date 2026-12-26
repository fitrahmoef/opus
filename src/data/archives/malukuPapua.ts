import { lines, PUBLIC_DOMAIN, TEAM_TEXT, type SeedArchive } from '@/data/archives/shared'

export const MALUKU_PAPUA_ARCHIVES: SeedArchive[] = [
  {
    slug: 'hidop-basudara',
    title: 'Ale rasa beta rasa',
    category: 'Bahasa & Audio',
    region: 'Maluku',
    language: 'Melayu Ambon',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Tiga ungkapan yang diucapkan saat dua negeri memperbarui ikatan pela, juga ketika agamanya berbeda.',
    contentLocal: lines(
      'Ale rasa, beta rasa.',
      'Potong di kuku, rasa di daging.',
      'Sagu salempeng patah dua.',
    ),
    contentId: lines(
      'Yang kamu rasakan, aku rasakan juga.',
      'Dipotong di kuku, terasa sampai ke daging.',
      'Selempeng sagu dipatah untuk berdua.',
    ),
    sourceName: 'ANTARA Maluku, tradisi bakupukul manyapu',
    sourceUrl:
      'https://ambon.antaranews.com/berita/262357/tradisi-pemersatu-di-maluku-itu-bernama-bakupukul-manyapu',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Siapa yang disebut "beta"?',
        options: ['Kamu', 'Aku', 'Mereka', 'Kakek'],
        answerIndex: 1,
        explanation: '"Ale" berarti kamu, "beta" berarti aku.',
      },
      {
        question: 'Ungkapan sagu mengajarkan apa?',
        options: ['Berbagi', 'Berhemat', 'Berlomba', 'Berdiam diri'],
        answerIndex: 0,
        explanation: 'Selempeng pun tetap dibagi dua.',
      },
      {
        question: 'Apa itu pela?',
        options: ['Jenis perahu', 'Makanan', 'Ikatan persaudaraan antarnegeri', 'Tarian perang'],
        answerIndex: 2,
        explanation: 'Dua negeri atau lebih bersumpah untuk saling membantu.',
      },
    ],
  },
  {
    slug: 'marimoi-ngone-futuru',
    title: 'Marimoi ngone futuru',
    category: 'Bahasa & Audio',
    region: 'Maluku Utara',
    language: 'Ternate',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Semboyan yang tertulis di lambang Provinsi Maluku Utara, tentang kekuatan orang yang bersatu.',
    contentLocal: 'Marimoi ngone futuru.',
    contentId: 'Bersatu, kita teguh.',
    sourceName: 'Lambang Provinsi Maluku Utara',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Lambang_Maluku_Utara',
    recordedYear: 1999,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Di mana semboyan ini bisa dilihat?',
        options: ['Uang kertas', 'Lambang provinsi', 'Bungkus pala', 'Layar kapal'],
        answerIndex: 1,
        explanation: 'Semboyan ini tertulis di lambang Maluku Utara.',
      },
      {
        question: 'Apa pesannya?',
        options: ['Rajin menabung', 'Bersatu itu kuat', 'Berlayar jauh', 'Jangan tidur larut'],
        answerIndex: 1,
        explanation: 'Bersatu, kita teguh.',
      },
      {
        question: 'Tahun berapa Provinsi Maluku Utara berdiri?',
        options: ['1999', '1945', '1965', '2012'],
        answerIndex: 0,
        explanation: 'Angka 1999 ikut tertulis di lambangnya.',
      },
    ],
  },
  {
    slug: 'igya-ser-hanjop',
    title: 'Igya ser hanjop, berdiri menjaga batas',
    category: 'Tradisi',
    region: 'Papua Barat',
    language: 'Hatam',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Orang Arfak membagi hutannya: ada yang tidak boleh disentuh, ada yang diambil secukupnya, ada yang untuk kebun.',
    contentLocal: lines(
      'Igya',
      'Ser',
      'Hanjop',
    ),
    contentId: lines(
      'Berdiri',
      'Menjaga',
      'Batas',
    ),
    sourceName: 'EcoNusa, Igya Ser Hanjop',
    sourceUrl:
      'https://econusa.id/en/ecoblogs/igya-ser-hanjop-arfak-tribes-ecological-management/',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa arti "hanjop"?',
        options: ['Hutan', 'Batas', 'Kebun', 'Burung'],
        answerIndex: 1,
        explanation: 'Seluruh ungkapan berarti berdiri menjaga batas.',
      },
      {
        question: 'Siapa yang menjalankan aturan ini?',
        options: ['Orang Asmat', 'Orang Dani', 'Orang Arfak', 'Orang Biak'],
        answerIndex: 2,
        explanation: 'Suku-suku Arfak tinggal di Pegunungan Arfak.',
      },
      {
        question: 'Mengapa hutannya dibagi-bagi?',
        options: ['Supaya hutan tetap terjaga', 'Supaya mudah dijual', 'Supaya cepat habis', 'Supaya jadi lapangan'],
        answerIndex: 0,
        explanation: 'Tiap bagian punya aturan pemakaian sendiri.',
      },
    ],
  },
  {
    slug: 'sasi-raja-ampat',
    title: 'Sasi laut Raja Ampat',
    category: 'Tradisi',
    region: 'Papua Barat Daya',
    language: 'Beragam bahasa Raja Ampat',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Laut ditutup dulu supaya isinya sempat besar. Di Kapatcol, Misool, para mama yang mengelolanya. Teks bahasa daerahnya masih kami cari.',
    contentLocal: '',
    contentId: lines(
      'Sasi adalah larangan mengambil hasil alam tertentu sampai waktu yang disepakati.',
      'Di Kampung Kapatcol, sasi laut dikelola kelompok perempuan Waifuna.',
      'Selama sasi ditutup, teripang, lobster, dan lola tidak boleh diambil.',
      'Setelah dibuka beberapa hari, laut ditutup kembali.',
    ),
    sourceName: 'ANTARA, panen sasi kelompok perempuan Raja Ampat',
    sourceUrl:
      'https://www.antaranews.com/berita/2762017/kelompok-perempuan-raja-ampat-panen-biota-laut-hasil-konservasi-adat',
    recordedYear: 2022,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa tujuan sasi?',
        options: ['Memberi waktu hasil alam pulih', 'Menaikkan harga', 'Mengusir tamu', 'Membangun dermaga'],
        answerIndex: 0,
        explanation: 'Hewan laut punya kesempatan tumbuh dan berkembang biak.',
      },
      {
        question: 'Siapa yang mengelola sasi laut di Kapatcol?',
        options: ['Pedagang', 'Kelompok perempuan Waifuna', 'Kapten kapal', 'Anak sekolah'],
        answerIndex: 1,
        explanation: 'Para mama di Kapatcol mengatur kapan laut ditutup dan dibuka.',
      },
      {
        question: 'Hewan mana yang dilindungi selama sasi di sana?',
        options: ['Kuda', 'Ayam hutan', 'Teripang', 'Rusa'],
        answerIndex: 2,
        explanation: 'Teripang, lobster, dan lola tidak boleh diambil saat sasi ditutup.',
      },
    ],
  },
  {
    slug: 'ukiran-asmat',
    title: 'Ukiran Asmat, leluhur dalam kayu',
    category: 'Kriya',
    region: 'Papua Selatan',
    language: 'Asmat',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Pemahat Asmat mengukir leluhur dan perahu arwah. Motifnya bercerita tentang orang yang sudah tiada.',
    contentLocal: lines(
      'Mbis',
      'Wuramon',
    ),
    contentId: lines(
      'Ukiran yang menggambarkan leluhur',
      'Motif perahu arwah',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Suku Asmat',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Suku_Asmat',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Siapa yang digambarkan dalam mbis?',
        options: ['Hewan buruan', 'Leluhur', 'Pedagang', 'Bintang'],
        answerIndex: 1,
        explanation: 'Mbis mengambil tema nenek moyang.',
      },
      {
        question: 'Motif wuramon berbentuk apa?',
        options: ['Perahu', 'Rumah', 'Pohon', 'Ikan'],
        answerIndex: 0,
        explanation: 'Wuramon menggambarkan perahu arwah.',
      },
      {
        question: 'Dari bahan apa ukiran Asmat dibuat?',
        options: ['Batu', 'Tanah liat', 'Kayu', 'Logam'],
        answerIndex: 2,
        explanation: 'Suku Asmat dikenal lewat ukiran kayunya.',
      },
    ],
  },
  {
    slug: 'nama-kamoro',
    title: 'Kamoro dan sungai yang memberi nama',
    category: 'Bahasa & Audio',
    region: 'Papua Tengah',
    language: 'Kamoro',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Di pesisir Mimika, nama suku dan nama daerah menyimpan kata air, arus, dan hidup.',
    contentLocal: lines(
      'Kamoroaiku',
      'Mimi',
      'Aika',
    ),
    contentId: lines(
      'Orang hidup',
      'Air',
      'Arus',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Suku Kamoro',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Suku_Kamoro',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Nama daerah apa yang berasal dari "mimi" dan "aika"?',
        options: ['Mimika', 'Merauke', 'Manokwari', 'Misool'],
        answerIndex: 0,
        explanation: 'Mimiaika, nama sungainya, menjadi Mimika.',
      },
      {
        question: 'Apa arti "mimi"?',
        options: ['Api', 'Tanah', 'Air', 'Angin'],
        answerIndex: 2,
        explanation: 'Bersama "aika", artinya menjadi air yang berarus.',
      },
      {
        question: 'Di mana orang Kamoro tinggal?',
        options: ['Puncak gunung', 'Pesisir selatan Papua', 'Pulau Jawa', 'Danau Toba'],
        answerIndex: 1,
        explanation: 'Mereka hidup di antara hutan, rawa bakau, dan muara.',
      },
    ],
  },
  {
    slug: 'bakar-batu',
    title: 'Bakar batu, satu masakan banyak nama',
    category: 'Tradisi',
    region: 'Papua Pegunungan',
    language: 'Beragam bahasa pegunungan',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Batu dibakar sampai membara, lalu ditumpuk bersama ubi dan sayur. Tiap daerah punya sebutannya sendiri.',
    contentLocal: lines(
      'Kit oba isogoa',
      'Lago lakwi',
      'Kerep kan',
      'Hupon',
    ),
    contentId: lines(
      'Sebutan di Wamena',
      'Sebutan orang Lani di Tolikara',
      'Sebutan di Nduga',
      'Sebutan di Pegunungan Bintang',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Bakar Batu',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Bakar_Batu',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa yang memasak makanan dalam bakar batu?',
        options: ['Batu panas', 'Sinar matahari', 'Air mendidih', 'Minyak'],
        answerIndex: 0,
        explanation: 'Batu membara ditumpuk di antara lapisan makanan.',
      },
      {
        question: 'Di daerah mana sebutan "hupon" dipakai?',
        options: ['Wamena', 'Nduga', 'Pegunungan Bintang', 'Tolikara'],
        answerIndex: 2,
        explanation: 'Tiap daerah punya nama sendiri untuk tradisi yang sama.',
      },
      {
        question: 'Untuk apa bakar batu diadakan?',
        options: ['Membuat jalan', 'Bersyukur dan berkumpul', 'Mencari emas', 'Membuat perahu'],
        answerIndex: 1,
        explanation: 'Satu kampung memasak lalu makan bersama.',
      },
    ],
  },
]
