# Fejlesztési terv

A Smuky elsődleges célja a felismerhető, simított, stilizált 3D karaktergenerálás. A játékvilág fejlesztése csak a karaktergenerátor elfogadható működése után indul.

## C00 – Alapozás és korábbi demo
- [x] Repository és alapdokumentáció.
- [x] Korai fotófeltöltő és procedurális 3D bemutató.
- [x] A régi fotótextúrás demo leváltása vezetett karakterlabor felülettel.

## C01 – Karakter Core és mérési alapok
- [x] Normalizált arclandmark-adatmodell és validáció.
- [x] Arcparaméterek származtatása arcpontokból.
- [x] Determinisztikus négyváltozatos jelöltgenerálás.
- [x] Helyi képminőség-elemzés első változata.
- [x] Paraméterezett fejfelület és különálló alap arcvonások.
- [x] Négy renderelhető geometriai jelölt előállítása.

## C02 – Vezetett fényképezés
- [x] Kameraengedély kérése explicit gombnyomásra.
- [x] Előlapi szelfikamera és előlapi/hátlapi kamera váltása.
- [x] Öt irányított felvételi pozíció: szemből, balra, jobbra, enyhén felfelé és lefelé.
- [x] Narancssárga/zöld állapotjelzés a felvételi lépésekhez és az általuk lefedett arcrészekhez.
- [x] Kézi felvétel és felvétel megerősítése.
- [x] Kamera leállítása a felvételi folyamat végén és lapelhagyáskor.
- [x] Előlapi fotó kézi, húzható 16 pontos landmark-korrekciója.
- [x] Négy különálló simított 3D arcjelölt előnézete és választása.
- [~] Első saját klasszikus CV-alapú arcterület- és kontrasztos szem-/szájkörnyéki jelzés (heurisztikus, nem biometrikus landmark).\n- [x] A kameraképen látható `object-fit: cover` kivágás és a mentett fotó/elemzett képkivágás egységesítése.\n- [ ] Megbízható, többféle fény- és bőrtónus mellett működő arcpont- és fejpozíció-felismerés.
- [~] Élő arcterület-javaslat és középre igazítási visszajelzés.\n- [ ] Valós idejű, automatikusan mérhető, anatómiailag validált arc-rész láthatósági állapotok.
- [ ] Többnézetes fotók geometriai összeillesztése és a rejtett oldalak becslése.
- [ ] Képminőség-mérő bekötése az élő felvételi döntésbe.

## C03 – Geometriai rekonstrukció és finomhangolás
- [ ] Saját, nem ML-alapú arcpont-javasló algoritmus.
- [x] Kézi korrekciós felület és 16 pont mozgatása.
- [ ] Szimmetria- és többnézetes illesztés.
- [ ] Négy geometriai változat részletes vizuális kalibrálása.
- [ ] Kiválasztás utáni paraméteres finomhangolás és újragenerálás.

## C04 – Teljes karakter
- [ ] Egységes mesefilmes test és fej végleges illesztése.
- [ ] Karok, kezek, lábak és alapmozgás.
- [ ] Bőr/haj/szemöldök/ruha/kiegészítő színcsoportok.
- [ ] Helyi mentés és karakteradat-verziózás.
- [ ] GLB export és visszaimport teszt.

## C05 – Karaktergenerátor elfogadása
- [ ] Valós, hozzájárulással használt tesztfotókon hasonlósági ellenőrzés.
- [ ] Mobil és asztali teljesítményteszt.
- [ ] Adatvédelmi és regressziós tesztek.
- [ ] Újrahasznosítható, dokumentált publikus API.

## C06 – Smuky játék
- [ ] Játékos irányítása, animáció és első bejárható tesztterület.
- [ ] Karakterek elhelyezése és megtalálása.
- [ ] Profil, gyűjtemény, mentés és nagyobb világ.

A zöld felvételi státusz jelenleg a nézet kézi rögzítését és felhasználói megerősítését jelenti, nem automatikus arcfelismerést. A roadmap csak a ténylegesen implementált felületi és tesztfunkciókat jelöli késznek.

- [x] Nézetenkénti, konzervatív élő útmutatás középre igazításra, arcméretre, szem- és szájkörnyéki kontrasztokra.
- [ ] Megbízható yaw/pitch becslés változó fényben és több bőrtónuson; a mostani heurisztika csak javaslat, nem pontos fejpozíció-mérés.


## C02.2 – Arcpont-kezdőbecslés
- [x] A 16 kezdő arcpont az észlelt arcterület normalizált koordinátáiból indul, nem a teljes képkockára rögzített sablonból.
- [x] A szemkörnyéki sötét kontrasztjelzések csak konzervatív, arc-dobozon belüli feltétellel módosítják a szemközeli kezdőpontokat.
- [ ] Valós fotókon, eltérő fényviszonyok és bőrtónusok mellett végzett kalibráció.
- [ ] Orr, száj, szemöldök és áll anatómiai pontjainak további klasszikus CV-alapú finomítása.

A javaslatok továbbra is kézzel ellenőrizendő kezdőpontok; a modul nem állít megbízható automatikus landmark-felismerést.

- [x] Egyoldali szemkörnyéki jelzés szimmetrikus kiegészítése az arcközép körül; két zajos cue kiegyensúlyozása.


## 2026-12-20 – Smuky karakterstílus integráció
- [x] A 3D arc megjelenítése simított, önálló geometriával és különálló haj-/szem-/orr-/száj-elemekkel.
- [x] A négy jelölt a jóváhagyott füstös alsótestű Smuky sziluettet használja a korábbi hagyományos láb helyett.
- [ ] A többnézetes fotók mélységi/geometriai összeillesztése és a kamera-alapú arci aránybecslés további kalibrálása.
- [ ] Valós mobilos vizuális elfogadás több bőrtónuson, frizurán és fényviszonyon.

## Következő karaktergeneráló iteráció – képi pontjavaslatok
- [x] A szemkörnyéki sötét képi jelöltek ténylegesen befolyásolják a két szem kezdőpontját.
- [x] A szájkörnyéki kontrasztos jelölt korlátozott súllyal módosítja a szájvonalat.
- [x] A szemöldök- és orrkörnyéki jelöltek csak érvényes arcterületi zónában használhatók.
- [x] Diagnosztika jelzi, hogy mely képi jelöltek járultak hozzá a javaslathoz.
- [ ] Valós fotókon külön ellenőrzés különböző bőrtónus, fény, szakáll, szemüveg és haj esetén.
- [ ] A többnézetes képekből oldalirányú mélységbecslés és fejforma-illesztés.


## C03 – Finomabb arci arányok
- [x] A szemek szélességének és a szemvonal dőlésének levezetése a javított landmarkokból.
- [x] A két szemöldök külön magasságeltérésének leképezése a 3D modellre.
- [ ] Szemhéj- és szemforma-illesztés, orrnyereg és orrcsúcs térbeli formázása.

- [x] Landmark-alapú szemszélesség, szemvonal-dőlés és szemöldök-aszimmetria.
- [x] Landmark-alapú orrnyereg-/orrcsúcs-geometria és görbített szájvonal első változata (automata anatómiai felismerés nélkül).


## C02.3 – Valós idejű 3D fejpozíció-követés
- [x] Böngészőben futó MediaPipe Face Landmarker adapter: 478 darab 3D arcpont és arctranszformációs mátrix.
- [x] Semleges frontális referencia felvétele és ahhoz viszonyított yaw/pitch/roll becslés.
- [x] Öt irányhoz külön fejpozíció-tartomány és négy képkockás stabilitási kapu.
- [x] Élő arcpont-overlay a kameraképen; a pontok nem kerülnek a mentett fotóra.
- [x] Automatikus rögzítés mind az öt nézetnél csak érvényes 3D pózbecslés esetén.
- [ ] Valós Android/iOS eszközökön a yaw/pitch előjelének és küszöbeinek kalibrálása.
- [ ] Különböző arcformák, szemüveg, szakáll, fényviszonyok és kameraállások elfogadási tesztje.
- [ ] Többnézetes arcpontok geometriai összeillesztése a 3D karaktergenerátorba.

A MediaPipe betöltése vagy modellletöltése sikertelensége esetén az automatikus rögzítés kikapcsol; a kézi felvétel továbbra is használható. A képek és a videó képkockái helyben, a böngészőben kerülnek feldolgozásra.


## 2026-12-21 – Stabilizálás és újrafelhasználható viselkedés

- [x] A korábbi karakter-rig sortörés/szintaxis hibájának javítása; a `0c50eb9` commit Node tesztjei és Pages buildje sikeres.
- [x] Külön, host-idővel vezérelt viselkedéskoordinátor: testanimáció, hangulat/arckifejezés, tekintet és pislogás összefogása.
- [x] A viselkedéskoordinátor bekötése a projektfüggetlen karakterkompozícióba.
- [x] Verziózott, JSON-alapú karakterprofil szerializálás és validált visszaolvasás.
- [ ] A teljes fotóalapú folyamat elfogadási tesztje valós, engedéllyel használt képeken; a klasszikus CV-s pontjavaslat továbbra is kézi ellenőrzést igényel.
- [ ] A többnézetes vizuális-hull rekonstrukció minőségi kalibrálása és a Smuky karaktertesttel való összeillesztése.
- [ ] A teljes arcgeometria (szemhéj, részletes szemforma, orrnyereg, száj) és a négy változat vizuális elfogadása.
- [ ] GLB export-visszaimport és különböző Three.js verziókkal végzett kompatibilitási teszt.
- [ ] Böngészőoldali mentési adapter, profilverzió-migráció és alkalmazásszintű szinkron integráció.
- [ ] Mobil/asztali vizuális, teljesítmény- és adatvédelmi elfogadási tesztek.

A fenti kipipált elemek implementációs tények; a még üres tételek nem tekinthetők késznek pusztán azért, mert van hozzájuk kezdeti modul vagy demo.


## 2026-12-21 – Öt terület végrehajtási állapota

### Implementált
- [x] Rig- és tesztforrás szintaktikai hibáinak javítása; a korábbi stabil commit CI-je igazoltan zöld volt.
- [x] Host-clock alapú test- és arcviselkedés koordinátor, hangulatok, tekintet, kézi és automatikus pislogás.
- [x] A koordinátor bekötése a projektfüggetlen karakterkompozícióba és külön tesztoldali vezérlők.
- [x] A landmarkokból származó arcparaméterek alkalmazása a procedurális arcgeometriára (szemek, szemöldök, orr, száj).
- [x] Helyi fotóminőség-ellenőrzés, konzervatív landmark-javaslatok és négy profiljelölt; a jelöltek csak felhasználói ellenőrzés után készülnek.
- [x] Verziózott profil-JSON, injektálható tárolóadapter, GLB export és validált GLB visszaimport.

### Még igazolandó / befejezendő
- [ ] A legfrissebb main commit teljes Node tesztfuttatása és Pages buildje.
- [ ] A teljes fotó- és arcrekonstrukciós munkafolyamat valós, engedéllyel használt képeken történő elfogadási tesztje.
- [ ] Szemhéj- és finom mimikai geometria vizuális kalibrálása; a jelenlegi pislogás szemcsoport-skálázás, nem anatómiai szemhéjmodell.
- [ ] Többnézetes fotórekonstrukció és a procedurális karakterprofil/test teljes összekapcsolása; a visual hull jelenleg sziluettalapú térfogat.
- [ ] GLB export/import valódi Three.js verziókkal, böngészőkkel és nagy modellekkel történő elfogadási tesztje.
- [ ] Profilverzió-migráció, szerveroldali szinkron, Android/iOS és adatvédelmi elfogadási teszt.

A fenti nyitott tételek miatt az öt terület fejlesztése még nem tekinthető véglegesen lezártnak.


## Fotóalapú stúdió – 2026-12-21

- [x] Önálló fotóalapú karakterstúdió oldal, helyi portrédekódolással.
- [x] Képminőség-ellenőrzés és konzervatív, szerkeszthető 16 pontos landmark-javaslat.
- [x] Landmarkok egérrel/érintéssel történő mozgatása és eredeti javaslat visszaállítása.
- [x] Négy procedurális 3D arcjelölt megjelenítése és kiválasztása.
- [x] Kiválasztott arc verziózott profilként történő JSON-mentése.
- [x] Böngészőoldali modul-szintaxis és lokális importútvonal regressziós teszt.


## 2026-12-21 – TELJES VÉGREHAJTÁS: arcfelület és többnézetes adatok

- [x] A 16 szerkeszthető landmark függőleges koordinátarendszerének javítása: a homlok 0, az áll 1; a 3D Y-tengelyre helyesen tükrözve kerülnek.
- [x] A fejfelület simított homlok-, halánték-, szemüreg-, arccsont-, orr-, szájkörnyéki és álltérfogati profilozása.
- [x] A tömbszerű frufru helyett egymásba simuló, lekerekített hajtömegek; folyamatos szemhéj- és szájvonal-geometria.
- [x] Minden rögzített nézet 468/478 pontos lokális arctérképének és 4x4 pózmátrixának munkamenetbeli megőrzése.
- [x] Többnézetes arctérkép közös, arc-lokális koordinátarendszerbe illesztése; pontonkénti confidence és megfigyelésszám megőrzése.
- [x] A többnézetes mélységadat tényleges bekötése a fejfelület finom térbeli elmozdításába.
- [x] Regressziós tesztek a landmark függőleges irányára, a többnézetes adatok megőrzésére és a mélységadat geometriai hatására.
- [x] A legutóbbi Node tesztfuttatás: 149 sikeres, 0 sikertelen.
- [x] A GitHub Pages build és deploy sikeres.

### Még szükséges külső elfogadási tesztek
- [ ] Valós Android/iOS kameraképekkel a többnézetes koordináta-illesztés és a mélység skálázásának vizuális kalibrálása.
- [ ] Különböző fényviszonyok, frizurák, szakállak, szemüvegek és bőrtónusok elfogadási tesztje.
- [ ] A négy karakterváltozat művészeti minőségének mobilon és asztali böngészőben történő vizuális jóváhagyása.


## 2026-12-26 – Fotóalapú stúdió integrációs javítása
- [x] A fotóalapú stúdióból hiányzó `analyzeCapture` és `suggestFaceLandmarks` modulimportok pótlása; a javaslat- és képminőség-gomb korábban futásidőben ReferenceError hibával leállhatott.
- [x] Regressziós ellenőrzés a stúdió által használt elemzőfüggvények importjára.
- [ ] Valós böngészős, képfeltöltéstől a négy forgatható jelöltig tartó end-to-end teszt.
