import { lines, TEAM_TEXT, type SeedArchive } from '@/data/archives/shared'

export const BALI_NUSRA_ARCHIVES: SeedArchive[] = [
  {
    slug: 'bau-nyale',
    title: 'Bau Nyale, menangkap cacing Putri Mandalika',
    category: 'Tradisi',
    region: 'Nusa Tenggara Barat',
    language: 'Sasak',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Sekali setahun warga Lombok turun ke Pantai Seger mencari cacing laut, yang dalam cerita adalah jelmaan Putri Mandalika.',
    contentLocal: lines(
      'Bau',
      'Nyale',
    ),
    contentId: lines(
      'Menangkap',
      'Cacing laut yang muncul sekitar Februari dan Maret',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Bau Nyale',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Bau_Nyale',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Apa arti "bau" dalam bahasa Sasak?',
        options: ['Aroma', 'Menangkap', 'Memasak', 'Berlari'],
        answerIndex: 1,
        explanation: 'Kata ini tidak ada hubungannya dengan bau dalam bahasa Indonesia.',
      },
      {
        question: 'Nyale adalah hewan apa?',
        options: ['Kepiting', 'Ikan pari', 'Cacing laut', 'Kerang'],
        answerIndex: 2,
        explanation: 'Nyale adalah cacing laut bersekat.',
      },
      {
        question: 'Dalam cerita, nyale jelmaan siapa?',
        options: ['Putri Mandalika', 'Dewi Sri', 'Roro Jonggrang', 'Putri Naga'],
        answerIndex: 0,
        explanation: 'Sang putri memilih laut supaya para pangeran tidak berperang.',
      },
    ],
  },
  {
    slug: 'sasando-rote',
    title: 'Sasando, dawai di dalam daun lontar',
    category: 'Kriya',
    region: 'Nusa Tenggara Timur',
    language: 'Rote',
    speechLang: 'id-ID',
    script: null,
    summary:
      'Alat musik petik dari Pulau Rote. Tabungnya bambu, ruang gemanya anyaman daun lontar.',
    contentLocal: lines(
      'Sasandu',
      'Senda',
      'Haik',
    ),
    contentId: lines(
      'Alat yang bergetar atau berbunyi',
      'Penyangga dawai yang menentukan tinggi nada',
      'Wadah daun lontar tempat bunyi bergema',
    ),
    sourceName: 'Wikipedia bahasa Indonesia, Sasando',
    sourceUrl:
      'https://id.wikipedia.org/wiki/Sasando',
    recordedYear: null,
    licenseType: TEAM_TEXT,
    quiz: [
      {
        question: 'Dari daun apa ruang gema sasando dibuat?',
        options: ['Pisang', 'Lontar', 'Jati', 'Pandan'],
        answerIndex: 1,
        explanation: 'Anyaman daun lontar itu disebut haik.',
      },
      {
        question: 'Bagaimana sasando dimainkan?',
        options: ['Dipetik', 'Ditiup', 'Dipukul', 'Digesek'],
        answerIndex: 0,
        explanation: 'Pemain memetik dawainya dengan jari kedua tangan.',
      },
      {
        question: 'Apa tugas senda?',
        options: ['Menutup tabung', 'Menggantung alat', 'Menyangga dawai', 'Menghias daun'],
        answerIndex: 2,
        explanation: 'Letak senda membuat tiap dawai bernada berbeda.',
      },
    ],
  },
]
