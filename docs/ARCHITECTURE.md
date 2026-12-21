# Architektúra – saját algoritmusú karaktergenerátor

## Alapelv
A Smuky karaktergeneráló motorja a geometriai rekonstrukcióhoz helyi, felhasználó által ellenőrizhető arcpontokat és parametrikus geometriát használ. A kamerás fejpozíció-követéshez opcionálisan böngészőben futó MediaPipe ML-modult használ; képet nem küld külső feldolgozó szolgáltatásnak.

## Rétegek
- **Capture & Guidance:** kameraengedély, kamera-váltás, öt irányított felvétel, MediaPipe 478 pontos 3D arckövetés és helyi képrögzítés.
- **Capture Session:** a felvételi lépések állapotgépe; narancssárga/zöld állapotot ad.
- **Landmark Editor:** 16 kézzel mozgatható pont a frontális képen.
- **Image Quality:** helyi fényerő-, kontraszt- és élességmérés; nem azonosít személyt.\n- **Classical Face Cues:** YCbCr bőrszín-szegmentálás és kontrasztos régiók óvatos javaslatai.
- **Face Motion Tracker:** MediaPipe 3D arcpontokból és arctranszformációs mátrixból semleges referenciához viszonyított yaw/pitch/roll becslés.
- **Face Geometry Engine:** arányok származtatása, négy kontrollált változat és 3D fejgeometria.
- **Body / Appearance:** első egyszerű test és cserélhető anyagok.
- **Rendering Adapter:** Three.js-alapú megjelenítés.
- **Persistence / Game Adapter:** későbbi helyi mentés és a játéktól független karakter API.

## Egységes kamerakivágás\nA kamera előnézete `object-fit: cover` módban jelenik meg. A `getCoverCrop` ugyanazt a forrásképkivágást számolja ki az előnézeti doboz méretéből, amelyet a rögzített fotó és az élő képelemzés is használ. A szelfi tükrözése a kivágás után, mindkét útvonalon azonosan történik. Így a vezető ovális, a vizsgált képkocka és a landmark-szerkesztő fotója azonos képtartalomra és koordinátarendszerre épül.\n\n## Adatfolyam
1. A felhasználó explicit gombnyomással kameraengedélyt kér.
2. Szelfi módban elindul a kamera; váltható a másik elérhető kamera.
3. A felület öt nézetet kér: front, bal, jobb, enyhén fel és le.
4. A böngészőben futó Face Landmarker 478 darab 3D arcpontot és arctranszformációs mátrixot becsül.\n5. A semleges frontális referencia után a rendszer yaw/pitch/roll szögeket mér, és megfelelő, négy képkockán át stabil póznál automatikusan rögzít. Ha a modell nem töltődik be, a kézi rögzítés marad elérhető.
6. A frontfotón 16 landmarkot kézzel pontosít.
7. A geometriai motor négy eltérő paraméterezésű arcot épít.
8. A felhasználó kiválaszt egy jelöltet.

## Státuszjelentés jelentése
A narancssárga azt jelenti, hogy az adott nézet még nincs rögzítve. A zöld azt jelenti, hogy a felhasználó az adott nézetet elkészítette és megerősítette. Ez nem automatikus arcrész-észlelés. A zöld státusz a rögzített nézetet jelzi. Az automatikus rögzítés a 3D fejpozíció-becslés cél-tartományaihoz és stabilitásához kötött; az előjelek és küszöbök valós mobilos kalibrációja még elfogadási tesztet igényel.

## Korlátok
Egyetlen 2D fotóból a rejtett oldalak és valódi mélységek nem mérhetők közvetlenül. A többnézetes képek jelenleg külön felvételek, még nem olvadnak össze térbeli rekonstrukcióvá. A klasszikus szegmentálás a bőrtónusra, fényre és háttérre érzékeny, ezért nem garantál arcészlelést. A szem-/szájkörnyéki sötét régiók csak kontrasztos részlet-jelöltek, nem szem- vagy szájazonosítás. A 16 landmark kezdőpozíciója sablon; generálás előtt kézi igazítás szükséges. A MediaPipe fejpozíció-becslés nem helyettesíti a felhasználó által ellenőrzött 16 karakter-geometriai landmarkot. A valós eszközökön a yaw/pitch tengelyek előjelét és küszöbeit kalibrálni kell.

## Architektúra-szabályok
- A geometriai Core nem importálhat UI- vagy renderer-kódot.
- A képfeldolgozás böngészőben, helyben történik.
- A fotó nem kerülhet hálózati kérésbe, naplóba vagy analitikába.
- A bizonytalan mérésekhez kézi ellenőrzés szükséges.
- Minden geometriai jelölt reprodukálható bemeneti paraméterek mellett.
- Minden új modulhoz unit és integrációs teszt tartozik.

## Capture Guidance – C02 továbbfejlesztés
A `face-landmarks.js` a bőrszín-szegmentált arcterületből a szem-, szemöldök-, orr- és szájkörnyéki kontrasztos régiók arányát és normalizált súlypontját is visszaadja. A `capture-guidance.js` ezt nézetenkénti, konzervatív visszajelzéssé alakítja: frontális nézetnél középre igazítást, méretet, két szemkörnyéket és szájkörnyéket ellenőriz; bal/jobb nézetnél a szemkörnyéki aszimmetriát csak tájékoztató jelként használja. A fel/le billentést ez a 2D heurisztika nem hagyja automatikusan jóvá, mert nem tudja megbízhatóan elválasztani a kamera dőlésétől és mimikától.

## Korábbi kamera-képkocka megoldás – felváltva
A pusztán közös forrásméretet használó `drawVisibleVideoFrame` megoldás nem bizonyult elegendőnek a mobilon jelentkező preview/fotó eltérés megszüntetésére. Ezt a C02.1-ben a közös, látható preview canvas váltotta fel. Az aktuális megoldást a fenti „Kamera-preview, elemzés és mentés – közös képkocka” fejezet írja le.
\n\n## Kamera-preview, elemzés és mentés – közös képkocka (C02.1)\n- A videóelem a kamera dekódolt forrása; nem közvetlenül ez látható a felületen.\n- A `captureCanvas` folyamatosan megjeleníti a videóból rajzolt, tükrözött képkockát. A preview és a fotó ugyanazt a canvas-pixeltartalmat használja.\n- Az élő elemzés ebből a látható canvasból készít aránytartó, kisebb másolatot; nem rajzol újra közvetlenül a videóból.\n- A fotó mentése a közös preview canvas aktuális képkockájából történik. Így nincs külön preview-vs-capture orientációs vagy képkivágási útvonal.\n- A `object-fit: contain` által létrehozott tényleges képtéglalapot a `getContainRect` számolja ki; a vezető ovális ehhez a téglalaphoz igazodik, nem a teljes kerethez.\n- A landmark editor a mentett canvas-képet jeleníti meg, így a pontok ugyanazon teljes képtartalomra kerülnek.\n- A mobiltelefonos vizuális ellenőrzés továbbra is szükséges; az automatizált teszt a geometriai elhelyezést ellenőrzi, nem a telefon kamerájának fizikai orientációját.\n
## Landmark-javaslatok – képi jelöltek tényleges felhasználása
A `landmark-suggestions.js` az észlelt arcterülethez viszonyítva felhasználja a sötét kontrasztos szem- és szájkörnyéki jelölteket. A szemek kétoldali becslése szimmetria-priorral egészül ki; a szemöldök, orr és száj képi jelöltjei csak korlátozott súllyal módosítják a sablonarányokat. A haj, szakáll, szemüveg és árnyék téves hatását a megengedett arcterületi zónák és a visszafogott keverési súly csökkenti. Ez továbbra is kézi ellenőrzést igénylő becslés, nem anatómiai felismerés.


## Face Motion Tracker – C02.3
A `mediapipe-face-landmarker.js` böngészőben tölti be a MediaPipe Tasks Vision SDK-t és a Face Landmarker modellt. A kameraképkocka a böngészőből közvetlenül a modellhez kerül; a projekt saját szerverére nem továbbítjuk. A `face-motion-tracker.js` az első frontális képkockából semleges referencia-mátrixot vesz, majd a relatív transzformációból yaw/pitch/roll értékeket képez. A `head-pose-guidance.js` az öt capture lépéshez külön szögtartományt és négy egymást követő stabil képkockát követel. SDK/modell hiba esetén az automatikus capture letiltott, kézi rögzítés marad.


## Többnézetes geometriai fúzió és arc-lokális felület

A `capture-session.js` a kép Data URL mellett nézetenként megőrzi a MediaPipe arcpontokat és a hozzájuk tartozó 4×4 pózmátrixot. A `multi-view-face-fusion.js` a pózmátrix forgatási komponensének inverzével a nézeteket arc-lokális koordinátarendszerbe igazítja, a szemközeli/arc-kontúr pontokkal normalizálja a méretet, majd confidence-súlyozott pontfúziót végez. Hiányos vagy hibás transzformációjú nézetet nem használ fel.

A fúzió eredménye nem helyettesíti a 16 szerkeszthető, felhasználó által ellenőrizhető landmarkot. Külön, sűrű felületi mélységreferenciaként kerül a `face-mesh.js` geometriai motorjába, amely a simított fejfelület lokális mélységét finoman módosítja. A 3D felület a mért arányokból állítja elő a homlok, halánték, szemüreg, arccsont, orr, szájkörnyék és áll térfogatát. A fotó továbbra sem kerül textúraként a modellre.

A fúzió matematikai és regressziós tesztjei szintetikus landmark-adatokon futnak. A valódi telefonos képkockák koordináta-konvencióját, a mélység amplitúdóját és a végső hasonlóságot eszközönként vizuálisan is kalibrálni kell; a sikeres unit teszt önmagában nem jelent antropometriai vagy vizuális elfogadást.
