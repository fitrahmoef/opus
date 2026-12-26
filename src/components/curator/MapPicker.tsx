'use client'

import { useRef, useState } from 'react'
import { STATIONS } from '@/immersive/stations'
import { PLANET_RADIUS, STATION_PLACES, type MapPoint } from '@/immersive/world/nusantara'
import { ASSET_GAP, findPlaceProblem, latitudeOf, MAP_BOUNDS, STATION_GAP, type MapAsset } from '@/lib/mapPlaces'

interface MapPickerProps {
  initial: MapPoint
  others: MapAsset[]
  /** Garis pantai digambar di server supaya datanya tidak ikut terkirim dua kali. */
  children: React.ReactNode
}

const { west, east, south, north } = MAP_BOUNDS
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
// Peta Mercator membesarkan daerah jauh dari khatulistiwa, jadi lingkarannya ikut membesar.
const radiusAt = (gap: number, atNorth: number) => gap / PLANET_RADIUS / Math.cos(latitudeOf(atNorth))

export function MapPicker({ initial, others, children }: MapPickerProps) {
  const [[x, y], setPoint] = useState(initial)
  const mapRef = useRef<SVGSVGElement>(null)
  const problem = findPlaceProblem([x, y], others)

  function pick(event: React.PointerEvent) {
    const matrix = mapRef.current?.getScreenCTM()
    if (!matrix) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    setPoint([clamp(point.x, west, east), clamp(-point.y, south, north)])
  }

  return (
    <fieldset className="map-picker">
      <legend>Letak di peta</legend>
      <p>Ketuk peta untuk menaruh aset. Lingkaran merah sudah terisi pameran atau aset lain.</p>
      <svg ref={mapRef} viewBox={`${west} ${-north} ${east - west} ${north - south}`} onPointerDown={pick} aria-hidden="true">
        {children}
        {STATIONS.map(({ slug, label }) => {
          const [stationX, stationY] = STATION_PLACES[slug]
          return <Taken key={slug} x={stationX} y={stationY} label={label} gap={STATION_GAP} />
        })}
        {others.map((asset) => (
          <Taken key={asset.id} x={asset.east} y={asset.north} title={asset.name} gap={ASSET_GAP} />
        ))}
        <circle className="map-marker" cx={x} cy={-y} r="0.045" />
      </svg>
      <div className="field-row">
        <Slider name="east" label="Geser barat ke timur" min={west} max={east} value={x} onChange={(value) => setPoint([value, y])} />
        <Slider name="north" label="Geser selatan ke utara" min={south} max={north} value={y} onChange={(value) => setPoint([x, value])} />
      </div>
      <p role="status" className={problem ? 'field-error' : 'form-saved'}>
        {problem ?? 'Tempat ini kosong.'}
      </p>
    </fieldset>
  )
}

/** Aset hanya diberi nama saat disorot, supaya petanya tidak penuh tulisan. */
function Taken({ x, y, label, title, gap }: { x: number; y: number; label?: string; title?: string; gap: number }) {
  return (
    <g className="map-taken">
      {title && <title>{title}</title>}
      <circle cx={x} cy={-y} r={radiusAt(gap, y)} />
      {label && (
        <text x={x} y={-y + 0.03}>
          {label}
        </text>
      )}
    </g>
  )
}

interface SliderProps {
  name: string
  label: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

function Slider({ name, label, min, max, value, onChange }: SliderProps) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="range"
        min={min}
        max={max}
        step="any"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}
