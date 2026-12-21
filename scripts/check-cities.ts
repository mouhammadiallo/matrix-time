// Vérifie la liste : identifiants uniques, noms affichables, et décalages comparés à l'API time.now.
import { boardName, CITIES, cityById, DEFAULT_CITY_IDS, searchCities } from '../src/data/cities.ts'
import { offsetMinutes } from '../src/lib/clock.ts'
import { GLYPHS } from '../src/lib/glyphs.ts'

const errors: string[] = []
const notes: string[] = []
if (new Set(CITIES.map((c) => c.id)).size !== CITIES.length) errors.push('identifiants en double')
for (const id of DEFAULT_CITY_IDS) if (!cityById(id)) errors.push(`ville par défaut absente : ${id}`)
for (const c of CITIES) {
  const name = boardName(c)
  if (name.length > 13) errors.push(`${c.name} : ${name.length} caractères`)
  if ([...name].some((ch) => !GLYPHS[ch])) errors.push(`${c.name} : caractère absent de la police`)
}
for (const [q, id] of [['beijing', 'pekin'], ['pek', 'pekin'], ['new', 'new-york'], ['senegal', 'dakar'], ['zig', 'ziguinchor']])
  if (!searchCities(q).some((c) => c.id === id)) errors.push(`recherche « ${q} » sans ${id}`)

const zones = [...new Set(CITIES.map((c) => c.zone))]
let checked = 0
const queue = [...zones]
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let z = queue.pop(); z; z = queue.pop()) {
    try {
      const r = await fetch(`https://time.now/developer/api/timezone/${z}`, { signal: AbortSignal.timeout(8000) })
      if (!r.ok) { errors.push(`${z} : HTTP ${r.status}`); continue }
      const b = await r.json()
      const [, s, h, m] = /^([+-])(\d\d):(\d\d)$/.exec(b.utc_offset)!
      const api = (s === '-' ? -1 : 1) * (Number(h) * 60 + Number(m))
      if (api !== offsetMinutes(z)) notes.push(`${z} : base locale périmée (${offsetMinutes(z)} min), l'application suivra l'API (${api} min)`)
      checked++
    } catch (e) { errors.push(`${z} : ${e}`) }
  }
}))
console.log(`${CITIES.length} villes, ${checked}/${zones.length} fuseaux comparés à l'API`)
notes.forEach((n) => console.log(n))
console.log(errors.length ? errors.join('\n') : 'Aucune anomalie')
process.exitCode = errors.length ? 1 : 0
