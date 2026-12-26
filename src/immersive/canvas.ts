import * as THREE from 'three'
import { createInkRenderer } from '@/immersive/world/ink'

export const DRAG_TOLERANCE_PX = 6
export const WIDE_LAYOUT_PX = 800
export const UP = new THREE.Vector3(0, 1, 0)

export function createCanvas(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  container.append(renderer.domElement)
  return { renderer, canvas: renderer.domElement, ink: createInkRenderer(renderer) }
}

export function startLoop(renderer: THREE.WebGLRenderer, draw: (delta: number, now: number) => void) {
  let previous: number | null = null
  renderer.setAnimationLoop((now: number) => {
    const delta = previous === null ? 0 : Math.min((now - previous) / 1000, 0.1)
    previous = now
    draw(delta, now)
  })
}

export function getPointer({ clientX, clientY }: PointerEvent, canvas: HTMLCanvasElement): THREE.Vector2 {
  const { left, top, width, height } = canvas.getBoundingClientRect()
  return new THREE.Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2)
}

export function getRotation(eye: THREE.Vector3, focus: THREE.Vector3, up = UP): THREE.Quaternion {
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, focus, up))
}

export const turnToward = ({ x, z }: THREE.Vector3) => new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(x, z))
