import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { DEFAULT_CITY_IDS } from '../data/cities'
import { useNow, useSync } from '../hooks/useClock'
import { THEMES, type Settings } from '../hooks/useSettings'
import { unlock } from '../lib/sound'
import { Segmented } from './Segmented'

type Props = { settings: Settings; update: (patch: Partial<Settings>) => void }

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-start gap-10">
      <h2 className="type-label text-mute">{title}</h2>
      {children}
    </section>
  )
}

export function SettingsPanel({ settings, update }: Props) {
  const isDefault = settings.cities.every((id, i) => id === DEFAULT_CITY_IDS[i])
  return (
    <motion.div
      role="dialog" aria-label="Préférences"
      initial={{ opacity: 0, filter: 'blur(8px)', y: -8 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, filter: 'blur(8px)', y: -8 }}
      transition={{ duration: 0.2 }}
      className="scrollbar-none absolute top-full left-0 mt-16 flex max-h-[calc(100dvh-var(--u)*210)] flex-col gap-22 overflow-y-auto pt-8 pr-12 pb-12 pl-4"
    >
      <Section title="Préférences">
        <Segmented
          label="Style d'affichage" value={settings.display} onChange={(display) => update({ display })}
          options={[{ value: 'digital', label: 'Numérique' }, { value: 'fids', label: 'FIDS' }]}
        />
        <div role="group" aria-label="Couleur" className="flex gap-10 pt-2">
          {THEMES.map((t) => {
            const active = t.id === settings.theme
            return (
              <button
                key={t.id} type="button" aria-label={t.label} aria-pressed={active} title={t.label}
                onClick={() => update({ theme: t.id })}
                className="raised grid size-56 place-items-center rounded-full"
              >
                <span className="rounded-full transition-[width,height]" style={{ background: t.color, width: `calc(var(--u)*${active ? 35 : 24})`, height: `calc(var(--u)*${active ? 35 : 24})` }} />
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Son">
        <Segmented
          label="Son" value={settings.sound} onChange={(sound) => { unlock(); update({ sound }) }}
          options={[{ value: 'mute', label: 'Muet' }, { value: 'board', label: 'Panneau' }, { value: 'watch', label: 'Montre' }]}
        />
        <label className="relative block h-54 w-310 rounded-full bg-track p-5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
          <span
            className={`raised type-ui flex h-full items-center justify-end rounded-full pr-16 tabular-nums transition-colors ${settings.sound === 'mute' ? 'text-mute' : ''}`}
            style={{ width: `calc(var(--u)*76 + (100% - var(--u)*76) * ${settings.volume / 100})` }}
          >
            {settings.volume}%
          </span>
          <input
            type="range" min={0} max={100} step={5} value={settings.volume} aria-label="Volume" disabled={settings.sound === 'mute'}
            onChange={(e) => update({ volume: Number(e.target.value) })}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
          />
        </label>
      </Section>

      {!isDefault && (
        <Section title="Villes">
          <button type="button" onClick={() => update({ cities: DEFAULT_CITY_IDS, selected: 0 })} className="raised type-ui h-56 rounded-full px-22">
            Revenir aux 5 villes de départ
          </button>
        </Section>
      )}

      <Section title="Heure">
        <div className="raised w-310 rounded-[calc(var(--u)*24)] px-20 py-16">
          <SyncNote />
        </div>
      </Section>
    </motion.div>
  )
}

function SyncNote() {
  const sync = useSync()
  const at = useNow('minute')
  const minutes = sync.syncedAt ? Math.floor(Math.max(0, at - sync.offset - sync.syncedAt) / 60_000) : 0
  const gap = Math.abs(sync.offset) / 1000
  const drift = gap < 1 ? "L'appareil est à l'heure." : `Écart de l'appareil corrigé : ${gap.toLocaleString('fr-FR', { maximumFractionDigits: gap < 60 ? 1 : 0 })} s.`
  const text =
    sync.status === 'pending' ? 'Synchronisation en cours…'
    : sync.status === 'offline'
      ? sync.syncedAt ? 'Connexion perdue. Heure calculée depuis la dernière synchronisation.' : "Service d'heure injoignable. Heure de l'appareil, nouvel essai dans 30 s."
    : `Synchronisée avec ${sync.source} ${minutes < 1 ? "à l'instant" : `il y a ${minutes} min`}. ${drift}`
  return <p role="status" className="type-ui leading-snug font-normal">{text}</p>
}
