import * as THREE from 'three'
import {
  addMesh,
  createRandom,
  createToon, createWood,
  paintTexture,
  PALETTE,
  type Exhibit,
} from '@/immersive/toolkit'

const PIVOT_HEIGHT = 2.25

export function createNoken(): Exhibit {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayuTerang, 51)
  addMesh(group, new THREE.CylinderGeometry(0.42, 0.5, 0.1, 20), wood, [0, 0.05, -0.25])
  addMesh(group, new THREE.CylinderGeometry(0.05, 0.07, 2.4, 10), wood, [0, 1.2, -0.25])
  addMesh(group, new THREE.CylinderGeometry(0.03, 0.04, 0.5, 8), wood, [0, PIVOT_HEIGHT + 0.03, -0.05], [1.35, 0, 0])

  const bag = new THREE.Group()
  bag.position.set(0, PIVOT_HEIGHT, 0.12)
  group.add(bag)

  const fibre = createToon({ color: '#c9a36a' })
  const strap = new THREE.CatmullRomCurve3(
    [[-0.5, -0.92], [-0.42, -0.45], [-0.12, -0.03], [0, 0.03], [0.12, -0.03], [0.42, -0.45], [0.5, -0.92]].map(
      ([x, y]) => new THREE.Vector3(x, y, 0),
    ),
  )
  const strapMesh = addMesh(bag, new THREE.TubeGeometry(strap, 48, 0.035, 8), fibre)
  strapMesh.scale.z = 1.7

  const profile = new THREE.SplineCurve(
    [[0.02, -1.78], [0.3, -1.73], [0.52, -1.52], [0.57, -1.26], [0.51, -1.02], [0.49, -0.92]].map(
      ([x, y]) => new THREE.Vector2(x, y),
    ),
  ).getPoints(24)
  const body = addMesh(
    bag,
    new THREE.LatheGeometry(profile, 48),
    createToon({
      map: createNetTexture(),
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    }),
  )
  body.scale.z = 0.62
  const rim = addMesh(bag, new THREE.TorusGeometry(0.49, 0.032, 8, 48), fibre, [0, -0.92, 0], [Math.PI / 2, 0, 0])
  rim.scale.y = 0.62

  const random = createRandom(8)
  const root = createToon({ color: '#8d5b3c' })
  const leaf = createToon({ color: '#4d8a4f', side: THREE.DoubleSide })
  for (let index = 0; index < 9; index += 1) {
    const angle = index * 2.4
    const tuber = addMesh(
      bag,
      new THREE.IcosahedronGeometry(0.15 + random() * 0.05, 2),
      root,
      [Math.cos(angle) * 0.25, -1.5 + (index % 3) * 0.2, Math.sin(angle) * 0.12],
      [random() * 3, random() * 3, 0],
    )
    tuber.scale.x = 1.4
  }
  for (let index = 0; index < 6; index += 1) {
    const blade = addMesh(
      bag,
      new THREE.SphereGeometry(0.17, 10, 8),
      leaf,
      [-0.28 + index * 0.11, -0.78, 0],
      [0.2, 0, 0.5 - index * 0.2],
    )
    blade.scale.set(0.4, 1.5, 0.12)
  }

  let swing = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.55, 3),
    focus: new THREE.Vector3(0, 1.3, 0),
    update: (time, delta) => {
      swing *= Math.exp(-delta * 0.7)
      bag.rotation.z = Math.sin(time * 2.6) * (0.015 + swing * 0.3)
      bag.rotation.y = Math.sin(time * 1.3) * (0.05 + swing * 0.5)
    },
    interact: () => {
      swing = 1
    },
  }
}

function createNetTexture(): THREE.CanvasTexture {
  const texture = paintTexture(128, 128, (context) => {
    context.clearRect(0, 0, 128, 128)
    context.lineWidth = 17
    for (const [color, offset] of [['#c9a36a', 0], ['#9c3b34', 64]] as const) {
      context.strokeStyle = color
      for (const shift of [-128, 0, 128]) {
        context.beginPath()
        context.moveTo(offset + shift, 0)
        context.lineTo(offset + shift + 128, 128)
        context.moveTo(offset + shift + 128, 0)
        context.lineTo(offset + shift, 128)
        context.stroke()
      }
    }
  })
  texture.repeat.set(14, 5)
  return texture
}
