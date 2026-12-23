import * as THREE from 'three'
import { addMesh, approach, createToon, createWood, paintTexture, PALETTE, type Exhibit } from '@/immersive/toolkit'

const WIDTH = 2.7
const HEIGHT = 1.75

export function createBatik(): Exhibit {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 41)
  for (const x of [-1.55, 1.55]) {
    addMesh(group, new THREE.CylinderGeometry(0.045, 0.06, 2.3, 10), wood, [x, 1.15, 0])
    addMesh(group, new THREE.BoxGeometry(0.12, 0.09, 0.95), wood, [x, 0.05, 0])
    addMesh(group, new THREE.SphereGeometry(0.085, 12, 10), wood, [x, 2.34, 0])
  }
  addMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 3.3, 10), wood, [0, 2.2, 0], [0, 0, Math.PI / 2])

  const dye = { value: 0 }
  const cloth = addMesh(
    group,
    new THREE.PlaneGeometry(WIDTH, HEIGHT, 44, 24),
    createClothMaterial(dye),
    [0, 2.2 - HEIGHT / 2, 0.05],
  )
  const position = cloth.geometry.getAttribute('position')
  const restX = Float32Array.from({ length: position.count }, (_, index) => position.getX(index))
  const restY = Float32Array.from({ length: position.count }, (_, index) => position.getY(index))

  const vat = addMesh(
    group,
    new THREE.LatheGeometry(
      [[0, 0], [0.34, 0], [0.46, 0.2], [0.44, 0.38], [0.5, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)),
      28,
    ),
    createToon({ color: '#7a4636', side: THREE.DoubleSide }),
    [1.05, 0, 0.85],
  )
  addMesh(
    vat,
    new THREE.CircleGeometry(0.44, 28),
    createToon({ color: '#1a2466' }),
    [0, 0.34, 0],
    [-Math.PI / 2, 0, 0],
  )

  let targetDye = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.6, 3.5),
    focus: new THREE.Vector3(0, 1.25, 0),
    update: (time, delta) => {
      dye.value = approach(dye.value, targetDye, 0.9, delta)
      const stirring = 1 + Math.abs(targetDye - dye.value) * 1.6
      for (let index = 0; index < position.count; index += 1) {
        const looseness = 0.5 - restY[index] / HEIGHT
        const fold = Math.sin(restX[index] * 7 + time * 1.1) * 0.035
        const breeze = Math.sin(restX[index] * 2.2 - time * 1.4) * 0.09 * stirring
        position.setZ(index, (fold + breeze) * looseness)
      }
      position.needsUpdate = true
      cloth.geometry.computeVertexNormals()
    },
    // Klik berikutnya mengembalikan kain ke mori putih agar bisa dicoba lagi.
    interact: () => {
      targetDye = targetDye === 0 ? 1 : 0
    },
  }
}

function createClothMaterial(dye: { value: number }): THREE.MeshToonMaterial {
  const pattern = paintTexture(256, 256, paintKawung)
  pattern.repeat.set(5, 3.25)
  const material = createToon({
    map: pattern,
    side: THREE.DoubleSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDye = dye
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vCloth;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvCloth = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vCloth;\nuniform float uDye;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float seep = sin(vCloth.x * 23.0) * 0.025 + sin(vCloth.x * 61.0) * 0.012;
        float soaked = 1.0 - smoothstep(uDye * 1.24 - 0.12, uDye * 1.24, vCloth.y + 0.04 + seep);
        diffuseColor.rgb = mix(vec3(0.84, 0.80, 0.70), diffuseColor.rgb, soaked);`,
      )
  }
  return material
}

function paintKawung(context: CanvasRenderingContext2D) {
  context.fillStyle = PALETTE.nila
  context.fillRect(0, 0, 256, 256)
  const petals = [
    [64, 64, 1],
    [192, 64, -1],
    [64, 192, -1],
    [192, 192, 1],
  ]
  for (const [x, y, direction] of petals) {
    context.save()
    context.translate(x, y)
    context.rotate((direction * Math.PI) / 4)
    context.fillStyle = '#f1e2bd'
    context.beginPath()
    context.ellipse(0, 0, 74, 38, 0, 0, Math.PI * 2)
    context.fill()
    context.strokeStyle = '#7b4422'
    context.lineWidth = 5
    context.beginPath()
    context.ellipse(0, 0, 58, 25, 0, 0, Math.PI * 2)
    context.stroke()
    context.fillStyle = '#7b4422'
    for (const dot of [-20, 20]) {
      context.beginPath()
      context.arc(dot, 0, 6, 0, Math.PI * 2)
      context.fill()
    }
    context.restore()
  }
}
