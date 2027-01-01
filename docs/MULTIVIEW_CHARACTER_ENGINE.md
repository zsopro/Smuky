# Multi-View Character Engine – A verzió

## Cél
Projektfüggetlen, AI nélküli, determinisztikus 3D karakter-alaprekonstrukció többnézetes referenciaképekből. A modul a Smuky repóban él, de a src/multiview könyvtár önállóan átemelhető.

## Bemenetek
- Kötelező: front és side ImageData-szerű objektum (width, height, data).
- Opcionális: back és threeQuarter sziluettkorlátozó referenciák. A háromnegyedes nézet vetületi szöge és iránya paraméterezhető.
- threshold: háttérleválasztási színküszöb.
- resolution: voxelrács X irányú felbontása.
- depthScale: mélységi felbontás aránya.

## Algoritmus
1. A képek négy sarkából háttérszín-mintát vesz.
2. A képszélekből induló flood fill megkeresi a háttérhez kapcsolódó pixeleket; a hosszú, semleges színű vízszintes/függőleges segédvonalakat külön szűri, hogy a referencialap rácsa ne váljon lebegő 3D lemezekké.
3. A maradék képpontokból előállítja a karakter sziluettjét és levágja a felesleges margót.
4. A front sziluett X/Y, az oldal sziluett Z/Y irányban korlátozza a voxelrácsot.
5. Opcionálisan a hátulnézet vízszintesen tükrözött sziluettje is korlátozza a front vetületet.
6. A háromnegyedes kép a beállított azimutú ortografikus vetületen keresztül további korlátozást ad.
7. A maszkok metszete adja a konzervatív vizuális burkot.
8. A térfogat fizikai méreteit a referenciák képaránya határozza meg; a front-, hát- és oldalirányú felületek külön nézetből kapnak színmintát. A határfelületekből háromszögháló készül.
9. A Three.js adapter BufferGeometry objektummá alakítja az eredményt; a tesztoldal GLB formátumba exportálhatja.

## Nyilvános API
generateCharacter({front, side, back?, threeQuarter?, threshold?, resolution?, depthScale?})
Visszatérés: verzió, algoritmusazonosító, mesh-adatok (fizikai width/height/depth méretekkel és vetületi színekkel), minőségjelzések és sziluettmaszkok.
A core nem importál Three.js-t, DOM-ot, AI SDK-t vagy hálózati modult.

## Korlátok
- Ortografikus, közel azonos léptékű front- és oldalnézet szükséges.
- A háttérleválasztás egyszerű, sarokszín-alapú, flood-fill algoritmus; összetett vagy a karakterrel összeérő háttér esetén hibázhat.
- A hátulnézet a front vetületet szűkíti; a háromnegyedes nézet ortografikus, felhasználó által kalibrálható vetületként korlátozza a térfogatot.
- A visual hull nem tud konkáv, minden referenciában takart belső részleteket rekonstruálni.
- A felületi színvetítés irányfüggő: front a frontképből, hát a hátképből, oldalak az oldalnézetből kapnak színt. Ez még nem teljes UV-textúrázás, a sapka/felső felületek egyszerűsített vetítést használnak.
- A voxelrács enyhén facettált felületet eredményez. A felbontás növelése növeli a memória- és számítási igényt. A jelenlegi export GLB megjelenítésre készült; a nyers voxel-felületi háló még nem minősített 3D nyomtatási/manifold kimenet.

## Fájlok és felelősség
| Fájl | Felelősség |
|---|---|
| src/multiview/mask-extraction.js | Háttér flood-fill és sziluett |
| src/multiview/visual-hull.js | Front/oldal/hátul/háromnegyedes sziluett metszet és felületi háló |
| src/multiview/engine.js | Nyilvános, Three.js-független API |
| src/multiview/three-adapter.js | Three.js BufferGeometry/Mesh adapter |
| src/multiview/image-loader.js | Böngészőoldali helyi képdekódolás |
| src/multiview/studio.js | Tesztoldal vezérlése, preview és GLB export |
| multiview-studio.html | Önálló tesztoldal |
| tests/multiview-engine.test.js | Core regressziós tesztek |

## Átemelés más projektbe
Másold át a src/multiview/ mappát. A core belső importjai relatívak és böngésző natív ES modulok. A Three.js megjelenítéshez a célprojektnek Three.js-t kell biztosítania, majd a createThreeMesh(THREE, result.mesh) adapter használható. A tesztoldal CDN importmapet alkalmaz; más projektben a függőség helyi csomagra is cserélhető.

## Elfogadási kritériumok
- Hibás/hiányzó front vagy oldal bemenet egyértelmű hibával leáll.
- Az azonos képek és beállítások determinisztikusan azonos hálót adnak.
- Üres előtér nem generál üres modellt, hanem hibát jelez.
- A generált háló tartalmaz pozíciót, vertexszínt, indexeket és pozitív háromszögszámot.
- A felhasználó a tesztoldalon forgathatja, drótvázban nézheti és GLB-be exportálhatja a modellt.


## Photo landmark bridge and character profile output

The local photo pipeline is exposed from the character package as `analyzePhotoForCharacter(imageData, { seed })` and `createCandidateProfiles(baseProfile, confirmedLandmarks, { seed })`. The first function runs deterministic photo-quality and conservative landmark-suggestion checks, and returns four bounded candidates only as suggestions. The second requires user-confirmed editable landmarks and emits four serializable profile variants with measured face parameters. No candidate is silently accepted as ground truth. These profiles can be passed to `createCharacterBase` and persisted with the versioned profile repository.

## GLB validation

The character package now validates GLB container magic, version and byte length on both export and import. The import path accepts an injected GLTFLoader and validates the resulting scene geometry. GLB validation is distinct from 3D-print manifold validation; the visual-hull voxel shell is a display/export mesh and is not certified for manufacturing.


## Face-profile fusion and capture helpers

The capture package includes an image-rectangle coordinate mapper and a consecutive-frame auto-capture gate. The photo-character studio uses the image mapper so pointer edits are normalized against the displayed canvas, and exposes a conservative bilateral symmetry adjustment that remains user-confirmed. `src/character/multi-view-face.js` validates normalized left/right side-profile landmarks, derives bounded depth measurements, fuses them with front landmarks, and reports whether depth is estimated or measured. These APIs are unit-tested; side-profile fusion remains a separate API and is not silently treated as a completed UI workflow.
