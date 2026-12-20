# Változásnapló\n\n## 0.5.1 – Kamerakivágás és landmark-koordináták egységesítése\n- A mentett felvétel most pontosan ugyanazt a `cover` képkivágást használja, mint a kamera előnézete.\n- Az élő képelemzés ugyanezt a kivágást elemzi.\n- A szelfi tükrözése az élő elemzésben és a mentett képen azonos.\n- Új tesztek álló/fekvő/azonos képarányú forrásokra és hibás méretekre.\n\n\n## 0.5.0 – Helyi klasszikus arcterület-javaslat\n- Új, ML-mentes YCbCr bőrszín-szegmentálás és összefüggő arcterület-keresés.\n- Alacsony felbontású élő kameraképen középre igazítási visszajelzés.\n- Kontrasztos szem-/szájkörnyéki jelöltek heurisztikus jelzése.\n- Új tesztek hibás, üres és szintetikus portré bemenetekre.\n- A jelzések nem biometrikus landmarkok; a kézi korrekció és felhasználói megerősítés megmarad.\n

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

## W01 – Zöldsziget első bejárható prototípus
- Új, önálló world.html: mesefilmes low-poly sziget kezdőrét, ösvények, erdő, tó, kis falu, ugrálható farönkök/kövek/gombák.
- Harmadik személyű követő kamera egér- és érintéses forgatással, zoommal.
- WASD/nyíl és mobil érintőgombos mozgás, ugrás és egyszerű platformra érkezés.
- Nyolc gyűjthető fénygömb és HUD.
- Rendererfüggetlen world-physics modul és unit tesztek.
- Karakterlaborból elérhető belépőlink; a játékosmodell még placeholder, a Character Core integráció későbbi lépés.

## Karakterirány – Smuky füstlény prototípus
- Új `smoke-body.js`: újrahasznosítható kis felsőtest, kezek és láb nélküli, rétegzett füstfarok animáció.
- A négy karakterjelölt előnézete már füstlény-testtel készül.
- A Zöldsziget ideiglenes játékosfigurája is lebegő füstlény lett.
- Új arcszimmetria-segéd és egykattintásos, enyhe szimmetria-korrekció az arcpont-szerkesztőben.
- Új unit tesztek a füsttest és az arcszimmetria ellenőrzésére.

## Kamera és arcpont-javaslat – következő iteráció
- A frontfotó betöltésekor a képelemző helyben megkeresi a legvalószínűbb arcterületet.
- A 16 landmark kiinduló pozíciója az észlelt arcterülethez igazodik; a kontrasztos szem-/szájcue-k finomíthatják a pontokat.
- Minden javasolt pont szerkeszthető marad; bizonytalan detektálásnál kézi sablonra esik vissza.
- Tesztek az arcpont-javaslatokra.

## Vezetett kamera – stabil automatikus rögzítés
- A frontális és oldalnézeti lépés megfelelő, három egymást követő élő képelemzési képkocka után automatikusan fotót készít.
- Sikeres rögzítés után a felvételi folyamat automatikusan a következő fejpozíciót kéri.
- A fel/le billentés továbbra is kézi felvételt kér, amíg nincs megbízható pitch-becslés.
- A kézi felvétel gomb minden aktív lépésnél megmarad.

## Többnézetes geometriai modell – első összeillesztés
- Új `multi-view-face.js`: frontális arányok és normalizált oldalprofil-mélységi paraméterek közös modellje.
- A bal és jobb oldalnézeti fotók megjelennek a profil finomhangolásánál.
- Négy kézzel korrigálható profilparaméter: orrkiállás, homlokív, áll előreállása, orcamélység.
- A fúziós értékek a 3D fej mélységét és az orr előreállását módosítják.
- A felület egyértelműen jelzi, hogy ez közös, szimmetrikus profilbecslés, nem automatikus külön landmark-felismerés.
- Új tesztek a profilvalidációra, tükrözött koordinátákra és hiányzó nézetek becslésére.

## Kétoldali profil-landmark szerkesztés
- A régi, közös csúszkás profilbecslést képen közvetlenül szerkeszthető bal és jobb oldalnézeti pontok váltják.
- Mindkét fotón 6-6 pont húzható: homlok, orrhegy, orca, száj, áll, fül.
- A pontok külön validálódnak és külön kerülnek a geometriai fúzióba.
- Bővültek a multi-view tesztek az eltérő bal/jobb profilok és a szerkesztés hatásának ellenőrzésével.

## Képméret- és landmark-illesztési javítás
- Eltávolítottam az oldalprofil-képek 260 px-es maximális magasságát, amely a `contain` megjelenítéssel eltérő belső képfelületet és elcsúszó mérési pontokat okozhatott.
- Az előlapi és oldalprofil mérési pontok egységes segédfüggvénnyel a ténylegesen kirajzolt kép téglalapjára képeződnek le.
- A kamera előnézeti `cover` kivágása és a mentett kép ugyanazt a kivágási számítást használja; a koordináta-leképezéshez regressziós tesztek készültek.

## Kamera előnézet és fotórögzítés egységesítése
- A korábbi `object-fit: cover` és a külön számított középkivágás helyett a kamera teljes képkockája látható és rögzül (`object-fit: contain`).
- Az élő képelemzés és a fotórögzítés közös teljes-képkocka rajzoló függvényt használ; a mentett fotó nem kaphat eltérő képkivágást.
- A teljes képkockát megőrző méretezés külön modulba került, regressziós tesztekkel.
