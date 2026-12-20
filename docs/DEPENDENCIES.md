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
- A fejpozíció-követés opcionális MediaPipe Tasks Vision ML-függőséget használ CDN-ről; a feldolgozás a böngészőben történik. A karaktergeometria továbbra is a saját, ellenőrizhető landmark-adatmodellből készül.
- A fotófeldolgozás helyben történik; nincs feltöltési API.
- A mesh builder a Three.js-t paraméterként kapja, nem importálja.
- A fotó nem kerülhet textúraként a geometriai arcra.\n- A CV-javaslatok nem változtathatják meg automatikusan zöldre a felhasználó által még nem ellenőrzött capture állapotot.

## Minden új modulnál rögzítendő
Bemenet/kimenet, publikus interfész, közvetlen függőségek, függő modulok, adatvédelmi besorolás, tesztcsomag és regressziós hatókör.

- `src/capture/capture-guidance.js`: az arcterület- és kontrasztjelöltekből nézetenkénti útmutatást és óvatos megfelelőségi javaslatot készít; a front és oldalnézetet ellenőrzi, pitch-nézetet nem hagy jóvá automatikusan.


## Landmark-javaslat modul
A `src/image/landmark-suggestions.js` kizárólag a projekt saját `face-landmarks.js` moduljára támaszkodik. Nincs külső könyvtár, hálózati kérés vagy ML-modell.

- `landmark-suggestions.js` → `landmark-symmetry.js`: a szempozíciók kétoldali szimmetria-priorral egészülnek ki; egyetlen zajos szemcue nem mozdíthatja el önállóan a másik oldalt.


## Arc és Smuky-test renderelési kapcsolat
- `index.html` → `generateFaceVariants` → `createFaceModel` (mért geometriai arányokból) + `createSmokeBody` (jóváhagyott füstös teststílus).
- A `face-mesh.js` Three.js injektálást használ; a fotó képpontjai nem kerülnek anyagba vagy textúrába.
- A test anyagpalettája jelöltenként külön bőrszín/hajszín/ruhaszín/füstszín értékeket kap.

- `face-parameters.js` → `face-mesh.js`: az `eyeWidth`, `eyeTilt` és `browAsymmetry` paraméterek közvetlenül alakítják a szem- és szemöldökgeometriát.

- `face-parameters.js` → `face-mesh.js`: az `eyeWidth`, `eyeTilt`, `browAsymmetry`, `noseBridgeWidth`, `noseProjection`, `noseTipHeight` és `smileCurvature` paraméterek közvetlenül alakítják az arc geometriáját.

- `index.html` → `mediapipe-face-landmarker.js` → `face-motion-tracker.js` → `head-pose-guidance.js`: mind az öt irány 3D pózbecslésből, négy stabil képkocka után rögzíthető automatikusan.


## 3D fejpozíció-követés (C02.3)
- `index.html` → `mediapipe-face-landmarker.js`: böngészőben töltődő MediaPipe Tasks Vision és Face Landmarker modell.
- `face-motion-tracker.js`: a MediaPipe arctranszformációs mátrixából semleges referenciához viszonyított yaw/pitch/roll értékeket számít; a 478 pontból arc-befoglaló méretet is ellenőriz.
- `head-pose-guidance.js`: az öt felvételi irány cél-tartományai és négy egymást követő stabil képkockát igénylő kapu.
- A kameraképet a böngészőben dolgozza fel a MediaPipe; a projekt saját szerverére nem kerül kép vagy landmark-adat.
- Ha a külső SDK vagy modell nem tölthető be, a kamera kézi felvételi módban marad; a régi pixel-heurisztika nem indíthat automatikus felvételt.
