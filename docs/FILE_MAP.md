# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Vezetett szelfifotózás, ötnézetes felvétel, kézi landmark-editor, négy 3D jelölt | Első integrált demo |
| `src/capture/capture-session.js` | Ötnézetes felvételi állapotgép és zöld/narancs státusz | Első változat |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Paraméterezett fejfelület és különálló arcvonások | Első változat |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |
| `src/image/face-landmarks.js` | Klasszikus YCbCr bőrszín-szegmentálás, összefüggő arcterület és kontrasztos szem-/szájkörnyéki jelzések | Heurisztikus javaslat, nem biometrikus landmark |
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
| `tests/frame-dimensions.test.js` | Teljes képkocka képarányának és méretezésének regressziós tesztjei | Kamera-előnézet és mentés |


| `world.html` | Zöldsziget 3D világdemó, karakter, terep, gyűjthetők, mobil HUD | Első játszható prototípus |
| `src/world/world-physics.js` | Terepmagasság, szigethatár, platform-footprint és érkezés | Rendererfüggetlen |
| `tests/world-physics.test.js` | Terep, határ, kör/doboz/farönk platform és érkezés tesztek | Első változat |
| `src/character/smoke-body.js` | Újrahasznosítható lebegő füstlény-test | A világdemó használja |
| `docs/GREEN_ISLE_WORLD.md` | Világterületek, fizikai és vizuális elfogadási kritériumok | Első változat |

| `src/capture/contain-rect.js` | A teljes kép pontos, középre igazított `object-fit: contain` megjelenítési téglalapja | Unit tesztelt |
| `tests/contain-rect.test.js` | Álló/fekvő preview és letterbox geometria regressziós tesztjei | Új |


## Arcpont-javaslatok
- `src/image/landmark-suggestions.js` – az észlelt arcterülethez viszonyított, szerkeszthető 16 pontos kezdőbecslés; a szemkörnyéki kontrasztcue-k korlátozott felhasználása.
- `tests/landmark-suggestions.test.js` – arcdobozhoz kötött pontok és arcterület nélküli bemenet regressziós tesztje.

| `world.html` | Zöldsziget: többemeletes bejárható házak, lépcsők, ablaknyílások, animált folyó, híd, sűrűbb erdő és automatikus élővilág | Élővilág és épületbejárás prototípus |
| `docs/GREEN_ISLE_WORLD.md` | A bejárható házak, folyó, híd, állatmozgás és elfogadási kritériumok dokumentációja | Frissítve |

| `world.html` | Domborzatra simuló homokos és kavicsos ösvények, földszintes búvóházak, kidőlt fatörzsek, futás közbeni homokpor és finomított mozgásanimáció | Természetes világ iteráció |

- `src/image/landmark-symmetry.js` – kétoldali arcvonás-jelöltek szimmetrikus kiegészítése az észlelt arcközép körül; nincs külső függőség.
- `tests/landmark-symmetry.test.js` – egyoldali jelzés tükrözése, kétoldali átlagolás, sablonos visszaesés és hibás bemenet tesztje.


| `src/character/smoke-body.js` | Újrahasznosítható füsttest sebesség-, futás- és ugrásfüggő animációja, kar- és pára-mozgás | Bővített, külön tesztelt API |
| `tests/smoke-body.test.js` | Füsttest mozgásállapot API és animáció regressziós tesztjei | Új |
| `world.html` | A karakter mozgásállapotának átadása és animált folyami vízgyűrűk | Zöldsziget mozgás/víz iteráció |

| `world.html` | Függőleges kameraorbit, analóg mobil joystick, épületduplikáció és ablakfelület javítása | Zöldsziget irányítás/geometria |


## Smuky karaktermegjelenés – 2026-12-20
- `src/character/face-mesh.js` – sűrűbb, simított fejfelület, a mért arányokhoz kötött állkapocs/arcforma, külön hajtömeg és frufru, szemgolyó/írisz/pupilla, szemöldök, orr, száj és fülek. A fotó nem textúra.
- `src/character/smoke-body.js` – a jóváhagyott lebegő Smuky-test: rövid felsőtest, karok és animálható füstfarok; hagyományos lábak nélkül.
- `index.html` – négy színpalettával jeleníti meg a geometriai jelölteket a füstös Smuky-testtel.

| `world.html` | Részlépéses, tengelyenkénti ütközésfeloldás és tóparti szikla-colliderek | Fizikai finomítás |

| `world.html` | Szarvasok és nyulak barangolás/menekülés/vízparti ivás viselkedésállapotai | Élővilág AI prototípus |

- `src/character/face-parameters.js` – a landmarkokból a szemek szélességét, szemvonalának dőlését és a szemöldökök kétoldali eltérését is kiszámítja.

| `world.html` | Szarvasok és nyulak barangolás/menekülés/vízparti ivás viselkedésállapotai | Élővilág AI prototípus |

- `src/character/face-parameters.js` – a landmarkokból a szemek szélességét, szemvonalának dőlését és a szemöldökök kétoldali eltérését, továbbá az orrnyereg szélességét, orrkiemelkedést, orrcsúcs-magasságot és mosolyívet számítja.
- `src/character/face-mesh.js` – külön geometriával építi az orrnyerget és orrcsúcsot; öt szegmensből álló görbített szájvonalat készít.

| `world.html` | Folyó/tó vízfelület-felismerés, úszó mozgás, fröccsenések és böngészőbarát csobbanáshang | Vízi interakció prototípus |


| `world.html` | Egyszeres karakter-hajgeometria, kisebb játékos, összehangolt fogadóház/tető, teljes karakteres gyűjthető-ütközés és optimalizált folyóanimáció | Hibajavítás és regressziós tesztekkel védett |


| `src/character/smuki-cast.js` | Az öt tesztelt Smuki karakter és egyedi füstprofilok | Zöldszigetben kiválasztható |
| `admin.html` | Fejlesztői világadmin: karakterválasztás, búvóhely-jelölők és vízdebug | Helyi fejlesztői beállítások |

| `admin.html` | Fejlesztői világadmin: tesztkarakter, jelölők, búvóhelyenkénti engedélyezés | localStorage-alapú fejlesztői vezérlés |

| `src/capture/auto-capture-gate.js` | Három egymást követő megfelelő képkocka után engedélyezi az automatikus fotórögzítést | Unit tesztelt; front/bal/jobb nézet |
| `tests/auto-capture-gate.test.js` | Stabil képkockák, megszakítás és nézetváltás regressziós tesztjei | Új |

| `src/capture/mediapipe-face-landmarker.js` | Böngészőben futó, lusta MediaPipe Face Landmarker betöltő; 3D landmarkok és transzformációs mátrix | Helyi kamerafeldolgozás |
| `src/capture/face-motion-tracker.js` | Semleges referencia és relatív yaw/pitch/roll becslés | Unit tesztelt; MediaPipe eredmény |
| `src/capture/head-pose-guidance.js` | Öt irány cél-tartományai és stabil képkockás rögzítési kapu | Unit tesztelt |
| `tests/face-motion-tracker.test.js` | Kalibráció, relatív yaw és hibás landmarkok tesztjei | Új |
| `tests/head-pose-guidance.test.js` | Öt irány, hibás póz és stabilitás tesztjei | Új |


| `src/capture/auto-capture.js` | Stabil képkockák alapján egyszer elsülő automatikus rögzítési kapu | Unit tesztelt, kamerafolyamhoz illeszthető |
| `src/capture/image-coordinates.js` | Mutatókoordináta leképezése a ténylegesen megjelenített kép téglalapjára | Fotóstúdióban használva |
| `src/character/face-symmetry.js` | Kétoldali arcpontok óvatos szimmetria-korrekciója, hiányzó pont tükrözött becslése | Fotóstúdióban használva |
| `src/character/multi-view-face.js` | Elölnézeti landmarkok és manuálisan ellenőrzött oldalprofilok mélységparaméter-fúziója | Unit tesztelt, profil-fúziós API |
| `tests/auto-capture.test.js`, `tests/image-coordinates.test.js`, `tests/face-symmetry.test.js`, `tests/multi-view-face.test.js` | Új capture és többnézetes arcelemző modulok regressziós tesztjei | Új |
