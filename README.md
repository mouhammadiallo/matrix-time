# Matrix Time

L'heure de cinq villes sur un afficheur d'aéroport à matrice de points.

```
npm install
npm run dev       # développement
npm run build     # site statique dans dist/
npm run check     # vérifie les villes et compare les fuseaux à l'API
```

## Heure

- Source : `time.now` (sans clé), secours `timeapi.io`, puis heure de l'appareil, signalée à l'écran.
- Synchronisation au chargement, toutes les 10 min, au retour sur l'onglet et au retour du réseau.
  Entre-temps, l'heure avance localement : pas de requête par seconde.
- Si la base de fuseaux de l'appareil est périmée, le décalage donné par l'API est prioritaire.

## Où modifier

- Villes : `src/data/cities.ts` (nom affiché de 13 caractères au plus, sinon ajouter `board`).
- Police 5×7 : `src/lib/glyphs.ts`. Rythme du brouillage : `src/components/DotCanvas.tsx`.
- Couleurs des thèmes : `src/index.css` et `src/hooks/useSettings.ts`.
- Carte : `node scripts/build-land.mjs` régénère `src/data/land.ts`.
