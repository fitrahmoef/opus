import { Vector3 } from 'three'
import { describe, expect, test } from 'vitest'
import { createStroller, findNearShelf, getRoomBehind } from '@/immersive/library/stroll'

const SHELVES = [new Vector3(-3.27, 0, 0), new Vector3(3.27, 0, 0), new Vector3(-3.27, 0, -5.3)]
const RIGHT = new Vector3(1, 0, 0)

describe('berjalan di perpustakaan', () => {
  test('tidak menembus rak dan dinding ujung', () => {
    const stroller = createStroller(new Vector3())
    for (let step = 0; step < 100; step += 1) stroller.update(RIGHT, 1, 0.1)
    expect(stroller.position.x).toBeLessThan(3)
    for (let step = 0; step < 100; step += 1) stroller.update(new Vector3(0, 0, -1), 1, 0.1)
    expect(stroller.position.z).toBeGreaterThan(-12.7)
  })

  test('dorongan joystick setengah berarti setengah kecepatan', () => {
    const full = createStroller(new Vector3())
    const half = createStroller(new Vector3())
    full.update(RIGHT, 1, 0.1)
    half.update(RIGHT, 0.5, 0.1)
    expect(half.position.x).toBeCloseTo(full.position.x / 2)
  })

  test('sampai di tujuan lalu berhenti, dan tombol membatalkan tujuan', () => {
    const stroller = createStroller(new Vector3())
    stroller.setGoal(new Vector3(1, 0, -4))
    for (let step = 0; step < 60; step += 1) stroller.update(null, 0, 0.1)
    expect(stroller.position.distanceTo(new Vector3(1, 0, -4))).toBeLessThan(0.1)
    expect(stroller.update(null, 0, 0.1)).toBe(false)

    stroller.setGoal(new Vector3())
    stroller.update(RIGHT, 1, 0.1)
    expect(stroller.update(null, 0, 0.1)).toBe(false)
  })

  test('mengenali rak yang didekati', () => {
    expect(findNearShelf(new Vector3(2.4, 0, 0.5), SHELVES)).toBe(1)
    expect(findNearShelf(new Vector3(-2, 0, -5), SHELVES)).toBe(2)
    expect(findNearShelf(new Vector3(0, 0, 0), SHELVES)).toBeNull()
  })

  test('kamera berhenti sebelum dinding', () => {
    expect(getRoomBehind(new Vector3(2.5, 0, 0), RIGHT, 3.6)).toBeCloseTo(0.4)
    expect(getRoomBehind(new Vector3(), new Vector3(0, 0, 1), 3.6)).toBe(3.6)
  })
})
