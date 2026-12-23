import * as THREE from 'three'
import { createStroller, findNearShelf, getRoomBehind, isOnFloor, keepOnFloor } from '@/immersive/library/stroll'
import { createRoom, type ShelfContent } from '@/immersive/library/room'
import { createSteering } from '@/immersive/steering'
import { approach, disposeScene } from '@/immersive/toolkit'
import { createPlayer } from '@/immersive/world/figure'
import { createInkRenderer } from '@/immersive/world/ink'
import { createTiger } from '@/immersive/world/tiger'

const DRAG_TOLERANCE_PX = 6
const WIDE_LAYOUT_PX = 800
const EYE_HEIGHT = 1.78
const VIEW_OFFSET = 2.5
const HELD_DISTANCE = 1.75
const COVER_ANGLE = 0.95
const TIGER_SPEED = 4.4
const PLAYER_SCALE = 1.3
const CAMERA_SPEED = { settle: 3, follow: 10 }
const FOLLOW = { distance: 3.6, height: 2.35, lookHeight: 1.35, lookAhead: 1.6 }
const UP = new THREE.Vector3(0, 1, 0)
/** Tempat menunggu di dekat pintu saat seluruh ruang terlihat. */
const WELCOME = { player: new THREE.Vector3(-0.55, 0, 1.6), tiger: new THREE.Vector3(0.75, 0, 1.4) }

export interface LibraryOptions {
  shelves: readonly ShelfContent[]
  displayFont: string
  prefersReducedMotion: boolean
  onShelf: (index: number) => void
  /** Pengunjung berjalan sendiri. Isinya rak yang sedang didekati. */
  onWalk: (nearShelf: number | null) => void
  onBook: (slug: string | null) => void
}

export interface LibraryStage {
  goTo: (shelf: number | null) => void
  hold: (slug: string | null) => void
  steer: (sideways: number, forward: number) => void
  dispose: () => void
}

interface HeldBook {
  book: ReturnType<typeof createRoom>['cases'][number]['books'][number]
  home: THREE.Object3D
  /** 0 di rak, 1 di depan pengunjung. */
  amount: number
}

export function createLibraryStage(container: HTMLElement, options: LibraryOptions): LibraryStage {
  const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  const canvas = renderer.domElement
  container.append(canvas)
  const ink = createInkRenderer(renderer)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#18215a')
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
  const { group: room, cases } = createRoom(options.shelves, options.displayFont)
  const tiger = createTiger()
  tiger.group.position.copy(WELCOME.tiger)
  const player = createPlayer()
  player.group.scale.setScalar(PLAYER_SCALE)
  const stroller = createStroller(WELCOME.player)
  const shelfPositions = cases.map(({ group }) => group.position)

  const sun = new THREE.DirectionalLight('#fff0d6', 1.6)
  sun.position.set(1.5, 9, 12)
  sun.target.position.set(0, 0, -4)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.001
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 12, bottom: -12, near: 1, far: 34 })
  scene.add(room, tiger.group, player.group, sun, sun.target, new THREE.AmbientLight('#fff0dc', 1.9))
  scene.updateMatrixWorld(true)

  const lamps = cases.map(({ group }) => {
    // Cahaya kecil di depan rak, supaya sampul tetap terang walau membelakangi matahari.
    const light = new THREE.PointLight('#ffd9a0', 2, 6, 1.4)
    light.position.copy(group.localToWorld(new THREE.Vector3(0, 2.6, 2)))
    return light
  })
  scene.add(...lamps)

  let shelf: number | null = null
  let isWalking = false
  let nearShelf: number | null = null
  let cameraSpeed = CAMERA_SPEED.settle
  const cameraHeading = new THREE.Vector3(0, 0, -1)
  let look = 0
  let panelShift = 0
  let time = 0
  const held = new Map<string, HeldBook>()
  let heldSlug: string | null = null

  function getFollowView() {
    const { position } = stroller
    const back = cameraHeading.clone().negate()
    const eye = position.clone().addScaledVector(back, getRoomBehind(position, back, FOLLOW.distance)).setY(FOLLOW.height)
    const focus = position.clone().addScaledVector(cameraHeading, FOLLOW.lookAhead).setY(FOLLOW.lookHeight)
    return { eye, rotation: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, focus, UP)) }
  }

  function getTargetView(): { eye: THREE.Vector3; rotation: THREE.Quaternion } {
    if (isWalking) return getFollowView()
    const eye = new THREE.Vector3(0, 2.05, 6.6)
    const focus = new THREE.Vector3(0, 1.75, -6)
    if (shelf !== null) {
      const { group } = cases[shelf]
      eye.copy(group.position).setX(-Math.sign(group.position.x) * VIEW_OFFSET).setY(EYE_HEIGHT)
      focus.copy(group.position).setY(EYE_HEIGHT)
    }
    const rotation = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, focus, UP))
    return { eye, rotation: rotation.premultiply(new THREE.Quaternion().setFromAxisAngle(UP, look)) }
  }

  function updateProjection() {
    const { clientWidth: width, clientHeight: height } = container
    if (width === 0 || height === 0) return
    camera.aspect = width / height
    const isWide = width >= WIDE_LAYOUT_PX
    const horizontalHalf = Math.tan(THREE.MathUtils.degToRad(24))
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(horizontalHalf / camera.aspect)), 45, 80)
    const shiftX = isWide ? -width * 0.15 * panelShift : 0
    const shiftY = isWide ? 0 : height * 0.2 * panelShift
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

  /** Tombol panah tetap menggulung halaman saat pengunjung sudah turun ke daftar buku. */
  const isInView = () => container.getBoundingClientRect().bottom > window.innerHeight * 0.4
  const steering = createSteering(isInView)

  function updateCamera(delta: number, speed: number) {
    const { eye, rotation } = getTargetView()
    const ratio = 1 - Math.exp(-speed * delta)
    camera.position.lerp(eye, ratio)
    camera.quaternion.slerp(rotation, ratio)
    camera.updateMatrixWorld()

    const nextShift = approach(panelShift, heldSlug ? 1 : 0, speed * 1.4, delta)
    if (Math.abs(nextShift - panelShift) > 0.0005) {
      panelShift = nextShift
      updateProjection()
    }
  }

  function updateBooks(delta: number, speed: number) {
    const front = camera.localToWorld(new THREE.Vector3(0, 0, -HELD_DISTANCE))
    for (const [slug, item] of held) {
      const isHeld = slug === heldSlug
      item.amount = approach(item.amount, isHeld ? 1 : 0, speed * 1.5, delta)
      const { book, home, amount } = item
      if (!isHeld && amount < 0.004) {
        home.add(book.group)
        book.group.position.copy(home.userData.position as THREE.Vector3)
        book.group.quaternion.identity()
        book.setOpen(0)
        held.delete(slug)
        continue
      }
      const start = home.localToWorld((home.userData.position as THREE.Vector3).clone())
      const startRotation = home.getWorldQuaternion(new THREE.Quaternion())
      book.group.position.lerpVectors(start, front, amount)
      book.group.position.y += Math.sin(time * 1.6) * 0.012 * amount
      const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.22 + Math.sin(time * 0.9) * 0.05, 0))
      book.group.quaternion.slerpQuaternions(startRotation, camera.quaternion.clone().multiply(tilt), amount)
      book.setOpen(COVER_ANGLE * THREE.MathUtils.smoothstep(amount, 0.7, 1))
    }
  }

  function updateTiger(delta: number) {
    const target = WELCOME.tiger.clone()
    if (isWalking) {
      const across = stroller.facing.clone().cross(UP)
      const beside = (side: number) => keepOnFloor(stroller.position.clone().addScaledVector(across, side))
      // Di dekat rak sisi kanannya bisa buntu, jadi harimau pindah ke kiri.
      target.copy(beside(1.1).distanceTo(stroller.position) > 0.8 ? beside(1.1) : beside(-1.1))
    } else if (shelf !== null) {
      const { position } = cases[shelf].group
      target.set(Math.sign(position.x) * 1.75, 0, position.z + Math.sign(position.x) * 1.35)
    }
    const travel = target.clone().sub(tiger.group.position)
    const remaining = travel.length()
    const isMoving = remaining > 0.05
    if (options.prefersReducedMotion) tiger.group.position.copy(target)
    else if (isMoving) tiger.group.position.addScaledVector(travel, Math.min(1, (TIGER_SPEED * delta) / remaining))
    const direction = isMoving ? travel : camera.position.clone().sub(tiger.group.position)
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(direction.x, direction.z))
    tiger.group.quaternion.slerp(turn, 1 - Math.exp(-8 * delta))
    tiger.animate(time, isMoving && !options.prefersReducedMotion ? 1 : 0, delta)
  }

  /** Di sela rak, supaya tidak menutupi sampul. */
  function getStandingSpot(index: number): THREE.Vector3 {
    const { position } = cases[index].group
    const side = Math.sign(position.x)
    const spots = [2.55, -2.55].map((offset) => new THREE.Vector3(side * 2.3, 0, position.z + side * offset))
    return spots.find(isOnFloor) ?? spots[0]
  }

  function goTo(next: number | null) {
    shelf = next
    look = 0
    isWalking = false
    nearShelf = null
    cameraSpeed = CAMERA_SPEED.settle
    const spot = next === null ? WELCOME.player : getStandingSpot(next)
    if (options.prefersReducedMotion) stroller.teleport(spot)
    else stroller.setGoal(spot)
  }

  function startWalking() {
    if (isWalking) return
    // Arah jalan mengikuti arah pandang terakhir, jadi tombol maju selalu berarti ke depan.
    camera.getWorldDirection(cameraHeading).setY(0).normalize()
    isWalking = true
    shelf = null
    nearShelf = null
    heldSlug = null
    options.onWalk(null)
  }

  function updatePlayer(delta: number) {
    const heading = isWalking ? cameraHeading : camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize()
    const steer = steering.getTangent(UP, heading)
    if (steer) startWalking()
    const isMoving = stroller.update(steer, steering.getPace(), delta)
    const { position, facing } = stroller

    if (isWalking) {
      // Berjalan mundur tidak memutar kamera, supaya arah tombolnya tetap sama.
      const isBackingUp = steer !== null && steer.dot(cameraHeading) < -0.1
      if (isMoving && !isBackingUp && !steering.isLooking()) {
        cameraHeading.lerp(facing, 1 - Math.exp(-(steer ? 0.9 : 2.2) * delta))
        if (cameraHeading.lengthSq() < 1e-4) cameraHeading.copy(facing)
        cameraHeading.normalize()
      }
      const nextShelf = findNearShelf(position, shelfPositions)
      if (nextShelf !== nearShelf) {
        nearShelf = nextShelf
        options.onWalk(nearShelf)
      }
    }

    const direction = isMoving || isWalking ? facing : camera.position.clone().sub(position)
    const turn = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(direction.x, direction.z))
    player.group.position.copy(position)
    player.group.quaternion.slerp(turn, 1 - Math.exp(-12 * delta))
    player.update(time, isMoving ? 1 : 0, false)
  }

  function hold(slug: string | null) {
    heldSlug = slug
    if (!slug || held.has(slug)) return
    const index = cases.findIndex(({ books }) => books.some((book) => book.slug === slug))
    const book = cases[index]?.books.find((item) => item.slug === slug)
    if (!book) return
    goTo(index)
    const home = new THREE.Group()
    home.userData.position = book.group.position.clone()
    cases[index].group.add(home)
    home.updateMatrixWorld(true)
    scene.add(book.group)
    held.set(slug, { book, home, amount: 0 })
  }

  const raycaster = new THREE.Raycaster()

  function findOwner(object: THREE.Object3D | null, key: string): unknown {
    for (let owner = object; owner; owner = owner.parent) {
      if (owner.userData[key] !== undefined) return owner.userData[key]
    }
    return undefined
  }

  function pick(event: PointerEvent): { slug?: string; shelf?: number; isTiger?: boolean } {
    const bounds = canvas.getBoundingClientRect()
    raycaster.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((event.clientY - bounds.top) / bounds.height) * 2,
      ),
      camera,
    )
    const heldGroups = [...held.values()].map(({ book }) => book.group)
    const hit = raycaster.intersectObjects([tiger.group, ...cases.map(({ group }) => group), ...heldGroups], true)[0]
    if (!hit) return {}
    const slug = findOwner(hit.object, 'book')
    const shelfIndex = findOwner(hit.object, 'shelf')
    let isTiger = false
    hit.object.traverseAncestors((ancestor) => {
      if (ancestor === tiger.group) isTiger = true
    })
    return {
      slug: typeof slug === 'string' ? slug : undefined,
      shelf: typeof shelfIndex === 'number' ? shelfIndex : undefined,
      isTiger,
    }
  }

  let drag: { x: number; y: number; hasMoved: boolean } | null = null

  function openShelf(index: number) {
    hold(null)
    goTo(index)
    options.onBook(null)
    options.onShelf(index)
  }

  function walkToward() {
    const floor = new THREE.Plane(UP, 0)
    const point = raycaster.ray.intersectPlane(floor, new THREE.Vector3())
    if (!point || !isOnFloor(point)) return
    startWalking()
    if (options.prefersReducedMotion) stroller.teleport(point)
    else stroller.setGoal(point)
  }

  function handlePointerDown(event: PointerEvent) {
    drag = { x: event.clientX, y: event.clientY, hasMoved: false }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!drag) {
      if (event.pointerType !== 'mouse') return
      const target = pick(event)
      const isClickable = target.isTiger || target.slug || (target.shelf !== undefined && target.shelf !== shelf)
      canvas.style.cursor = isClickable ? 'pointer' : 'grab'
      return
    }
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > DRAG_TOLERANCE_PX) drag.hasMoved = true
    if (!drag.hasMoved) return
    steering.setLooking(true)
    if (isWalking) cameraHeading.applyAxisAngle(UP, (event.clientX - drag.x) * 0.005)
    else look = THREE.MathUtils.clamp(look + (event.clientX - drag.x) * 0.003, -0.7, 0.7)
    drag.x = event.clientX
    drag.y = event.clientY
  }

  function handlePointerUp(event: PointerEvent) {
    const wasClick = drag !== null && !drag.hasMoved
    endDrag()
    if (!wasClick) return
    const target = pick(event)
    if (target.isTiger) tiger.hop()
    // Dari ujung lorong sampul masih terlalu kecil, jadi ketukan pertama mendekat ke raknya dulu.
    else if (target.shelf !== undefined && target.shelf !== shelf && target.shelf !== nearShelf) openShelf(target.shelf)
    else if (target.slug) {
      if (target.slug === heldSlug) return
      hold(target.slug)
      if (shelf !== null) options.onShelf(shelf)
      options.onBook(target.slug)
    } else if (heldSlug) {
      hold(null)
      options.onBook(null)
    } else walkToward()
  }

  function endDrag() {
    drag = null
    steering.setLooking(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.code !== 'KeyE' || event.ctrlKey || event.metaKey || event.altKey) return
    if (isWalking && nearShelf !== null && isInView()) openShelf(nearShelf)
  }

  window.addEventListener('keydown', handleKeyDown)
  canvas.addEventListener('pointerdown', handlePointerDown)
  canvas.addEventListener('pointermove', handlePointerMove)
  canvas.addEventListener('pointerup', handlePointerUp)
  canvas.addEventListener('pointercancel', endDrag)
  canvas.addEventListener('pointerleave', endDrag)
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  updateCamera(1, 1000)
  resize()

  let previousTime: number | null = null
  renderer.setAnimationLoop((now: number) => {
    const delta = previousTime === null ? 0 : Math.min((now - previousTime) / 1000, 0.1)
    previousTime = now
    if (!options.prefersReducedMotion) time += delta
    const speed = options.prefersReducedMotion ? 1000 : CAMERA_SPEED.settle
    updatePlayer(delta)
    if (isWalking) cameraSpeed = approach(cameraSpeed, CAMERA_SPEED.follow, 1.5, delta)
    updateCamera(delta, Math.max(speed, cameraSpeed))
    updateBooks(delta, speed)
    updateTiger(delta)
    ink.render(scene, camera)
  })

  return {
    goTo,
    hold,
    steer: steering.setStick,
    dispose: () => {
      renderer.setAnimationLoop(null)
      window.removeEventListener('keydown', handleKeyDown)
      steering.dispose()
      observer.disconnect()
      disposeScene(scene)
      ink.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
