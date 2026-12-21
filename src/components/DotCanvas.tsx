import { useEffect, useRef } from 'react'
import { GLYPHS, SCRAMBLE } from '../lib/glyphs'

/** Rythme relevé sur l'animation d'origine. */
const CHAR_DELAY = 28.5
const CHAR_SCRAMBLE = 300
const SCRAMBLE_STEP = 50
const FADE = 200
/** Proportions relevées, en pas de point. */
export const CELL = 5.863
const RADIUS = 0.45

/** Tirage stable pendant un pas, différent selon la ligne et la position. */
function scrambled(step: number, index: number, seed: number) {
  let h = Math.imul(step ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(index + 1, 0xc2b2ae35) ^ Math.imul(seed + 1, 0x27d4eb2f)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  return SCRAMBLE[((h ^ (h >>> 15)) >>> 0) % SCRAMBLE.length]
}

export type Cell = { char: string; x: number; y: number }

type Props = {
  cells: Cell[]
  /** Pas entre deux points, en pixels CSS. */
  pitch: number
  width: number
  height: number
  selected?: boolean
  /** Instant (performance.now) où la révélation commence ; null = affichage direct. */
  revealAt?: number | null
  theme: string
  onFlap?: () => void
}

export function DotCanvas({ cells, pitch, width, height, selected = false, revealAt = null, theme, onFlap }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ cells, onFlap })
  const mix = useRef(selected ? 1 : 0)
  useEffect(() => { latest.current = { cells, onFlap } })
  const text = cells.map((c) => c.char).join('')

  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g || pitch <= 0) return
    const dpr = Math.max(1, window.devicePixelRatio || 1)
    const w = Math.round(width * dpr), h = Math.round(height * dpr)
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
    const css = getComputedStyle(document.documentElement)
    const [on, off, sel] = ['--dot-on', '--dot-off', '--dot-sel'].map((v) => css.getPropertyValue(v))
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = mix.current, to = selected ? 1 : 0
    const started = performance.now()
    const seed = Math.floor(revealAt ?? 0)
    let frame = 0, lastStep = -1

    const draw = (t: number) => {
      const list = latest.current.cells
      const begin = still ? null : revealAt
      const fade = still ? 1 : Math.min(1, Math.max(0, (t - started) / FADE))
      mix.current = from + (to - from) * fade
      const step = Math.floor(t / SCRAMBLE_STEP)
      let busy = fade < 1
      const lit = new Path2D(), dark = new Path2D()
      const r = pitch * RADIUS

      list.forEach((cell, i) => {
        let char = cell.char
        if (begin !== null) {
          const age = t - begin - i * CHAR_DELAY
          if (age < CHAR_SCRAMBLE) {
            busy = true
            char = age < 0 ? ' ' : scrambled(step, i, seed)
          }
        }
        const glyph = GLYPHS[char] ?? GLYPHS[' ']
        for (let row = 0; row < 7; row++) for (let col = 0; col < 5; col++) {
          const x = (cell.x + col + 0.5) * pitch, y = (cell.y + row + 0.5) * pitch
          const path = (glyph[row] >> (4 - col)) & 1 ? lit : dark
          path.moveTo(x + r, y)
          path.arc(x, y, r, 0, Math.PI * 2)
        }
      })

      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, width, height)
      g.globalAlpha = 1 - mix.current
      g.fillStyle = off
      g.fill(dark)
      g.globalAlpha = mix.current
      g.fillStyle = sel
      g.fill(dark)
      g.globalAlpha = 1
      g.fillStyle = on
      g.fill(lit)

      if (begin !== null && step !== lastStep && t >= begin && t < begin + list.length * CHAR_DELAY + CHAR_SCRAMBLE) latest.current.onFlap?.()
      lastStep = step
      if (busy) frame = requestAnimationFrame(draw)
    }
    draw(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [text, pitch, width, height, selected, revealAt, theme])

  return <canvas ref={ref} aria-hidden style={{ width, height, display: 'block' }} />
}
