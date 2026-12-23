import * as THREE from 'three'
import { addMesh, createGlow, createRandom, createToon, createWood, PALETTE, type Exhibit } from '@/immersive/toolkit'

const PEAKS = [
  { x: -1, height: 1.9, width: 1.15 },
  { x: 0.15, height: 2.7, width: 1.2 },
  { x: 1.2, height: 1.6, width: 1.05 },
]
const LAMP_COUNT = 13
const LAMP_INTERVAL = 0.16

export function createGunungDaik(): Exhibit {
  const group = new THREE.Group()
  addMountain(group)

  const pole = createWood(PALETTE.kayu, 91)
  const tin = createToon({ color: '#c8453a' })
  const lamps = Array.from({ length: LAMP_COUNT }, (_, index) => {
    const x = -1.8 + (index / (LAMP_COUNT - 1)) * 3.6
    // Deretan lampu mengikuti garis tiga puncak di belakangnya.
    const height = 0.4 + ridgeHeight(x, 0) * 0.32
    addMesh(group, new THREE.CylinderGeometry(0.018, 0.022, height, 5), pole, [x, height / 2, 1.15])
    addMesh(group, new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8), tin, [x, height + 0.04, 1.15])
    const flame = addMesh(group, new THREE.ConeGeometry(0.045, 0.15, 7), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), [x, height + 0.17, 1.15])
    flame.castShadow = false
    const glow = createGlow(PALETTE.api, 0.75)
    glow.position.set(x, height + 0.17, 1.2)
    group.add(glow)
    return { flame, glow }
  })

  let isLit = false
  let elapsed = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.6, 4.4),
    focus: new THREE.Vector3(0, 1.15, 0),
    update: (time, delta) => {
      elapsed = isLit ? elapsed + delta : 0
      lamps.forEach(({ flame, glow }, index) => {
        const isBurning = isLit && elapsed > index * LAMP_INTERVAL
        flame.visible = isBurning
        glow.visible = isBurning
        flame.scale.y = 1 + Math.sin(time * 9 + index * 2) * 0.15
      })
    },
    interact: () => {
      isLit = !isLit
    },
  }
}

function ridgeHeight(x: number, z: number): number {
  return PEAKS.reduce((highest, peak) => {
    const reach = Math.hypot((x - peak.x) / peak.width, z / 1.15)
    return Math.max(highest, peak.height * Math.max(0, 1 - reach) ** 1.15)
  }, 0)
}

function addMountain(group: THREE.Group) {
  const geometry = new THREE.PlaneGeometry(4.6, 2.5, 46, 24)
  geometry.rotateX(-Math.PI / 2)
  const random = createRandom(15)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    const height = ridgeHeight(position.getX(index), position.getZ(index))
    position.setY(index, height + (height > 0.1 ? (random() - 0.5) * 0.06 : 0) - 0.12)
  }
  geometry.computeVertexNormals()
  const slope = createToon({ color: '#5c9a7e' })
  slope.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRock;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRock = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRock;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float line = vRock.y + sin(vRock.x * 9.0) * 0.1 + sin(vRock.z * 13.0) * 0.06;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.45, 0.58), step(1.15, line));`,
      )
  }
  addMesh(group, geometry, slope, [0, 0, -0.1])
}
