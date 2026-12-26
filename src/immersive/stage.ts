import * as THREE from 'three'
import { createSteering } from '@/immersive/steering'
import { approach, disposeScene } from '@/immersive/toolkit'
import { createCompanion } from '@/immersive/world/companion'
import { createPlayer } from '@/immersive/world/figure'
import { createInkRenderer } from '@/immersive/world/ink'
import { createIslands } from '@/immersive/world/islands'
import { createPlanet } from '@/immersive/world/planet'
import {
  groundRadius,
  PLANET_RADIUS,
  SEA_RADIUS,
  setAssetCourts,
  shoreDistance,
  toDirection,
} from '@/immersive/world/terrain'
import { createWalker } from '@/immersive/world/walker'
import type { PlacedAsset } from '@/lib/mapPlaces'

const NEAR_DISTANCE = 4.2
const NEAR_ASSET_DISTANCE = 3.3
const DRAG_TOLERANCE_PX = 6
const WIDE_LAYOUT_PX = 800
const ORBIT_DISTANCE = 69
const BLEND_SECONDS = { arrival: 2.6, focus: 1 }
const FOLLOW = { height: 3.1, distance: 5.6, lookAhead: 1.4, closest: 0.35 }

type CameraMode = 'orbit' | 'follow' | 'focus'

export interface StageOptions {
  scriptFont: string
  prefersReducedMotion: boolean
  /** Aset budaya yang ditambahkan kurator. */
  assets: readonly PlacedAsset[]
  playNote: (frequency: number) => void
  /** Pemain masuk atau keluar dari sekitar sebuah pameran. */
  onNear: (index: number | null) => void
  onNearAsset: (index: number | null) => void
  onInteract: (index: number) => void
  /** Pemain mengambil kendali sendiri lewat tombol atau ketukan. */
  onTakeover: () => void
}

export interface Stage {
  enter: () => void
  travelTo: (index: number) => void
  travelToAsset: (index: number) => void
  interact: (index: number) => void
  steer: (sideways: number, forward: number) => void
  dispose: () => void
}

interface View {
  eye: THREE.Vector3
  rotation: THREE.Quaternion
}

function createView(eye: THREE.Vector3, focus: THREE.Vector3, up: THREE.Vector3): View {
  const matrix = new THREE.Matrix4().lookAt(eye, focus, up)
  return { eye, rotation: new THREE.Quaternion().setFromRotationMatrix(matrix) }
}

/** Jalur melengkung mengitari planet supaya kamera tidak menembusnya. */
function blendEye(from: THREE.Vector3, to: THREE.Vector3, progress: number): THREE.Vector3 {
  const start = from.clone().normalize()
  const turn = new THREE.Quaternion().setFromUnitVectors(start, to.clone().normalize())
  const partial = new THREE.Quaternion().slerp(turn, progress)
  return start.applyQuaternion(partial).multiplyScalar(THREE.MathUtils.lerp(from.length(), to.length(), progress))
}

export function createStage(container: HTMLElement, options: StageOptions): Stage {
  const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  const canvas = renderer.domElement
  container.append(canvas)
  const ink = createInkRenderer(renderer)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#2f3f96')
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 160)
  setAssetCourts(options.assets.map(({ east, north }) => toDirection([east, north])))
  const {
    group: islandGroup,
    islands,
    assetPlaces,
    obstacles,
    buildings,
  } = createIslands(options.scriptFont, options.playNote, options.assets)
  const planet = createPlanet([...islands, ...assetPlaces].map(({ direction }) => direction))
  const player = createPlayer()
  const companion = createCompanion(obstacles)
  const walker = createWalker(islands[0].standing, obstacles)
  walker.face(islands[0].direction)

  const sun = new THREE.DirectionalLight('#fff3dc', 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.001
  sun.shadow.normalBias = 0.05
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 45 })
  scene.add(planet.group, islandGroup, player.group, companion.group, sun, sun.target, new THREE.AmbientLight('#cdd6ff', 1.35))

  let mode: CameraMode = 'orbit'
  let near: number | null = null
  let nearAsset: number | null = null
  let blend = 1
  let blendSeconds = 1
  let blendOrigin: View | null = null
  let panelShift = 0
  let reach = 1
  let time = 0
  const cameraHeading = walker.facing.clone()
  const steering = createSteering()

  function setMode(next: CameraMode) {
    if (next === mode) return
    blendSeconds = mode === 'orbit' ? BLEND_SECONDS.arrival : BLEND_SECONDS.focus
    blendOrigin = { eye: camera.position.clone(), rotation: camera.quaternion.clone() }
    blend = options.prefersReducedMotion ? 1 : 0
    mode = next
  }

  const sightline = new THREE.Raycaster()

  /** Seberapa jauh kamera boleh mundur sebelum rumah menutupi pemain, dari 0 sampai 1. */
  function getClearReach(): number {
    const { position: up } = walker
    const chest = up.clone().multiplyScalar(PLANET_RADIUS + 1)
    const toEye = up.clone().multiplyScalar(FOLLOW.height - 1).addScaledVector(cameraHeading, -FOLLOW.distance)
    const length = toEye.length()
    sightline.set(chest, toEye.normalize())
    sightline.far = length
    const hit = sightline.intersectObjects(buildings, true)[0]
    return hit ? Math.max(FOLLOW.closest, (hit.distance - 0.4) / length) : 1
  }

  function getTargetView(): View {
    if (mode === 'orbit') {
      // Dimulai di atas Jawa, lalu berputar ke arah Papua.
      const angle = 1.8 - time * 0.08
      const eye = new THREE.Vector3(Math.cos(angle), 0.08, Math.sin(angle)).normalize().multiplyScalar(ORBIT_DISTANCE)
      return createView(eye, new THREE.Vector3(), new THREE.Vector3(0, 1, 0))
    }
    if (mode === 'focus' && near !== null) {
      const { exhibit, direction } = islands[near]
      return createView(
        exhibit.group.localToWorld(exhibit.eye.clone()),
        exhibit.group.localToWorld(exhibit.focus.clone()),
        direction,
      )
    }
    const up = walker.position
    const foot = up.clone().multiplyScalar(PLANET_RADIUS)
    const eye = foot
      .clone()
      .addScaledVector(up, THREE.MathUtils.lerp(1, FOLLOW.height, reach))
      .addScaledVector(cameraHeading, -FOLLOW.distance * reach)
    return createView(eye, foot.addScaledVector(up, 1).addScaledVector(cameraHeading, FOLLOW.lookAhead), up)
  }

  function updateCamera(delta: number) {
    const clearReach = mode === 'follow' ? getClearReach() : 1
    reach = approach(reach, clearReach, clearReach < reach ? 14 : 3, delta)
    const target = getTargetView()
    blend = Math.min(1, blend + delta / blendSeconds)
    if (blend < 1 && blendOrigin) {
      const progress = blend * blend * (3 - 2 * blend)
      camera.position.copy(blendEye(blendOrigin.eye, target.eye, progress))
      camera.quaternion.slerpQuaternions(blendOrigin.rotation, target.rotation, progress)
    } else {
      camera.position.copy(target.eye)
      camera.quaternion.copy(target.rotation)
    }

    const isPanelOpen = mode !== 'orbit' && (near !== null || nearAsset !== null)
    const nextShift = approach(panelShift, isPanelOpen ? 1 : 0, 4, delta)
    if (Math.abs(nextShift - panelShift) > 0.0005) {
      panelShift = nextShift
      updateProjection()
    }
  }

  function updateProjection() {
    const { clientWidth: width, clientHeight: height } = container
    if (width === 0 || height === 0) return
    camera.aspect = width / height
    // Layar tegak butuh sudut lebih lebar agar planet dan pameran tidak terpotong.
    // Panel di layar lebar menutup sepertiga pandangan, jadi sudutnya ikut dilebarkan.
    const isWide = width >= WIDE_LAYOUT_PX
    const halfAngle = isWide ? THREE.MathUtils.lerp(24, 40, panelShift) : 24
    const horizontalHalf = Math.tan(THREE.MathUtils.degToRad(halfAngle))
    const portraitFov = THREE.MathUtils.radToDeg(2 * Math.atan(horizontalHalf / camera.aspect))
    camera.fov = THREE.MathUtils.clamp(portraitFov, 45, 76)
    // Pusat pandang bergeser menjauhi panel teks: ke kanan di layar lebar, ke atas di ponsel.
    const introShift = mode === 'orbit' && isWide ? -width * 0.2 : 0
    const shiftX = isWide ? introShift - width * 0.13 * panelShift : 0
    const shiftY = isWide ? 0 : height * (mode === 'orbit' ? 0.14 : 0.18 * panelShift)
    camera.setViewOffset(width, height, shiftX, shiftY, width, height)
    camera.updateProjectionMatrix()
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container
    if (width === 0 || height === 0) return
    renderer.setSize(width, height)
    ink.resize(width, height)
    updateProjection()
  }

  function findNear(places: readonly { direction: THREE.Vector3 }[], reachable: number): number | null {
    const index = places.findIndex(({ direction }) => walker.position.angleTo(direction) * PLANET_RADIUS < reachable)
    return index === -1 ? null : index
  }

  function updateNear() {
    const nextNear = findNear(islands, NEAR_DISTANCE)
    const nextAsset = nextNear === null ? findNear(assetPlaces, NEAR_ASSET_DISTANCE) : null
    if (nextNear !== near) {
      near = nextNear
      options.onNear(near)
    }
    if (nextAsset !== nearAsset) {
      nearAsset = nextAsset
      options.onNearAsset(nearAsset)
    }
  }

  function updatePlayer(delta: number) {
    const steer = mode === 'orbit' ? null : steering.getTangent(walker.position, cameraHeading)
    if (steer) {
      setMode('follow')
      options.onTakeover()
    }
    const wasTraveling = walker.isTraveling()
    const isMoving = walker.update({ steer, pace: steering.getPace() }, delta)
    if (mode !== 'orbit') updateNear()
    const spot = near !== null ? islands[near] : nearAsset !== null ? assetPlaces[nearAsset] : null
    if (wasTraveling && !walker.isTraveling() && spot) walker.face(spot.direction)

    // Kamera perlahan berputar ke belakang pemain, kecuali saat pemain memutarnya sendiri.
    cameraHeading.addScaledVector(walker.position, -cameraHeading.dot(walker.position)).normalize()
    // Berjalan mundur tidak memutar kamera, supaya arah tombolnya tetap sama.
    const isBackingUp = steer !== null && steer.dot(cameraHeading) < -0.1
    const pull = isBackingUp ? 0 : steer ? 0.9 : 2.2
    if (isMoving || spot) {
      cameraHeading
        .lerp(walker.facing, steering.isLooking() ? 0 : 1 - Math.exp(-pull * delta))
        .addScaledVector(walker.position, -cameraHeading.dot(walker.position))
      if (cameraHeading.lengthSq() < 1e-6) cameraHeading.copy(walker.facing)
      cameraHeading.normalize()
    }

    const isSailing = walker.isSailing()
    const height = isSailing ? SEA_RADIUS : groundRadius(shoreDistance(walker.position))
    player.update(time, isMoving ? 1 : 0, isSailing)
    const right = walker.position.clone().cross(walker.facing)
    const upright = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(right, walker.position, walker.facing),
    )
    player.group.visible = mode !== 'focus' || blend < 0.4
    player.group.position.copy(walker.position).multiplyScalar(height)
    player.group.quaternion.slerp(upright, 1 - Math.exp(-14 * delta))

    companion.group.visible = player.group.visible
    const { position, facing } = walker
    companion.update({ player: player.group, position, facing, eye: camera.position, isSailing }, time, delta)
  }

  function updateSun() {
    // Matahari mengikuti sisi yang dilihat, jadi tidak ada pulau yang gelap gulita.
    const focus = mode === 'orbit' ? camera.position.clone().normalize() : walker.position
    const side = new THREE.Vector3(0.3, 1, 0.2).cross(focus).normalize()
    sun.target.position.copy(focus).multiplyScalar(PLANET_RADIUS)
    sun.position.copy(sun.target.position).addScaledVector(focus, 16).addScaledVector(side, 11)
  }

  const raycaster = new THREE.Raycaster()
  const planetSphere = new THREE.Sphere(new THREE.Vector3(), PLANET_RADIUS)
  const exhibitGroups = islands.map(({ exhibit }) => exhibit.group)

  function aimAt(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    const pointer = new THREE.Vector2(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((event.clientY - bounds.top) / bounds.height) * 2,
    )
    raycaster.setFromCamera(pointer, camera)
  }

  function isTigerHit(event: PointerEvent): boolean {
    aimAt(event)
    return companion.group.visible && raycaster.intersectObject(companion.group, true).length > 0
  }

  function pickExhibit(event: PointerEvent): { index: number; object: THREE.Object3D } | null {
    aimAt(event)
    const hit = raycaster.intersectObjects(exhibitGroups, true)[0]
    if (!hit) return null
    const ground = raycaster.ray.intersectSphere(planetSphere, new THREE.Vector3())
    // Pameran di balik cakrawala tidak boleh ikut tersentuh.
    if (ground && ground.distanceTo(raycaster.ray.origin) < hit.distance - 0.5) return null
    let owner: THREE.Object3D | null = hit.object
    while (owner && owner.userData.station === undefined) owner = owner.parent
    return owner ? { index: owner.userData.station as number, object: hit.object } : null
  }

  function goTo({ standing, direction }: { standing: THREE.Vector3; direction: THREE.Vector3 }) {
    setMode('follow')
    if (options.prefersReducedMotion) {
      walker.teleport(standing, direction)
      cameraHeading.copy(walker.facing)
    } else {
      walker.setGoal(standing)
    }
  }

  function interact(index: number, target?: THREE.Object3D) {
    if (near === index) setMode('focus')
    islands[index].exhibit.interact(target)
  }

  let drag: { x: number; y: number; hasMoved: boolean } | null = null

  function handlePointerDown(event: PointerEvent) {
    drag = { x: event.clientX, y: event.clientY, hasMoved: false }
    canvas.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent) {
    if (!drag) {
      if (event.pointerType === 'mouse' && mode !== 'orbit') {
        canvas.style.cursor = isTigerHit(event) || pickExhibit(event) ? 'pointer' : 'default'
      }
      return
    }
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > DRAG_TOLERANCE_PX) drag.hasMoved = true
    if (!drag.hasMoved || mode === 'orbit') return
    setMode('follow')
    steering.setLooking(true)
    cameraHeading.applyAxisAngle(walker.position, -(event.clientX - drag.x) * 0.006)
    drag.x = event.clientX
    drag.y = event.clientY
  }

  function handlePointerUp(event: PointerEvent) {
    const wasClick = drag !== null && !drag.hasMoved
    endDrag()
    if (!wasClick || mode === 'orbit') return

    if (isTigerHit(event)) {
      companion.hop()
      return
    }
    const picked = pickExhibit(event)
    options.onTakeover()
    if (picked && picked.index === near) {
      interact(picked.index, picked.object)
      options.onInteract(picked.index)
    } else if (picked) {
      goTo(islands[picked.index])
    } else {
      const ground = raycaster.ray.intersectSphere(planetSphere, new THREE.Vector3())
      if (!ground) return
      setMode('follow')
      walker.setGoal(ground)
    }
  }

  function endDrag() {
    drag = null
    steering.setLooking(false)
  }

  canvas.addEventListener('pointerdown', handlePointerDown)
  canvas.addEventListener('pointermove', handlePointerMove)
  canvas.addEventListener('pointerup', handlePointerUp)
  canvas.addEventListener('pointercancel', endDrag)
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  // Kamera langsung di posisi awal, sebab tombol mulai bisa ditekan sebelum bingkai pertama.
  updateCamera(0)
  resize()

  let previousTime: number | null = null
  renderer.setAnimationLoop((now: number) => {
    const delta = previousTime === null ? 0 : Math.min((now - previousTime) / 1000, 0.1)
    previousTime = now
    // Gerak latar berhenti bagi pengunjung yang meminta gerakan minimal.
    if (!options.prefersReducedMotion) time += delta

    updatePlayer(delta)
    updateCamera(delta)
    updateSun()
    planet.update(time)
    for (const island of islands) island.update(now / 1000, delta, walker.position)
    ink.render(scene, camera)
  })

  return {
    enter: () => {
      setMode('follow')
      updateProjection()
    },
    travelTo: (index) => goTo(islands[index]),
    travelToAsset: (index) => goTo(assetPlaces[index]),
    interact: (index) => interact(index),
    steer: steering.setStick,
    dispose: () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      steering.dispose()
      disposeScene(scene)
      ink.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
