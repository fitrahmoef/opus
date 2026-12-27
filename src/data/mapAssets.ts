import type { MapAssetInput } from '@/lib/mapPlaces'

// Satu aset untuk tiap provinsi di luar tujuh pameran, ditambah Ngarot dan Wedhatama.
export const SEED_MAP_ASSETS: readonly (MapAssetInput & { slug: string })[] = [
  {
    slug: 'aceh',
    name: 'Rumoh Aceh',
    model: 'rumoh-aceh',
    region: 'Aceh',
    archiveSlug: 'saman-gayo',
    east: -3.42,
    north: 1.09,
    description:
      'Rumah panggung Aceh dari kayu. Kolong di bawahnya dipakai untuk menyimpan hasil panen, menumbuk padi, dan beristirahat.',
    sourceName: 'detikSumut, Mengenal Rumah Adat Aceh',
    sourceUrl: 'https://www.detik.com/sumut/budaya/d-6961659/mengenal-rumah-adat-aceh-ruang-elemen-hingga-makna-filosofisnya',
  },
  {
    slug: 'sumatera-barat',
    name: 'Rumah Gadang',
    model: 'rumah-gadang',
    region: 'Sumatera Barat',
    archiveSlug: 'papatah-minang',
    east: -2.72,
    north: 0.408,
    description:
      'Rumah kaum orang Minangkabau. Ujung atapnya yang melengkung disebut gonjong.',
    sourceName: 'Wikipedia, Rumah Gadang',
    sourceUrl: 'https://id.wikipedia.org/wiki/Rumah_gadang',
  },
  {
    slug: 'riau',
    name: 'Pacu Jalur',
    model: 'jalur',
    region: 'Riau',
    archiveSlug: 'pacu-jalur',
    east: -2.513,
    north: 0.566,
    description:
      'Perahu dari satu batang kayu utuh untuk berlomba di Batang Kuantan. Anak yang menari di haluan disebut Anak Coki atau Togak Luan.',
    sourceName: 'Kompas TV, Tradisi Pacu Jalur Riau',
    sourceUrl: 'https://www.kompas.tv/lifestyle/604099/mengenal-arti-aura-farming-istilah-gaul-viral-berkat-bocah-pacu-jalur-riau?page=all',
  },
  {
    slug: 'jambi',
    name: 'Candi Muaro Jambi',
    model: 'candi-bata',
    region: 'Jambi',
    archiveSlug: 'seloko-jambi',
    east: -2.342,
    north: 0.27,
    description:
      'Kompleks candi Buddha di tepi Batanghari. Candi aslinya disusun dari bata merah.',
    sourceName: 'Wikipedia, Kompleks Candi Muaro Jambi',
    sourceUrl: 'https://id.wikipedia.org/wiki/Kompleks_Candi_Muaro_Jambi',
  },
  {
    slug: 'bengkulu',
    name: 'Tabut Bengkulu',
    model: 'tabut',
    region: 'Bengkulu',
    archiveSlug: 'aksara-rejang',
    east: -2.473,
    north: 0.073,
    description:
      'Menara hias yang diarak setiap Muharam untuk mengenang Husain, cucu Nabi Muhammad.',
    sourceName: 'Jurnal JCSR UNIDA Gontor, Simbol dan Ritual dalam Tradisi Tabut di Bengkulu',
    sourceUrl: 'https://jcsr.journal.unida.gontor.ac.id/index.php/jcsr/article/view/70',
  },
  {
    slug: 'sumatera-selatan',
    name: 'Songket Palembang',
    model: 'kain',
    region: 'Sumatera Selatan',
    archiveSlug: 'songket-palembang',
    east: -2.174,
    north: 0.078,
    description:
      'Kain tenun berbenang emas. Benangnya diselipkan dengan tangan, dan tiap motif punya nama.',
    sourceName: 'Wikipedia, Songket',
    sourceUrl: 'https://id.wikipedia.org/wiki/Songket',
  },
  {
    slug: 'lampung',
    name: 'Siger Lampung',
    model: 'siger',
    region: 'Lampung',
    archiveSlug: 'piil-pesenggiri',
    east: -2.054,
    north: -0.159,
    description:
      'Mahkota berlekuk yang dipakai pengantin perempuan. Bentuknya juga dipakai pada gapura dan Menara Siger di Bakauheni.',
    sourceName: 'Wikipedia, Siger',
    sourceUrl: 'https://id.wikipedia.org/wiki/Siger',
  },
  {
    slug: 'bangka-belitung',
    name: 'Perahu Buang Jung',
    model: 'perahu',
    region: 'Kepulauan Bangka Belitung',
    archiveSlug: 'buang-jung',
    east: -1.886,
    north: 0.168,
    description:
      'Perahu kecil berisi persembahan yang dilepas suku Sawang ke laut menjelang musim barat.',
    sourceName: 'Wikipedia, Buang jung',
    sourceUrl: 'https://id.wikipedia.org/wiki/Buang_jung',
  },
  {
    slug: 'banten',
    name: 'Leuit Baduy',
    model: 'leuit',
    region: 'Banten',
    archiveSlug: 'pikukuh-baduy',
    east: -1.81,
    north: -0.575,
    description:
      'Lumbung padi orang Baduy di Kanekes. Padi di dalamnya bisa disimpan bertahun-tahun.',
    sourceName: 'Wikipedia, Leuit',
    sourceUrl: 'https://id.wikipedia.org/wiki/Leuit',
  },
  {
    slug: 'dki-jakarta',
    name: 'Ondel-ondel',
    model: 'ondel-ondel',
    region: 'DKI Jakarta',
    archiveSlug: 'palang-pintu',
    east: -1.4,
    north: -0.14,
    description:
      'Boneka besar Betawi yang diarak berpasangan. Dulu dibuat sebagai penolak bala.',
    sourceName: 'ANTARA, Sejarah ondel-ondel',
    sourceUrl: 'https://www.antaranews.com/berita/4824725/sejarah-ondel-ondel-sebagai-warisan-budaya-jakarta-yang-terus-hidup',
  },
  {
    slug: 'jawa-timur',
    name: 'Dadak Merak Reog',
    model: 'reog',
    region: 'Jawa Timur',
    archiveSlug: 'reog-ponorogo',
    east: 0.255,
    north: -1.058,
    description:
      'Topeng kepala singa berhias bulu merak dari Ponorogo. Penarinya menahan topeng ini dengan gigi.',
    sourceName: 'Wikipedia, Reog',
    sourceUrl: 'https://id.wikipedia.org/wiki/Reog_Ponorogo',
  },
  {
    slug: 'kalimantan-barat',
    name: 'Rumah Panjang Dayak',
    model: 'rumah-betang',
    region: 'Kalimantan Barat',
    archiveSlug: 'salam-dayak-kanayatn',
    east: -0.918,
    north: 0.524,
    description:
      'Satu rumah panggung yang dihuni banyak keluarga, dengan bilik yang berderet memanjang.',
    sourceName: 'Wikipedia, Rumah Betang',
    sourceUrl: 'https://id.wikipedia.org/wiki/Rumah_betang',
  },
  {
    slug: 'kalimantan-tengah',
    name: 'Talawang',
    model: 'talawang',
    region: 'Kalimantan Tengah',
    archiveSlug: 'isen-mulang',
    east: -0.79,
    north: 0.26,
    description:
      'Perisai kayu orang Dayak. Ukirannya dipercaya membangkitkan semangat dan melindungi pemiliknya.',
    sourceName: 'Liputan6, Mengenal Talawang',
    sourceUrl: 'https://www.liputan6.com/regional/read/5834661/mengenal-talawang-simbol-budaya-dan-alat-pertahanan-suku-dayak',
  },
  {
    slug: 'kalimantan-selatan',
    name: 'Rumah Bubungan Tinggi',
    model: 'bubungan-tinggi',
    region: 'Kalimantan Selatan',
    archiveSlug: 'waja-sampai-kaputing',
    east: -0.401,
    north: 0.136,
    description:
      'Rumah adat Banjar dengan atap tengah yang tinggi dan lancip. Di keraton Banjar dulu, bentuk ini menjadi kediaman raja.',
    sourceName: 'Wikipedia, Rumah Bubungan Tinggi',
    sourceUrl: 'https://id.wikipedia.org/wiki/Rumah_Bubungan_Tinggi',
  },
  {
    slug: 'kalimantan-timur',
    name: 'Lembuswana',
    model: 'lembuswana',
    region: 'Kalimantan Timur',
    archiveSlug: 'erau-kutai',
    east: -0.13,
    north: 0.42,
    description:
      'Makhluk dalam cerita Kutai yang berbelalai, bersayap, dan bermahkota. Ia menjadi lambang Kesultanan Kutai.',
    sourceName: 'Wikipedia, Lembuswana',
    sourceUrl: 'https://id.wikipedia.org/wiki/Lembuswana',
  },
  {
    slug: 'kalimantan-utara',
    name: 'Padaw Tuju Dulung',
    model: 'padaw',
    region: 'Kalimantan Utara',
    archiveSlug: 'iraw-tengkayu',
    east: -0.13,
    north: 0.81,
    description:
      'Perahu hias berhaluan tujuh dari Tarakan. Perahu ini diarak, lalu dihanyutkan ke laut saat Iraw Tengkayu.',
    sourceName: 'detikKalimantan, Iraw Tengkayu',
    sourceUrl: 'https://www.detik.com/kalimantan/budaya/d-8000731/iraw-tengkayu-tradisi-pesta-laut-yang-sarat-makna-dari-suku-tidung',
  },
  {
    slug: 'nusa-tenggara-barat',
    name: 'Lumbung Sasak',
    model: 'lumbung',
    region: 'Nusa Tenggara Barat',
    archiveSlug: 'bau-nyale',
    east: 1.41,
    north: -0.729,
    description:
      'Lumbung padi orang Sasak di Lombok. Atapnya melengkung tinggi, dan piringan kayu di tiangnya menghalangi tikus naik.',
    sourceName: 'Kemendikdasmen, Bumi Sasak di Nusa Tenggara Barat',
    sourceUrl: 'https://repositori.kemendikdasmen.go.id/8425/1/bumi%20sasak%20di%20nusa%20tenggara%20barat.pdf#page=30',
  },
  {
    slug: 'nusa-tenggara-timur',
    name: 'Sasando',
    model: 'sasando',
    region: 'Nusa Tenggara Timur',
    archiveSlug: 'sasando-rote',
    east: 1.987,
    north: -0.89,
    description:
      'Alat musik petik dari Pulau Rote. Dawainya mengelilingi tabung bambu, dan daun lontar menjadi ruang gemanya.',
    sourceName: 'Pemerintah Kabupaten Rote Ndao, Alat Musik Sasando',
    sourceUrl: 'https://rotendaokab.go.id/alat-musik-sasando.php',
  },
  {
    slug: 'sulawesi-utara',
    name: 'Kolintang',
    model: 'kolintang',
    region: 'Sulawesi Utara',
    archiveSlug: 'kolintang-minahasa',
    east: 1.075,
    north: 0.57,
    description:
      'Alat musik bilah kayu dari Minahasa. Namanya datang dari bunyinya: tong untuk nada rendah, ting nada tinggi, dan tang nada tengah.',
    sourceName: 'Indonesia Kaya, Kolintang',
    sourceUrl: 'https://indonesiakaya.com/pustaka-indonesia/kolintang-indahnya-nada-dari-minahasa/',
  },
  {
    slug: 'sulawesi-tengah',
    name: 'Arca Palindo',
    model: 'megalit',
    region: 'Sulawesi Tengah',
    archiveSlug: 'nosarara-nosabatutu',
    east: 0.724,
    north: 0.271,
    description:
      'Arca batu besar yang berdiri miring di Lembah Bada, Poso. Cara orang dulu membuatnya belum diketahui pasti.',
    sourceName: 'Dinas Pariwisata Sulawesi Tengah, Patung Palindo',
    sourceUrl: 'https://pariwisata.sultengprov.go.id/data-pariwisata/daya-tarik-wisata/dtw-kabupaten-poso/76-patung-palindo.html',
  },
  {
    slug: 'sulawesi-barat',
    name: 'Perahu Sandeq',
    model: 'sandeq',
    region: 'Sulawesi Barat',
    archiveSlug: 'perahu-sandeq',
    east: 0.27,
    north: 0.13,
    description:
      'Perahu layar bercadik nelayan Mandar. Lambungnya sempit dan runcing, sehingga lajunya kencang.',
    sourceName: 'Wikipedia, Sandeq',
    sourceUrl: 'https://id.wikipedia.org/wiki/Sandeq',
  },
  {
    slug: 'sulawesi-selatan',
    name: 'Tongkonan',
    model: 'tongkonan',
    region: 'Sulawesi Selatan',
    archiveSlug: 'aksara-lontara',
    east: 0.491,
    north: -0.134,
    description:
      'Rumah adat Toraja beratap melengkung. Tanduk di tiang depannya berasal dari kerbau yang dikurbankan saat upacara kematian keluarga.',
    sourceName: 'Jurnal Alliri UNM, Fungsi Sosial Rumah Adat Tongkonan',
    sourceUrl: 'https://ojs.unm.ac.id/JSB/article/view/47191',
  },
  {
    slug: 'sulawesi-tenggara',
    name: 'Benteng Keraton Buton',
    model: 'benteng',
    region: 'Sulawesi Tenggara',
    archiveSlug: 'falsafah-buton',
    east: 0.759,
    north: -0.048,
    description:
      'Benteng batu Kesultanan Buton di atas bukit Baubau. Dindingnya mengelilingi kampung yang masih dihuni.',
    sourceName: 'Cekricek, Benteng Keraton Buton',
    sourceUrl: 'https://cekricek.id/benteng-keraton-buton/',
  },
  {
    slug: 'gorontalo',
    name: 'Kain Karawo',
    model: 'kain',
    region: 'Gorontalo',
    archiveSlug: 'karawo-gorontalo',
    east: 0.633,
    north: 0.609,
    description:
      'Kain sulam dari Gorontalo. Sebagian benangnya dicabut dulu, lalu celahnya disulam dengan tangan.',
    sourceName: 'Wikipedia, Karawo',
    sourceUrl: 'https://id.wikipedia.org/wiki/Karawo',
  },
  {
    slug: 'maluku',
    name: 'Baileo',
    model: 'baileo',
    region: 'Maluku',
    archiveSlug: 'hidop-basudara',
    east: 1.552,
    north: 0.107,
    description:
      'Balai adat untuk musyawarah dan upacara negeri. Sengaja dibuat tanpa dinding supaya roh leluhur leluasa keluar masuk.',
    sourceName: 'Wikipedia, Baileo',
    sourceUrl: 'https://id.wikipedia.org/wiki/Baileo',
  },
  {
    slug: 'maluku-utara',
    name: 'Kora-kora',
    model: 'kora-kora',
    region: 'Maluku Utara',
    archiveSlug: 'marimoi-ngone-futuru',
    east: 1.436,
    north: 0.612,
    description:
      'Perahu dayung bercadik yang dulu dipakai armada Kesultanan Ternate dan Tidore.',
    sourceName: 'Wikipedia, Kora-kora',
    sourceUrl: 'https://id.wikipedia.org/wiki/Kora-kora',
  },
  {
    slug: 'papua-barat-daya',
    name: 'Sasi Laut',
    model: 'sasi',
    region: 'Papua Barat Daya',
    archiveSlug: 'sasi-raja-ampat',
    east: 1.932,
    north: 0.424,
    description:
      'Aturan adat yang menutup sebagian laut untuk sementara. Setelah waktunya tiba, sasi dibuka dan hasil lautnya dipanen.',
    sourceName: 'ANTARA, Sasi laut di Raja Ampat',
    sourceUrl: 'https://www.antaranews.com/berita/2762017/kelompok-perempuan-raja-ampat-panen-biota-laut-hasil-konservasi-adat',
  },
  {
    slug: 'papua-barat',
    name: 'Rumah Kaki Seribu',
    model: 'kaki-seribu',
    region: 'Papua Barat',
    archiveSlug: 'igya-ser-hanjop',
    east: 2.251,
    north: 0.265,
    description:
      'Rumah orang Arfak di Pegunungan Arfak. Tiang penyangganya kecil tetapi banyak sekali, jadi disebut kaki seribu.',
    sourceName: 'Bobo, Rumah Kaki Seribu',
    sourceUrl: 'https://bobo.grid.id/read/08673437/rumah-kaki-seribu-rumah-khas-pegunungan-arfak?page=all',
  },
  {
    slug: 'papua-tengah',
    name: 'Tifa Kamoro',
    model: 'tifa',
    region: 'Papua Tengah',
    archiveSlug: 'nama-kamoro',
    east: 2.587,
    north: -0.004,
    description:
      'Gendang kayu suku Kamoro untuk upacara adat dan pesta. Laki-laki menabuhnya, perempuan menari.',
    sourceName: 'Liputan6, Tifa Kamoro',
    sourceUrl: 'https://www.liputan6.com/regional/read/6060372/tifa-kamoro-alat-musik-sakral-yang-direkatkan-dengan-darah-di-papua',
  },
  {
    slug: 'papua-pegunungan',
    name: 'Honai',
    model: 'honai',
    region: 'Papua Pegunungan',
    archiveSlug: 'bakar-batu',
    east: 3.281,
    north: -0.174,
    description:
      'Rumah bundar beratap jerami di Lembah Baliem. Dindingnya tertutup tanpa jendela supaya tetap hangat di udara pegunungan.',
    sourceName: 'KPU Papua Pegunungan, Honai',
    sourceUrl: 'https://papuapegunungan.kpu.go.id/blog/read/1333_honai-sejarah-dan-perkembangan-rumah-adat-khas-papua-yang-sarat-makna-budaya',
  },
  {
    slug: 'papua-selatan',
    name: 'Patung Bisj Asmat',
    model: 'bisj',
    region: 'Papua Selatan',
    archiveSlug: 'ukiran-asmat',
    east: 3.143,
    north: -0.438,
    description:
      'Tiang ukir berisi sosok leluhur yang bersusun ke atas, dibuat untuk mengenang orang yang meninggal.',
    sourceName: 'Wikipedia, Bisj pole',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bisj_pole',
  },
  {
    slug: 'ngarot',
    name: 'Arak-arakan Ngarot',
    model: 'ngarot',
    region: 'Jawa Barat',
    archiveSlug: 'ngarot-lelea',
    east: -1.13,
    north: -0.39,
    description:
      'Muda-mudi Desa Lelea di Indramayu berarak keliling desa menyambut musim tanam. Para gadis berkebaya dengan mahkota bunga segar.',
    sourceName: 'RRI, Mengenal Ngarot',
    sourceUrl: 'https://rri.co.id/budaya/2620315/mengenal-ngarot-tradisi-unik-warga-indramayu-menyambut-musim-tanam',
  },
  {
    slug: 'wedhatama',
    name: 'Serat Wedhatama',
    model: 'wedhatama',
    region: 'Jawa Tengah',
    archiveSlug: 'wedhatama-pangkur',
    east: -0.38,
    north: -0.45,
    description:
      'Karya Mangkunegara IV berisi seratus bait tembang tentang budi luhur. Bait pertamanya terbuka di meja ini.',
    sourceName: 'Perpustakaan UGM, Wedatama',
    sourceUrl: 'https://langka.lib.ugm.ac.id/viewer/index/1110',
  },
]

// Tautan lama yang sudah diganti dengan sumber yang lebih kuat.
export const REPLACED_SOURCES: Readonly<Record<string, string>> = {
  bengkulu:
    'https://caribengkulu.com/post/apa-itu-festival-tabot-bengkulu-panduan-lengkap-sejarah-ritual-dan-maknanya.html',
  'nusa-tenggara-barat':
    'https://warisanbangsa.com/bale-lumbung-sasak-bangunan-sederhana-yang-menyimpan-cara-leluhur-menjaga-pangan/',
}

// Keterangan lama yang sudah diperbaiki, supaya basis data yang terisi lebih dulu ikut diperbarui.
export const REPLACED_DESCRIPTIONS: Readonly<Record<string, string>> = {
  aceh:
    'Rumah panggung Aceh dari kayu. Kolong di bawahnya dipakai untuk menyimpan barang dan berkumpul.',
  lampung:
    'Mahkota berlekuk yang dipakai pengantin perempuan. Bentuknya juga menghiasi banyak bangunan di Lampung.',
  banten:
    'Lumbung padi orang Kanekes. Padi kering di dalamnya disimpan untuk bertahun-tahun.',
  'kalimantan-tengah':
    'Perisai kayu orang Dayak. Ukirannya dipercaya memberi kekuatan kepada pemegangnya.',
  'kalimantan-selatan':
    'Rumah adat Banjar dengan atap tengah yang menjulang curam.',
  'nusa-tenggara-barat':
    'Lumbung padi orang Sasak di Lombok. Atapnya melengkung seperti topi, dan badannya diangkat supaya aman dari tikus.',
  'sulawesi-utara':
    'Alat musik bilah kayu dari Minahasa. Namanya datang dari bunyinya: tong, ting, tang.',
  'sulawesi-tengah':
    'Arca batu besar yang berdiri miring di Lembah Bada, Poso. Siapa pembuatnya belum diketahui pasti.',
  'sulawesi-selatan':
    'Rumah adat Toraja beratap melengkung. Tanduk kerbau di tiang depannya berasal dari upacara keluarga.',
  maluku:
    'Balai adat tanpa dinding untuk musyawarah dan upacara negeri. Siapa pun bisa melihat ke dalamnya.',
  'papua-barat-daya':
    'Tanda bahwa hasil laut sedang tidak boleh diambil. Setelah waktunya tiba, sasi dibuka dan panen dimulai.',
  'papua-barat':
    'Rumah orang Arfak di pegunungan Manokwari. Tiang penyangganya rapat dan banyak, jadi disebut kaki seribu.',
  'papua-tengah':
    'Gendang kayu berongga yang mengiringi nyanyian dan tarian di pesisir Mimika.',
  'papua-pegunungan':
    'Rumah bundar beratap ilalang di Lembah Baliem. Dindingnya rapat supaya hangat di udara pegunungan.',
}
