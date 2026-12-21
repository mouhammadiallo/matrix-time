import { useCallback, useEffect, useState } from 'react'

export type FocusTimer = ReturnType<typeof useFocusTimer>

/** Minuteur fondé sur une échéance : il reste juste même si l'onglet passe en arrière-plan. */
export function useFocusTimer(onDone: () => void) {
  const [minutes, setMinutes] = useState(25)
  const [left, setLeft] = useState(25 * 60_000)
  const [endAt, setEndAt] = useState<number | null>(null)

  useEffect(() => {
    if (endAt === null) return
    const timer = window.setInterval(() => {
      const rest = Math.max(0, endAt - Date.now())
      setLeft(rest)
      if (rest === 0) { setEndAt(null); onDone() }
    }, 200)
    return () => clearInterval(timer)
  }, [endAt, onDone])

  const reset = useCallback((next = minutes) => { setMinutes(next); setEndAt(null); setLeft(next * 60_000) }, [minutes])
  const toggle = useCallback(() => {
    if (endAt !== null) { setLeft(Math.max(0, endAt - Date.now())); setEndAt(null); return }
    const from = left || minutes * 60_000
    setLeft(from)
    setEndAt(Date.now() + from)
  }, [endAt, left, minutes])

  return { minutes, left, running: endAt !== null, toggle, reset }
}
