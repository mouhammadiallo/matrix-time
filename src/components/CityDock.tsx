import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { Command } from 'cmdk'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { searchCities, type City } from '../data/cities'
import { useNow } from '../hooks/useClock'
import { gmtLabel, isDay } from '../lib/clock'
import { unit } from '../lib/unit'
import { SearchBoltIcon } from './icons'

type Props = {
  city: City
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (city: City) => void
}

export function CityDock({ city, open, onOpenChange, onPick }: Props) {
  const at = useNow('minute')
  const [query, setQuery] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const results = searchCities(query)

  const close = (refocus: boolean) => {
    setQuery('')
    onOpenChange(false)
    if (refocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }

  useEffect(() => {
    if (!open) return
    // Au doigt, on laisse d'abord parcourir la liste : le clavier en masquerait la moitié.
    if (matchMedia('(hover: hover)').matches) input.current?.focus({ preventScroll: true })
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { setQuery(''); onOpenChange(false) } }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, onOpenChange])

  useEffect(() => { list.current?.scrollTo({ top: 0 }) }, [query])

  return (
    <motion.div
      ref={root}
      initial={false}
      animate={{ width: open ? Math.min(572 * unit(), innerWidth - 32) : 'auto' }}
      transition={{ type: 'spring', duration: 0.32, bounce: 0.08 }}
      className="raised relative h-56 rounded-full"
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); close(true) } }}
    >
      {open ? (
        <Command label="Choisir une ville" shouldFilter={false} loop className="h-full">
          <div className="flex h-full items-center gap-14 pr-20 pl-18">
            <SearchBoltIcon className="size-21 shrink-0" />
            {/* 16 px minimum : en dessous, iOS zoome sur le champ. */}
            <Command.Input
              ref={input} value={query} onValueChange={setQuery} placeholder="Tapez le nom d'une ville…"
              className="type-ui h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-mute pointer-coarse:text-[16px]"
            />
          </div>
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, filter: 'blur(8px)', y: 10 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{ duration: 0.2, delay: 0.08 }}
              className="absolute inset-x-0 bottom-full pb-8"
            >
              <Command.List
                ref={list}
                className="scrollbar-none max-h-[min(calc(var(--u)*350),calc(100dvh-var(--u)*250))] overflow-y-auto overscroll-contain py-14 -mb-14 [mask-image:linear-gradient(to_bottom,transparent,#000_calc(var(--u)*20),#000_calc(100%-var(--u)*20),transparent)] [&_[cmdk-list-sizer]]:flex [&_[cmdk-list-sizer]]:flex-col [&_[cmdk-list-sizer]]:items-start [&_[cmdk-list-sizer]]:gap-8"
              >
                <Command.Empty className="raised type-ui flex h-56 items-center rounded-full px-22 text-mute">
                  Aucune ville pour « {query} »
                </Command.Empty>
                {results.map((c) => {
                  const Icon = isDay(c.zone, at) ? SunIcon : MoonIcon
                  return (
                    <Command.Item
                      key={c.id} value={c.id}
                      onSelect={() => { onPick(c); close(true) }}
                      className="raised type-ui flex h-56 max-w-full shrink-0 cursor-pointer items-center rounded-full pr-20 pl-18 whitespace-nowrap data-[selected=true]:bg-card-hover"
                    >
                      <Icon weight="fill" className="mr-15 size-20 shrink-0 text-mute" />
                      <span className="shrink-0">{c.name}</span>
                      <span className="truncate font-normal text-mute">&nbsp;· {c.country}</span>
                      <span className="ml-14 shrink-0 font-normal text-mute">{gmtLabel(c.zone, at)}</span>
                    </Command.Item>
                  )
                })}
              </Command.List>
            </motion.div>
          </AnimatePresence>
        </Command>
      ) : (
        <button
          ref={trigger} type="button" onClick={() => onOpenChange(true)}
          aria-label={`Remplacer ${city.name}, ${gmtLabel(city.zone, at)}`}
          className="type-ui flex h-full items-center gap-14 rounded-full pr-24 pl-18 whitespace-nowrap"
        >
          <SearchBoltIcon className="size-21 text-mute" />
          {city.name} · {gmtLabel(city.zone, at)}
        </button>
      )}
    </motion.div>
  )
}
