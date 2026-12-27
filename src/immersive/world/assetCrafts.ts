import * as THREE from 'three'
import { addMesh, createToon, createWood, paintTexture, PALETTE } from '@/immersive/toolkit'
import type { PlacedAsset } from '@/lib/mapPlaces'

const GOLD = '#e9c34f'
const sum = (text: string) => [...text].reduce((total, letter) => total + letter.charCodeAt(0), 0)

function paintCloth(name: string): THREE.CanvasTexture {
  const [ground, thread] = [['#8f1f33', GOLD], ['#232f72', '#f4ead2'], ['#2f7a4f', GOLD], ['#6b2f63', '#f0c9a0']][sum(name) % 4]
  return paintTexture(384, 512, (context) => {
    context.fillStyle = ground
    context.fillRect(0, 0, 384, 512)
    context.strokeStyle = thread
    context.fillStyle = thread
    context.lineWidth = 5
    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const x = 48 + column * 96
        const y = 106 + row * 60
        context.strokeRect(x - 1, y - 1, 2, 2)
        context.beginPath()
        for (const [dx, dy] of [[0, -26], [38, 0], [0, 26], [-38, 0]]) context.lineTo(x + dx, y + dy)
        context.closePath()
        context.stroke()
        context.fillRect(x - 8, y - 8, 16, 16)
      }
    }
    for (let column = 0; column < 8; column += 1) {
      for (const [edge, tip] of [[0, 58], [512, 454]]) {
        context.beginPath()
        context.moveTo(column * 48, edge)
        context.lineTo(column * 48 + 48, edge)
        context.lineTo(column * 48 + 24, tip)
        context.fill()
      }
    }
  })
}

export function createCloth({ name }: PlacedAsset): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 421)
  for (const x of [-0.95, 0.95]) {
    addMesh(group, new THREE.CylinderGeometry(0.06, 0.08, 2.5, 8), wood, [x, 1.25, 0])
    addMesh(group, new THREE.BoxGeometry(0.18, 0.12, 0.8), wood, [x, 0.06, 0])
  }
  addMesh(group, new THREE.CylinderGeometry(0.055, 0.055, 2.3, 8), wood, [0, 2.42, 0], [0, 0, Math.PI / 2])
  const cloth = new THREE.PlaneGeometry(1.6, 2.05, 18, 1)
  const position = cloth.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) position.setZ(index, Math.sin(position.getX(index) * 7) * 0.05)
  cloth.computeVertexNormals()
  addMesh(group, cloth, createToon({ map: paintCloth(name), side: THREE.DoubleSide }), [0, 1.4, 0.06])
  return group
}

export function createSiger(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(0.85, 1, 0.6, 24), createToon({ color: '#8f1f33' }), [0, 0.3, 0])
  addMesh(group, new THREE.CylinderGeometry(0.92, 0.92, 0.1, 24), createToon({ color: '#f4ead2' }), [0, 0.63, 0])
  const gold = createToon({ color: GOLD })
  const bronze = createToon({ color: '#c98b2c' })
  // Sembilan lekuk, yang tengah paling tinggi.
  for (let index = -4; index <= 4; index += 1) {
    const height = 1.75 - Math.abs(index) * 0.24
    const angle = index * 0.25
    const spot: [number, number, number] = [Math.sin(angle) * 1.05, 0.85 + height / 2, Math.cos(angle) * 0.35 - 0.2]
    addMesh(group, new THREE.ConeGeometry(0.2, height, 4), gold, spot, [0, angle, -index * 0.09])
    addMesh(group, new THREE.SphereGeometry(0.065, 10, 8), bronze, [spot[0] * 1.02, 1.05, spot[2] + 0.2])
  }
  addMesh(group, new THREE.TorusGeometry(0.92, 0.12, 8, 28, Math.PI), gold, [0, 0.86, -0.12], [Math.PI / 2, 0, 0]).scale.set(1.08, 0.5, 1)
  addMesh(group, new THREE.BoxGeometry(2, 0.24, 0.3), gold, [0, 0.82, -0.05])
  return group
}

export function createOndelOndel(): THREE.Group {
  const group = new THREE.Group()
  const ink = createToon({ color: PALETTE.tinta })
  const gold = createToon({ color: GOLD })
  for (const [x, face, shirt, sash] of [[-0.75, '#c8372f', '#2f5fa8', '#e9c34f'], [0.75, '#f6efe0', '#d8527a', '#3f8a55']] as const) {
    addMesh(group, new THREE.CylinderGeometry(0.36, 0.55, 1.75, 18), createToon({ color: shirt }), [x, 0.88, 0])
    addMesh(group, new THREE.BoxGeometry(0.16, 1.5, 0.1), createToon({ color: sash }), [x, 1.05, 0.44], [-0.1, 0, 0.4])
    for (const side of [-1, 1]) addMesh(group, new THREE.CylinderGeometry(0.09, 0.12, 0.95, 9), createToon({ color: shirt }), [x + side * 0.46, 1.2, 0.05], [0, 0, side * 0.22])
    addMesh(group, new THREE.SphereGeometry(0.4, 22, 16), createToon({ color: face }), [x, 2.05, 0])
    for (const side of [-1, 1]) {
      addMesh(group, new THREE.SphereGeometry(0.075, 10, 8), createToon({ color: '#ffffff' }), [x + side * 0.15, 2.12, 0.35])
      addMesh(group, new THREE.SphereGeometry(0.04, 8, 6), ink, [x + side * 0.15, 2.12, 0.42])
      addMesh(group, new THREE.BoxGeometry(0.17, 0.035, 0.04), ink, [x + side * 0.15, 2.24, 0.36], [0, 0, side * 0.25])
    }
    addMesh(group, new THREE.BoxGeometry(0.2, 0.06, 0.05), createToon({ color: '#a3202a' }), [x, 1.89, 0.37])
    addMesh(group, new THREE.CylinderGeometry(0.36, 0.41, 0.14, 18), gold, [x, 2.35, 0])
    const colors = ['#d8394b', GOLD, '#3f8a55', '#d8527a']
    for (let index = 0; index < 9; index += 1) {
      const lean = (index - 4) * 0.2
      addMesh(group, new THREE.CylinderGeometry(0.025, 0.02, 0.75, 5), createToon({ color: colors[index % 4] }), [x + Math.sin(lean) * 0.42, 2.38 + Math.cos(lean) * 0.36, 0], [0, 0, -lean])
    }
  }
  return group
}

export function createReog(): THREE.Group {
  const group = new THREE.Group()
  const fan = paintTexture(512, 512, (context) => {
    context.fillStyle = '#1f6f5c'
    context.fillRect(0, 0, 512, 512)
    for (let ring = 0; ring < 5; ring += 1) {
      const count = 9 + ring * 4
      for (let index = 0; index <= count; index += 1) {
        const angle = (index / count) * Math.PI
        const x = 256 + Math.cos(angle) * (85 + ring * 38)
        const y = 256 - Math.sin(angle) * (85 + ring * 38)
        for (const [radius, color] of [[17, '#c9a53a'], [12, '#2f9aa8'], [6, '#1b1d3a']] as const) {
          context.fillStyle = color
          context.beginPath()
          context.arc(x, y, radius, 0, Math.PI * 2)
          context.fill()
        }
      }
    }
  })
  addMesh(group, new THREE.CircleGeometry(1.7, 36, -0.15, Math.PI + 0.3), createToon({ map: fan, side: THREE.DoubleSide }), [0, 1.25, -0.1])
  addMesh(group, new THREE.TorusGeometry(1.7, 0.05, 6, 40, Math.PI + 0.3), createToon({ color: '#3f8a55' }), [0, 1.25, -0.1], [0, 0, -0.15])
  const fur = createToon({ color: '#d98a2f' })
  const ink = createToon({ color: PALETTE.tinta })
  const white = createToon({ color: '#ffffff' })
  addMesh(group, new THREE.SphereGeometry(0.62, 22, 16), ink, [0, 1, 0.1])
  addMesh(group, new THREE.SphereGeometry(0.52, 22, 16), fur, [0, 0.98, 0.28])
  addMesh(group, new THREE.BoxGeometry(0.55, 0.32, 0.4), fur, [0, 0.8, 0.68])
  addMesh(group, new THREE.BoxGeometry(0.5, 0.16, 0.36), createToon({ color: '#a3202a' }), [0, 0.56, 0.62])
  addMesh(group, new THREE.BoxGeometry(0.2, 0.11, 0.08), ink, [0, 0.95, 0.88])
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.SphereGeometry(0.12, 12, 9), white, [side * 0.22, 1.18, 0.68])
    addMesh(group, new THREE.SphereGeometry(0.06, 9, 7), ink, [side * 0.22, 1.18, 0.79])
    addMesh(group, new THREE.ConeGeometry(0.05, 0.2, 7), white, [side * 0.18, 0.6, 0.83], [Math.PI, 0, 0])
    addMesh(group, new THREE.SphereGeometry(0.15, 12, 9), fur, [side * 0.42, 1.42, 0.2])
  }
  for (const x of [-0.24, -0.12, 0, 0.12, 0.24]) {
    addMesh(group, new THREE.BoxGeometry(0.05, 0.26, 0.06), ink, [x, 1.4 - Math.abs(x) * 0.4, 0.6 - Math.abs(x) * 0.3], [-0.6, 0, x])
  }
  const post = createWood(PALETTE.kayu, 431)
  addMesh(group, new THREE.CylinderGeometry(0.09, 0.12, 0.9, 8), post, [0, 0.35, -0.05])
  return group
}

export function createTalawang(): THREE.Group {
  const group = new THREE.Group()
  const outline = [[0, 2.8], [0.55, 2.25], [0.55, 0.75], [0, 0.2], [-0.55, 0.75], [-0.55, 2.25]].map(([x, y]) => new THREE.Vector2(x, y))
  const shield = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 0.08, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 1 })
  addMesh(group, shield, createToon({ color: PALETTE.tinta }), [0, 0.1, 0])
  const face = paintTexture(256, 512, (context) => {
    context.fillStyle = '#f0d9a8'
    context.fillRect(0, 0, 256, 512)
    context.lineCap = 'round'
    // Sulur berpilin yang simetris kiri dan kanan.
    for (const side of [-1, 1]) {
      for (const [y, color] of [[110, '#a3202a'], [220, '#1b1d3a'], [320, '#a3202a'], [410, '#1b1d3a']] as const) {
        context.strokeStyle = color
        context.lineWidth = 13
        context.beginPath()
        for (let step = 0; step <= 40; step += 1) {
          const angle = step * 0.22
          const radius = 48 - step * 1.05
          context.lineTo(128 + side * (62 - Math.cos(angle) * radius), y + Math.sin(angle) * radius)
        }
        context.stroke()
      }
    }
    context.fillStyle = '#a3202a'
    context.fillRect(122, 20, 12, 470)
  })
  const front = new THREE.ShapeGeometry(new THREE.Shape(outline.map(({ x, y }) => new THREE.Vector2(x * 0.86, 1.5 + (y - 1.5) * 0.9))))
  const place = front.getAttribute('position')
  const uv = front.getAttribute('uv')
  for (let index = 0; index < place.count; index += 1) uv.setXY(index, place.getX(index) / 1.1 + 0.5, (place.getY(index) - 0.2) / 2.6)
  addMesh(group, front, createToon({ map: face }), [0, 0.1, 0.13])
  const wood = createWood(PALETTE.kayu, 441)
  const steel = createToon({ color: '#c9ced6' })
  // Dua mandau bersilang di belakang perisai.
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(0.13, 1.7, 0.03), steel, [side * 0.52, 1.75, -0.12], [0, 0, side * -0.62])
    addMesh(group, new THREE.CylinderGeometry(0.06, 0.05, 0.45, 8), wood, [side * -0.3, 0.65, -0.12], [0, 0, side * -0.62])
  }
  addMesh(group, new THREE.BoxGeometry(1.2, 0.2, 0.7), wood, [0, 0.1, 0])
  return group
}

export function createLembuswana(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.BoxGeometry(2.2, 0.45, 1.1), createToon({ color: '#b3a99a' }), [0, 0.22, 0])
  const skin = createToon({ color: '#d9a441' })
  const gold = createToon({ color: GOLD })
  const red = createToon({ color: '#a3202a' })
  const body = new THREE.CapsuleGeometry(0.38, 0.85, 6, 14)
  addMesh(group, body, skin, [-0.1, 1.35, 0], [0, 0, Math.PI / 2])
  for (const x of [-0.6, 0.4]) for (const z of [-0.22, 0.22]) addMesh(group, new THREE.CylinderGeometry(0.11, 0.13, 0.75, 9), skin, [x, 0.8, z])
  addMesh(group, new THREE.CylinderGeometry(0.2, 0.32, 0.6, 12), skin, [0.65, 1.75, 0], [0, 0, -0.5])
  addMesh(group, new THREE.SphereGeometry(0.32, 16, 12), skin, [0.9, 2.05, 0])
  const trunk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(1.15, 2, 0), new THREE.Vector3(1.55, 1.75, 0), new THREE.Vector3(1.4, 1.4, 0))
  addMesh(group, new THREE.TubeGeometry(trunk, 12, 0.08, 8), skin)
  addMesh(group, new THREE.ConeGeometry(0.28, 0.5, 10), gold, [0.85, 2.5, 0])
  addMesh(group, new THREE.TorusGeometry(0.28, 0.05, 7, 18), red, [0.86, 2.27, 0], [Math.PI / 2, 0, 0])
  const eye = createToon({ color: PALETTE.tinta })
  for (const z of [-1, 1]) {
    addMesh(group, new THREE.SphereGeometry(0.05, 8, 6), eye, [1.08, 2.12, z * 0.25])
    addMesh(group, new THREE.ConeGeometry(0.05, 0.28, 7), createToon({ color: '#ffffff' }), [1.15, 1.85, z * 0.18], [0, 0, -2.4])
    for (let feather = 0; feather < 3; feather += 1) {
      const wing = addMesh(group, new THREE.SphereGeometry(0.5, 12, 8), feather % 2 === 0 ? gold : red, [-0.25 - feather * 0.2, 1.95 + feather * 0.12, z * 0.42], [z * 0.3, 0, 0.75 + feather * 0.2])
      wing.scale.set(1.1 - feather * 0.15, 0.26, 0.1)
    }
  }
  const tail = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.85, 1.45, 0), new THREE.Vector3(-1.5, 1.6, 0), new THREE.Vector3(-1.25, 2.2, 0))
  addMesh(group, new THREE.TubeGeometry(tail, 12, 0.06, 7), red)
  return group
}

export function createSasando(): THREE.Group {
  const group = new THREE.Group()
  const leaf = createToon({ color: '#e0bd72', side: THREE.DoubleSide })
  // Setengah kubah dari daun lontar yang dilipat.
  const bowl = new THREE.SphereGeometry(1.15, 18, 14, 0, Math.PI, 0.12, Math.PI - 0.24)
  addMesh(group, bowl, leaf, [0, 1.5, -0.1], [0, Math.PI, 0])
  const seam = createToon({ color: '#a97c3a' })
  for (let index = 1; index < 9; index += 1) {
    addMesh(group, new THREE.TorusGeometry(1.14, 0.014, 5, 24, Math.PI), seam, [0, 1.5, -0.1], [0, (index / 9) * Math.PI, Math.PI / 2])
  }
  const bamboo = createToon({ color: PALETTE.bambu })
  addMesh(group, new THREE.CylinderGeometry(0.17, 0.17, 2.3, 18), bamboo, [0, 1.5, 0.1])
  const dark = createWood(PALETTE.kayu, 451)
  for (const y of [0.4, 2.6]) addMesh(group, new THREE.CylinderGeometry(0.2, 0.2, 0.18, 18), dark, [0, y, 0.1])
  const string = createToon({ color: '#ffffff' })
  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 8 - 0.5) * 2.6
    addMesh(group, new THREE.CylinderGeometry(0.008, 0.008, 2.05, 4), string, [Math.sin(angle) * 0.215, 1.5, 0.1 + Math.cos(angle) * 0.215])
  }
  for (const x of [-0.5, 0.5]) addMesh(group, new THREE.CylinderGeometry(0.05, 0.06, 0.9, 7), dark, [x, 0.3, -0.25], [0, 0, x * 0.5])
  return group
}

export function createKolintang(): THREE.Group {
  const group = new THREE.Group()
  const frame = createWood('#6b3424', 461)
  for (const z of [-0.42, 0.42]) addMesh(group, new THREE.BoxGeometry(3, 0.35, 0.1), frame, [0, 0.88, z])
  for (const x of [-1.35, 1.35]) {
    addMesh(group, new THREE.BoxGeometry(0.12, 0.35, 0.8), frame, [x, 0.88, 0])
    for (const z of [-0.36, 0.36]) addMesh(group, new THREE.CylinderGeometry(0.05, 0.05, 0.8, 7), frame, [x, 0.38, z])
  }
  const bar = createWood('#e0ad66', 462)
  for (let index = 0; index < 13; index += 1) {
    addMesh(group, new THREE.BoxGeometry(0.17, 0.07, 1.25 - index * 0.045), bar, [index * 0.215 - 1.29, 1.12, 0])
  }
  const head = createToon({ color: PALETTE.tali })
  for (const [x, turn] of [[-0.4, 0.5], [0.45, -0.4]]) {
    addMesh(group, new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), frame, [x, 1.22, 0.3], [Math.PI / 2, 0, turn])
    addMesh(group, new THREE.SphereGeometry(0.075, 10, 8), head, [x + Math.sin(turn) * 0.42, 1.22, -0.08])
  }
  return group
}

export function createMegalit(): THREE.Group {
  const group = new THREE.Group()
  const stone = createToon({ color: '#a39c90' })
  const carved = createToon({ color: '#6f695f' })
  const lean = new THREE.Group()
  lean.rotation.z = 0.12
  group.add(lean)
  const body = [[0, 0], [0.62, 0], [0.72, 0.6], [0.68, 1.4], [0.6, 2], [0.62, 2.4], [0.45, 2.85], [0, 3]].map(([x, y]) => new THREE.Vector2(x, y))
  addMesh(lean, new THREE.LatheGeometry(body, 20), stone, [0, -0.1, 0]).scale.z = 0.75
  addMesh(lean, new THREE.BoxGeometry(0.75, 0.08, 0.1), carved, [0, 2.42, 0.42])
  addMesh(lean, new THREE.BoxGeometry(0.13, 0.42, 0.14), carved, [0, 2.2, 0.45])
  for (const side of [-1, 1]) {
    addMesh(lean, new THREE.TorusGeometry(0.1, 0.03, 7, 16), carved, [side * 0.24, 2.24, 0.43])
    addMesh(lean, new THREE.TorusGeometry(0.42, 0.05, 7, 16, Math.PI / 2), carved, [side * 0.1, 1.45, 0.45], [0, 0, side === 1 ? -Math.PI / 2 : Math.PI])
  }
  addMesh(lean, new THREE.TorusGeometry(0.55, 0.045, 7, 24, Math.PI), carved, [0, 1.95, 0.08], [Math.PI / 2, 0, 0])
  for (const [x, z, size] of [[-1.1, 0.4, 0.24], [1.15, 0.2, 0.3], [0.95, 0.75, 0.16]]) addMesh(group, new THREE.DodecahedronGeometry(size), stone, [x, size * 0.5, z])
  return group
}

export function createSasi(): THREE.Group {
  const group = new THREE.Group()
  const pole = createWood(PALETTE.kayuTerang, 471)
  const leaf = createToon({ color: '#c9d060', side: THREE.DoubleSide })
  for (const [x, height] of [[-1.1, 2.1], [0, 2.5], [1.1, 2.1]]) {
    addMesh(group, new THREE.CylinderGeometry(0.05, 0.07, height, 7), pole, [x, height / 2, 0])
    // Janur kelapa muda diikat sebagai tanda larangan.
    for (let index = 0; index < 9; index += 1) {
      const angle = (index / 9) * Math.PI * 2
      addMesh(group, new THREE.ConeGeometry(0.06, 0.75, 4), leaf, [x + Math.cos(angle) * 0.18, height - 0.35, Math.sin(angle) * 0.18], [Math.PI + Math.sin(angle) * 0.4, 0, Math.cos(angle) * -0.4])
    }
  }
  const rope = createToon({ color: PALETTE.tali })
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.CylinderGeometry(0.02, 0.02, 1.12, 5), rope, [side * 0.55, 1.42, 0], [0, 0, side * (Math.PI / 2 - 0.12)])
    for (const x of [0.3, 0.55, 0.8]) addMesh(group, new THREE.ConeGeometry(0.05, 0.4, 4), leaf, [side * x, 1.2, 0], [Math.PI, 0, 0])
  }
  addMesh(group, new THREE.TorusGeometry(0.2, 0.1, 8, 16), createToon({ color: '#d98a6a' }), [-0.55, 0.1, 0.55], [Math.PI / 2, 0, 0])
  addMesh(group, new THREE.ConeGeometry(0.22, 0.42, 9), createToon({ color: '#f0d9c0' }), [0.6, 0.18, 0.55], [0.5, 0, 1.1])
  return group
}

export function createBisj(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood('#9c5a3a', 481)
  const paint = createToon({ color: '#f0e6d2' })
  const ink = createToon({ color: PALETTE.tinta })
  // Sosok leluhur bertumpuk, satu berdiri di atas yang lain.
  for (let figure = 0; figure < 3; figure += 1) {
    const base = figure * 0.88
    addMesh(group, new THREE.SphereGeometry(0.21, 14, 10), wood, [0, base + 0.85, 0.04])
    addMesh(group, new THREE.CylinderGeometry(0.15, 0.19, 0.5, 10), wood, [0, base + 0.42, 0])
    addMesh(group, new THREE.BoxGeometry(0.24, 0.05, 0.05), paint, [0, base + 0.9, 0.23])
    for (const side of [-1, 1]) {
      addMesh(group, new THREE.SphereGeometry(0.03, 8, 6), ink, [side * 0.07, base + 0.9, 0.26])
      addMesh(group, new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6), wood, [side * 0.24, base + 0.48, 0.08], [0.3, 0, side * 0.5])
      addMesh(group, new THREE.CylinderGeometry(0.055, 0.05, 0.5, 6), wood, [side * 0.17, base + 0.08, 0.05], [0, 0, side * 0.35])
    }
    for (const y of [0.35, 0.5]) addMesh(group, new THREE.TorusGeometry(0.175, 0.018, 5, 16), paint, [0, base + y, 0], [Math.PI / 2, 0, 0])
  }
  const wing = new THREE.Shape()
  wing.moveTo(0, 0)
  wing.quadraticCurveTo(0.6, 0.15, 1.05, 0.7)
  wing.quadraticCurveTo(0.6, 0.75, 0, 0.6)
  addMesh(group, new THREE.ExtrudeGeometry(wing, { depth: 0.06, bevelEnabled: false }), wood, [0.08, 2.25, -0.03])
  for (const [x, y] of [[0.32, 2.62], [0.62, 2.75]]) addMesh(group, new THREE.TorusGeometry(0.09, 0.025, 6, 14), paint, [x, y, 0.05])
  return group
}

export function createNgarot(): THREE.Group {
  const group = new THREE.Group()
  const skin = createToon({ color: '#c98a5e' })
  const ink = createToon({ color: PALETTE.tinta })
  const black = createToon({ color: '#2b2a33' })
  const batik = createToon({ color: '#8a5a34' })
  const flowers = ['#ffffff', GOLD, '#d8527a', '#6fae4e'].map((color) => createToon({ color }))

  function addPerson(x: number, z: number, top: THREE.Material, skirt: THREE.Material): THREE.Group {
    const person = new THREE.Group()
    person.position.set(x, 0, z)
    group.add(person)
    addMesh(person, new THREE.CylinderGeometry(0.25, 0.33, 0.95, 16), skirt, [0, 0.48, 0])
    addMesh(person, new THREE.CylinderGeometry(0.2, 0.27, 0.62, 16), top, [0, 1.22, 0])
    addMesh(person, new THREE.CylinderGeometry(0.09, 0.1, 0.16, 10), skin, [0, 1.58, 0])
    addMesh(person, new THREE.SphereGeometry(0.26, 20, 16), skin, [0, 1.83, 0])
    for (const side of [-1, 1]) {
      addMesh(person, new THREE.CylinderGeometry(0.07, 0.085, 0.62, 9), top, [side * 0.29, 1.2, 0.04], [-0.12, 0, side * 0.2])
      addMesh(person, new THREE.SphereGeometry(0.075, 10, 8), skin, [side * 0.35, 0.87, 0.09])
      addMesh(person, new THREE.SphereGeometry(0.03, 8, 6), ink, [side * 0.09, 1.84, 0.245])
    }
    return person
  }

  for (const [x, kebaya, sash] of [[-0.85, '#d8527a', GOLD], [0.85, '#3f8a55', '#d8394b']] as const) {
    const girl = addPerson(x, 0.25, createToon({ color: kebaya }), batik)
    addMesh(girl, new THREE.SphereGeometry(0.275, 18, 14), ink, [0, 1.87, -0.05])
    addMesh(girl, new THREE.BoxGeometry(0.11, 0.75, 0.04), createToon({ color: sash }), [0, 1.2, 0.25], [-0.1, 0, 0.55])
    // Untaian bunga bersusun melingkari kepala, dengan ujung menjuntai di kedua sisi.
    for (let ring = 0; ring < 3; ring += 1) {
      const radius = 0.29 - ring * 0.06
      for (let index = 0; index < 12; index += 1) {
        const angle = (index / 12) * Math.PI * 2 + ring * 0.26
        addMesh(girl, new THREE.SphereGeometry(0.065, 8, 6), flowers[(index + ring) % 4], [Math.cos(angle) * radius, 2 + ring * 0.1, Math.sin(angle) * radius])
      }
    }
    for (const side of [-1, 1]) {
      for (let bead = 0; bead < 4; bead += 1) addMesh(girl, new THREE.SphereGeometry(0.045, 8, 6), flowers[bead % 2], [side * 0.29, 1.9 - bead * 0.09, 0.05])
    }
  }

  const boy = addPerson(0, -0.35, black, black)
  addMesh(boy, new THREE.CylinderGeometry(0.255, 0.275, 0.16, 18), batik, [0, 1.99, 0])
  addMesh(boy, new THREE.ConeGeometry(0.1, 0.26, 4), batik, [0, 2.13, 0.2], [-0.25, Math.PI / 4, 0])
  addMesh(boy, new THREE.BoxGeometry(0.06, 0.6, 0.03), skin, [0, 1.25, 0.225], [-0.1, 0, 0])
  return group
}

// Bait pertama pupuh Pangkur, sama dengan teks di arsipnya.
const WEDHATAMA_PAGES = [
  ['Mingkar-mingkur', 'ing angkara,', 'akarana', 'karenan mardi siwi,', 'sinawung', 'resmining kidung,'],
  ['sinuba sinukarta,', 'mrih kretarta pakartining', 'ngèlmu luhung,', 'kang tumrap nèng', 'tanah Jawa,', 'agama ageming aji.'],
]

function paintPage(lines: readonly string[]): THREE.CanvasTexture {
  return paintTexture(384, 512, (context) => {
    context.fillStyle = '#f4e6c1'
    context.fillRect(0, 0, 384, 512)
    context.strokeStyle = '#a3202a'
    context.lineWidth = 12
    context.strokeRect(20, 20, 344, 472)
    context.strokeStyle = GOLD
    context.lineWidth = 7
    context.strokeRect(36, 36, 312, 440)
    context.fillStyle = PALETTE.tinta
    context.font = '600 31px serif'
    context.textAlign = 'center'
    lines.forEach((line, index) => context.fillText(line, 192, 108 + index * 64, 286))
  })
}

export function createWedhatama(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood('#7a3a24', 491)
  const gold = createToon({ color: GOLD })
  addMesh(group, new THREE.BoxGeometry(2.3, 0.14, 1.2), wood, [0, 0.07, 0])
  for (const x of [-0.8, 0.8]) {
    addMesh(group, new THREE.BoxGeometry(0.14, 0.95, 0.7), wood, [x, 0.6, -0.05])
    addMesh(group, new THREE.BoxGeometry(0.16, 0.08, 0.8), gold, [x, 0.24, -0.05])
  }
  const desk = new THREE.Group()
  desk.position.set(0, 1.55, 0)
  desk.rotation.x = -0.45
  group.add(desk)
  addMesh(desk, new THREE.BoxGeometry(2.6, 1.75, 0.1), wood, [0, 0, -0.16])
  addMesh(desk, new THREE.BoxGeometry(2.6, 0.12, 0.34), wood, [0, -0.86, 0.02])
  addMesh(desk, new THREE.BoxGeometry(2.36, 1.56, 0.05), createToon({ color: '#a3202a' }), [0, 0, -0.08])
  const paper = createToon({ color: '#e3cf9f' })
  for (const [index, side] of [-1, 1].entries()) {
    addMesh(desk, new THREE.BoxGeometry(1.1, 1.46, 0.1), paper, [side * 0.565, 0, 0.02], [0, side * -0.1, 0])
    addMesh(desk, new THREE.PlaneGeometry(1.08, 1.44), createToon({ map: paintPage(WEDHATAMA_PAGES[index]) }), [side * 0.56, 0, 0.075], [0, side * -0.1, 0])
  }
  addMesh(desk, new THREE.BoxGeometry(0.06, 1.7, 0.02), createToon({ color: PALETTE.tali }), [0, -0.12, 0.05])
  return group
}
