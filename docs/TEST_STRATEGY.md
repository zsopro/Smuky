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

- Kamera-képkocka invariáns: álló és fekvő forrásnál is a mentett fotó teljes képkockát tartalmazzon, képaránya egyezzen a videó natív képarányával; az élő elemzés csak méretezhet, nem vághat.
- Mobil vizuális elfogadás: az előnézeten látható teljes képnek egyeznie kell a landmark-szerkesztőben megjelenő fotóval; a kép körüli letterbox terület nem lehet landmark-koordináta-terület.
\n\n## C02.1 kamera-képkocka regressziós ellenőrzés\n- A kamera preview egyetlen látható canvasból jelenik meg; a rögzített fotó ennek a canvasnak a data URL-je.\n- Az élő képelemzés ugyanezen canvas aránytartó kicsinyített másolatát használja.\n- A guide overlay pozíciója a CSS `object-fit: contain` képtéglalapjához igazodik; a letterbox sávok nem részei a koordináta-rendszernek.\n- Unit tesztek: portrait forrás landscape previewban, landscape forrás portrait previewban, azonos képarány és hibás méretek.\n- Kézi mobilteszt: ugyanaz a fejméret, hajvonal, váll és háttér legyen látható az élő previewban és a landmark fotón. Ha a két kép tartalma eltér, a kiadás nem fogadható el.\n

## C02.2 landmark-javaslat regressziós teszt
- A javaslatgenerátor nem ad pontokat, ha nem talál arcterületet.
- Mind a 16 pont az észlelt arcdobozon belül marad.
- A két szem pontjai helyes bal-jobb sorrendben maradnak.
- A pontok képkockán belüli pozíciója az észlelt arcdoboz helyzetével és méretével együtt változik; nem használhatók fix képkocka-százalékok.
- Böngészős elfogadás: több arcpozíciójú, álló/fekvő fotón ellenőrizni kell, hogy a javasolt pontok az arccal együtt mozognak; minden pont kézzel korrigálható marad.

- Szimmetrikus landmark-kiegészítés: egyoldali cue tükrözése, kétoldali cue távolságának átlagolása, hiányzó cue-k esetén sablonos fallback és hibás paraméterek elutasítása.


## Smuky karaktervizuál regresszió
- A face model építsen külön hajtömeget/frufrut, szemet, szemöldököt, orrot, szájat és füleket.
- A négy jelölt paraméterei maradjanak különbözőek, de mind a négy ugyanazt a füstös testmodult használja.
- A karakterben ne legyen hagyományos láb vagy cipő; a `smuky-smoke-spirit` teststílus legyen jelen.
- A fotó kizárólag landmark-bemenet; a generált mesh anyagaiban/UV-jában nem jelenhet meg fotótextúra.

- Geometriai regresszió: a szemkülső pontok módosítása változtassa a szemszélességet; a két szem magasságkülönbsége változtassa a szemvonal dőlését; a szemöldökpontok eltérése változtassa az aszimmetriát.

- Orr- és szájgeometriai regresszió: az orrcsúcs és orrszárnyak módosítása változtassa az orrnyereg-/kiemelkedés-paramétereket; a szájközép elmozdítása változtassa a mosolyívet; a renderelt modellen legyen külön orrnyereg, orrcsúcs és görbített szájvonal.

- Automatikus fotórögzítés: csak három egymást követő megfelelő képkocka után indulhat; hibás képkocka vagy nézetváltás nullázza a stabilitási számlálót; fel/le nézet nem automatikusan jóváhagyott.


## C02.3 fejpozíció-követés regresszió
- A semleges transzformációs mátrixhoz képest a yaw/pitch/roll legyen nulla közeli.
- Szintetikus tengelyforgatásnál a megfelelő szög változzon, a hiányos landmark-készletet a tracker utasítsa el.
- Mind az öt irány saját cél-tartományát ellenőrizni kell; hibás yaw/pitch/roll vagy nem megfelelő arcméret ne engedje a rögzítést.
- A stabilitási kapu négy egymást követő megfelelő képkockát követeljen meg; hibás képkocka és lépésváltás nullázza a számlálót.
- Böngészős elfogadás: a pont-overlay az arccal együtt mozogjon, a frontális kalibrációt követően bal/jobb/ fel/le irányban a kijelzett szögek a várt irányba változzanak.
- Valós mobilos teszt szükséges a mátrix tengelykonvenciójának, a yaw/pitch előjelének és a cél-küszöböknek a validálásához; unit teszt nem helyettesíti ezt.
- Ha a MediaPipe nem töltődik be, az automatikus rögzítés maradjon tiltva, a kézi gomb működjön.
