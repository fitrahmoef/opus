import { lines, PUBLIC_DOMAIN, TEAM_TEXT, type SeedArchive } from '@/data/archives/shared'

export const SULAWESI_ARCHIVES: SeedArchive[] = [
  {
    slug: 'kolintang-minahasa',
    title: 'Kolintang: tong, ting, tang',
    category: 'Kriya',
    region: 'Sulawesi Utara',
    language: 'Minahasa',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Nama alat musik bilah kayu ini datang dari bunyinya sendiri. Coba ucapkan ketiganya bergantian.',
    contentLocal: lines(
      'Tong',
      'Ting',
      'Tang',
    ),
    contentId: lines(
      'Nada rendah',
      'Nada tinggi',
      'Nada tengah',
    ),
    sourceName: 'UNESCO, Balafon and Kolintang (Warisan Budaya Takbenda)',
    sourceUrl:
      'https://ich.unesco.org/en/RL/cultural-practices-and-expressions-linked-to-balafon-and-kolintang-in-mali-burkina-faso-cote-d-ivoire-and-indonesia-02131',
    recordedYear: 2024,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Bunyi "ting" menandai nada apa?',
        options: ['Rendah', 'Tengah', 'Tinggi', 'Sumbang'],
        answerIndex: 2,
        explanation: 'Tong untuk rendah, tang untuk tengah, ting untuk tinggi.',
      },
      {
        question: 'Dari apa bilah kolintang dibuat?',
        options: ['Kayu', 'Perunggu', 'Bambu', 'Batu'],
        answerIndex: 0,
        explanation: 'Dipilih kayu yang ringan tetapi kuat.',
      },
      {
        question: 'Kolintang tercatat di UNESCO bersama alat musik apa dari Afrika Barat?',
        options: ['Djembe', 'Balafon', 'Kora', 'Mbira'],
        answerIndex: 1,
        explanation: 'Balafon juga alat musik bilah kayu yang dipukul.',
      },
    ],
  },
  {
    slug: 'nosarara-nosabatutu',
    title: 'Nosarara nosabatutu',
    category: 'Bahasa & Audio',
    region: 'Sulawesi Tengah',
    language: 'Kaili',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Dua kata Kaili yang menjadi nama tugu perdamaian di Palu, pengingat bahwa warga pernah bertikai lalu berdamai.',
    contentLocal: lines(
      'Nosarara,',
      'nosabatutu.',
    ),
    contentId: lines(
      'Kita bersaudara,',
      'kita bersatu.',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Tugu Perdamaian Nosarara Nosabatutu',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Tugu_Perdamaian_Nosarara_Nosabatutu',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Apa arti "nosarara"?',
        options: ['Bersaudara', 'Berdagang', 'Berlayar', 'Bertani'],
        answerIndex: 0,
        explanation: 'Pasangannya, nosabatutu, berarti bersatu.',
      },
      {
        question: 'Di kota mana tugu dengan nama ini berdiri?',
        options: ['Manado', 'Palu', 'Kendari', 'Poso'],
        answerIndex: 1,
        explanation: 'Tugunya ada di perbukitan Tondo, Palu.',
      },
      {
        question: 'Bahasa apa yang dipakai semboyan ini?',
        options: ['Bugis', 'Mandar', 'Kaili', 'Tolaki'],
        answerIndex: 2,
        explanation: 'Kaili dituturkan di Lembah Palu dan sekitarnya.',
      },
    ],
  },
  {
    slug: 'falsafah-buton',
    title: 'Bolimo, urutan yang dijaga orang Buton',
    category: 'Bahasa & Audio',
    region: 'Sulawesi Tenggara',
    language: 'Wolio',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Falsafah Kesultanan Buton disusun seperti tangga: dari yang paling rela dilepas sampai yang paling dijaga.',
    contentLocal: lines(
      'Bolimo arataa somanamo karo,',
      'bolimo karo somanamo lipu,',
      'bolimo lipu somanamo sara,',
      'bolimo sara somanamo agama.',
    ),
    contentId: lines(
      'Harta boleh lepas asalkan diri selamat,',
      'diri boleh berkorban asalkan negeri selamat,',
      'negeri boleh susah asalkan pemerintahan tegak,',
      'pemerintahan boleh berganti asalkan agama terjaga.',
    ),
    sourceName: 'Falsafah Kesultanan Buton, dimuat Jurnal Kajian Keislaman UMS',
    sourceUrl:
      'https://jsr.ums.ac.id/jkk/article/download/792/492/4028',
    recordedYear: null,
    licenseType: PUBLIC_DOMAIN,
    quiz: [
      {
        question: 'Apa arti "lipu"?',
        options: ['Harta', 'Diri', 'Negeri', 'Agama'],
        answerIndex: 2,
        explanation: '"Karo somanamo lipu" menempatkan negeri di atas diri sendiri.',
      },
      {
        question: 'Apa yang disebut paling awal, sebagai yang paling rela dilepas?',
        options: ['Harta', 'Diri', 'Negeri', 'Pemerintahan'],
        answerIndex: 0,
        explanation: '"Arataa" berarti harta.',
      },
      {
        question: 'Apa yang ditempatkan di puncak?',
        options: ['Lipu', 'Agama', 'Karo', 'Sara'],
        answerIndex: 1,
        explanation: 'Urutannya berakhir pada agama.',
      },
    ],
  },
  {
    slug: 'perahu-sandeq',
    title: 'Sandeq, perahu runcing dari Mandar',
    category: 'Kriya',
    region: 'Sulawesi Barat',
    language: 'Mandar',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Lambungnya sempit dan bercadik, sehingga lincah di laut lepas. Teks bahasa daerahnya masih kami cari.',
    contentLocal: '',
    contentId: lines(
      'Sandeq adalah perahu layar bercadik milik nelayan Mandar.',
      'Namanya berarti runcing, sesuai bentuk lambungnya.',
      'Lebar lambungnya hanya setengah sampai satu meter, panjangnya lima sampai lima belas meter.',
      'Sebelum ada mesin, sandeq mengangkut orang dan barang antarpulau.',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Sandeq',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Sandeq',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa arti "sandeq"?',
        options: ['Runcing', 'Cepat', 'Biru', 'Besar'],
        answerIndex: 0,
        explanation: 'Nama itu menggambarkan bentuk lambungnya.',
      },
      {
        question: 'Suku mana yang membuat sandeq?',
        options: ['Toraja', 'Bajo', 'Mandar', 'Kaili'],
        answerIndex: 2,
        explanation: 'Sandeq adalah warisan bahari orang Mandar.',
      },
      {
        question: 'Apa ciri bentuk lambung sandeq?',
        options: ['Bundar dan pendek', 'Sempit dan panjang', 'Datar dan lebar', 'Bertingkat'],
        answerIndex: 1,
        explanation: 'Lebarnya paling banyak satu meter, panjangnya bisa lima belas meter.',
      },
    ],
  },
  {
    slug: 'karawo-gorontalo',
    title: 'Karawo, sulaman dari benang yang dicabut',
    category: 'Kriya',
    region: 'Gorontalo',
    language: 'Gorontalo',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Sebagian benang kain diiris dan dicabut dulu, lalu celahnya disulam. Motif besar bisa memakan waktu sepuluh hari.',
    contentLocal: lines(
      'Karawo',
      'Mokarawo',
    ),
    contentId: lines(
      'Sulaman dengan tangan',
      'Membuat sulaman karawo',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Karawo',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Karawo',
    recordedYear: 2011,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa yang dilakukan sebelum kain karawo disulam?',
        options: ['Dicelup', 'Benangnya diiris dan dicabut', 'Dijemur seminggu', 'Direbus'],
        answerIndex: 1,
        explanation: 'Celah dari benang yang dicabut menjadi tempat sulaman.',
      },
      {
        question: 'Apa arti "mokarawo"?',
        options: ['Menjual kain', 'Mencuci kain', 'Membuat sulaman', 'Memakai baju'],
        answerIndex: 2,
        explanation: 'Awalan "mo-" menandai pekerjaan.',
      },
      {
        question: 'Berapa lama motif besar biasanya dikerjakan?',
        options: ['Sekitar sepuluh hari', 'Satu jam', 'Satu malam', 'Satu tahun'],
        answerIndex: 0,
        explanation: 'Menghitung benang membutuhkan ketelitian dan waktu.',
      },
    ],
  },
]
