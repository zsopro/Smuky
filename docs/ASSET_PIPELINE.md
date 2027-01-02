# Smuky Asset Pipeline

## Cél

A Smuky 3D karakterei, környezeti elemei és pályái egységes, verziózott asset-csomagként készüljenek. A 3D geometria GLB-ben, a játékbeli paraméterek és hivatkozások JSON-ban tárolódnak.

## SMK-0001 fájlok

A kezdő karakter azonosítója állandó: `SMK-0001`.

- GLB: `assets/characters/SMK-0001_SmukyBase/model/SMK-0001.glb`
- JSON: `assets/characters/SMK-0001_SmukyBase/config/SMK-0001.json`
- Animációs konfiguráció: `assets/characters/SMK-0001_SmukyBase/animations/animation-config.json`
- Manifest: `assets/characters/SMK-0001_SmukyBase/manifest.json`
- Központi registry: `assets/asset-registry.json`

## Modell feltöltése

1. Nyisd meg a repositoryt GitHubon, és válaszd a `main` ágat.
2. Navigálj a `assets/characters/SMK-0001_SmukyBase/model/` mappába.
3. Töltsd fel a modellt pontosan `SMK-0001.glb` néven.
4. A kész konfigurációt a `config/SMK-0001.json` fájl helyére töltsd fel, felülírva az előkészítő mintát.
5. Ellenőrizd a modellt a GitHub Pages `asset-preview.html` oldalán.

A GLB bináris fájl; a GitHub connector szöveges fájlszerkesztője nem alkalmas a bináris feltöltésére. Használd a GitHub webes Upload files funkcióját vagy Codespaces/Git kliens feltöltését.

## Előnézet

A repository gyökérben lévő `asset-preview.html` Three.js GLTFLoaderrel:
- betölti a repositoryban lévő SMK-0001.glb fájlt;
- helyi GLB és JSON kiválasztását is támogatja;
- forgatható és nagyítható nézetet ad;
- megjeleníti a mesh-, háromszög-, anyag- és animációszámot;
- lehetővé teszi a GLB-ben található animációk lejátszását;
- ellenőrzi a JSON parse-olhatóságát és az asset ID mezőt.

## Koordináták és export

Alapértelmezett koordinátarendszer: Y-up, -Z forward, méter egység. A GLB exportnál ezt egységesen tartsd. Az animációk neveit egyeztesd az animation-config.json fájlban szereplő nevekkel.

## Későbbi asset típusok

- `SMK-xxxx`: karakter
- `ENV-xxxx`: környezeti elem
- `BLD-xxxx`: épület
- `OBJ-xxxx`: általános objektum
- `VFX-xxxx`: vizuális effekt
- `ANI-xxxx`: önálló animációs asset
- `LVL-xxxx`: pálya

Minden asset kapjon változatlan azonosítót, verziót, manifestet, függőségi hivatkozásokat és validációs állapotot.

## Állapot

A csomagstruktúra és az előnézeti eszköz előkészítve. A tényleges GLB modell még nincs a repositoryban; a modell- és animációteszt csak annak feltöltése után végezhető el.
