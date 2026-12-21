# Változásnapló

## 0.5.4 – Szimmetriával támogatott arcpont-kezdőbecslés
- A két szem kezdőpozíciója közös arcközéphez viszonyított páros becslést kap.
- Ha csak az egyik szemkörnyéki cue használható, a másik oldal tükrözéssel egészül ki.
- Két cue esetén a rendszer átlagolja a szemközép távolságát és a szemvonal magasságát.
- Új unit tesztek a tükrözésre, átlagolásra és biztonságos fallbackre.\n\n## 0.5.1 – Kamerakivágás és landmark-koordináták egységesítése\n- A mentett felvétel most pontosan ugyanazt a `cover` képkivágást használja, mint a kamera előnézete.\n- Az élő képelemzés ugyanezt a kivágást elemzi.\n- A szelfi tükrözése az élő elemzésben és a mentett képen azonos.\n- Új tesztek álló/fekvő/azonos képarányú forrásokra és hibás méretekre.\n\n\n## 0.5.0 – Helyi klasszikus arcterület-javaslat\n- Új, ML-mentes YCbCr bőrszín-szegmentálás és összefüggő arcterület-keresés.\n- Alacsony felbontású élő kameraképen középre igazítási visszajelzés.\n- Kontrasztos szem-/szájkörnyéki jelöltek heurisztikus jelzése.\n- Új tesztek hibás, üres és szintetikus portré bemenetekre.\n- A jelzések nem biometrikus landmarkok; a kézi korrekció és felhasználói megerősítés megmarad.\n

## 0.4.0 – Vezetett szelfifotózás és karakterjelöltek
- A régi fotótextúrás demo helyére vezetett kamerás karakterlabor került.
- Kameraengedély explicit gombnyomásra, szelfikamera, kamera-váltás és kamera-leállítás.
- Öt kézi felvételi pozíció és hozzájuk rendelt arcrészek.
- Narancssárga/zöld állapotjelzés; a zöld a felvétel megerősítését jelenti, nem automatikus arcfelismerést.
- Frontfotón 16 mozgatható landmark, majd négy simított geometriai 3D arcjelölt.
- Jelöltválasztás és forgatható előnézetek.
- Új capture-session modul és állapotgép-tesztek.
- A korábbi CI hibát okozó arcvonás-darabszám teszt elvárt értéke javítva.
- Frissült a roadmap, fájltérkép és tesztstratégia.

## 0.3.0 – Simított mesefilmes arcmodell
- Különálló geometriai szemek, íriszek, pupillák, szemöldökök, orr, száj és fülek.
- Rendererfüggetlen karakter Core, injektált Three.js adapterrel.

## 0.2.0 – Karaktergeneráló motor alapjai
- Normalizált arclandmark-adatmodell, négy jelölt és helyi képminőség-elemzés.

## 0.1.0 – Első prototípus
- Statikus fotófeltöltő és procedurális 3D bemutató.

## 0.5.2 – Nézetenkénti élő útmutatás
- A klasszikus képelemző lokalizált kontrasztjelölteket ad vissza a szem-, szemöldök-, orr- és szájkörnyékről.
- Új capture-guidance modul: frontális nézetnél középre igazítás, arcméret, két szemkörnyék és szájkörnyék ellenőrzése; oldalnézetnél óvatos aszimmetria-javaslat.
- Fel/le fejbillentést nem hagy jóvá automatikusan, mert a jelenlegi 2D heurisztika nem tudja megbízhatóan elkülöníteni a kamera dőlésétől.
- Az útmutatás és a heurisztikus jelzések helyben futnak; a felhasználó továbbra is kézzel készíti és erősíti meg a felvételeket.

## Kamera előnézet és fotórögzítés egységesítése
- A korábbi `object-fit: cover` és a külön számított középkivágás helyett a kamera teljes képkockája látható és rögzül (`object-fit: contain`).
- Az élő képelemzés és a fotórögzítés közös teljes-képkocka rajzoló függvényt használ; a mentett fotó nem kaphat eltérő képkivágást.
- A teljes képkockát megőrző méretezés külön modulba került, regressziós tesztekkel.
\n\n## 0.5.3 – Közös kamera-preview és fotórögzítés\n- A kamera előnézete most a rögzítéssel közös canvasból jelenik meg; megszűnik a közvetlen videoelem és a külön canvas eltérő renderelési útvonala.\n- Az élő képelemzés a látható preview canvasból dolgozik, annak aránytartó kicsinyítésével.\n- A fotó ugyanabból a canvasból készül, amelyet a felhasználó látott.\n- A guide overlay az `object-fit: contain` által ténylegesen elfoglalt képtéglalaphoz igazodik, így a letterbox sávok nem tolhatják el a vizsgálati pontokat.\n- Új unit tesztek az álló/fekvő források és a preview letterbox geometriájára.\n- A telefonos, valós kamerás vizuális elfogadás még szükséges.\n

## 2026-12-20 – Arcpont-kezdőbecslés javítása
- A fix képkocka-százalékokra épülő 16 pontos sablon helyett az induló pontok az észlelt arcterülethez igazodnak.
- A szemkörnyéki sötét kontrasztcue csak ellenőrzött, arc-dobozon belüli tartományban használható.
- Sikertelen arcterület-javaslat esetén a felület figyelmeztet, és kézi korrekciót kér.
- Új regressziós tesztek az arcdobozhoz kötött pontokra.

## 0.6.0 – Mért arcgeometria és Smuky füstös karakter
- A fejmodell simítottabb, részletesebb felületet és a mért áll-/arc-/szem-/orr-/száj arányokhoz kötött geometriát kapott.
- Külön hajtömeg és frufru került a karakterre; a szemek, szemöldökök, orr, száj és fülek külön geometriák.
- A karakterlabor négy jelöltje a korábban elfogadott füstös alsótestű Smuky-testet használja hagyományos lábak helyett.
- A jelöltek eltérő bőr-, haj-, ruha- és füstszín-palettát kapnak.
- A fotó továbbra sem kerül textúraként a 3D karakterre.

## 2026-12-20 – Landmark-javaslatok képi cue-integrációja
- A szem-, szemöldök-, orr- és szájkörnyéki képi jelöltek már ténylegesen befolyásolják a kezdő arcpontokat.
- A két szem becslése szimmetria-priorral egészül ki; a zajos jelöltek súlyozottan, korlátozott mértékben módosítják a sablonpozíciókat.
- Diagnosztikai mező mutatja, mely képi jelöltek kerültek felhasználásra.
- Új regressziós teszt ellenőrzi a szem- és szájképi jelöltek felhasználását.
- A módszer továbbra is klasszikus, helyi képfeldolgozás; nem ML és nem pontos anatómiai detektor.

## 0.6.1 – Finomabb szem- és szemöldökgeometria
- A landmarkokból új `eyeWidth`, `eyeTilt` és `browAsymmetry` paraméterek származnak.
- A 3D szemek szélessége és enyhe dőlése, valamint a két szemöldök magassága már a mért adatokhoz igazodik.
- Regressziós teszt ellenőrzi, hogy a landmarkok módosítása megváltoztatja ezeket a geometriai paramétereket.

## 0.6.2 – Orr- és szájgeometria finomítása
- Az orrnyereg szélessége, az orr előreállása és az orrcsúcs magassága külön paramétert kap a landmarkokból.
- A száj már nem egyetlen egyenes kapszula: öt lekerekített geometriai szegmens alkotja a landmarkokból számolt mosoly-/szájívet.
- Új regressziós teszt ellenőrzi, hogy az orr- és szájpontok módosítása a megfelelő geometriai paramétereket változtatja.
- A négy választható jelölt enyhén eltérő orrkiemelkedést és szájívet is kap, így az alternatívák nem csak fej-/szemarányban különböznek.

## 0.6.3 – Stabil fejpozícióhoz kötött automatikus fotózás
- A frontális és a bal/jobb oldalirányú fotó három egymást követő megfelelő képelemzési ciklus után automatikusan rögzül.
- Ha a fej kimozdul a megfelelő pozícióból, a stabilitási számláló újraindul; a rendszer nem készít fotót egyetlen pillanatnyi találat alapján.
- A kézi felvétel gomb megmarad tartaléknak.
- A fel/le billentés egyelőre kézi rögzítésű: a jelenlegi klasszikus 2D képelemzés nem tudja megbízhatóan megkülönböztetni a fej billentését a kamera dőlésétől.
- Új unit tesztek az automatikus rögzítési kapuhoz.


## 2026-12-21 – Teljes karaktergenerátor-végrehajtás

- Javítva a landmarkok homlok–áll függőleges normalizálása és 3D Y-tengelyre leképezése; az arcvonások nem csúsznak a fej alsó részére.
- Új, simított, arcpontokból profilozott fejfelület: homlok, halánték, szemüreg, arccsont, orr, szájkörnyék és áll.
- Lekerekített hajtömegek, geometriai felső szemhéj és folytonos szájív.
- A felvételi munkamenet megőrzi az öt nézet 3D arcpontjait és pózmátrixait.
- Confidence-súlyozott többnézetes fúzió és a mélységadat tényleges bekötése a fejfelületbe.
- A 3D felvételi adatok helyben maradnak; a fotó nem válik karaktertextúrává.
- 149/149 Node teszt sikeres; a dokumentáció frissítve.
