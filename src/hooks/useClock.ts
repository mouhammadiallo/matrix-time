import { useEffect, useState, useSyncExternalStore } from 'react'
import { getSync, now, subscribeSync } from '../lib/clock'

export const useSync = () => useSyncExternalStore(subscribeSync, getSync)

/** Rend de nouveau au début exact de chaque seconde ou minute, et après une synchronisation. */
export function useNow(step: 'second' | 'minute') {
  const { offset } = useSync()
  const [, tick] = useState(0)
  useEffect(() => {
    const ms = step === 'second' ? 1000 : 60_000
    let timer = 0
    const arm = () => {
      timer = window.setTimeout(() => { tick((n) => n + 1); arm() }, ms - (now() % ms) + 4)
    }
    arm()
    const onVisible = () => { if (!document.hidden) tick((n) => n + 1) }
    document.addEventListener('visibilitychange', onVisible)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible) }
  }, [step, offset])
  return now()
}
