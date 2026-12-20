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

## W01 – Zöldsziget első világprototípus (párhuzamos fejlesztési ág)
- [x] Mesefilmes, simított low-poly vizuális irány rögzítése.
- [x] Önálló bejárható 3D sziget, fő útvonalak, tópart, erdő és falu.
- [x] Harmadik személyű követő kamera, billentyűzetes és mobil érintővezérlés.
- [x] Ugrás és emelt platformokra érkezés alapfizikája.
- [x] Nyolc gyűjthető fénygömb és HUD.
- [ ] Karakter Core integráció, járás/ugrás animáció.
- [ ] Ütközési határok, leesés/újraéledés és mobil kameraforgatás finomítása.
- [ ] Böngészős, mobilos és teljesítményteszt.

A játékvilág fejlesztése a karaktergenerátor mellett, külön modulban fut; a két rész később közös karakter-adatmodellen keresztül kapcsolódik.

## C03 – Geometriai rekonstrukció és finomhangolás (frissítés)
- [x] Enyhe, kézzel állítható kétoldali arcpont-szimmetria és hiányzó ellenoldali pont tükrözött becslése.
- [ ] Többnézetes illesztés és az oldalnézetből származó mélységbecslés.
- [ ] Négy geometriai változat részletes vizuális kalibrálása.
- [ ] Kiválasztás utáni paraméteres finomhangolás és újragenerálás.

## C04 – Teljes karakter (frissítés)
- [x] Első füstlény-test prototípus: rövid felsőtest, kezek, láb nélküli, animálható füstfarok.
- [x] Füstlény-test megjelenítése a négy karakterjelölt előnézetében.
- [x] Füstlény placeholder használata a Zöldsziget játékosánál.
- [ ] A fej- és testarányok, haj, bőr, ruha és füst megjelenésének közös paraméterezése.
- [ ] Karakteranimáció, színcsoportok, mentés és GLB export.

- [x] A frontfotó helyi arcterület-javaslatából induló, kézzel korrigálható 16 pontos landmark-elhelyezés.
- [ ] A bőrszín-szegmentálás robusztusságának javítása különböző fényviszonyokon, háttéren és bőrtónusokon.

- [x] Stabil, három egymást követő képkockára épülő automatikus rögzítés a frontális és oldalnézeti lépéseknél.
- [x] Automatikus továbblépés a következő kért fejpozícióra a sikeres rögzítés után.
- [ ] Megbízható, irányhelyes yaw/pitch mérés és automatikus fel/le nézetrögzítés.
- [ ] Képminőség-mérő és mozgáselmosódás-ellenőrzés bekötése az automatikus rögzítés feltételeibe.

## C03 – Többnézetes geometriai illesztés (frissítés)
- [x] Frontális arcparaméterek és kézzel korrigálható oldalprofil-mélység közös modellbe fűzése.
- [x] Oldalprofil validáció és bal/jobb irányfüggetlen normalizálás.
- [x] Mélységi paraméterek leképezése a fej mesh mélységére és orr előreállására.
- [ ] Külön-külön szerkeszthető bal és jobb profil-landmark overlay a rögzített fotókon.
- [ ] A pitch képekből homlok/áll alatti mélységi adatok kinyerése.
- [ ] Automatikus oldalprofil-landmark javaslat és kézi megerősítés.

## C03 – Profil-landmark szerkesztés
- [x] Bal és jobb oldalnézeti fotók megjelenítése.
- [x] 6-6 húzható landmark mindkét képen.
- [x] Külön validáció és kétoldali geometriai fúzió.
- [ ] Képbetöltés utáni automatikus profilpont-javaslat, felhasználói megerősítéssel.
- [ ] Kétoldali aszimmetria megőrzése a fejmeshben, nem csak közös átlagolt profilként.
