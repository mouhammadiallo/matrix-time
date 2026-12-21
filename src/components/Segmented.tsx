import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { motion } from 'motion/react'
import { useId } from 'react'

type Props<T extends string> = {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

export function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  const id = useId()
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as T)}
      className="flex h-54 w-fit shrink-0 items-stretch rounded-full bg-track p-5"
    >
      {options.map((o) => (
        <Toggle
          key={o.value}
          value={o.value}
          className="type-ui relative rounded-full px-18 before:absolute before:inset-x-0 before:-inset-y-5 whitespace-nowrap text-mute transition-colors hover:text-ink data-pressed:text-ink"
        >
          {o.value === value && (
            <motion.span
              layoutId={id}
              className="raised absolute inset-0 rounded-full"
              transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}
            />
          )}
          <span className="relative">{o.label}</span>
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
