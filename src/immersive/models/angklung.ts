import * as THREE from 'three'
import { addMesh, createToon, createWood, PALETTE, type Exhibit } from '@/immersive/toolkit'
import { ANGKLUNG_NOTES } from '@/lib/angklungSound'

const SHAKE_SECONDS = 0.9

export function createAngklung(playNote: (frequency: number) => void): Exhibit {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 31)
  const bamboo = createWood(PALETTE.bambu, 32)
  // Bagian dalam tabung terlihat lewat ujungnya yang terpotong.
  bamboo.side = THREE.DoubleSide
  const node = createToon({ color: '#8a6428' })

  for (const x of [-1.75, 1.75]) {
    addMesh(group, new THREE.CylinderGeometry(0.05, 0.06, 2.2, 10), wood, [x, 1.1, 0])
    addMesh(group, new THREE.BoxGeometry(0.14, 0.1, 0.9), wood, [x, 0.05, 0])
  }
  addMesh(group, new THREE.CylinderGeometry(0.05, 0.05, 3.7, 10), wood, [0, 2.15, 0], [0, 0, Math.PI / 2])

  const instruments = ANGKLUNG_NOTES.map((note, index) => {
    const size = 1 - index * 0.062
    const instrument = new THREE.Group()
    instrument.position.set(-1.42 + index * 0.405, 2.12, 0)
    instrument.scale.setScalar(size)
    instrument.userData.note = index

    for (const x of [-0.16, 0.16]) {
      addMesh(instrument, new THREE.CylinderGeometry(0.014, 0.014, 1.45, 6), bamboo, [x, -0.72, 0])
    }
    for (const y of [-0.12, -1.36]) {
      addMesh(instrument, new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), bamboo, [0, y, 0], [0, 0, Math.PI / 2])
    }
    for (const [x, height] of [[-0.075, 0.72], [0.075, 1.05]]) {
      addMesh(instrument, createTube(height), bamboo, [x, -1.34, 0], [0, -Math.PI / 2, 0])
      addMesh(instrument, new THREE.TorusGeometry(0.056, 0.007, 6, 16), node, [x, -1.34 + height * 0.42, 0], [Math.PI / 2, 0, 0])
    }
    group.add(instrument)
    return { instrument, frequency: note.frequency, remaining: 0 }
  })

  let nextNote = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.65, 3.5),
    focus: new THREE.Vector3(0, 1.3, 0),
    update: (time, delta) => {
      for (const item of instruments) {
        item.remaining = Math.max(0, item.remaining - delta)
        item.instrument.rotation.z = Math.sin(time * 62) * 0.11 * (item.remaining / SHAKE_SECONDS)
      }
    },
    interact: (target) => {
      let touched = target
      while (touched && touched.userData.note === undefined) touched = touched.parent ?? undefined
      const index = touched ? (touched.userData.note as number) : nextNote
      nextNote = (index + 1) % instruments.length
      instruments[index].remaining = SHAKE_SECONDS
      playNote(instruments[index].frequency)
    },
  }
}

/** Tabung bambu dengan ujung atas terpotong miring seperti lidah. */
function createTube(height: number): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(0.052, 0.052, height, 16, 8, true)
  geometry.translate(0, height / 2, 0)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    const y = position.getY(index)
    if (y > height * 0.5 && position.getX(index) > 0) {
      position.setY(index, height * 0.5 + (y - height * 0.5) * 0.35)
    }
  }
  geometry.computeVertexNormals()
  return geometry
}
