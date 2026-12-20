# Tesztelési és regressziós stratégia

## Automatizált tesztek
- Landmark-validáció, arcparaméterek és négy determinisztikus jelölt.
- Mesh csúcspontok, indexek és normálok.
- Arcvonásokat tartalmazó 3D csoport felépítése.
- Ötnézetes capture session: kezdeti narancssárga állapot, megerősített nézetek zöldre váltása, hibás és meg nem erősített bemenet elutasítása.
- Képminőség-elemzés érvényes és hibás képadaton.\n- Klasszikus arcterület-elemzés hibás bemeneten, üres háttéren és mesterséges portré tesztképen.\n- Kamera `object-fit: cover` képkivágásának ellenőrzése álló, fekvő és azonos képarányú forrásokra.

Futtatás: `npm test`.

## Böngészős kézi elfogadási teszt
1. HTTPS-en vagy localhoston nyisd meg a demót.
2. Kamera indítása gomb → böngésző engedélykérése. Elutasítás esetén jelenjen meg érthető hiba.
3. Engedélyezés után előlapi kamera és tükrözött szelfikép jelenjen meg.
4. Kamera váltása kapcsoljon a másik elérhető kamerára.
5. Ellenőrizd az öt lépés sorrendjét: front, bal, jobb, fel, le.
6. Ellenőrizd az élő, helyi arcterület-javaslatot és a szem-/szájkörnyéki kontrasztjelzéseket. Ezek heurisztikusak, ezért ne tekintsd őket anatómiai felismerésnek.\n7. Minden lépésnél a hozzá tartozó arcrészek narancssárgák legyenek, rögzítés után zöldüljenek.
8. Az öt nézet után a kamera álljon le, a frontfotó és a 16 húzható mérési pont jelenjen meg.
9. Mozgasd a pontokat, majd generáld le a négy karaktert.
10. Mind a négy 3D előnézet jelenjen meg, forgatható legyen, és a választás látható státuszt adjon.
11. Lapfrissítés vagy lapelhagyás után a kamera ne maradjon aktív.

## Korlátok
- A zöld jelzés jelenleg kézi rögzítést és megerősítést jelent; a rendszer nem állít automatikus szem-/orr-/száj-felismerést.
- A klasszikus szegmentálás bőrszín- és fényérzékeny, ezért a felhasználó által megerősített kézi landmark-korrekció továbbra is szükséges.\n- A landmarkok első helyzete csak kiinduló sablon, ezért generálás előtt kézi pontosítás szükséges.
- A jelenlegi öt nézet még nem olvad össze egy teljes, többnézetes 3D rekonstrukcióvá.
- Valódi eszközös kamera-, böngésző- és vizuális tesztet a fejlesztői környezet nem tud helyettesíteni.
- A fotó nem kerül hálózatra; a Three.js könyvtár CDN-ről töltődik be.

- Nézetenkénti capture guidance: frontális arc középre igazítás, méret, két szemkörnyék és szájkörnyék; oldalnézeti aszimmetria; fel/le automatikus jóváhagyás tiltása.

## World prototípus tesztek
- Terepmagasság determinisztikus és véges értékeket ad.
- Pályahatár korlátozza a mozgást.
- Csak ereszkedéskor lehet platform tetejére érkezni; felfelé haladáskor nincs platformra pattintás.
- A platform csak a landing sugarán belül fogható meg.
- Böngészős kézi teszt: WASD/nyilak, ugrás, egér- és érintéses kamera, mobil iránygombok, mind a nyolc fénygömb begyűjtése.

- Füstlény-test: felsőtest és két kéz jelenléte, hagyományos lábak hiánya, füstpuffok és animációs állapot véges/determinisztikus működése.
- Arcszimmetria: a párok középvonalra tükrözése, enyhe korrekció, hiányzó ellenoldali pont becslése, hibás blend érték elutasítása.

- Landmark-javaslat: arcterületbe helyezett 16 pont, erős szem-/szájkörnyéki cue-k felhasználása, hiányzó arcterület elutasítása.

- Automatikus rögzítés: minimum 3 egymást követő megfelelő képkocka, sikertelen képkocka nullázza a számlálót, egy állapot csak egyszer aktiválhat.

- Többnézetes arcmodell: érvényes/hibás oldalprofil, bal és tükrözött jobb profil invarianciája, csak frontból becsült mélység jelölése, egy és két oldalprofil lefedettség, korlátozott mesh paraméterek.
- Böngészős elfogadás: az öt kameraállás elkészülte után a frontkép mellett a bal és jobb oldalnézeti kép is látszódjon; a négy profilcsúszka módosítása után a generált négy karakter mélysége és orrkiállása láthatóan változzon.

- Kétoldali profil-editor: mind a 12 pont húzható egérrel és érintéssel; a bal/jobb koordináták külön változnak; hibás orr-fül távolság blokkolja a generálást; mindkét érvényes profil 100%-os mélységi lefedettséget ad.

- Képre illesztett landmarkok: a koordinátákat a tényleges kép-elem határoló téglalapja adja, nem a környező panel; ellenőrizni kell a wrappernél keskenyebb álló képet és a szélső pontok korlátozását.
- Vizuális elfogadás: az előlapi és mindkét oldalprofil képnél a jelölések a kép széléhez és felismerhető arcvonásaihoz képest maradjanak helyben reszponzív méretezés és mobil forgatás után is.

- Kamera-képkocka invariáns: álló és fekvő forrásnál is a mentett fotó teljes képkockát tartalmazzon, képaránya egyezzen a videó natív képarányával; az élő elemzés csak méretezhet, nem vághat.
- Mobil vizuális elfogadás: az előnézeten látható teljes képnek egyeznie kell a landmark-szerkesztőben megjelenő fotóval; a kép körüli letterbox terület nem lehet landmark-koordináta-terület.
