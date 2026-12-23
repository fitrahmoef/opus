export const MARK_SIZE = 64

export const MARK_COLORS = {
  bulu: '#f0a767',
  lontar: '#ebcf86',
  nila: '#18215a',
  tali: '#d8394b',
  taring: '#ffffff',
} as const

export interface MarkShape {
  color: keyof typeof MARK_COLORS
  path: string
  /** Digambar sekali lagi sebagai cermin di sisi kiri. */
  isPaired?: boolean
}

export const EARS: readonly MarkShape[] = [
  { color: 'bulu', path: 'M39.8 13.6a8.6 8.6 0 1 1 17.2 0a8.6 8.6 0 1 1-17.2 0Z', isPaired: true },
  { color: 'nila', path: 'M44.5 13.2a4.4 4.4 0 1 1 8.8 0a4.4 4.4 0 1 1-8.8 0Z', isPaired: true },
]

/** Surai pipi memakai tiga bilah lontar di tiap sisi. */
export const HEAD: MarkShape = {
  color: 'bulu',
  path: 'M32 9.6C42 9.6 50 13.4 53 21L61.4 24.6C56 26.4 52.4 28.6 49.8 31.4 54.6 31 59 32.2 63 35.4 57.6 35.8 53.4 37.4 50.4 40 54.4 40.2 57.8 41.8 60.4 45.2 56.8 45 53.8 45.6 51.6 47 48 54.8 41 60 32 60 23 60 16 54.8 12.4 47 10.2 45.6 7.2 45 3.6 45.2 6.2 41.8 9.6 40.2 13.6 40 10.6 37.4 6.4 35.8 1 35.4 5 32.2 9.4 31 14.2 31.4 11.6 28.6 8 26.4 2.6 24.6L11 21C14 13.4 22 9.6 32 9.6Z',
}

export const FACE: readonly MarkShape[] = [
  // Loreng dahi berbentuk tumpal.
  { color: 'nila', path: 'M26.6 12H37.4L32 28.4Z' },
  { color: 'lontar', path: 'M29.7 14.2H34.3L32 21.2Z' },
  { color: 'nila', path: 'M41.4 12.6C43.6 13.4 45.6 14.6 47.2 16 44.2 17.2 41.6 19.2 39.6 22.6 38.8 19 39.4 15.6 41.4 12.6Z', isPaired: true },
  // Mata dari kelopak kawung.
  { color: 'nila', path: 'M35.4 33.8C36.6 26.6 42.6 23.2 50.6 22.2 50.2 30.2 43.8 35.8 35.4 33.8Z', isPaired: true },
  { color: 'lontar', path: 'M38 31.8C39.2 28 42.6 25.8 47.4 25 46.6 29.6 43 32.6 38 31.8Z', isPaired: true },
  { color: 'nila', path: 'M40.1 29a1.9 1.9 0 1 1 3.8 0a1.9 1.9 0 1 1-3.8 0Z', isPaired: true },
  { color: 'lontar', path: 'M32 38.4C38.6 36.8 46.4 39.6 46.4 45.4 46.4 52.4 40.4 56.8 32 56.8 23.6 56.8 17.6 52.4 17.6 45.4 17.6 39.6 25.4 36.8 32 38.4Z' },
  { color: 'nila', path: 'M21.4 45.6C25 47.8 29.4 47.8 32 45.4 34.6 47.8 39 47.8 42.6 45.6 42 51.4 38 54.4 32 54.4 26 54.4 22 51.4 21.4 45.6Z' },
  { color: 'tali', path: 'M27.4 52.6C29 50.2 35 50.2 36.6 52.6 33.6 53.9 30.4 53.9 27.4 52.6Z' },
  { color: 'taring', path: 'M40.6 46.6 36 47.2 37.8 51.6Z', isPaired: true },
  { color: 'nila', path: 'M31.2 42H32.8V46.6H31.2Z' },
  { color: 'tali', path: 'M25.8 35.6C29.6 34.4 34.4 34.4 38.2 35.6 38 39.4 35 42 32 42.6 29 42 26 39.4 25.8 35.6Z' },
]

export const TIGER_MARK: readonly MarkShape[] = [...EARS, HEAD, ...FACE]
