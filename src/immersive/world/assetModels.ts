import * as THREE from 'three'
import { addMesh, createToon, createWood, mergeByMaterial, paintTexture, PALETTE } from '@/immersive/toolkit'
import {
  addStilts,
  createCandi,
  createCandiBentar,
  createHonai,
  createJoglo,
  createJulangNgapak,
  createRumahBolon,
  createRumahPanggung,
  createSaddleRoof,
  thatch,
} from '@/immersive/world/buildings'
import { createJalur, createKoraKora, createPadaw, createSandeq, createSmallBoat } from '@/immersive/world/assetBoats'
import {
  createBisj,
  createCloth,
  createKolintang,
  createLembuswana,
  createMegalit,
  createNgarot,
  createOndelOndel,
  createReog,
  createSasando,
  createSasi,
  createSiger,
  createTalawang,
  createWedhatama,
} from '@/immersive/world/assetCrafts'
import {
  createBaileo,
  createBenteng,
  createBubunganTinggi,
  createKakiSeribu,
  createLeuit,
  createLumbung,
  createRumohAceh,
  createTabut,
} from '@/immersive/world/assetHouses'
import type { MapModel, PlacedAsset } from '@/lib/mapPlaces'

const MODELS: Record<MapModel, (asset: PlacedAsset) => THREE.Group> = {
  'rumah-gadang': createRumahGadang,
  tongkonan: createTongkonan,
  'rumah-betang': createRumahBetang,
  'rumah-bolon': createRumahBolon,
  'rumah-panggung': createRumahPanggung,
  'julang-ngapak': createJulangNgapak,
  joglo: createJoglo,
  honai: createHonai,
  candi: () => createCandi(),
  'candi-bata': () => createCandi({ block: '#c0694a', dark: '#7d3f2e' }),
  'candi-bentar': createCandiBentar,
  pinisi: createPinisi,
  gong: createGong,
  tifa: createTifa,
  'rumoh-aceh': createRumohAceh,
  'bubungan-tinggi': createBubunganTinggi,
  leuit: createLeuit,
  lumbung: createLumbung,
  baileo: createBaileo,
  'kaki-seribu': createKakiSeribu,
  benteng: createBenteng,
  tabut: createTabut,
  jalur: createJalur,
  'kora-kora': createKoraKora,
  sandeq: createSandeq,
  perahu: createSmallBoat,
  padaw: createPadaw,
  kain: createCloth,
  siger: createSiger,
  'ondel-ondel': createOndelOndel,
  reog: createReog,
  talawang: createTalawang,
  lembuswana: createLembuswana,
  sasando: createSasando,
  kolintang: createKolintang,
  megalit: createMegalit,
  sasi: createSasi,
  bisj: createBisj,
  ngarot: createNgarot,
  wedhatama: createWedhatama,
  papan: createBoard,
}

export const createAssetModel = (asset: PlacedAsset): THREE.Group => mergeByMaterial(MODELS[asset.model](asset))

function createRumahGadang(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2.4, 1.2, 0.6)
  addMesh(group, new THREE.BoxGeometry(2.7, 0.85, 1.4), createToon({ color: '#a8452f' }), [0, 1.05, 0])
  const trim = createToon({ color: '#e9c34f' })
  for (const y of [0.63, 1.48]) addMesh(group, new THREE.BoxGeometry(2.8, 0.08, 1.5), trim, [0, y, 0])
  const window = createToon({ color: PALETTE.tinta })
  for (const x of [-0.95, -0.45, 0.45, 0.95]) addMesh(group, new THREE.BoxGeometry(0.26, 0.4, 0.06), window, [x, 1.1, 0.7])
  addMesh(group, new THREE.BoxGeometry(0.36, 0.66, 0.06), createWood(PALETTE.kayu, 161), [0, 0.98, 0.71])
  addMesh(group, createSaddleRoof(3.2, 1.9, 0.9, 0.95), thatch(), [0, 1.5, 0])
  addMesh(group, createSaddleRoof(1.9, 1.3, 0.8, 0.8), thatch(), [0, 1.95, 0])
  return group
}

function createTongkonan(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 1, 1.7, 0.7)
  addMesh(group, new THREE.BoxGeometry(1.2, 0.8, 1.9), createToon({ color: '#7d2f26' }), [0, 1.15, 0])
  addMesh(group, new THREE.BoxGeometry(1.3, 0.1, 2), createToon({ color: '#e9c34f' }), [0, 0.75, 0])
  // Bubungannya menjulur jauh ke depan seperti perahu.
  addMesh(group, createSaddleRoof(3.5, 1.8, 0.85, 1.05), thatch(), [0, 1.5, 0], [0, Math.PI / 2, 0])
  addMesh(group, new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), createWood(PALETTE.kayu, 171), [0, 1.2, 1.6])
  const horn = createToon({ color: '#efe3c4' })
  for (const y of [0.9, 1.25, 1.6]) {
    addMesh(group, new THREE.TorusGeometry(0.2, 0.035, 6, 14, Math.PI), horn, [0, y, 1.7], [0, 0, Math.PI])
  }
  return group
}

function createRumahBetang(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 3, 1.1, 0.95)
  addMesh(group, new THREE.BoxGeometry(3.4, 0.7, 1.3), createWood(PALETTE.kayuTerang, 181), [0, 1.35, 0])
  const door = createToon({ color: PALETTE.tinta })
  for (const x of [-1.2, -0.4, 0.4, 1.2]) addMesh(group, new THREE.BoxGeometry(0.3, 0.45, 0.06), door, [x, 1.25, 0.65])
  const roof = createToon({ color: '#6e4a35' })
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(3.7, 0.08, 1.15), roof, [0, 2, side * 0.44], [side * 0.65, 0, 0])
  }
  addMesh(group, new THREE.BoxGeometry(0.34, 0.06, 1.3), createWood(PALETTE.kayu, 182), [0, 0.5, 1.15], [0.85, 0, 0])
  return group
}

function createPinisi(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 191)
  const shape = new THREE.Shape()
  shape.moveTo(-1.7, 0.95)
  shape.quadraticCurveTo(0, 0.4, 1.75, 1.05)
  shape.quadraticCurveTo(1.2, 0.15, 0.7, 0.05)
  shape.lineTo(-1, 0.05)
  shape.quadraticCurveTo(-1.5, 0.25, -1.7, 0.95)
  const hull = new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 2 })
  addMesh(group, hull, wood, [0, 0, -0.3])
  addMesh(group, new THREE.BoxGeometry(0.7, 0.35, 0.45), createToon({ color: '#efe3c4' }), [-0.95, 0.9, 0])
  addMesh(group, new THREE.CylinderGeometry(0.03, 0.04, 1.1, 6), wood, [2.05, 1.2, 0], [0, 0, -1.2])
  const sail = createToon({ color: '#f4ead2', side: THREE.DoubleSide })
  const addSail = (corners: [number, number][]) =>
    addMesh(group, new THREE.ShapeGeometry(new THREE.Shape(corners.map(([x, y]) => new THREE.Vector2(x, y)))), sail)
  // Dua tiang dan tujuh layar, disederhanakan menjadi lima bidang.
  for (const [x, height] of [[0.55, 2.7], [-0.6, 2.4]]) {
    addMesh(group, new THREE.CylinderGeometry(0.035, 0.05, height, 7), wood, [x, height / 2 + 0.4, 0])
    addSail([[x - 0.06, 0.95], [x - 1, 1], [x - 0.75, height - 0.1], [x - 0.06, height + 0.25]])
  }
  addSail([[0.62, 2.95], [2.45, 1.4], [1.7, 1.25]])
  addSail([[0.62, 2.3], [1.6, 1.15], [0.7, 1.05]])
  return group
}

function createGong(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood('#7a3a24', 201)
  for (const x of [-1, 1]) {
    addMesh(group, new THREE.CylinderGeometry(0.07, 0.09, 2.1, 9), wood, [x, 1.05, 0])
    addMesh(group, new THREE.BoxGeometry(0.2, 0.12, 0.9), wood, [x, 0.06, 0])
  }
  addMesh(group, new THREE.BoxGeometry(2.5, 0.14, 0.16), wood, [0, 2.1, 0])
  const brass = createToon({ color: '#d9a441' })
  addMesh(group, new THREE.CylinderGeometry(0.72, 0.64, 0.2, 32), brass, [0, 1.2, 0], [Math.PI / 2, 0, 0])
  addMesh(group, new THREE.SphereGeometry(0.19, 16, 10), brass, [0, 1.2, 0.1])
  for (const x of [-0.35, 0.35]) addMesh(group, new THREE.CylinderGeometry(0.015, 0.015, 0.4, 5), wood, [x, 1.95, 0])
  return group
}

function createTifa(): THREE.Group {
  const group = new THREE.Group()
  const profile = [[0.42, 0], [0.38, 0.25], [0.24, 0.8], [0.26, 1.2], [0.4, 1.75], [0.42, 1.9]]
  const body = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 24)
  const wood = createWood('#6b3f28', 211)
  wood.side = THREE.DoubleSide
  addMesh(group, body, wood)
  addMesh(group, new THREE.CylinderGeometry(0.41, 0.41, 0.04, 24), createToon({ color: '#efe3c4' }), [0, 1.9, 0])
  const band = createToon({ color: PALETTE.tali })
  for (const [y, radius] of [[0.3, 0.37], [1.7, 0.41]]) {
    addMesh(group, new THREE.TorusGeometry(radius, 0.035, 7, 24), band, [0, y, 0], [Math.PI / 2, 0, 0])
  }
  addMesh(group, new THREE.TorusGeometry(0.22, 0.04, 7, 16, Math.PI), wood, [0.27, 1, 0], [0, 0, -Math.PI / 2])
  return group
}

const BOARD = { width: 2, height: 1.4 }

function createBoard({ name, image }: PlacedAsset): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 221)
  for (const x of [-0.85, 0.85]) addMesh(group, new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8), wood, [x, 1.1, -0.08])
  addMesh(group, new THREE.BoxGeometry(BOARD.width + 0.2, BOARD.height + 0.2, 0.1), wood, [0, 1.5, 0])
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(1.35, 0.08, 0.6), thatch(), [side * 0.58, 2.45, 0], [0, 0, side * -0.35])
  }
  const material = createToon({ map: image ? loadPhoto(image) : paintName(name) })
  addMesh(group, new THREE.PlaneGeometry(BOARD.width, BOARD.height), material, [0, 1.5, 0.06])
  return group
}

// Foto dipotong di tengah supaya pas dengan papan tanpa gepeng.
function loadPhoto(url: string): THREE.Texture {
  return new THREE.TextureLoader().load(url, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace
    const ratio = texture.image.width / texture.image.height / (BOARD.width / BOARD.height)
    if (ratio > 1) texture.repeat.set(1 / ratio, 1)
    else texture.repeat.set(1, ratio)
    texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2)
    texture.needsUpdate = true
  })
}

function paintName(name: string): THREE.CanvasTexture {
  return paintTexture(512, 358, (context) => {
    context.fillStyle = PALETTE.lontar
    context.fillRect(0, 0, 512, 358)
    context.fillStyle = PALETTE.tinta
    context.font = '600 52px serif'
    context.textAlign = 'center'
    const lines = name.split(' ').reduce<string[]>((rows, word) => {
      const joined = `${rows.at(-1) ?? ''} ${word}`.trim()
      return context.measureText(joined).width <= 440 ? [...rows.slice(0, -1), joined] : [...rows, word]
    }, [])
    lines.forEach((line, index) => context.fillText(line, 256, 195 + (index - (lines.length - 1) / 2) * 60, 460))
  })
}
