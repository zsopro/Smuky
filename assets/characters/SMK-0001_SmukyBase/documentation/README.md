# SMK-0001 – Smuky Base (1.0.0, stílus: Füstfény / STY-0001)

## Használat
- `SMK-0001_nezo.html` (a zip gyökerében): 3D néző animáció- és LOD-gombokkal. Internet kell hozzá (Three.js CDN).
- Játékban: `GLTFLoader`, majd csak egy `_LODn` csoport legyen látható; a füstre `applySmokeMaterial()`.
- Arcparaméterek és mimikák: morph targetek (-1…1) a Head, Eyes, Eyebrows, Nose, Mouth mesheken, LOD0–LOD1 szinten.
- Koordináták: +Y fel, +Z előre, origó a talajponton.
- Újragenerálás: `gen.py` és `render.py` (numpy, scikit-image, Pillow); az útvonalakat a fájlok elején kell átírni.
- Tesztek: `npm install && npm test`.

## Részletesség
| LOD | Háromszög | Draw call |
|---|---|---|
| LOD0 | 69974 | 17 |
| LOD1 | 30141 | 17 |
| LOD2 | 14373 | 17 |

## Ismert korlátok
- A minőség nem egyezik a látványterv renderével: egyszerűbb haj, ruhaminta, bőr és fény.
- A háromszög- és draw call-számok magasabbak a tervezettnél (40k/15k/4k, 14/7/2).
- LOD2 nem tartalmaz morph targetet.
- A füstshader és a néző valódi böngészőben, telefonon nincs kipróbálva.
- Az előnézetek saját szoftveres rendererrel készültek a GLB alap pózából; a Three.js megjelenés kissé eltérhet. Az animációk vizuálisan nincsenek ellenőrizve.
- Csere-frizura, -ruha stb. egyelőre nincs; a komponensek külön node-ok, így cserélhetők.
