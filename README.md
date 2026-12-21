# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Vezetett szelfifotózás, ötnézetes felvétel, kézi landmark-editor, négy 3D jelölt | Első integrált demo |
| `src/capture/capture-session.js` | Ötnézetes felvételi állapotgép és zöld/narancs státusz | Első változat |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Paraméterezett fejfelület és különálló arcvonások | Első változat |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |
| `src/image/face-landmarks.js` | Klasszikus YCbCr bőrszín-szegmentálás, összefüggő arcterület és kontrasztos szem-/szájkörnyéki jelzések | Heurisztikus javaslat |
| `tests/capture-session.test.js` | Felvételi állapotgép tesztjei | Új |
| `tests/face-engine.test.js` | Arc Core és mesh unit tesztek | Bővített |
| `tests/capture-quality.test.js` | Fotóminőség-mérés unit tesztjei | Első változat |
| `package.json` | Node tesztparancsok és ES module beállítás | Alap |
| `.github/workflows/tests.yml` | Automatikus Node tesztfuttatás push/PR eseményre | Bekötve |

## Modulkapcsolatok
- A kamera és a felület az `index.html`-ben van; a kamera csak gombnyomás után indul, és a lap elhagyásakor leáll.
- `capture-session.js` kezeli az öt nézet rögzítését. A zöld státusz a rögzített és megerősített nézetet jelzi, nem automatikus CV-észlelést.
- A 16 landmarkot a felhasználó kézzel pontosíthatja a frontális fotón.
- `face-landmarks.js` a kamera alacsony felbontású képkockáján helyben fut; javaslatot ad, nem igazol anatómiai landmarkot.
- `face-parameters.js` nem függ a Three.js-től vagy a felülettől.
- `face-variants.js` négy paraméterjelöltet állít elő.
- `face-mesh.js` Three.js injektálásával építi a simított 3D arcot.
- A kamera képei data URL-ként csak a böngésző memóriájában maradnak; nincs képfeltöltési API.

## Bővítési szabály
Minden új forrásfájlt fel kell venni ebbe a táblázatba, és dokumentálni kell a bemenetét, kimenetét, függőségeit és tesztjeit.

| `src/capture/capture-guidance.js` | Nézetenkénti középre igazítási, méret- és arcrész-jelzés | Első konzervatív változat |
| `tests/capture-guidance.test.js` | Front/oldal/fel-le útmutatási állapotok tesztjei | Új |
| `src/capture/frame-dimensions.js` | A teljes kameraképkocka képaránytartó méretezése kivágás nélkül | Kamera-előnézet és mentés |
| `tests/frame-dimensions.test.js` | Teljes képkocka képarányának regressziós tesztjei | Új |
| `world.html` | Zöldsziget 3D világdemó | Első játszható prototípus |
| `src/world/world-physics.js` | Terepmagasság, szigethatár, platform-footprint és érkezés | Rendererfüggetlen |
| `tests/world-physics.test.js` | Terep és ütközés tesztek | Első változat |

## Multi-View Character Engine – A verzió
- Tesztoldal: [multiview-studio.html](./multiview-studio.html)
- Részletes architektúra: [docs/MULTIVIEW_CHARACTER_ENGINE.md](./docs/MULTIVIEW_CHARACTER_ENGINE.md)
- A `src/multiview/` modul két ortografikus sziluett metszetéből épít determinisztikus visual-hull hálót.
- Kötelező bemenet: front- és oldalnézet. Hátul- és háromnegyedes kép jelenleg minőségellenőrző referencia.
- A core Three.js- és AI-független; a Three.js adapter külön réteg.
- A tesztoldal helyben dolgozza fel a képeket, forgatható előnézetet és GLB exportot biztosít.
- Regressziós tesztek: `tests/multiview-engine.test.js`.

## Zöldsziget – karaktermozgás és víz
A Smuky füstteste a járás, futás és ugrás állapotához igazítja a pára mozgását, nyúlását és a karok lendülését. A folyó felszínén finoman pulzáló vízgyűrűk teszik élőbbé a látványt. A víz vizuális elem, úszás és sodrás külön fejlesztés.

## Zöldsziget irányítás és terepfizika
A bal alsó képernyőnegyedből indítható lebegő, áttetsző joystick, jobb oldali kamerahúzás, asztali WASD/nyilak és egérrel indítható analóg vezérlés. A világ tárgyainak ütközése, fokozatos szigetszéli leesés, süllyesztett tómeder és kifelé néző arcgeometria regressziós tesztekkel védett.
