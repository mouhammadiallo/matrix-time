import { useMemo } from 'react'
import type { FocusTimer } from '../hooks/useFocusTimer'
import { unit } from '../lib/unit'
import { CELL, DotCanvas } from './DotCanvas'

type Props = { timer: FocusTimer; theme: string; stage: { width: number; height: number } }

export function FocusView({ timer, theme, stage }: Props) {
  const total = Math.ceil(timer.left / 1000)
  const text = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  const cols = 5 * CELL - (CELL - 5)
  const pitch = Math.max(0, Math.min((stage.width < 640 ? stage.width - 40 : stage.width * 0.55) / cols, (stage.height - 260 * unit()) / 7))
  const cells = useMemo(() => [...text].map((char, i) => ({ char, x: i * CELL, y: 0 })), [text])
  return (
    <div role="timer" aria-label={`Temps restant ${text}`} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <DotCanvas cells={cells} pitch={pitch} width={cols * pitch} height={7 * pitch} theme={theme} selected={timer.running} />
    </div>
  )
}
