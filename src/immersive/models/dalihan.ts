import * as THREE from 'three'
import { addMesh, approach, createGlow, createRandom, createToon, createWood, PALETTE, type Exhibit } from '@/immersive/toolkit'

const LIFTED_SECONDS = 3.2

export function createDalihan(): Exhibit {
  const group = new THREE.Group()
  const sand = createToon({ color: '#5b4a45' })
  addMesh(group, new THREE.CylinderGeometry(1.25, 1.35, 0.28, 32), createWood(PALETTE.kayu, 71), [0, 0.14, 0])
  addMesh(group, new THREE.CylinderGeometry(1.15, 1.15, 0.04, 32), sand, [0, 0.29, 0])

  const stoneMaterial = createToon({ color: '#a3a6ba' })
  const stones = [0, 1, 2].map((index) => {
    // Satu batu menghadap pengunjung supaya mudah disentuh.
    const angle = Math.PI / 2 + (index * Math.PI * 2) / 3
    const place = new THREE.Vector3(Math.cos(angle) * 0.56, 0.6, Math.sin(angle) * 0.56)
    const mesh = addMesh(group, createStone(index + 3), stoneMaterial, place.toArray())
    mesh.userData.stone = index
    return { mesh, place, angle, lift: 0 }
  })

  const pot = new THREE.Group()
  pot.position.y = 0.88
  group.add(pot)
  const clay = createToon({ color: '#4a3c42', side: THREE.DoubleSide })
  const profile = [[0, 0], [0.32, 0.03], [0.58, 0.22], [0.62, 0.46], [0.46, 0.68], [0.4, 0.74], [0.5, 0.82]]
  addMesh(pot, new THREE.LatheGeometry(new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(30), 36), clay)
  const lid = addMesh(pot, new THREE.SphereGeometry(0.46, 28, 10, 0, Math.PI * 2, 0, 1), clay, [0, 0.55, 0])
  lid.scale.y = 0.85
  addMesh(pot, new THREE.SphereGeometry(0.07, 12, 10), clay, [0, 0.98, 0])

  const logs = createWood('#3d2418', 72)
  for (let index = 0; index < 5; index += 1) {
    addMesh(group, new THREE.CylinderGeometry(0.05, 0.06, 0.8, 7), logs, [0, 0.38, 0], [Math.PI / 2, 0, index * 1.25])
  }

  const flames = ['#ff7a2f', '#ffb347', '#ffe39a'].map((color, index) => {
    const flame = addMesh(
      group,
      new THREE.ConeGeometry(0.24 - index * 0.06, 0.6 - index * 0.12, 9, 3, true),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      [0, 0.62, 0],
    )
    flame.castShadow = false
    flame.raycast = () => {}
    return flame
  })
  const glow = createGlow('#ff8a3c', 2.2)
  glow.position.y = 0.6
  group.add(glow)

  let lifted: number | null = null
  let remaining = 0
  let nextStone = 0
  const tiltAxis = new THREE.Vector3()
  let tilt = 0

  return {
    group,
    eye: new THREE.Vector3(0, 1.75, 3.1),
    focus: new THREE.Vector3(0, 0.95, 0),
    update: (time, delta) => {
      remaining = Math.max(0, remaining - delta)
      if (remaining === 0) lifted = null

      stones.forEach((stone, index) => {
        stone.lift = approach(stone.lift, lifted === index ? 1 : 0, 5, delta)
        const reach = 1 + stone.lift * 0.75
        stone.mesh.position.set(
          stone.place.x * reach,
          stone.place.y + Math.sin(stone.lift * Math.PI) * 0.18 + stone.lift * 0.3,
          stone.place.z * reach,
        )
      })
      tilt = approach(tilt, lifted === null ? 0 : 0.36, 5, delta)
      pot.quaternion.setFromAxisAngle(tiltAxis, tilt)
      pot.position.y = 0.88 - tilt * 0.12

      flames.forEach((flame, index) => {
        flame.scale.set(1, 1 + Math.sin(time * (9 + index * 3)) * 0.18, 1)
        flame.rotation.y = time * (1 + index)
      })
      glow.material.opacity = 0.7 + Math.sin(time * 13) * 0.08
    },
    interact: (target) => {
      const touched: unknown = target?.userData.stone
      lifted = typeof touched === 'number' ? touched : nextStone
      nextStone = (lifted + 1) % stones.length
      remaining = LIFTED_SECONDS
      // Sumbu tegak lurus arah batu, jadi periuk rebah ke sisi yang kosong.
      const { angle } = stones[lifted]
      tiltAxis.set(Math.sin(angle), 0, -Math.cos(angle)).normalize()
    },
  }
}

function createStone(seed: number): THREE.BufferGeometry {
  const random = createRandom(seed)
  const bumps = Array.from({ length: 5 }, () => new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize())
  const geometry = new THREE.IcosahedronGeometry(0.33, 3)
  const position = geometry.getAttribute('position')
  const vertex = new THREE.Vector3()
  for (let index = 0; index < position.count; index += 1) {
    vertex.fromBufferAttribute(position, index)
    const direction = vertex.clone().normalize()
    const swell = bumps.reduce((sum, bump) => sum + Math.max(0, direction.dot(bump)) ** 3 * 0.12, 0.92)
    vertex.multiplyScalar(swell)
    position.setXYZ(index, vertex.x, vertex.y, vertex.z)
  }
  geometry.computeVertexNormals()
  return geometry
}
