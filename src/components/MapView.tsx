import { useEffect, useMemo, useRef } from 'react'
import type { City } from '../data/cities'
import { LAND } from '../data/land'
import { useNow } from '../hooks/useClock'
import { timeLabel } from '../lib/clock'
import { unit } from '../lib/unit'

type Props = {
  cities: City[]
  selected: number
  onSelect: (index: number) => void
  theme: string
  stage: { width: number; height: number }
}

const RAD = Math.PI / 180

/** Vrai si le soleil est au-dessus de l'horizon à ce point (approximation à environ un degré). */
function sunlit(lat: number, lon: number, at: number) {
  const d = new Date(at)
  const day = (at - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000
  const declination = -23.44 * RAD * Math.cos(((day + 10) / 365.25) * 2 * Math.PI)
  const noonLon = -15 * (d.getUTCHours() + d.getUTCMinutes() / 60 - 12)
  return Math.sin(lat * RAD) * Math.sin(declination) + Math.cos(lat * RAD) * Math.cos(declination) * Math.cos((lon - noonLon) * RAD) > 0
}

export function MapView({ cities, selected, onSelect, theme, stage }: Props) {
  const at = useNow('minute')
  const ref = useRef<HTMLCanvasElement>(null)
  const u = unit()
  const byHeight = (stage.height - 270 * u) / LAND.rows
  // Sur téléphone, la carte garde une taille lisible et se fait défiler, centrée sur la ville choisie.
  const scrolls = stage.width < 640
  const pitch = Math.max(0, scrolls ? Math.min(byHeight, 7.5) : Math.min((stage.width - 40 * u) / LAND.cols, byHeight))
  const width = LAND.cols * pitch, height = LAND.rows * pitch

  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g || !pitch) return
    const dpr = Math.max(1, devicePixelRatio || 1)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    g.scale(dpr, dpr)
    const css = getComputedStyle(document.documentElement)
    const [day, night] = ['--land-day', '--land-night'].map((v) => css.getPropertyValue(v))
    LAND.grid.forEach((line, r) => {
      for (let c = 0; c < LAND.cols; c++) {
        if (line[c] !== '#') continue
        g.fillStyle = sunlit(LAND.latTop - (r + 0.5) * LAND.step, -180 + (c + 0.5) * LAND.step, at) ? day : night
        g.beginPath()
        g.arc((c + 0.5) * pitch, (r + 0.5) * pitch, pitch * 0.4, 0, Math.PI * 2)
        g.fill()
      }
    })
  }, [pitch, width, height, theme, at])

  const marks = useMemo(() => {
    const labelH = 24 * u
    const placed: { x: number; y: number; w: number }[] = []
    const hits = (a: { x: number; y: number; w: number }) =>
      a.x < -8 || a.x + a.w > width + 8 ||
      placed.some((b) => a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && Math.abs(a.y - b.y) < labelH)
    return cities.map((city) => {
      const x = ((city.lon + 180) / LAND.step) * pitch, y = ((LAND.latTop - city.lat) / LAND.step) * pitch
      const w = (city.name.length + 6) * 9.6 * u + 14 * u, gap = 10 * u
      const spots = [
        { x: x + gap, y }, { x: x - gap - w, y }, { x: x - w / 2, y: y - labelH }, { x: x - w / 2, y: y + labelH },
        { x: x + gap, y: y + labelH }, { x: x - gap - w, y: y + labelH }, { x: x + gap, y: y - labelH }, { x: x - gap - w, y: y - labelH },
        { x: x - w / 2, y: y + 2 * labelH }, { x: x - w / 2, y: y - 2 * labelH },
      ].map((s) => ({ ...s, w }))
      const spot = spots.find((s) => !hits(s)) ?? spots[0]
      placed.push(spot)
      return { x, y, label: spot }
    })
  }, [cities, pitch, width, u])

  const viewport = useRef<HTMLDivElement>(null)
  const focusX = marks[selected].x
  const placed = useRef(false)
  useEffect(() => {
    if (!viewport.current) return
    // Placement direct à l'ouverture, défilement animé ensuite.
    viewport.current.scrollTo({ left: focusX - stage.width / 2, behavior: placed.current ? 'smooth' : 'instant' })
    placed.current = true
  }, [focusX, stage.width])

  if (!pitch) return null
  return (
    <div
      ref={viewport}
      className="scrollbar-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-x-auto"
      style={{ paddingBlock: 30 * u, marginTop: scrolls ? -30 * u : 0 }}
    >
    <div className="relative mx-auto" style={{ width, height }}>
      <canvas ref={ref} aria-hidden style={{ width, height }} />
      {cities.map((city, i) => {
        const { x, label } = marks[i]
        const active = i === selected
        return (
          <button
            key={city.id} type="button" aria-pressed={active} onClick={() => onSelect(i)}
            className="type-ui absolute flex -translate-y-1/2 py-6 whitespace-nowrap"
            style={{ left: label.x, top: label.y, width: label.w, justifyContent: label.x > x ? 'flex-start' : label.x + label.w < x ? 'flex-end' : 'center' }}
          >
            <span className="flex gap-6 rounded-full bg-bg/85 px-7 py-1">
              <span className={active ? 'text-ink' : 'text-mute'}>{city.name}</span>
              <span className="tabular-nums">{timeLabel(city.zone, at)}</span>
            </span>
          </button>
        )
      })}
      {marks.map(({ x, y }, i) => (
        <span
          key={cities[i].id} aria-hidden
          className="pointer-events-none absolute size-9 -translate-1/2 rounded-full bg-ink transition-shadow"
          style={{ left: x, top: y, boxShadow: i === selected ? '0 0 0 3px var(--bg), 0 0 0 5px var(--ink)' : '0 0 0 2px var(--bg)' }}
        />
      ))}
    </div>
    </div>
  )
}
