import { useMemo, useState } from 'react'
import { boardName, type City } from '../data/cities'
import { useNow } from '../hooks/useClock'
import { timeLabel } from '../lib/clock'
import { unit } from '../lib/unit'
import { CELL, DotCanvas, type Cell } from './DotCanvas'

/** Géométrie en pas de point, relevée sur la référence (108,6 px entre lignes, 76,5 px entre groupes). */
const ROW_DELAY = 150
const WIDE = { nameCols: 15, nameX: 5 * CELL + 7.06, nameY: 0, rowHeight: 7, rowPitch: 10.03 }
/** Sur écran étroit, l'heure passe au-dessus de la ville pour garder des points lisibles. */
const TALL = { nameCols: 13, nameX: 0, nameY: 10, rowHeight: 17, rowPitch: 23 }

type Props = {
  cities: City[]
  selected: number
  onSelect: (index: number) => void
  onReopen: () => void
  display: 'digital' | 'fids'
  theme: string
  stage: { width: number; height: number }
  onFlap?: () => void
}

export function Board({ cities, selected, onSelect, onReopen, display, theme, stage, onFlap }: Props) {
  const at = useNow('minute')
  const [bootAt] = useState(() => performance.now())
  const tall = stage.width / stage.height < 0.9
  const g = tall ? TALL : WIDE
  const u = unit()

  const cols = g.nameX + g.nameCols * CELL - (CELL - 5)
  const rows = 4 * g.rowPitch + g.rowHeight
  const compact = stage.width < 640
  const freeWidth = tall || stage.width < 1000 ? stage.width - 40 * u : stage.width * 0.7732
  const freeHeight = stage.height - (compact ? 262 : tall ? 340 : stage.height < 500 ? 250 : 220) * u
  const pitch = Math.max(0, Math.min(freeWidth / cols, freeHeight / rows))
  if (!pitch) return null

  return (
    <ul
      aria-label="Heure des villes choisies"
      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ top: compact ? `calc(50% - ${30 * u}px)` : `calc(50% - ${stage.height * 0.0148}px)`, width: cols * pitch, height: rows * pitch }}
    >
      {cities.map((city, i) => (
        <li key={i} className="absolute inset-x-0" style={{ top: i * g.rowPitch * pitch }}>
          <button
            type="button"
            aria-pressed={i === selected}
            aria-label={`${city.name}, ${timeLabel(city.zone, at)}`}
            onClick={() => (i === selected ? onReopen() : onSelect(i))}
            className="relative block rounded-lg outline-offset-8"
          >
            {/* Zone de clic étendue à l'interligne. */}
            <span className="absolute inset-x-0" style={{ top: -((g.rowPitch - g.rowHeight) / 2) * pitch, bottom: -((g.rowPitch - g.rowHeight) / 2) * pitch }} />
            {display === 'fids' ? (
              <FidsRow
                key={city.id}
                name={boardName(city)} time={timeLabel(city.zone, at)}
                geometry={g} pitch={pitch} width={cols * pitch}
                selected={i === selected} theme={theme} bootAt={bootAt} delay={i * ROW_DELAY} onFlap={onFlap}
              />
            ) : (
              <span
                className="relative block text-left leading-none font-semibold tracking-tight tabular-nums transition-opacity"
                style={{ width: cols * pitch, height: g.rowHeight * pitch, fontSize: 8.6 * pitch, opacity: i === selected ? 1 : 0.45 }}
              >
                <span className="absolute left-0 whitespace-nowrap" style={{ top: -0.8 * pitch }}>{timeLabel(city.zone, at)}</span>
                <span className="absolute whitespace-nowrap" style={{ left: g.nameX * pitch, top: (g.nameY - 0.8) * pitch }}>{city.name}</span>
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

type RowProps = {
  name: string; time: string; geometry: typeof WIDE; pitch: number; width: number
  selected: boolean; theme: string; bootAt: number; delay: number; onFlap?: () => void
}

function FidsRow({ name, time, geometry: g, pitch, width, selected, theme, bootAt, delay, onFlap }: RowProps) {
  // Au chargement, les lignes se révèlent en cascade ; une ville remplacée démarre aussitôt.
  const [revealAt] = useState(() => {
    const t = performance.now()
    return t - bootAt < 100 ? bootAt + delay : t
  })
  const cells = useMemo<Cell[]>(() => [
    ...[...time].map((char, i) => ({ char, x: i * CELL, y: 0 })),
    ...[...name.padEnd(g.nameCols)].map((char, i) => ({ char, x: g.nameX + i * CELL, y: g.nameY })),
  ], [name, time, g])
  return (
    <DotCanvas
      cells={cells} pitch={pitch} width={width} height={g.rowHeight * pitch}
      selected={selected} revealAt={revealAt} theme={theme} onFlap={onFlap}
    />
  )
}
