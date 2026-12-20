# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Vezetett szelfifotózás, ötnézetes felvétel, kézi landmark-editor, négy 3D jelölt | Első integrált demo |
| `src/capture/capture-session.js` | Ötnézetes felvételi állapotgép és zöld/narancs státusz | Első változat |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Paraméterezett fejfelület és különálló arcvonások | Első változat |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |\n| `src/image/face-landmarks.js` | Klasszikus YCbCr bőrszín-szegmentálás, összefüggő arcterület és kontrasztos szem-/szájkörnyéki jelzések | Heurisztikus javaslat, nem biometrikus landmark |
| `tests/capture-session.test.js` | Felvételi állapotgép tesztjei | Új |
| `tests/face-engine.test.js` | Arc Core és mesh unit tesztek | Bővített |
| `tests/capture-quality.test.js` | Fotóminőség-mérés unit tesztjei | Első változat |
| `package.json` | Node tesztparancsok és ES module beállítás | Alap |
| `.github/workflows/tests.yml` | Automatikus Node tesztfuttatás push/PR eseményre | Bekötve |

## Modulkapcsolatok
- A kamera és a felület az `index.html`-ben van; a kamera csak gombnyomás után indul, és a lap elhagyásakor leáll.
- `capture-session.js` kezeli az öt nézet rögzítését. A zöld státusz a rögzített és megerősített nézetet jelzi, nem automatikus CV-észlelést.
- A 16 landmarkot a felhasználó kézzel pontosíthatja a frontális fotón.
- `face-landmarks.js` a kamera alacsony felbontású képkockáján helyben fut; javaslatot ad, nem igazol anatómiai landmarkot.\n- `face-parameters.js` nem függ a Three.js-től vagy a felülettől.
- `face-variants.js` négy paraméterjelöltet állít elő.
- `face-mesh.js` Three.js injektálásával építi a simított 3D arcot.
- A kamera képei data URL-ként csak a böngésző memóriájában maradnak; nincs képfeltöltési API.

## Bővítési szabály
Minden új forrásfájlt fel kell venni ebbe a táblázatba, és dokumentálni kell a bemenetét, kimenetét, függőségeit és tesztjeit.

| `src/capture/capture-guidance.js` | Nézetenkénti középre igazítási, méret- és arcrész-jelzés | Első konzervatív változat |
| `tests/capture-guidance.test.js` | Front/oldal/fel-le útmutatási állapotok tesztjei | Új |

| world.html | Zöldsziget önálló 3D világdemo, mozgás, kamera, ugrás és gyűjthetők | Első prototípus |
| src/world/world-physics.js | Terepmagasság, pályahatár és platformra érkezés | Rendererfüggetlen, unit tesztelt |
| tests/world-physics.test.js | Világmozgás és platformfizika tesztek | Új |
| docs/GREEN_ISLE_WORLD.md | Világkoncepció, területek, vezérlés és elfogadási kritériumok | Első változat |

| `src/character/smoke-body.js` | Újrahasznosítható lebegő füstlény-test és füstfarok animáció | Első prototípus |
| `src/character/face-symmetry.js` | Enyhe kétoldali landmark-szimmetria és hiányzó pont tükrözése | Első változat |
| `tests/smoke-body.test.js` | Füstlény-test felépítésének és animációjának tesztjei | Új |
| `tests/face-symmetry.test.js` | Szimmetria-korrekció és tükrözés tesztjei | Új |

| `src/image/landmark-suggestions.js` | Arcterület-javaslatból 16 szerkeszthető landmark kiinduló becslése | Heurisztikus, kézi ellenőrzést igényel |
| `tests/landmark-suggestions.test.js` | Landmark-javaslatok elhelyezésének és cue-illesztésének tesztjei | Új |

| `src/capture/auto-capture.js` | Több egymást követő stabil képkocka után egyszeri automatikus rögzítési kapu | Új |
| `tests/auto-capture.test.js` | Stabil képkocka-küszöb, reset és egyszeri aktiválás tesztjei | Új |

| `src/character/multi-view-face.js` | Frontális landmarkok és oldalprofilból származó mélységi arányok fúziója | Első, kézzel korrigálható változat |
| `tests/multi-view-face.test.js` | Profilvalidáció, tükrözött nézetek, mélységi fúzió és alapbecslés tesztjei | Új |

| `index.html` – oldalprofil szerkesztő | Bal/jobb profilfotókon 6-6 mozgatható mérési pont, validáció és geometriai generálás | C03 első változat |

| `src/capture/image-coordinates.js` | Mutatópozíció normalizálása a ténylegesen kirajzolt kép téglalapjához | Kamera/landmark geometria |
| `tests/image-coordinates.test.js` | Kép-koordináta leképezés, levágás és hibás méret regressziótesztjei | Kamera/landmark geometria |

| `src/capture/frame-dimensions.js` | A teljes kameraképkocka képaránytartó méretezése kivágás nélkül | Kamera-előnézet és mentés |
| `tests/frame-dimensions.test.js` | Teljes képkocka képarányának és méretezésének regressziós tesztjei | Kamera-előnézet és mentés |


## Zöldsziget világmodul – frissítés
| Útvonal | Felelősség | Állapot |
|---|---|---|
| `world.html` | Domborzatos sziget, erdő, tó, falu, barlang, platformok, fénygömbök, mobil HUD és Smuky karakter | Kibővített prototípus |
| `src/world/world-physics.js` | Változatos terepmagasság, szigethatár, alakhelyes platform-footprint és érkezés | Rendererfüggetlen |
| `tests/world-physics.test.js` | Kör-, doboz- és farönk-footprint, terep, határ és érkezés tesztjei | Bővített |
| `docs/GREEN_ISLE_WORLD.md` | Világterületek, karakterintegráció, geometriai/textúra szabályok és elfogadási kritériumok | Frissítve |

### Geometriai függőségek
- A `world.html` a `world-physics.js` függvényeit használja a terep és platformok ütközéséhez.
- A platform collider shape/size mezői a renderelt geometria méreteiből származnak.
- A `world.html` a `createSmokeBody` és `createFaceModel` karakter Core modulokat használja.
- A textúrák procedurálisan, böngészőben készülnek; a hálók UV-koordinátáira kerülnek, így a dobozok és hengerek oldalfelületei is textúrázottak.
