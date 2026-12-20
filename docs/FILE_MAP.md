# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Korai fotótextúrás demo | Régi prototípus, leváltandó |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Fejfelület és különálló szem-, írisz-, pupilla-, szemöldök-, orr-, száj- és fülgeometriák | Első simított arcmodell |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |
| `tests/face-engine.test.js` | Arc Core és mesh unit tesztek | Bővített |
| `tests/capture-quality.test.js` | Fotóminőség-mérés unit tesztjei | Első változat |
| `package.json` | Tesztparancsok és ES module beállítás | Alap |
| `docs/PROJECT_CHARTER.md` | Célok és alapelvek | Létrehozva |
| `docs/ARCHITECTURE.md` | Modulhatárok és adatfolyam | Frissítve |
| `docs/FILE_MAP.md` | Fájlok és felelősségi körök | Frissítve |
| `docs/DEPENDENCIES.md` | Függőségek és kapcsolatok | Frissítve |
| `docs/ROADMAP.md` | Fejlesztési szakaszok | Frissítve |
| `docs/TEST_STRATEGY.md` | Tesztelési elvek | Frissítve |
| `README.md` | Projekt áttekintése | Frissítve |
| `CHANGELOG.md` | Változások | Frissítve |

## Modulkapcsolatok
- `face-parameters.js` nem függ a Three.js-től vagy a felülettől.
- `face-variants.js` a validált arcparamétereket használja.
- `face-mesh.js` Three.js-t injektált paraméterként kap; a `createFaceGeometry` fejfelületet, a `createFaceModel` pedig teljes, különálló arcvonásokat tartalmazó csoportot épít.
- A `createFaceModel` megjelenítési anyagokat opcionálisan kívülről fogadja, így a későbbi Appearance Engine saját színeket adhat át.
- `quality-analysis.js` csak ImageData-szerű pixeladatot kap, böngészőfüggetlenül tesztelhető.
- A UI később kizárólag a modulok publikus függvényeit hívhatja.

## Bővítési szabály
Új fájl létrehozásakor ezt a táblázatot frissíteni kell. Minden forrásfájlnak legyen elsődleges modulgazdája. Közös segédfüggvény nem másolható több modulba dokumentálatlanul.
