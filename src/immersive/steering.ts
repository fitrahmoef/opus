import type { Vector3 } from 'three'

const KEY_AXES: Record<string, [forward: number, sideways: number]> = {
  KeyW: [1, 0],
  ArrowUp: [1, 0],
  KeyS: [-1, 0],
  ArrowDown: [-1, 0],
  KeyA: [0, -1],
  ArrowLeft: [0, -1],
  KeyD: [0, 1],
  ArrowRight: [0, 1],
}

const STICK_DEAD_ZONE = 0.15

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.closest('input, select, textarea') !== null

/**
 * Membaca panah, WASD, dan joystick menjadi arah berjalan.
 * `isActive` menahan tombol selagi pengunjung membaca bagian lain di halaman yang sama.
 */
export function createSteering(isActive: () => boolean = () => true) {
  const pressed = new Set<string>()
  const stick = { sideways: 0, forward: 0 }
  let isLooking = false

  function handleDown(event: KeyboardEvent) {
    if (!(event.code in KEY_AXES) || isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    if (!isActive()) return
    event.preventDefault()
    pressed.add(event.code)
  }
  const handleUp = (event: KeyboardEvent) => pressed.delete(event.code)
  // Pindah jendela menelan keyup, sehingga pemain bisa berjalan tanpa henti.
  const releaseAll = () => pressed.clear()

  function getAxes() {
    let { sideways, forward } = stick
    for (const code of pressed) {
      forward += KEY_AXES[code][0]
      sideways += KEY_AXES[code][1]
    }
    return { sideways, forward, pace: Math.min(1, Math.hypot(sideways, forward)) }
  }

  window.addEventListener('keydown', handleDown)
  window.addEventListener('keyup', handleUp)
  window.addEventListener('blur', releaseAll)

  return {
    getTangent(up: Vector3, heading: Vector3): Vector3 | null {
      const { sideways, forward, pace } = getAxes()
      if (pace < STICK_DEAD_ZONE) return null
      const right = heading.clone().cross(up).normalize()
      return heading.clone().multiplyScalar(forward).addScaledVector(right, sideways).normalize()
    },
    /** Joystick yang didorong sedikit membuat langkahnya pelan. */
    getPace: () => getAxes().pace,
    setStick(sideways: number, forward: number) {
      stick.sideways = sideways
      stick.forward = forward
    },
    isLooking: () => isLooking,
    setLooking(value: boolean) {
      isLooking = value
    },
    dispose() {
      window.removeEventListener('keydown', handleDown)
      window.removeEventListener('keyup', handleUp)
      window.removeEventListener('blur', releaseAll)
    },
  }
}
