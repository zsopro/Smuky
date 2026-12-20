# Architektúra – saját algoritmusú karaktergenerátor

## Alapelv
A Smuky karaktergeneráló motorja nem használ AI/ML-alapú arcfelismerést vagy külső arcfeldolgozó szolgáltatást. Helyi képfeldolgozásból, felhasználó által ellenőrizhető arcpontokból és parametrikus geometriából építkezik.

## Rétegek
- **Capture & Guidance:** kameraengedély, előlapi/hátlapi kamera váltás, öt irányított felvétel és helyi képrögzítés.
- **Capture Session:** a felvételi lépések állapotgépe; narancssárga/zöld állapotot ad.
- **Landmark Editor:** 16 kézzel mozgatható pont a frontális képen.
- **Image Quality:** helyi fényerő-, kontraszt- és élességmérés; nem azonosít személyt.\n- **Classical Face Cues:** YCbCr bőrszín-szegmentálás, összefüggő arcterület és kontrasztos szem-/szájkörnyéki javaslatok. Nem ML, nem biometrikus felismerés és nem pontos landmark-detektor.
- **Face Geometry Engine:** arányok származtatása, négy kontrollált változat és 3D fejgeometria.
- **Body / Appearance:** első egyszerű test és cserélhető anyagok.
- **Rendering Adapter:** Three.js-alapú megjelenítés.
- **Persistence / Game Adapter:** későbbi helyi mentés és a játéktól független karakter API.

## Egységes kamerakivágás\nA kamera előnézete `object-fit: cover` módban jelenik meg. A `getCoverCrop` ugyanazt a forrásképkivágást számolja ki az előnézeti doboz méretéből, amelyet a rögzített fotó és az élő képelemzés is használ. A szelfi tükrözése a kivágás után, mindkét útvonalon azonosan történik. Így a vezető ovális, a vizsgált képkocka és a landmark-szerkesztő fotója azonos képtartalomra és koordinátarendszerre épül.\n\n## Adatfolyam
1. A felhasználó explicit gombnyomással kameraengedélyt kér.
2. Szelfi módban elindul a kamera; váltható a másik elérhető kamera.
3. A felület öt nézetet kér: front, bal, jobb, enyhén fel és le.
4. A kamera képkockáin helyi klasszikus algoritmus arcterületet és durva kontrasztos részleteket keres; a visszajelzés csak tájékoztató javaslat.\n5. A felhasználó minden nézetet kézzel rögzít és megerősít.
6. A frontfotón 16 landmarkot kézzel pontosít.
7. A geometriai motor négy eltérő paraméterezésű arcot épít.
8. A felhasználó kiválaszt egy jelöltet.

## Státuszjelentés jelentése
A narancssárga azt jelenti, hogy az adott nézet még nincs rögzítve. A zöld azt jelenti, hogy a felhasználó az adott nézetet elkészítette és megerősítette. Ez nem automatikus arcrész-észlelés. A kamera irányára vonatkozó instrukciót a felvételi lépés adja; a fejpozíció automatikus becslése még nincs kész.

## Korlátok
Egyetlen 2D fotóból a rejtett oldalak és valódi mélységek nem mérhetők közvetlenül. A többnézetes képek jelenleg külön felvételek, még nem olvadnak össze térbeli rekonstrukcióvá. A klasszikus szegmentálás a bőrtónusra, fényre és háttérre érzékeny, ezért nem garantál arcészlelést. A szem-/szájkörnyéki sötét régiók csak kontrasztos részlet-jelöltek, nem szem- vagy szájazonosítás. A 16 landmark kezdőpozíciója sablon; generálás előtt kézi igazítás szükséges. Az automatikus arcpont-észlelés saját klasszikus képfeldolgozó algoritmust igényel.

## Architektúra-szabályok
- A geometriai Core nem importálhat UI- vagy renderer-kódot.
- A képfeldolgozás böngészőben, helyben történik.
- A fotó nem kerülhet hálózati kérésbe, naplóba vagy analitikába.
- A bizonytalan mérésekhez kézi ellenőrzés szükséges.
- Minden geometriai jelölt reprodukálható bemeneti paraméterek mellett.
- Minden új modulhoz unit és integrációs teszt tartozik.

## Capture Guidance – C02 továbbfejlesztés
A `face-landmarks.js` a bőrszín-szegmentált arcterületből a szem-, szemöldök-, orr- és szájkörnyéki kontrasztos régiók arányát és normalizált súlypontját is visszaadja. A `capture-guidance.js` ezt nézetenkénti, konzervatív visszajelzéssé alakítja: frontális nézetnél középre igazítást, méretet, két szemkörnyéket és szájkörnyéket ellenőriz; bal/jobb nézetnél a szemkörnyéki aszimmetriát csak tájékoztató jelként használja. A fel/le billentést ez a 2D heurisztika nem hagyja automatikusan jóvá, mert nem tudja megbízhatóan elválasztani a kamera dőlésétől és mimikától.

## Game World – W01
A Zöldsziget különálló világadapterként indul. A Three.js csak a world.html megjelenítési rétegében szerepel; a terrainHeight, clampWorldPosition és findLandingHeight tiszta JavaScript segédek a src/world/world-physics.js modulban vannak. A karakterlabor nem függ a világtól, a későbbi integráció iránya a karakter Core által exportált paraméterezett karaktermodell betöltése a világba.

## Többnézetes geometriai illesztés – első változat
- A frontális 16 landmark adja az arc szélességi és függőleges arányait.
- A bal és jobb oldalnézeti fotó a felhasználó számára látható referencia; a profil mélységi pontjait az első változatban négy kézzel állítható arány közelíti (orr, homlok, áll, orca).
- `multi-view-face.js` normalizált profiladatból képez mélységi paramétereket, és egyértelműen jelzi, ha a mélység csak alapbecslés.
- A profilból származó értékek korlátozott tartományban módosítják a fej mélységét és az orr előreállását a meshben.
- A jelenlegi felület egy közös, szimmetrikus profilbecslést használ; nem állítja, hogy a két oldalnézet anatómiai landmarkjait automatikusan külön felismerte.

## Kétoldali, képen szerkeszthető profil-landmarkok
- A rögzített bal és jobb oldalnézeti képen külön 6-6 húzható pont jelöli a homlokot, orrhegyet, orcát, szájat, állat és fület.
- A pontok képen belüli normalizált koordinátaként tárolódnak, így a felület méretétől függetlenül ugyanazt a mérési modellt adják.
- Mindkét oldal külön validálódik, majd a `fuseMultiViewFace` külön méri és átlagolja a két profil mélységi jellemzőit.
- Ez kézi landmark-korrekció; automatikus oldalnézeti anatómiafelismerést továbbra sem állítunk.

## Képkivágás és landmark-koordináták
- A kamera `object-fit: cover` képkivágását a `getCoverCrop` számítja ki a tényleges videóelem megjelenített mérete alapján; az élő elemzés és a mentett fotó ugyanazt a forrás-kivágást használja.
- Az előlapi és oldalprofil landmarkjai a ténylegesen megjelenített `<img>` elem határoló téglalapjához viszonyított normalizált koordináták. A kártya/wrapper mérete nem koordináta-referencia.
- A profilfotó nem kap rögzített maximális magasságot, mert a `contain`/magasságkorlát belső letterbox területet okozhatna a jelölések alatt.

## Kamera előnézet és rögzített képkocka – egységes forrás
- A kamera előnézet `object-fit: contain` módot használ; nem vágja le a videó széleit.
- A mentett fotó a videó teljes natív képkockájából készül, azonos képaránnyal. A szelfi tükrözése a rögzített képen is megtörténik.
- Az élő képelemzés és a mentés ugyanazt a `drawVisibleVideoFrame` útvonalat használja. A kisebb elemző képkocka csak aránytartó átméretezés, nem eltérő kivágás.
- A `src/capture/frame-dimensions.js` közös, tesztelt méretezést biztosít. A landmark szerkesztő a mentett fotó természetes képarányát jeleníti meg.
