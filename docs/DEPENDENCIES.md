# Modulfüggőségek és kapcsolatok

## Adatfolyam
```text
Camera UI
  └── getUserMedia (browser)
       └── Local Classical Face Cues (YCbCr + connected components)\n       └── Capture Session
            ├── five guided poses
            └── local captured images
                 └── Landmark Editor (16 draggable points)
                      └── Face Parameters
                           └── Face Variants (4)
                                └── Face Mesh / Face Model
                                     └── Three.js preview
```

## Megvalósított modulok
- `src/capture/capture-session.js`: ötnézetes felvételi állapotgép.\n- `src/capture/cover-crop.js`: az `object-fit: cover` pontos forrásképkivágása; a preview, az élő képelemzés és a mentett fotó közös geometriát használ. A zöld állapot kézi rögzítést és megerősítést jelent.
- `src/character/face-parameters.js`: normalizált arcpontok validálása és geometriai arányok képzése.
- `src/character/face-variants.js`: négy determinisztikus, korlátozott geometriai jelölt.
- `src/character/face-mesh.js`: Three.js injektálásával fejfelület és stilizált 3D arcvonások építése.
- `src/image/quality-analysis.js`: képpontadatból helyi fényerő-, kontraszt- és élességmérés.\n- `src/image/face-landmarks.js`: klasszikus bőrszín-szegmentálás és kontrasztos arcrész-jelöltek, csak heurisztikus visszajelzés.
- `index.html`: a demo UI, kamera és renderelési adapter összekötése.

## Függőségi szabályok
- A karakter Core és a mérési algoritmusok nem függhetnek a felülettől.
- A kamera csak explicit felhasználói interakcióra indul.
- A kamerastreamet a folyamat végén és lapelhagyáskor le kell állítani.
- Nincs AI/ML arcfelismerő vagy külső arcfeldolgozó függőség.
- A fotófeldolgozás helyben történik; nincs feltöltési API.
- A mesh builder a Three.js-t paraméterként kapja, nem importálja.
- A fotó nem kerülhet textúraként a geometriai arcra.\n- A CV-javaslatok nem változtathatják meg automatikusan zöldre a felhasználó által még nem ellenőrzött capture állapotot.

## Minden új modulnál rögzítendő
Bemenet/kimenet, publikus interfész, közvetlen függőségek, függő modulok, adatvédelmi besorolás, tesztcsomag és regressziós hatókör.

- `src/capture/capture-guidance.js`: az arcterület- és kontrasztjelöltekből nézetenkénti útmutatást és óvatos megfelelőségi javaslatot készít; a front és oldalnézetet ellenőrzi, pitch-nézetet nem hagy jóvá automatikusan.

## World modul
- world.html: Three.js scene/rendering, harmadik személyű kamera, billentyűzet és érintővezérlés.
- src/world/world-physics.js: tiszta JavaScript terepmagasság-, pályahatár- és platformlanding-segédek; nem függ a Three.js-től.
- A világ a karaktergenerátortól külön fut; az ideiglenes játékosfigura később cserélhető a kiválasztott karaktermodellre.

- `src/character/smoke-body.js`: injektált Three.js segítségével kis felsőtestet, karokat/kezeket, áttetsző füstpuffokat és finoman animálható füstcsíkokat épít; a karaktergenerátor és a világ is felhasználhatja.
- `src/character/face-symmetry.js`: rendererfüggetlen, enyhe kétoldali arcpont-korrekció; csak a felhasználó által meghívva módosít, nem írja felül automatikusan a mért arcvonásokat.

- `src/image/landmark-suggestions.js`: a helyi `analyzeFaceRegion` eredményéből becsült landmarkokat ad; a felhasználó minden pontot kézzel korrigálhat, és nincs külső feldolgozás.

- `src/capture/auto-capture.js`: a capture-guidance döntését stabil képkockákon keresztül szűri; önálló, DOM-mentes állapotgép.

- `src/character/multi-view-face.js`: a front `face-parameters.js` modulra és normalizált, kézzel korrigált oldalprofil-adatra épül. Rendererfüggetlen; becslésként jelöli a hiányzó mélységi információt.
- `face-mesh.js` a fúziós modellből kapott `headDepth` és `noseProjection3D` értékeket alkalmazza; hiányuk esetén a korábbi front-only geometria változatlanul működik.

- Az oldalprofil-szerkesztő a `multi-view-face.js` `validateProfile` függvényét használja; a két fotó koordinátáit külön adja át a fúziós modulnak.
