import * as THREE from 'three'
import { addMesh, createToon, paintTexture, PALETTE } from '@/immersive/toolkit'
import type { BookCard, Genre } from '@/lib/bookTypes'

export const BOOK_SIZE = { width: 0.6, height: 0.84, depth: 0.15 }
const COVER_THICKNESS = 0.014
const COVER_PIXELS = { width: 300, height: 420 }
const SPINE_PIXELS = { width: 150, height: 840 }

export const GENRE_COLORS: Record<Genre, string> = {
  'Cerita rakyat': '#f0a767',
  Sejarah: '#ebcf86',
  Tradisi: '#93c9ba',
}

function wrapLines(context: CanvasRenderingContext2D, text: string, width: number): string[] {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const joined = lines.length > 0 ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length > 0 && context.measureText(joined).width <= width) return [...lines.slice(0, -1), joined]
    return [...lines, word]
  }, [])
}

export function paintTumpal(context: CanvasRenderingContext2D, y: number, width: number, height: number, count: number) {
  const step = width / count
  for (let index = 0; index < count; index += 1) {
    context.beginPath()
    context.moveTo(index * step, y + height)
    context.lineTo((index + 0.5) * step, y)
    context.lineTo((index + 1) * step, y + height)
    context.fill()
  }
}

function createCoverTexture(card: BookCard, displayFont: string) {
  const { width, height } = COVER_PIXELS
  return paintTexture(width, height, (context) => {
    context.fillStyle = GENRE_COLORS[card.genre]
    context.fillRect(0, 0, width, height)
    context.fillStyle = PALETTE.tinta
    context.fillRect(0, 0, 16, height)
    paintTumpal(context, height - 74, width, 74, 6)
    context.fillStyle = PALETTE.tali
    context.fillRect(0, height - 84, width, 10)

    context.fillStyle = PALETTE.tinta
    context.font = `600 46px ${displayFont}`
    const lines = wrapLines(context, card.title, width - 62)
    const size = lines.length > 4 || lines.some((line) => context.measureText(line).width > width - 56) ? 38 : 46
    context.font = `600 ${size}px ${displayFont}`
    wrapLines(context, card.title, width - 56).forEach((line, index) => context.fillText(line, 36, 72 + index * size * 1.04))
    context.font = `500 25px ${displayFont}`
    wrapLines(context, card.province, width - 56)
      .reverse()
      .forEach((line, index) => context.fillText(line, 36, height - 104 - index * 27))
  })
}

// Pitanya setinggi pita buku lain di rak. Judulnya dibaca dari atas ke bawah.
function createSpineTexture(card: BookCard, displayFont: string) {
  const { width, height } = SPINE_PIXELS
  return paintTexture(width, height, (context) => {
    context.fillStyle = GENRE_COLORS[card.genre]
    context.fillRect(0, 0, width, height)
    context.fillStyle = PALETTE.tali
    context.fillRect(0, 164, width, 42)

    const room = height - 206 - 60
    const font = (size: number) => `600 ${size}px ${displayFont}`
    context.font = font(76)
    const isShort = context.measureText(card.title).width <= room
    context.font = font(60)
    const lines = isShort ? [card.title] : wrapLines(context, card.title, room)
    const size = isShort ? 76 : lines.length > 2 ? 44 : 60
    context.font = font(size)
    context.fillStyle = PALETTE.tinta
    context.textBaseline = 'middle'
    context.translate(width / 2, 236)
    context.rotate(Math.PI / 2)
    lines.forEach((line, index) => context.fillText(line, 0, (index - (lines.length - 1) / 2) * size))
  })
}

function createPageTexture(card: BookCard, displayFont: string) {
  const { width, height } = COVER_PIXELS
  return paintTexture(width, height, (context) => {
    context.fillStyle = '#fbf6e6'
    context.fillRect(0, 0, width, height)
    context.fillStyle = PALETTE.tinta
    context.font = `500 27px ${displayFont}`
    wrapLines(context, card.summary, width - 70).forEach((line, index) => context.fillText(line, 38, 80 + index * 33))
  })
}

export type LibraryBook = ReturnType<typeof createBook>

// Buku yang bisa diambil. Titik nolnya di tengah, sampul depan menghadap +Z.
export function createBook(card: BookCard, displayFont: string) {
  const group = new THREE.Group()
  const { width, height, depth } = BOOK_SIZE
  const board = createToon({ color: GENRE_COLORS[card.genre] })
  const paper = createToon({ color: '#fbf6e6' })
  const page = createToon({ map: createPageTexture(card, displayFont) })
  const front = createToon({ map: createCoverTexture(card, displayFont) })

  const block = addMesh(group, new THREE.BoxGeometry(width - 0.03, height - 0.04, depth - COVER_THICKNESS * 2), paper)
  block.material = [paper, paper, paper, paper, page, paper]
  addMesh(group, new THREE.BoxGeometry(width, height, COVER_THICKNESS), board, [0, 0, -depth / 2])
  const spine = addMesh(group, new THREE.BoxGeometry(COVER_THICKNESS, height, depth + COVER_THICKNESS), board, [-width / 2, 0, 0])
  spine.material = [board, createToon({ map: createSpineTexture(card, displayFont) }), board, board, board, board]

  const hinge = new THREE.Group()
  hinge.position.set(-width / 2, 0, depth / 2)
  const cover = addMesh(hinge, new THREE.BoxGeometry(width, height, COVER_THICKNESS), board, [width / 2, 0, 0])
  cover.material = [board, board, board, board, front, board]
  group.add(hinge)
  group.userData.book = card.slug

  return {
    slug: card.slug,
    group,
    setOpen(amount: number) {
      hinge.rotation.y = -amount
    },
  }
}
