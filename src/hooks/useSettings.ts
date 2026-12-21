import { useCallback, useEffect, useState } from 'react'
import { cityById, DEFAULT_CITY_IDS } from '../data/cities'

export const THEMES = [
  { id: 'light', label: 'Clair', color: '#ebebeb' },
  { id: 'dark', label: 'Sombre', color: '#181818' },
  { id: 'green', label: 'Vert', color: '#dff0c7' },
  { id: 'yellow', label: 'Jaune', color: '#fff888' },
  { id: 'blue', label: 'Bleu', color: '#c4d8f0' },
] as const

export type Settings = {
  view: 'watch' | 'focus' | 'world'
  world: 'clock' | 'map'
  display: 'digital' | 'fids'
  theme: (typeof THEMES)[number]['id']
  sound: 'mute' | 'board' | 'watch'
  volume: number
  cities: string[]
  selected: number
}

const DEFAULTS: Settings = {
  view: 'world', world: 'clock', display: 'fids', theme: 'dark', sound: 'mute', volume: 60,
  cities: DEFAULT_CITY_IDS, selected: 0,
}
const ALLOWED: { [K in keyof Settings]?: readonly unknown[] } = {
  view: ['watch', 'focus', 'world'], world: ['clock', 'map'], display: ['digital', 'fids'],
  theme: THEMES.map((t) => t.id), sound: ['mute', 'board', 'watch'],
}
const KEY = 'matrix-time'

/** Relit les réglages en écartant toute valeur absente ou invalide. */
function load(): Settings {
  const out: Record<string, unknown> = { ...DEFAULTS }
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>
    for (const [key, values] of Object.entries(ALLOWED)) if (values.includes(raw[key])) out[key] = raw[key]
    if (typeof raw.volume === 'number' && raw.volume >= 0 && raw.volume <= 100) out.volume = raw.volume
    const ids = raw.cities
    if (Array.isArray(ids) && ids.length === 5 && new Set(ids).size === 5 && ids.every((id) => cityById(id))) out.cities = ids
    if (Number.isInteger(raw.selected) && (raw.selected as number) >= 0 && (raw.selected as number) < 5) out.selected = raw.selected
  } catch { /* stockage illisible ou bloqué : valeurs par défaut */ }
  return out as Settings
}

export function useSettings() {
  const [settings, setSettings] = useState(load)
  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* navigation privée */ }
  }, [settings])
  return [settings, update] as const
}
