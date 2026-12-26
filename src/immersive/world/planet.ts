import * as THREE from 'three'
import { CLOUD_LAYER, createRandom, createToon, paintTexture } from '@/immersive/toolkit'
import { groundRadius, PLANET_RADIUS, regionAt, SEA_RADIUS, shoreDistance } from '@/immersive/world/terrain'

const SAND = '#f0d59a'
const GRASS = ['#8fbf5a', '#a9b957', '#5fa65c', '#9cb863', '#7fb07a', '#79c05f', '#6db388', '#94c45c', '#7fb86a']
const COURT_RADIUS = 2.5

export function createPlanet(stations: readonly THREE.Vector3[]) {
  const group = new THREE.Group()
  const sea = createSea()
  const clouds = createClouds()
  group.add(createLand(stations), sea, clouds)
  return {
    group,
    update: (time: number) => {
      sea.material.uniforms.uTime.value = time
      clouds.rotation.y = time * 0.012
    },
  }
}

function nearestDistance(direction: THREE.Vector3, stations: readonly THREE.Vector3[]): number {
  let closeness = -1
  for (const station of stations) closeness = Math.max(closeness, direction.dot(station))
  return Math.acos(Math.min(1, closeness)) * PLANET_RADIUS
}

function createLand(stations: readonly THREE.Vector3[]): THREE.Mesh {
  const geometry = new THREE.IcosahedronGeometry(1, 64)
  const position = geometry.getAttribute('position')
  const shores = new Float32Array(position.count)
  const centers = new Float32Array(position.count)
  const colors = new Float32Array(position.count * 3)
  const palette = GRASS.map((color) => new THREE.Color(color))
  const direction = new THREE.Vector3()

  for (let index = 0; index < position.count; index += 1) {
    direction.fromBufferAttribute(position, index).normalize()
    const shore = shoreDistance(direction)
    shores[index] = shore
    centers[index] = nearestDistance(direction, stations)
    palette[regionAt(direction) % palette.length].toArray(colors, index * 3)
    const radius = groundRadius(shore)
    position.setXYZ(index, direction.x * radius, direction.y * radius, direction.z * radius)
  }
  geometry.setAttribute('aShore', new THREE.BufferAttribute(shores, 1))
  geometry.setAttribute('aCenter', new THREE.BufferAttribute(centers, 1))
  geometry.setAttribute('aGrass', new THREE.BufferAttribute(colors, 3))
  // Normal bola menghindarkan garis tinta di setiap segitiga.
  geometry.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(position.array), 3))
  geometry.normalizeNormals()

  const material = createToon({ color: '#ffffff' })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSand = { value: new THREE.Color(SAND) }
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aShore;
        attribute float aCenter;
        attribute vec3 aGrass;
        varying float vShore;
        varying float vCenter;
        varying vec3 vGrass;
        varying vec3 vPlace;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vShore = aShore;
        vCenter = aCenter;
        vGrass = aGrass;
        vPlace = position;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSand;
        varying float vShore;
        varying float vCenter;
        varying vec3 vGrass;
        varying vec3 vPlace;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float wobble = sin(vPlace.x * 3.1 + vPlace.z * 2.3) * 0.2 + sin(vPlace.y * 4.7) * 0.14;
        float patchMask = sin(vPlace.x * 1.7) + sin(vPlace.y * 2.1 + 1.0) + sin(vPlace.z * 1.9 + 2.0);
        vec3 grass = mix(vGrass, vGrass * 0.84, step(1.0, patchMask));
        float isGrass = step(0.05, vShore) * step(${COURT_RADIUS.toFixed(1)}, vCenter + wobble);
        diffuseColor.rgb = mix(uSand, grass, isGrass);`,
      )
  }
  const land = new THREE.Mesh(geometry, material)
  land.receiveShadow = true
  return land
}

function createSea() {
  const geometry = new THREE.IcosahedronGeometry(SEA_RADIUS, 44)
  const position = geometry.getAttribute('position')
  const direction = new THREE.Vector3()
  const shores = Float32Array.from({ length: position.count }, (_, index) =>
    shoreDistance(direction.fromBufferAttribute(position, index).normalize()),
  )
  geometry.setAttribute('aShore', new THREE.BufferAttribute(shores, 1))

  return new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color('#3f94b8') },
        uShallow: { value: new THREE.Color('#6cc3cc') },
        uFoam: { value: new THREE.Color('#e9f7ee') },
      },
      vertexShader: `
        attribute float aShore;
        varying float vShore;
        varying vec3 vPlace;
        void main() {
          vShore = aShore;
          vPlace = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying float vShore;
        varying vec3 vPlace;
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uFoam;
        void main() {
          float wobble = sin(vPlace.x * 2.3 + uTime * 0.6) * 0.008 + sin(vPlace.z * 3.1 + vPlace.y * 2.0 - uTime * 0.5) * 0.008;
          float offshore = -vShore + wobble;
          vec3 color = mix(uShallow, uDeep, step(0.095, offshore));
          float ring = step(abs(offshore - 0.03 - 0.012 * sin(uTime * 0.9)), 0.0045);
          float swell = sin(vPlace.x * 2.6 + sin(vPlace.y * 1.7) * 2.0 + uTime * 0.3)
            * sin(vPlace.y * 3.4 + uTime * 0.2) * sin(vPlace.z * 2.2 - uTime * 0.25);
          float crest = step(0.12, offshore) * step(abs(swell - 0.55), 0.03);
          gl_FragColor = vec4(mix(color, uFoam, max(ring, crest * 0.7)), 1.0);
        }
      `,
    }),
  )
}

/** Awan berlapis seperti motif mega mendung dari Cirebon. */
function createClouds(): THREE.Group {
  const random = createRandom(33)
  const layers = ['#f7f4ff', '#c4cdf5', '#8fa0e6', '#5f74cf']
  const texture = paintTexture(512, 256, (context) => {
    layers
      .map((color, index) => ({ color, inset: index * 19 }))
      .forEach(({ color, inset }) => {
        context.fillStyle = color
        context.strokeStyle = '#1b1d3a'
        context.lineWidth = 5
        context.beginPath()
        context.moveTo(20 + inset * 1.5, 196 - inset * 0.5)
        context.bezierCurveTo(14 + inset, 120 + inset * 0.4, 96 + inset * 0.4, 96 + inset * 0.6, 138, 128 + inset * 0.35)
        context.bezierCurveTo(140, 20 + inset, 300, 6 + inset, 316, 104 + inset * 0.5)
        context.bezierCurveTo(372 - inset * 0.3, 60 + inset * 0.7, 436 - inset, 96 + inset * 0.5, 424 - inset * 0.8, 148)
        context.bezierCurveTo(478 - inset * 1.2, 140 + inset * 0.2, 500 - inset, 172, 488 - inset * 1.5, 196 - inset * 0.5)
        context.closePath()
        context.fill()
        context.stroke()
      })
  })
  const group = new THREE.Group()
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, alphaTest: 0.5 })
  for (let index = 0; index < 16; index += 1) {
    const cloud = new THREE.Sprite(material)
    const y = 1 - (2 * (index + 0.5)) / 16
    const angle = index * 2.4 + random()
    const distance = PLANET_RADIUS + 7.5 + random() * 2.5
    const spread = Math.sqrt(1 - y * y)
    cloud.position.set(Math.cos(angle) * spread, y, Math.sin(angle) * spread).multiplyScalar(distance)
    const size = 4 + random() * 2.5
    cloud.scale.set(size, size / 2, 1)
    cloud.layers.set(CLOUD_LAYER)
    // Di tahap garis tinta awan dibuat polos, supaya lapisan motifnya tidak ikut digaris.
    cloud.onBeforeRender = (_renderer, _scene, camera) => {
      material.color.setScalar(camera.layers.isEnabled(0) ? 1 : 0)
    }
    group.add(cloud)
  }
  return group
}
