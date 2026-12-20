# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Korai fotótextúrás demo | Régi prototípus, leváltandó |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Paraméterezett 3D fejfelület | Alapgeometria, további arcvonások hiányoznak |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |
| `tests/face-engine.test.js` | Arc Core unit tesztek | Első változat |
| `tests/capture-quality.test.js` | Fotóminőség-mérés unit tesztjei | Első változat |
| `package.json` | Tesztparancsok és ES module beállítás | Alap |
| `docs/PROJECT_CHARTER.md` | Célok és alapelvek | Létrehozva |
| `docs/ARCHITECTURE.md` | Modulhatárok és adatfolyam | Frissítve |
| `docs/FILE_MAP.md` | Fájlok és felelősségi körök | Frissítve |
| `docs/DEPENDENCIES.md` | Függőségek és kapcsolatok | Következő felülvizsgálat szükséges |
| `docs/ROADMAP.md` | Fejlesztési szakaszok | Frissítve |
| `docs/TEST_STRATEGY.md` | Tesztelési elvek | Frissítve |
| `README.md` | Projekt áttekintése | Frissítve |
| `CHANGELOG.md` | Változások | Következő commitban frissítendő |

## Modulkapcsolatok
- `face-parameters.js` nem függ a Three.js-től vagy a felülettől.
- `face-variants.js` a validált arcparamétereket használja.
- `face-mesh.js` Three.js-t injektált paraméterként kap; így a Core nem importál renderert.
- `quality-analysis.js` csak ImageData-szerű pixeladatot kap, böngészőfüggetlen tesztelhető.
- A UI később kizárólag a modulok publikus függvényeit hívhatja.

## Bővítési szabály
Új fájl létrehozásakor ezt a táblázatot frissíteni kell. Minden forrásfájlnak legyen elsődleges modulgazdája. Közös segédfüggvény nem másolható több modulba dokumentálatlanul.
