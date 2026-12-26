import * as THREE from 'three'
import { BOOK_SIZE, createBook, GENRE_COLORS, paintTumpal, type LibraryBook } from '@/immersive/library/book'
import { addMesh, createGlow, createRandom, createToon, createWood, paintTexture, PALETTE } from '@/immersive/toolkit'
import type { BookCard } from '@/lib/bookTypes'

export interface ShelfContent {
  name: string
  books: readonly BookCard[]
}

const HALL = { halfWidth: 3.55, front: 7.5, back: -14.2, height: 5.2 }
const CASE = { width: 4.5, depth: 0.5, spacing: 5.3 }
const BOARD = 0.06
// Dari bawah ke atas. Buku yang bisa diambil ada di dua baris tengah, setinggi mata.
const ROWS = [
  { height: 0.62, hasTitles: false },
  { height: 0.96, hasTitles: true },
  { height: 0.96, hasTitles: true },
  { height: 0.62, hasTitles: false },
]
const BASE_HEIGHT = 0.16
const SPINE_COLORS = [PALETTE.nila, '#7c2033', PALETTE.lontar, '#5d8f82', '#c98580', '#3d2a5c', PALETTE.kayu, '#c77f45']
const MIN_THICKNESS = 0.045
const SPINE_FRONT = 0.18

interface Spine {
  matrix: THREE.Matrix4
  color: string
}

export interface Bookcase {
  group: THREE.Group
  books: LibraryBook[]
}

function createSign(name: string, displayFont: string): THREE.CanvasTexture {
  return paintTexture(1024, 112, (context) => {
    context.fillStyle = PALETTE.tinta
    context.fillRect(0, 0, 1024, 112)
    context.fillStyle = PALETTE.lontar
    context.font = `600 74px ${displayFont}`
    context.textAlign = 'center'
    context.fillText(name, 512, 80)
  })
}

function createCrest(): THREE.CanvasTexture {
  return paintTexture(1024, 64, (context) => {
    context.fillStyle = PALETTE.tali
    context.fillRect(0, 0, 1024, 64)
    context.fillStyle = PALETTE.lontar
    paintTumpal(context, 8, 1024, 56, 20)
  })
}

function createBookcase(content: ShelfContent, displayFont: string, random: () => number) {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 40)
  const { width, depth } = CASE
  const innerWidth = width - 0.16
  const total = BASE_HEIGHT + ROWS.reduce((sum, row) => sum + row.height + BOARD, 0)

  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(0.1, total + 0.1, depth + 0.06), wood, [side * (width / 2 - 0.04), (total + 0.1) / 2, 0])
  }
  addMesh(group, new THREE.BoxGeometry(width, total, 0.04), createWood('#5f3821', 41), [0, total / 2, -depth / 2])
  addMesh(group, new THREE.BoxGeometry(width, BASE_HEIGHT, depth), wood, [0, BASE_HEIGHT / 2, 0])
  addMesh(group, new THREE.BoxGeometry(width + 0.12, 0.36, 0.08), createToon({ map: createSign(content.name, displayFont) }), [0, total + 0.2, depth / 2])
  addMesh(group, new THREE.BoxGeometry(width + 0.12, 0.22, 0.09), createToon({ map: createCrest() }), [0, total + 0.49, depth / 2])

  const spines: Spine[] = []

  function fillSpines(left: number, right: number, floor: number, rowHeight: number) {
    let x = left
    while (x < right - 0.001) {
      const drawn = MIN_THICKNESS + random() * 0.05
      // Sisa yang terlalu sempit digabung ke buku terakhir, supaya barisnya rapat.
      const thickness = right - x - drawn < MIN_THICKNESS ? right - x : drawn
      const height = rowHeight * (0.72 + random() * 0.2)
      const bookDepth = 0.3 + random() * 0.08
      const matrix = new THREE.Matrix4()
        .makeTranslation(x + thickness / 2, floor + height / 2, 0.16 - bookDepth / 2 + random() * 0.03)
        .scale(new THREE.Vector3(thickness - 0.006, height, bookDepth))
      spines.push({ matrix, color: SPINE_COLORS[Math.floor(random() * SPINE_COLORS.length)] })
      x += thickness
    }
  }

  const upperCount = Math.ceil(content.books.length / 2)
  const books: LibraryBook[] = []
  let floor = BASE_HEIGHT
  ROWS.forEach((row, rowIndex) => {
    addMesh(group, new THREE.BoxGeometry(innerWidth, BOARD, depth), wood, [0, floor + BOARD / 2, 0])
    floor += BOARD
    let left = -innerWidth / 2
    if (row.hasTitles) {
      const cards = rowIndex === 2 ? content.books.slice(0, upperCount) : content.books.slice(upperCount)
      const step = innerWidth / cards.length
      cards.forEach((card, index) => {
        const book = createBook(card, displayFont)
        const center = -innerWidth / 2 + (index + 0.5 + (random() - 0.5) * 0.3) * step
        fillSpines(left, center - BOOK_SIZE.depth / 2 - 0.01, floor, row.height)
        left = center + BOOK_SIZE.depth / 2 + 0.01
        // Punggungnya menghadap lorong dan sejajar dengan buku di sebelahnya.
        book.group.position.set(center, floor + BOOK_SIZE.height / 2, SPINE_FRONT - BOOK_SIZE.width / 2)
        book.group.rotation.y = Math.PI / 2
        group.add(book.group)
        books.push(book)
      })
    }
    fillSpines(left, innerWidth / 2, floor, row.height)
    floor += row.height
  })
  return { group, books, spines }
}

// Ratusan punggung buku digambar dalam dua panggilan saja.
function createSpineMeshes(spines: Spine[]): THREE.InstancedMesh[] {
  const box = new THREE.BoxGeometry(1, 1, 1)
  const covers = new THREE.InstancedMesh(box, createToon({}), spines.length)
  const bands = new THREE.InstancedMesh(box.clone(), createToon({ color: PALETTE.lontar }), spines.length)
  const color = new THREE.Color()
  const band = new THREE.Matrix4().makeTranslation(0, 0.28, 0.004).scale(new THREE.Vector3(1.01, 0.05, 1.01))
  spines.forEach((spine, index) => {
    covers.setMatrixAt(index, spine.matrix)
    covers.setColorAt(index, color.set(spine.color))
    bands.setMatrixAt(index, spine.matrix.clone().multiply(band))
  })
  covers.castShadow = true
  covers.receiveShadow = true
  return [covers, bands]
}

function createGunungan(): THREE.Shape {
  const shape = new THREE.Shape()
  shape.moveTo(0, 3.5)
  shape.bezierCurveTo(0.35, 2.7, 1.45, 2.1, 1.5, 1.1)
  shape.bezierCurveTo(1.52, 0.7, 1.25, 0.45, 1.15, 0.3)
  shape.lineTo(1.15, 0)
  shape.lineTo(-1.15, 0)
  shape.lineTo(-1.15, 0.3)
  shape.bezierCurveTo(-1.25, 0.45, -1.52, 0.7, -1.5, 1.1)
  shape.bezierCurveTo(-1.45, 2.1, -0.35, 2.7, 0, 3.5)
  return shape
}

function paintGunungan(): THREE.CanvasTexture {
  return paintTexture(512, 600, (context) => {
    context.fillStyle = PALETTE.lontar
    context.fillRect(0, 0, 512, 600)
    context.strokeStyle = PALETTE.kayu
    context.fillStyle = PALETTE.kayu
    context.lineCap = 'round'
    context.lineWidth = 16
    context.beginPath()
    context.moveTo(256, 600)
    context.lineTo(256, 130)
    context.stroke()
    context.lineWidth = 7
    for (let level = 0; level < 6; level += 1) {
      const y = 430 - level * 52
      const reach = 170 - level * 24
      for (const side of [-1, 1]) {
        context.beginPath()
        context.moveTo(256, y + 40)
        context.quadraticCurveTo(256 + side * reach * 0.6, y + 34, 256 + side * reach, y - 18)
        context.stroke()
        context.beginPath()
        context.ellipse(256 + side * reach, y - 24, 11, 20, side * 0.5, 0, Math.PI * 2)
        context.fill()
      }
    }
    context.fillStyle = PALETTE.tali
    context.fillRect(196, 508, 120, 92)
    context.fillStyle = PALETTE.tinta
    context.fillRect(238, 540, 36, 60)
    paintTumpal(context, 478, 512, 30, 16)
  })
}

function createEndWall(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(2.15, 2.15, 0.06, 48), createToon({ color: PALETTE.tali }), [0, 2.75, 0.05], [Math.PI / 2, 0, 0])
  const geometry = new THREE.ExtrudeGeometry(createGunungan(), { depth: 0.08, bevelEnabled: false, curveSegments: 20 })
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let index = 0; index < position.count; index += 1) {
    uv.setXY(index, position.getX(index) / 3.1 + 0.5, position.getY(index) / 3.5)
  }
  const gunungan = addMesh(group, geometry, createToon({ map: paintGunungan() }), [0, 0.75, 0.14])
  gunungan.scale.setScalar(1.12)
  const glow = createGlow(PALETTE.api, 7)
  glow.position.set(0, 2.7, 0.5)
  group.add(glow)

  const wood = createWood(PALETTE.kayu, 44)
  addMesh(group, new THREE.BoxGeometry(2.6, 0.09, 0.8), wood, [0, 0.62, 1.1])
  for (const x of [-1.1, 1.1]) addMesh(group, new THREE.BoxGeometry(0.12, 0.58, 0.6), wood, [x, 0.29, 1.1])
  for (const x of [-0.5, 0, 0.5]) {
    addMesh(group, new THREE.BoxGeometry(0.4, 0.07, 0.3), createToon({ color: GENRE_COLORS[x < 0 ? 'Sejarah' : x > 0 ? 'Tradisi' : 'Cerita rakyat'] }), [x, 0.7, 1.1], [0, x * 0.5, 0])
  }
  return group
}

function createLamp(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), createToon({ color: PALETTE.tinta }), [0, 0.75, 0])
  addMesh(group, new THREE.CylinderGeometry(0.16, 0.34, 0.34, 10, 1, true), createToon({ color: PALETTE.bambu, side: THREE.DoubleSide }), [0, 0.1, 0]).castShadow = false
  addMesh(group, new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff0c8' })).castShadow = false
  const glow = createGlow(PALETTE.api, 2)
  glow.position.y = -0.05
  group.add(glow)
  return group
}

function createHall(): THREE.Group {
  const group = new THREE.Group()
  const { halfWidth, front, back, height } = HALL
  const length = front - back
  const middle = (front + back) / 2

  const planks = paintTexture(512, 512, (context) => {
    const random = createRandom(9)
    for (let row = 0; row < 8; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        context.fillStyle = ['#a9683c', '#b3713f', '#9d5f36'][Math.floor(random() * 3)]
        context.fillRect(column * 256 + (row % 2) * 128 - 128, row * 64, 384, 62)
      }
      context.fillStyle = '#6d3f24'
      context.fillRect(0, row * 64 + 62, 512, 2)
    }
  })
  planks.repeat.set(2, 6)
  addMesh(group, new THREE.PlaneGeometry(halfWidth * 2, length), createToon({ map: planks }), [0, 0, middle], [-Math.PI / 2, 0, 0])

  const runner = paintTexture(256, 256, (context) => {
    context.fillStyle = PALETTE.tali
    context.fillRect(0, 0, 256, 256)
    context.fillStyle = PALETTE.lontar
    context.fillRect(10, 0, 6, 256)
    context.fillRect(240, 0, 6, 256)
    for (let index = 0; index < 4; index += 1) {
      for (const [edge, tip] of [[16, 56], [240, 200]]) {
        context.beginPath()
        context.moveTo(edge, index * 64)
        context.lineTo(tip, index * 64 + 32)
        context.lineTo(edge, index * 64 + 64)
        context.fill()
      }
    }
  })
  runner.repeat.set(1, 10)
  addMesh(group, new THREE.BoxGeometry(2, 0.02, length - 3), createToon({ map: runner }), [0, 0.012, middle + 0.6])

  const wall = createToon({ color: '#2b3a86', side: THREE.DoubleSide })
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.PlaneGeometry(length, height), wall, [side * halfWidth, height / 2, middle], [0, -side * (Math.PI / 2), 0]).castShadow = false
  }
  addMesh(group, new THREE.PlaneGeometry(halfWidth * 2, height), wall, [0, height / 2, back]).castShadow = false

  const beam = createWood('#6f4128', 43)
  addMesh(group, new THREE.PlaneGeometry(halfWidth * 2, length), createToon({ color: '#4a2c1c' }), [0, height, middle], [Math.PI / 2, 0, 0]).castShadow = false
  for (let z = back + 0.4; z < front; z += CASE.spacing / 2) {
    addMesh(group, new THREE.BoxGeometry(halfWidth * 2, 0.24, 0.22), beam, [0, height - 0.14, z]).castShadow = false
  }
  for (const z of [0.5, -0.5, -1.5].map((step) => step * CASE.spacing)) {
    const lamp = createLamp()
    lamp.position.set(0, 3.85, z)
    group.add(lamp)
  }
  const end = createEndWall()
  end.position.z = back
  group.add(end)
  return group
}

export function createRoom(shelves: readonly ShelfContent[], displayFont: string) {
  const group = new THREE.Group()
  group.add(createHall())
  const random = createRandom(38)
  const spines: Spine[] = []

  const cases = shelves.map((content, index): Bookcase => {
    const side = index % 2 === 0 ? -1 : 1
    const bookcase = createBookcase(content, displayFont, random)
    bookcase.group.position.set(side * (HALL.halfWidth - CASE.depth / 2 - 0.03), 0, -Math.floor(index / 2) * CASE.spacing)
    bookcase.group.rotation.y = -side * (Math.PI / 2)
    bookcase.group.userData.shelf = index
    bookcase.group.updateMatrix()
    spines.push(...bookcase.spines.map(({ matrix, color }) => ({ matrix: matrix.premultiply(bookcase.group.matrix), color })))
    group.add(bookcase.group)
    return bookcase
  })
  group.add(...createSpineMeshes(spines))
  return { group, cases }
}
