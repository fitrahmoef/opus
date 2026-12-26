import type { MapAssetInput } from '@/lib/mapPlaces'

/**
 * Satu aset untuk tiap provinsi yang belum diwakili tujuh pameran. Letaknya mengikuti peta,
 * digeser seperlunya supaya ada jarak untuk berjalan.
 */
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
      'Rumah panggung Aceh dari kayu. Kolong di bawahnya dipakai untuk menyimpan barang dan berkumpul.',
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
      'Mahkota berlekuk yang dipakai pengantin perempuan. Bentuknya juga menghiasi banyak bangunan di Lampung.',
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
      'Lumbung padi orang Kanekes. Padi kering di dalamnya disimpan untuk bertahun-tahun.',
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
      'Perisai kayu orang Dayak. Ukirannya dipercaya memberi kekuatan kepada pemegangnya.',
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
      'Rumah adat Banjar dengan atap tengah yang menjulang curam.',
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
      'Lumbung padi orang Sasak di Lombok. Atapnya melengkung seperti topi, dan badannya diangkat supaya aman dari tikus.',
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
      'Alat musik bilah kayu dari Minahasa. Namanya datang dari bunyinya: tong, ting, tang.',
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
      'Arca batu besar yang berdiri miring di Lembah Bada, Poso. Siapa pembuatnya belum diketahui pasti.',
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
      'Rumah adat Toraja beratap melengkung. Tanduk kerbau di tiang depannya berasal dari upacara keluarga.',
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
      'Balai adat tanpa dinding untuk musyawarah dan upacara negeri. Siapa pun bisa melihat ke dalamnya.',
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
      'Tanda bahwa hasil laut sedang tidak boleh diambil. Setelah waktunya tiba, sasi dibuka dan panen dimulai.',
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
      'Rumah orang Arfak di pegunungan Manokwari. Tiang penyangganya rapat dan banyak, jadi disebut kaki seribu.',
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
      'Gendang kayu berongga yang mengiringi nyanyian dan tarian di pesisir Mimika.',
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
      'Rumah bundar beratap ilalang di Lembah Baliem. Dindingnya rapat supaya hangat di udara pegunungan.',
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
  },
]
