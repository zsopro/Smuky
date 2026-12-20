# Architektúra – tervezett felépítés

## Rétegek
- **Character Core:** technológiafüggetlen karakteradatok, validáció, verziózás.
- **Image Input:** képbetöltés, méret- és formátumellenőrzés, előfeldolgozás.
- **Face Identity:** későbbi arcjellemző-megőrzés és AI/rekonstrukció adapter.
- **Character Builder:** fej, test, ruha és anyagok összeállítása.
- **Rendering Adapter:** Three.js-alapú böngészős megjelenítés.
- **Animation:** animációs állapotok és mozgásvezérlés.
- **Persistence:** helyi mentés, verziózás, export/import.
- **Export Adapter:** későbbi glTF/GLB export.
- **Demo App:** bemutató felület; nem tartalmazhat játék-specifikus üzleti logikát.

## Adatfolyam
1. Kép kiválasztása.
2. Helyi ellenőrzés és előkészítés.
3. Későbbi Face Identity adapter: karakterazonosságot őrző rekonstrukció.
4. Karakterépítés egységes testtel és variálható ruhával.
5. 3D megjelenítés.
6. Helyi mentés vagy export.

## Architektúra-szabályok
- A Core nem importálhat UI- vagy renderer-kódot.
- A Demo App csak publikus modulinterfészeket használhat.
- Külső AI-szolgáltató kizárólag adapteren keresztül kapcsolódhat be.
- Személyes fotó nem kerülhet naplóba vagy analitikai eseménybe.
- Adapterhiba kezelhető, érthető állapotot adjon.

## Javasolt technológiai irány
TypeScript + Vite + Three.js; későbbi mobilcsomagolásra Capacitor vizsgálható. Ez javaslat, nem végleges döntés.