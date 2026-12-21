// Génère src/data/land.ts : trame de points des terres émergées (world-atlas, 110m).
import { readFileSync, writeFileSync } from 'node:fs'
import { geoContains } from 'd3-geo'
import { feature } from 'topojson-client'

const COLS = 120, LAT_TOP = 80, LAT_BOTTOM = -56
const step = 360 / COLS
const ROWS = Math.round((LAT_TOP - LAT_BOTTOM) / step)
const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)))
const land = feature(topo, topo.objects.land)
const rows = Array.from({ length: ROWS }, (_, r) =>
  Array.from({ length: COLS }, (_, c) =>
    geoContains(land, [-180 + (c + 0.5) * step, LAT_TOP - (r + 0.5) * step]) ? '#' : '.',
  ).join(''),
)
writeFileSync(new URL('../src/data/land.ts', import.meta.url),
  `// Fichier généré par scripts/build-land.mjs, ne pas modifier à la main.\nexport const LAND = {\n  cols: ${COLS},\n  rows: ${ROWS},\n  latTop: ${LAT_TOP},\n  step: ${step},\n  grid: [\n${rows.map((r) => `    '${r}',`).join('\n')}\n  ],\n}\n`)
console.log(rows.join('\n'))
