import type { City } from '../data/cities'
import { useNow } from '../hooks/useClock'
import { localDate, timeLabel } from '../lib/clock'

/** Chiffres tracés d'après la référence, dans son repère d'origine (centre du cadran : 605, 377). */
const NUMERALS = [
  'M504 156 L551 129 Q556 127 557 135 L570 275',
  'M623 145 C628 127 648 122 671 122 C700 121 717 137 717 158 C717 178 704 192 690 207 L636 265 L732 261',
  'M757 338 C764 326 778 323 794 324 C826 326 848 340 848 361 C848 384 826 393 796 393 C824 394 840 410 840 433 C838 458 818 470 790 469 C764 468 750 458 737 441',
  'M666 501 C655 488 635 483 616 483 C575 483 556 520 556 588',
  'M396 441 C408 447 418 450 432 450 C472 450 490 410 490 346',
]
/** Boucles du 6 et du 9 : ellipse pleine percée d'un trou de la couleur du fond. */
const LOOPS = [{ x: 609, y: 590, hole: 610 }, { x: 434, y: 344, hole: 430 }]

export function WatchView({ city }: { city: City }) {
  const at = useNow('second')
  const d = localDate(city.zone, at)
  const s = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds()
  const hand = (degrees: number) => ({ transform: `rotate(${degrees}deg)`, transition: 'transform 0.18s cubic-bezier(.3,1.6,.6,1)' })
  return (
    <svg
      role="img" aria-label={`${city.name}, ${timeLabel(city.zone, at)}`}
      viewBox="-400 -410 800 820"
      className="absolute top-1/2 left-1/2 h-[76%] w-[92%] -translate-x-1/2 -translate-y-1/2"
    >
      <g transform="scale(1.427) translate(-605 -377)" fill="none" stroke="var(--numeral)" strokeWidth="53" strokeLinecap="round" strokeLinejoin="round">
        {NUMERALS.map((path) => <path key={path} d={path} />)}
        {LOOPS.map(({ x, y, hole }) => (
          <g key={x} stroke="none">
            <ellipse cx={x} cy={y} rx="82" ry="66" fill="var(--numeral)" />
            <ellipse cx={hole} cy={y - 1} rx="27" ry="25.5" fill="var(--bg)" />
          </g>
        ))}
      </g>
      <g strokeLinecap="round" stroke="var(--ink)">
        <line y1="35" y2="-201" strokeWidth="37" style={hand(s / 120)} />
        <line y1="52" y2="-303" strokeWidth="19" style={hand(s / 10)} />
        <line y1="190" y2="-362" strokeWidth="2.8" stroke="var(--color-alarm)" style={hand(s * 6)} />
      </g>
      <circle r="11.5" fill="var(--color-alarm)" />
    </svg>
  )
}
