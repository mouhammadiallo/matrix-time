/**
 * Horloge de référence. L'instant exact vient d'une API ; entre deux synchronisations,
 * il est prolongé localement, ce qui évite une requête par seconde.
 */
export type SyncState = {
  source: 'time.now' | 'timeapi.io' | 'device'
  status: 'pending' | 'synced' | 'offline'
  syncedAt: number | null
  /** Écart corrigé, en ms : heure de référence moins heure de l'appareil. */
  offset: number
}

const RESYNC_MS = 10 * 60_000
const RETRY_MS = 30_000
const TIMEOUT_MS = 6_000

let state: SyncState = { source: 'device', status: 'pending', syncedAt: null, offset: 0 }
/** Correction en minutes par fuseau quand la base de fuseaux de l'appareil est périmée. */
const zoneFix = new Map<string, number>()
const listeners = new Set<() => void>()

const publish = (next: SyncState) => {
  state = next
  listeners.forEach((l) => l())
}
export const getSync = () => state
export const subscribeSync = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const now = () => Date.now() + state.offset

const formatters = new Map<string, Intl.DateTimeFormat>()
function deviceOffsetMinutes(zone: string, at: number) {
  let f = formatters.get(zone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
    })
    formatters.set(zone, f)
  }
  const p = Object.fromEntries(f.formatToParts(at).map((x) => [x.type, Number(x.value)]))
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(at / 60_000) * 60_000) / 60_000)
}

export const offsetMinutes = (zone: string, at = now()) => deviceOffsetMinutes(zone, at) + (zoneFix.get(zone) ?? 0)

/** Date dont les champs UTC portent l'heure locale de la ville. */
export const localDate = (zone: string, at = now()) => new Date(at + offsetMinutes(zone, at) * 60_000)

const pad = (n: number) => String(n).padStart(2, '0')
export const timeLabel = (zone: string, at = now()) => {
  const d = localDate(zone, at)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

export const gmtLabel = (zone: string, at = now()) => {
  const m = offsetMinutes(zone, at)
  if (m === 0) return 'GMT'
  const abs = Math.abs(m)
  return `GMT${m < 0 ? '-' : '+'}${Math.floor(abs / 60)}${abs % 60 ? `:${pad(abs % 60)}` : ''}`
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: 'short' })
export const dateLabel = (zone: string, at = now()) => {
  const p = Object.fromEntries(dateFormat.formatToParts(localDate(zone, at)).map((x) => [x.type, x.value]))
  return `${p.weekday[0].toUpperCase()}${p.weekday.slice(1)} ${p.day} ${p.month}`
}

export const isDay = (zone: string, at = now()) => {
  const h = localDate(zone, at).getUTCHours()
  return h >= 6 && h < 19
}

type Sample = { offset: number; rtt: number }

async function timed(url: string) {
  const t0 = Date.now()
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const body = await res.json()
  const t1 = Date.now()
  return { body, middle: (t0 + t1) / 2, rtt: t1 - t0 }
}

const sampleFrom = (iso: string, middle: number, rtt: number): Sample => {
  const offset = Date.parse(iso) - middle
  if (!Number.isFinite(offset)) throw new Error('Réponse illisible')
  return { offset, rtt }
}

async function fromTimeNow(zone: string): Promise<Sample> {
  const { body, middle, rtt } = await timed(`https://time.now/developer/api/timezone/${zone}`)
  const sample = sampleFrom(body.utc_datetime, middle, rtt)
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(body.utc_offset ?? '')
  if (m) {
    const official = (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]))
    const fix = official - deviceOffsetMinutes(zone, middle + sample.offset)
    if (fix) zoneFix.set(zone, fix)
    else zoneFix.delete(zone)
  }
  return sample
}

async function fromTimeApi(): Promise<Sample> {
  const { body, middle, rtt } = await timed('https://timeapi.io/api/time/current/zone?timeZone=UTC')
  return sampleFrom(`${String(body.dateTime).slice(0, 23)}Z`, middle, rtt)
}

let running: Promise<void> | null = null

export function sync(zones: string[]): Promise<void> {
  running ??= (async () => {
    const results = await Promise.allSettled([...new Set(zones)].map(fromTimeNow))
    const samples = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    // L'aller-retour le plus court donne la mesure la plus précise.
    const best = samples.sort((a, b) => a.rtt - b.rtt)[0]
    if (best) return publish({ source: 'time.now', status: 'synced', syncedAt: Date.now(), offset: best.offset })
    try {
      const { offset } = await fromTimeApi()
      publish({ source: 'timeapi.io', status: 'synced', syncedAt: Date.now(), offset })
    } catch {
      // On garde la dernière correction connue : elle reste meilleure que l'heure brute de l'appareil.
      publish({ ...state, status: 'offline' })
    }
  })().finally(() => { running = null })
  return running
}

/** Vérifie auprès de l'API le fuseau d'une ville qui vient d'être choisie. */
export async function checkZone(zone: string) {
  const before = zoneFix.get(zone)
  try { await fromTimeNow(zone) } catch { return }
  if (zoneFix.get(zone) !== before) publish({ ...state })
}

/** Synchronise, puis toutes les 10 min, au retour sur l'onglet et au retour du réseau. */
export function startSync(zones: () => string[]) {
  let timer = 0
  const run = async () => {
    clearTimeout(timer)
    await sync(zones())
    clearTimeout(timer)
    timer = window.setTimeout(run, state.status === 'synced' ? RESYNC_MS : RETRY_MS)
  }
  const onVisible = () => {
    if (!document.hidden && Date.now() - (state.syncedAt ?? 0) > 60_000) void run()
  }
  void run()
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('online', run)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('online', run)
  }
}
