import { ArrowsInSimpleIcon, ArrowsOutSimpleIcon, PaletteIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Board } from './components/Board'
import { CityDock } from './components/CityDock'
import { FocusView } from './components/FocusView'
import { MapView } from './components/MapView'
import { Segmented } from './components/Segmented'
import { SettingsPanel } from './components/SettingsPanel'
import { WatchView } from './components/WatchView'
import { cityById, type City } from './data/cities'
import { useNow, useSync } from './hooks/useClock'
import { useFocusTimer } from './hooks/useFocusTimer'
import { THEMES, useSettings } from './hooks/useSettings'
import { useSize } from './hooks/useSize'
import { checkZone, dateLabel, startSync } from './lib/clock'
import { flap, tick } from './lib/sound'

const ROUND = 'raised grid h-57 w-75 shrink-0 place-items-center rounded-full'

export default function App() {
  const [settings, update] = useSettings()
  const { view, world, display, theme, sound, volume, selected } = settings
  const cities = settings.cities.map((id) => cityById(id)!)
  const city = cities[selected]
  const [panel, setPanel] = useState(false)
  const [picking, setPicking] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const stage = useSize(stageRef)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEMES.find((t) => t.id === theme)!.color)
  }, [theme])

  const zones = useRef<string[]>([])
  useEffect(() => { zones.current = cities.map((c) => c.zone) })
  useEffect(() => startSync(() => zones.current), [])

  useEffect(() => {
    if (!panel) return
    const outside = (e: PointerEvent) => { if (!panelRef.current?.contains(e.target as Node)) setPanel(false) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [panel])

  const pick = (next: City) => {
    const ids = [...settings.cities]
    const already = ids.indexOf(next.id)
    // Une ville déjà affichée échange sa place : jamais de doublon sur le panneau.
    if (already >= 0) ids[already] = ids[selected]
    ids[selected] = next.id
    update({ cities: ids })
    void checkZone(next.zone)
  }

  const chime = useCallback(() => {
    if (sound === 'mute') return
    for (let i = 0; i < 12; i++) window.setTimeout(() => tick(volume), i * 90)
  }, [sound, volume])
  const timer = useFocusTimer(chime)
  const dimmed = (panel || picking) && stage.width > 0 && stage.width < 640

  return (
    <div ref={stageRef} className="relative h-full overflow-hidden">
      {sound === 'watch' && <TickSound volume={volume} />}

      <main className="absolute inset-0 transition-opacity duration-200" style={{ opacity: dimmed ? 0.12 : 1 }}>
        <h1 className="sr-only">L'heure dans le monde</h1>
        {view === 'watch' && <WatchView city={city} />}
        {view === 'focus' && <FocusView timer={timer} theme={theme} stage={stage} />}
        {view === 'world' && world === 'clock' && (
          <Board
            cities={cities} selected={selected} stage={stage} display={display} theme={theme}
            onSelect={(i) => update({ selected: i })} onReopen={() => setPicking(true)}
            onFlap={sound === 'board' ? () => flap(volume) : undefined}
          />
        )}
        {view === 'world' && world === 'map' && (
          <MapView cities={cities} selected={selected} onSelect={(i) => update({ selected: i })} theme={theme} stage={stage} />
        )}
      </main>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-37 pt-[max(calc(var(--u)*36),env(safe-area-inset-top))] *:pointer-events-auto max-sm:px-16 max-sm:pt-[max(16px,env(safe-area-inset-top))]">
        <div ref={panelRef} className="relative flex items-center gap-18 max-sm:w-full max-sm:justify-between max-sm:gap-8">
          <Segmented
            label="Vue" value={view} onChange={(v) => update({ view: v })}
            options={[{ value: 'watch', label: 'Montre' }, { value: 'focus', label: 'Focus' }, { value: 'world', label: 'Monde' }]}
          />
          <button type="button" aria-label="Préférences" aria-expanded={panel} onClick={() => setPanel(!panel)} className={ROUND}>
            <PaletteIcon weight="fill" className="size-26" />
          </button>
          <AnimatePresence>
            {panel && (
              <SettingsPanel settings={settings} update={update} />
            )}
          </AnimatePresence>
        </div>
        <div className="max-sm:hidden">
          <FullscreenButton />
        </div>
      </header>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-41 pb-[max(calc(var(--u)*41),env(safe-area-inset-bottom))] *:pointer-events-auto max-sm:px-16 max-sm:pb-[max(16px,env(safe-area-inset-bottom))]">
        {view === 'world' && (
          <div className="pointer-events-none! absolute inset-x-0 z-10 flex justify-center max-sm:relative max-sm:mb-12 [&>*]:pointer-events-auto">
            <CityDock city={city} open={picking} onOpenChange={setPicking} onPick={pick} />
          </div>
        )}
        {view === 'focus' && (
          <div className="pointer-events-none! absolute inset-x-0 flex justify-center gap-10 max-sm:relative max-sm:mb-12 [&>*]:pointer-events-auto">
            <button type="button" onClick={timer.toggle} className="raised type-ui h-56 rounded-full px-26">
              {timer.running ? 'Mettre en pause' : timer.left === 0 ? 'Recommencer' : timer.left < timer.minutes * 60_000 ? 'Reprendre' : 'Démarrer'}
            </button>
            {timer.left < timer.minutes * 60_000 && (
              <button type="button" onClick={() => timer.reset()} className="type-ui h-56 rounded-full bg-track px-22 text-mute hover:text-ink">Réinitialiser</button>
            )}
          </div>
        )}
        <div className="flex h-56 items-center justify-between">
          {view === 'world' ? (
            <Segmented
              label="Affichage du monde" value={world} onChange={(w) => { setPicking(false); update({ world: w }) }}
              options={[{ value: 'clock', label: 'Horloge' }, { value: 'map', label: 'Carte' }]}
            />
          ) : view === 'focus' ? (
            <Segmented
              label="Durée en minutes" value={String(timer.minutes)} onChange={(m) => timer.reset(Number(m))}
              options={['5', '15', '25', '50'].map((m) => ({ value: m, label: m }))}
            />
          ) : <span />}
          <DatePill city={city} named={view === 'watch'} />
        </div>
      </footer>
    </div>
  )
}

function DatePill({ city, named }: { city: City; named: boolean }) {
  const at = useNow('minute')
  const { status } = useSync()
  return (
    <motion.p layout="position" className="raised type-ui flex h-56 items-center gap-10 rounded-full px-22 whitespace-nowrap">
      {status === 'offline' && <WifiSlashIcon weight="bold" className="size-20 text-alarm" aria-label="Heure non synchronisée" />}
      <span>{named && `${city.name} · `}{dateLabel(city.zone, at)}</span>
    </motion.p>
  )
}

function FullscreenButton() {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  if (!document.fullscreenEnabled) return null
  const Icon = full ? ArrowsInSimpleIcon : ArrowsOutSimpleIcon
  return (
    <button
      type="button" aria-label={full ? 'Quitter le plein écran' : 'Plein écran'} className={ROUND}
      onClick={() => void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}
    >
      <Icon weight="bold" className="size-23" />
    </button>
  )
}

function TickSound({ volume }: { volume: number }) {
  const second = Math.floor(useNow('second') / 1000)
  useEffect(() => { tick(volume) }, [second, volume])
  return null
}
