# SMK-0002 – Légjáró tanonc (1.0.0, stílus: Füstfény / STY-0001)

## Használat
- `SMK-0002_nezo.html`: 3D néző animáció-, LOD-, füst- és arcgombokkal. Internet kell hozzá.
- Telepítés és teszt a csomag mappájában: `npm ci && npm test`.
- Füstváltozatok: `model/variants/` (mist, spiral, vortex, flame, particles). A fő GLB-ben a spiral van; a többi cseréhez a fő SmokeBody-t el kell rejteni.
- Animációk: a 10 alap, továbbá glide, dash, float, cast.
- `documentation/gen.py` és `render.py`: generátor és előnézet (az útvonalak átírandók).

## Részletesség
| LOD | Háromszög | Draw call |
|---|---|---|
| LOD0 | 72650 | 22 |
| LOD1 | 33841 | 22 |
| LOD2 | 18001 | 22 |

## Ismert korlátok
- A látványterv renderminőségét nem éri el (haj, textilminták, fényhatások).
- A háromszög- és draw call-keret (40k/15k/4k, 14/7/2) túllépve.
- A gondolkodó archoz nincs állhoz emelt kéz; a talajon látható örvénygyűrű nem készült el.
- LOD2 és a füstváltozatok nem tartalmaznak további LOD-ot, illetve morph targetet.
- A néző és a shader böngészőben, telefonon nincs kipróbálva. Az előnézetek saját szoftveres rendererrel készültek.
