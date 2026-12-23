'use client'

import { useEffect, useRef, type PointerEvent } from 'react'

interface JoystickProps {
  /** Arah tuas dari -1 sampai 1. Keduanya nol saat dilepas. */
  onMove: (sideways: number, forward: number) => void
}

/** Tuas arah untuk layar sentuh. Di laptop perannya digantikan papan ketik, jadi CSS menyembunyikannya. */
export function Joystick({ onMove }: JoystickProps) {
  const knobRef = useRef<HTMLSpanElement>(null)
  const gripRef = useRef({ x: 0, y: 0, radius: 1 })
  const moveRef = useRef(onMove)
  useEffect(() => {
    moveRef.current = onMove
  })
  // Tuas bisa hilang selagi masih ditekan, misalnya saat panel terbuka.
  useEffect(() => () => moveRef.current(0, 0), [])

  function place(x: number, y: number) {
    if (knobRef.current) knobRef.current.style.translate = `${x}px ${y}px`
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const { radius, ...center } = gripRef.current
    const x = event.clientX - center.x
    const y = event.clientY - center.y
    const scale = Math.min(1, radius / (Math.hypot(x, y) || 1))
    place(x * scale, y * scale)
    onMove((x * scale) / radius, (-y * scale) / radius)
  }

  function release() {
    place(0, 0)
    onMove(0, 0)
  }

  return (
    <div
      className="joystick"
      aria-hidden="true"
      onPointerDown={(event) => {
        // Panel yang muncul bisa menggeser tuas, jadi titik tengahnya dikunci selama ditekan.
        const { left, top, width } = event.currentTarget.getBoundingClientRect()
        gripRef.current = { x: left + width / 2, y: top + width / 2, radius: width * 0.32 }
        event.currentTarget.setPointerCapture(event.pointerId)
        handleMove(event)
      }}
      onPointerMove={handleMove}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span ref={knobRef} />
    </div>
  )
}
