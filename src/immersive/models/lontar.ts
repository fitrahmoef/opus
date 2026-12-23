import * as THREE from 'three'
import { addMesh, approach, createRandom, createToon, createWood, paintTexture, PALETTE, type Exhibit } from '@/immersive/toolkit'

const LEAF_WIDTH = 2.3
const LEAF_DEPTH = 0.25
const VERSES = [
  { script: 'ꦲꦤꦕꦫꦏ', latin: 'hana caraka' },
  { script: 'ꦢꦠꦱꦮꦭ', latin: 'data sawala' },
  { script: 'ꦥꦝꦗꦪꦚ', latin: 'padha jayanya' },
  { script: 'ꦩꦒꦧꦛꦔ', latin: 'maga bathanga' },
]

export function createLontar(scriptFont: string): Exhibit {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 61)
  addMesh(group, new THREE.BoxGeometry(2.9, 0.12, 1.2), wood, [0, 0.78, 0])
  addMesh(group, new THREE.BoxGeometry(2.5, 0.1, 0.9), wood, [0, 0.06, 0])
  for (const x of [-1.1, 1.1]) {
    addMesh(group, new THREE.BoxGeometry(0.16, 0.72, 0.8), wood, [x, 0.42, 0])
  }

  const cord = createToon({ color: PALETTE.tali })
  const edge = createToon({ color: '#b08a45' })
  const random = createRandom(12)
  const leafShape = new THREE.BoxGeometry(LEAF_WIDTH, 0.022, LEAF_DEPTH)

  const leaves = VERSES.map((verse, index) => {
    const face = createToon({
      map: createVerseTexture(verse, scriptFont),
    })
    const leaf = new THREE.Mesh(leafShape, [edge, edge, face, edge, edge, edge])
    leaf.castShadow = true
    leaf.receiveShadow = true
    group.add(leaf)
    return { leaf, order: index, tilt: (random() - 0.5) * 0.03 }
  })

  // Tumpukan bilah di bawah teks memberi ketebalan pada bundel.
  for (let index = 0; index < 7; index += 1) {
    addMesh(
      group,
      leafShape,
      edge,
      [(random() - 0.5) * 0.04, 0.86 + index * 0.024, 0.32],
      [0, (random() - 0.5) * 0.03, 0],
    )
  }

  const cords = [-0.78, 0.78].map((x) => {
    const line = addMesh(group, new THREE.CylinderGeometry(0.012, 0.012, 1, 6), cord, [x, 1.3, 0.3])
    return line
  })

  let openness = 0
  let targetOpenness = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.75, 2.9),
    focus: new THREE.Vector3(0, 1.35, 0),
    update: (time, delta) => {
      openness = approach(openness, targetOpenness, 2.2, delta)
      for (const { leaf, order, tilt } of leaves) {
        const row = VERSES.length - 1 - order
        const drift = Math.sin(time * 1.2 + order) * 0.012 * openness
        leaf.position.set(0, 1.035 + row * (0.024 + openness * 0.31) + drift, 0.32 - openness * 0.12 * row)
        leaf.rotation.set(openness * 1.2, tilt * (1 - openness), 0)
      }
      const length = 0.14 + openness * 1.12
      for (const line of cords) {
        line.scale.y = length
        line.position.y = 1 + length / 2
        line.position.z = 0.3 - openness * 0.19
        line.rotation.x = -openness * 0.36
      }
    },
    interact: () => {
      targetOpenness = targetOpenness === 0 ? 1 : 0
    },
  }
}

function createVerseTexture(verse: (typeof VERSES)[number], scriptFont: string): THREE.CanvasTexture {
  const random = createRandom(verse.latin.length)
  const texture = paintTexture(1472, 160, (context) => {
    context.fillStyle = PALETTE.lontar
    context.fillRect(0, 0, 1472, 160)
    for (let line = 0; line < 60; line += 1) {
      context.fillStyle = `rgba(120,80,20,${0.04 + random() * 0.08})`
      context.fillRect(0, random() * 160, 1472, 1 + random() * 2)
    }
    context.fillStyle = PALETTE.tinta
    for (const x of [237, 1235]) {
      context.beginPath()
      context.arc(x, 80, 14, 0, Math.PI * 2)
      context.fill()
    }
    context.textBaseline = 'middle'
    context.textAlign = 'left'
    context.font = `78px ${scriptFont}`
    context.fillText(verse.script, 290, 74)
    context.textAlign = 'right'
    context.font = `600 58px ${scriptFont}`
    context.fillText(verse.latin, 1190, 84)
  })
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.anisotropy = 8
  return texture
}
