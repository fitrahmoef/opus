import * as THREE from 'three'
import { addMesh, createToon, createWood, PALETTE } from '@/immersive/toolkit'

export interface FigureColors {
  shirt: string
  cloth: string
}

/** Tokoh bercaping dan bersarung. Tinggi sekitar 1,2 satuan, menghadap +Z. */
export function createFigure({ shirt, cloth }: FigureColors) {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)
  const skin = createToon({ color: '#b9764c' })
  const sarong = createToon({ color: cloth })
  const top = createToon({ color: shirt })
  const straw = createToon({ color: PALETTE.lontar, side: THREE.DoubleSide })
  const ink = createToon({ color: PALETTE.tinta })

  const feet = [-0.09, 0.09].map((x) => {
    const foot = new THREE.Group()
    foot.position.set(x, 0.3, 0)
    addMesh(foot, new THREE.CylinderGeometry(0.045, 0.04, 0.26, 7), skin, [0, -0.14, 0])
    addMesh(foot, new THREE.BoxGeometry(0.09, 0.05, 0.16), ink, [0, -0.27, 0.03])
    group.add(foot)
    return foot
  })
  addMesh(body, new THREE.CylinderGeometry(0.15, 0.21, 0.36, 12), sarong, [0, 0.38, 0])
  addMesh(body, new THREE.CylinderGeometry(0.12, 0.165, 0.32, 12), top, [0, 0.7, 0])
  addMesh(body, new THREE.SphereGeometry(0.155, 18, 14), skin, [0, 0.97, 0])
  for (const x of [-0.055, 0.055]) addMesh(body, new THREE.SphereGeometry(0.018, 8, 6), ink, [x, 0.96, 0.146])

  const hat = addMesh(body, new THREE.ConeGeometry(0.36, 0.2, 20, 1, true), straw, [0, 1.12, -0.01])
  hat.rotation.x = -0.08

  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group()
    arm.position.set(side * 0.15, 0.82, 0)
    addMesh(arm, new THREE.CylinderGeometry(0.04, 0.045, 0.22, 7), top, [side * 0.03, -0.1, 0], [0, 0, side * 0.25])
    addMesh(arm, new THREE.SphereGeometry(0.045, 8, 6), skin, [side * 0.065, -0.24, 0])
    body.add(arm)
    return arm
  })

  return {
    group,
    body,
    animate(time: number, stride: number) {
      const swing = Math.sin(time * 11) * 0.75 * stride
      feet[0].rotation.x = swing
      feet[1].rotation.x = -swing
      arms[0].rotation.x = -swing
      arms[1].rotation.x = swing
      body.position.y = Math.abs(Math.sin(time * 11)) * 0.05 * stride + Math.sin(time * 2) * 0.006
    },
    wave(time: number) {
      arms[1].rotation.z = 2.3 + Math.sin(time * 7) * 0.3
      body.position.y = Math.sin(time * 2) * 0.008
    },
    rest() {
      arms[1].rotation.z = 0
    },
  }
}

/** Pemain: tokoh bertas bilah lontar yang naik perahu saat berada di laut. */
export function createPlayer() {
  const figure = createFigure({ shirt: '#f4f1e8', cloth: PALETTE.tali })
  const satchel = new THREE.Group()
  addMesh(satchel, new THREE.BoxGeometry(0.1, 0.2, 0.26), createToon({ color: '#7a4a2f' }))
  for (const y of [0.11, 0.135, 0.16]) {
    addMesh(satchel, new THREE.BoxGeometry(0.06, 0.018, 0.36), createToon({ color: PALETTE.lontar }), [0, y, 0])
  }
  satchel.position.set(-0.22, 0.52, -0.02)
  figure.body.add(satchel)

  const boat = new THREE.Group()
  const wood = createWood('#b0623c', 161)
  const hull = new THREE.SphereGeometry(0.5, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
  const planks = createWood('#b0623c', 161)
  planks.side = THREE.DoubleSide
  const shell = addMesh(boat, hull, planks, [0, 0.16, 0])
  shell.scale.set(0.72, 0.62, 2.1)
  // Geladak harus menyentuh lambung di semua sisi supaya air tidak terlihat dari dalam.
  addMesh(boat, new THREE.CylinderGeometry(0.352, 0.352, 0.03, 20), createWood(PALETTE.kayu, 162), [0, 0.1, 0]).scale.z = 2.92
  for (const z of [-1, 1]) addMesh(boat, new THREE.ConeGeometry(0.07, 0.42, 6), wood, [0, 0.3, z * 1.02], [z * 0.5, 0, 0])
  for (const x of [-0.75, 0.75]) {
    addMesh(boat, new THREE.CylinderGeometry(0.045, 0.045, 1.5, 7), createWood(PALETTE.bambu, 163), [x, 0.02, 0], [Math.PI / 2, 0, 0])
  }
  addMesh(boat, new THREE.CylinderGeometry(0.025, 0.025, 1.6, 6), wood, [0, 0.18, 0.25], [0, 0, Math.PI / 2])
  boat.visible = false
  figure.group.add(boat)

  return {
    group: figure.group,
    update(time: number, stride: number, isSailing: boolean) {
      boat.visible = isSailing
      figure.animate(time, isSailing ? 0 : stride)
      const sway = isSailing ? Math.sin(time * 2.2) * 0.04 : 0
      boat.rotation.z = sway
      figure.body.rotation.z = sway
    },
  }
}
