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

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.closest('input, select, textarea') !== null

/** Membaca tombol panah atau WASD menjadi arah di permukaan planet. */
export function createSteering() {
  const pressed = new Set<string>()
  let isLooking = false

  function handleDown(event: KeyboardEvent) {
    if (!(event.code in KEY_AXES) || isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    pressed.add(event.code)
  }
  const handleUp = (event: KeyboardEvent) => pressed.delete(event.code)
  // Pindah jendela menelan keyup, sehingga pemain bisa berjalan tanpa henti.
  const releaseAll = () => pressed.clear()

  window.addEventListener('keydown', handleDown)
  window.addEventListener('keyup', handleUp)
  window.addEventListener('blur', releaseAll)

  return {
    getTangent(up: Vector3, heading: Vector3): Vector3 | null {
      let forward = 0
      let sideways = 0
      for (const code of pressed) {
        forward += KEY_AXES[code][0]
        sideways += KEY_AXES[code][1]
      }
      if (forward === 0 && sideways === 0) return null
      const right = heading.clone().cross(up).normalize()
      return heading.clone().multiplyScalar(forward).addScaledVector(right, sideways).normalize()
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
