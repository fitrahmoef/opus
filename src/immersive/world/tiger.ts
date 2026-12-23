import * as THREE from 'three'
import { addMesh, createToon, paintTexture, PALETTE } from '@/immersive/toolkit'
import { FACE, MARK_COLORS, MARK_SIZE } from '@/lib/tigerMark'

const FACE_PIXELS = 512
const HEAD_RADIUS = { x: 0.3, y: 0.27, z: 0.25 }
/** Titik tengah dan jari-jari kepala pada bidang gambar logo. */
const FACE_FRAME = { x: 32, y: 34.8, halfWidth: 21, halfHeight: 25.2 }
const HOP_SECONDS = 0.7
const STEP_RATE = 13

function fillCoat(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = MARK_COLORS.bulu
  context.fillRect(0, 0, width, height)
}

function createFaceTexture(): THREE.CanvasTexture {
  return paintTexture(FACE_PIXELS, FACE_PIXELS, (context) => {
    fillCoat(context, FACE_PIXELS, FACE_PIXELS)
    context.scale(FACE_PIXELS / MARK_SIZE, FACE_PIXELS / MARK_SIZE)
    for (const { color, path, isPaired } of FACE) {
      const shape = new Path2D(path)
      context.fillStyle = MARK_COLORS[color]
      context.fill(shape)
      if (!isPaired) continue
      context.save()
      context.transform(-1, 0, 0, 1, MARK_SIZE, 0)
      context.fill(shape)
      context.restore()
    }
  })
}

/** Loreng meruncing yang melingkari badan dari punggung ke perut. */
function createStripeTexture(count: number, reach: number, hasBelly: boolean): THREE.CanvasTexture {
  return paintTexture(256, 256, (context) => {
    fillCoat(context, 256, 256)
    if (hasBelly) {
      context.fillStyle = MARK_COLORS.lontar
      context.fillRect(0, 0, 34, 256)
      context.fillRect(222, 0, 34, 256)
    }
    context.fillStyle = MARK_COLORS.nila
    for (let index = 0; index < count; index += 1) {
      const y = ((index + 0.5) / count) * 256
      const half = (128 / count) * 0.42
      context.beginPath()
      context.moveTo(128 - reach, y + half)
      context.quadraticCurveTo(128, y - half * 2.4, 128 + reach, y + half)
      context.quadraticCurveTo(128, y + half * 1.6, 128 - reach, y + half)
      context.fill()
    }
  })
}

/** Menempelkan gambar wajah lurus dari depan, seperti topeng. */
function projectFace(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let index = 0; index < position.count; index += 1) {
    const x = FACE_FRAME.x + (position.getX(index) / HEAD_RADIUS.x) * FACE_FRAME.halfWidth
    const y = FACE_FRAME.y - (position.getY(index) / HEAD_RADIUS.y) * FACE_FRAME.halfHeight
    uv.setXY(index, x / MARK_SIZE, 1 - y / MARK_SIZE)
  }
  return geometry
}

function createHead(coat: THREE.Material, ink: THREE.Material, stripes: THREE.Material): THREE.Group {
  const head = new THREE.Group()
  const face = createToon({ map: createFaceTexture() })
  const { x, y, z } = HEAD_RADIUS

  addMesh(head, projectFace(new THREE.SphereGeometry(1, 32, 24, 0, Math.PI).scale(x, y, z)), face)
  addMesh(head, new THREE.SphereGeometry(1, 24, 20, Math.PI, Math.PI).scale(x, y, z), stripes)
  addMesh(head, projectFace(new THREE.SphereGeometry(1, 28, 20).scale(0.185, 0.115, 0.13).translate(0, -0.125, 0.18)), face)
  const nose = addMesh(head, new THREE.SphereGeometry(0.055, 16, 12), createToon({ color: PALETTE.tali }), [0, -0.035, 0.29])
  nose.scale.set(1.25, 0.75, 0.7)

  for (const side of [-1, 1]) {
    const ear = addMesh(head, new THREE.SphereGeometry(0.1, 18, 14), coat, [side * 0.2, 0.225, -0.02])
    ear.scale.z = 0.5
    const inner = addMesh(head, new THREE.SphereGeometry(0.058, 14, 10), ink, [side * 0.205, 0.23, 0.028])
    inner.scale.z = 0.35
    for (const [height, length, tilt] of [[0.06, 0.15, 0.2], [-0.035, 0.18, 0], [-0.13, 0.15, -0.25]]) {
      const blade = addMesh(
        head,
        new THREE.ConeGeometry(0.055, length, 10).translate(0, length / 2, 0),
        coat,
        [side * 0.25, height, 0.02],
        [0, 0, side * (tilt - Math.PI / 2)],
      )
      blade.scale.z = 0.4
    }
  }
  return head
}

/** Maskot harimau. Tinggi sekitar 0,8 satuan, menghadap +Z. */
export function createTiger() {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)
  group.scale.setScalar(0.82)
  const coat = createToon({ color: MARK_COLORS.bulu })
  const ink = createToon({ color: MARK_COLORS.nila })
  const cream = createToon({ color: MARK_COLORS.lontar })

  const trunk = new THREE.CapsuleGeometry(0.19, 0.34, 10, 24).rotateX(Math.PI / 2).rotateZ(Math.PI / 2)
  addMesh(body, trunk, createToon({ map: createStripeTexture(6, 82, true) }), [0, 0.42, -0.02])

  const head = createHead(coat, ink, createToon({ map: createStripeTexture(5, 60, false) }))
  head.position.set(0, 0.68, 0.34)
  body.add(head)

  // Kalung tali merah dengan sebilah lontar, seperti pengikat naskah.
  addMesh(body, new THREE.TorusGeometry(0.19, 0.034, 8, 28), createToon({ color: PALETTE.tali }), [0, 0.45, 0.22], [0.3, 0, 0])
  addMesh(body, new THREE.BoxGeometry(0.17, 0.06, 0.03), cream, [0, 0.29, 0.32], [-0.3, 0, 0])

  const legs = [
    [-0.11, 0.17],
    [0.11, 0.17],
    [-0.11, -0.2],
    [0.11, -0.2],
  ].map(([x, z]) => {
    const leg = new THREE.Group()
    leg.position.set(x, 0.32, z)
    addMesh(leg, new THREE.CylinderGeometry(0.07, 0.06, 0.28, 12), coat, [0, -0.13, 0])
    addMesh(leg, new THREE.CylinderGeometry(0.069, 0.066, 0.035, 12), ink, [0, -0.14, 0])
    const paw = addMesh(leg, new THREE.SphereGeometry(0.078, 14, 10), cream, [0, -0.27, 0.025])
    paw.scale.set(1, 0.62, 1.2)
    group.add(leg)
    return leg
  })

  const tail = new THREE.Group()
  tail.position.set(0, 0.48, -0.34)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.04),
    new THREE.Vector3(0, 0.02, -0.16),
    new THREE.Vector3(0, 0.2, -0.27),
    new THREE.Vector3(0, 0.38, -0.2),
    new THREE.Vector3(0, 0.46, -0.27),
  ])
  addMesh(tail, new THREE.TubeGeometry(curve, 28, 0.042, 10), coat)
  for (const along of [0.4, 0.6, 0.8]) {
    const ring = addMesh(tail, new THREE.CylinderGeometry(0.046, 0.046, 0.045, 10), ink)
    ring.position.copy(curve.getPointAt(along))
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangentAt(along))
  }
  addMesh(tail, new THREE.SphereGeometry(0.056, 12, 10), ink).position.copy(curve.getPointAt(1))
  body.add(tail)

  let hopLeft = 0

  return {
    group,
    hop() {
      if (hopLeft <= 0) hopLeft = HOP_SECONDS
    },
    animate(time: number, stride: number, delta: number) {
      const swing = Math.sin(time * STEP_RATE) * 0.6 * stride
      // Kaki bersilang bergerak bersama, seperti langkah kucing besar.
      legs[0].rotation.x = swing
      legs[3].rotation.x = swing
      legs[1].rotation.x = -swing
      legs[2].rotation.x = -swing

      hopLeft = Math.max(0, hopLeft - delta)
      const leap = Math.sin((hopLeft / HOP_SECONDS) * Math.PI)
      const lift = leap * 0.45
      for (const leg of legs) leg.position.y = 0.32 + lift
      body.position.y = lift + Math.abs(swing) * 0.05 + Math.sin(time * 2.4) * 0.006
      body.rotation.x = -leap * 0.25
      head.rotation.z = Math.sin(time * 0.9) * 0.06 * (1 - stride)
      tail.rotation.z = Math.sin(time * 2.1) * 0.28
    },
  }
}
