import {
  concatTransformationMatrix,
  PDFDocument,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib'
import type { Book } from '@/lib/bookTypes'
import { formatDate } from '@/lib/text'
import { MARK_COLORS, MARK_SIZE, TIGER_MARK } from '@/lib/tigerMark'

const PAGE = { width: 419.5, height: 595.3 }
const MARGIN = 52
const TEXT_WIDTH = PAGE.width - MARGIN * 2
const BODY = { size: 11.5, leading: 18 }

function toColor(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  return rgb(red, green, blue)
}

const INK = toColor('#1b1d3a')
const WHITE = rgb(1, 1, 1)

export function wrapText(text: string, font: PDFFont, size: number, width: number): string[] {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const joined = lines.length > 0 ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length > 0 && font.widthOfTextAtSize(joined, size) <= width) return [...lines.slice(0, -1), joined]
    return [...lines, word]
  }, [])
}

/** Nama akun Google bisa memuat huruf yang tidak ada di fon bawaan PDF. */
function toPrintable(text: string, font: PDFFont): string {
  const supported = new Set(font.getCharacterSet())
  return [...text].map((letter) => (supported.has(letter.codePointAt(0)!) ? letter : '?')).join('')
}

function drawTiger(page: PDFPage, left: number, top: number, size: number) {
  const scale = size / MARK_SIZE
  for (const { color, path, isPaired } of TIGER_MARK) {
    const options = { x: left, y: top, scale, color: toColor(MARK_COLORS[color]) }
    page.drawSvgPath(path, options)
    if (!isPaired) continue
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(-1, 0, 0, 1, left * 2 + size, 0))
    page.drawSvgPath(path, options)
    page.pushOperators(popGraphicsState())
  }
}

/** PDF disusun saat diminta dan tidak pernah disimpan di server. */
export async function createBookPdf(book: Book, readerName: string, dueAt: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(book.title)
  pdf.setAuthor('Tim Opus')
  pdf.setCreator('Opus')
  pdf.setProducer('Opus')
  const [serif, serifBold] = await Promise.all([
    pdf.embedFont(StandardFonts.TimesRoman),
    pdf.embedFont(StandardFonts.TimesRomanBold),
  ])

  const cover = pdf.addPage([PAGE.width, PAGE.height])
  cover.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: PAGE.height, color: toColor('#232f72') })
  drawTiger(cover, MARGIN - 6, PAGE.height - 70, 120)
  let coverY = 300
  for (const line of wrapText(book.title, serifBold, 32, TEXT_WIDTH)) {
    cover.drawText(line, { x: MARGIN, y: coverY, size: 32, font: serifBold, color: WHITE })
    coverY -= 38
  }
  cover.drawText(`${book.genre} dari ${book.province}`, { x: MARGIN, y: coverY - 6, size: 13, font: serif, color: WHITE })
  cover.drawText('Opus, perpustakaan budaya daerah', { x: MARGIN, y: MARGIN, size: 11, font: serif, color: WHITE })

  const footer = toPrintable(`Dipinjam ${readerName} sampai ${formatDate(dueAt)}`, serif)
  let page = cover
  let y = 0
  function startPage() {
    page = pdf.addPage([PAGE.width, PAGE.height])
    y = PAGE.height - MARGIN - 12
    page.drawText(footer, { x: MARGIN, y: 30, size: 9, font: serif, color: INK })
    page.drawText(String(pdf.getPageCount() - 1), { x: PAGE.width - MARGIN - 8, y: 30, size: 9, font: serif, color: INK })
  }
  function writeLine(line: string, font: PDFFont, size: number, leading: number) {
    if (y < MARGIN + 14) startPage()
    page.drawText(line, { x: MARGIN, y, size, font, color: INK })
    y -= leading
  }

  startPage()
  for (const [index, chapter] of book.chapters.entries()) {
    // Judul bab tidak boleh tertinggal sendirian di dasar halaman.
    if (y < MARGIN + 110) startPage()
    else if (index > 0) y -= 22
    for (const line of wrapText(`${index + 1}. ${chapter.title}`, serifBold, 20, TEXT_WIDTH)) writeLine(line, serifBold, 20, 26)
    y -= 8
    for (const paragraph of chapter.text.split('\n\n')) {
      for (const line of wrapText(paragraph, serif, BODY.size, TEXT_WIDTH)) writeLine(line, serif, BODY.size, BODY.leading)
      y -= 8
    }
  }
  return pdf.save()
}
