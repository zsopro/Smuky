# Zöldsziget – élő, bejárható világ (következő fejlesztési kör)

## Irány és hangulat
Barátságos, mesefilmes, stilizált 3D sziget lekerekített low-poly formákkal, lágy fényekkel, természetes, de élénk színekkel. A Smuky karakter lebegő füsttesttel, nem hagyományos lábakkal jelenik meg.

## Területek
- Kezdőrét és fő ösvény.
- Mohás erdő és virágos tisztások.
- Türkiz tópart, átléphető kövek és széles, kanyargó folyó.
- Fából épített gyaloghíd a folyó fölött.
- Farönk- és sziklaugró útvonalak.
- Színes kis falu változatos épületekkel: földszintes búvóhelyek és néhány nagyobb, kétszintes ház.
- A kisebb házak egyszerű, bejárható menedékek; csak a kijelölt nagyobb épületekben van emelet, lépcső és felső ablakos kiugrás.
- Gombás domb, emelt platformok.
- Sziklás kilátó és fa híd.
- Rejtett barlangbejárat és eldugott fénygömb.

## Játékmenet
- Harmadik személyű mozgás, WASD/nyilak vagy mobil érintőgombok.
- Ugrás SPACE-szel vagy a nagy mobilgombbal.
- Egérrel vagy érintéssel forgatható követő kamera, görgővel zoom.
- Tíz fénygömb gyűjthető.
- Automatikusan barangoló szarvasok és nyulak, repülő madarak, virágok körül lebegő pillangók.
- Sűrűbb erdőfoltok, néhány kidőlt, átugorható/megkerülhető fatörzs és változatosabb természetes környezet.
- A fő erdei út széles, a terep domborzatára simuló homokos-földes ösvény; a falun áthaladó út köves-kavicsos burkolatot kap.
- Futáskor a homokos ösvényen rövid életű, szétterülő porfelhő jelenik meg; köves úton nincs homokpor.
- A sziget szélén vagy a mélybe esve a játékos visszakerül a kezdőrétre.

## Geometria és látható határok – kötelező szabály
- Minden platform colliderének alakja és mérete a kirajzolt felső felülethez igazodik: kör alakú platform, téglalap alakú doboz, illetve hosszanti farönk.
- Nem engedhető meg, hogy a játékos a látható kő/farönk szélén kívül álljon egy nagyobb, láthatatlan ütközőn.
- A terep és az objektumok anyagai UV-koordinátás, ismételhető textúrát használnak; a textúra az oldalfelületeken is látható, nem csak a felső lapon.
- A platformra érkezést a karakter láb-/talppontjának előző és következő magassága, valamint a platform valós felső footprintje alapján kell ellenőrizni.
- Új platformtípus csak saját footprint-teszttel vehető fel.

## Karakter
- A játékvilág a `createSmokeBody` újrahasznosítható füsttest-adaptert használja.
- A fej az újrahasznosítható `createFaceModel` karakter Core adapterből épül, ideiglenes, játékbeli alapparaméterekkel.
- A karakterlaborból kiválasztott arc és megjelenés mentett betöltése külön integrációs feladat; a jelenlegi fej nem a felhasználó fényképéből automatikusan származtatott karakter.

## Fizika és biztonságos visszaállás
- A terepmagasság determinisztikus, több domborzati kiemelkedéssel.
- A sziget határán túl vagy a pálya alá esve respawn történik.
- A házak falainak ütközése a tényleges falpaneleket követi; a nyílászáróknál szabad átjárás/kiugrás van.
- A kis búvóházak egyszintesek, valódi bejárati nyílással és belső padlóval; nem kapnak fölösleges emeletet.
- A házak belső padlója, emelete és lépcsőfokai a platform-landolási rendszert használják.
- A folyó felszíne hullámzik; a víz jelenleg látványelem, nem úszás- vagy sodrásrendszer.
- A vadállatok mozgása procedurális és automatikus; a jelenlegi modellek stilizált prototípusok.
- A madarak és pillangók rögzített, sima repülési útvonalakon mozognak; a lombkoronák enyhén, szélben lengenek.
- A játékos gyorsulása/lassulása simított, fordulása fokozatos, a füsttest futáskor finoman dől és rugózik.
- A kidőlt fatörzsek saját, hossztengelyhez igazított ütközővel rendelkeznek.
- A fák egyszerű kör alapú blokkolása továbbra is közelítés; a későbbi iterációban pontosabb törzs- és terepütközés szükséges.

## Fájlok
- `world.html`: önálló 3D világdemó.
- `src/world/world-physics.js`: terepmagasság, szigethatár, platform-footprint és érkezés.
- `tests/world-physics.test.js`: terep- és platformgeometria tesztek.

## Elfogadási kritériumok
- Betölt HTTPS-en/localhoston.
- A játékos a kezdőrét és a fő ösvényeket bejárhatja.
- Kamera követi, forgatható és zoomolható.
- Ugrással a kör, doboz és farönk platformok teteje elérhető.
- A látható platformhatár és a collider footprint egyezik.
- A tereptárgyak textúrája a látható oldalfelületeken is folyamatos.
- A homokos és köves utak külön textúrájú, a domborzatra simuló, sík járófelületek; nem kör keresztmetszetű csövek.
- A homokpor csak gyors, talajon futó mozgáskor és homokos útfelületen jelenik meg.
- A kis búvóházak földszintesek, a kijelölt nagyobb házban az emelet továbbra is bejárható.
- A kidőlt fatörzsek ütközése a látható törzs vonalát követi.
- Leeséskor a játékos visszaéledik.
- A fő nagy ház bejárati nyílásán keresztül beléphető, a lépcsőkön fel lehet jutni a felső szintre.
- A felső szinti ablaknyílásokon keresztül ki lehet ugrani, a külső terepre érkezés működik.
- A folyó és a híd vizuálisan elkülönül; a folyó vízfelülete animált.
- Többféle állat és repülő élőlény automatikus mozgást végez.
- Tíz fénygömb egyenként gyűjthető.
- Mobil érintőgombokkal irányítható.
- A világfizika unit tesztjei sikeresek.


## Mozgás és vízfelszín – új iteráció
- A füsttest külön, újrahasznosítható mozgásállapot API-t kap: sebesség, futás és levegőben tartózkodás alapján változik a pára örvénylése, nyúlása és a karok lendülése.
- A Zöldsziget a játékos tényleges mozgásállapotát továbbítja a füsttestnek; a karakter nem csak egyenletesen lebeg, hanem mozgás közben aktívabb, ugráskor megnyújtott füstöt mutat.
- A folyó felszínén négy finoman pulzáló, áttetsző vízgyűrű jelenik meg, amelyek a hullámzó vízfelülettel együtt mozognak.
- Ezek látvány- és animációs elemek; nem jelentenek még vízbe lépést, úszást vagy sodrást.


## Kamera, mobilirányítás és épületfelületek – következő iteráció
- A kamera vízszintes forgatása mellett függőleges orbit-dőlést is kapott, korlátozott tartománnyal, hogy a kamera ne forduljon át a karakter alá.
- Mobilon analóg virtuális joystick vezérli a karaktert; a jobb oldali képernyőterületen húzással vízszintesen és függőlegesen is mozgatható a kamera, külön ugrógombbal.
- A nagy fogadóház korábbi duplikált példányosítása megszűnt; a két egymásra helyezett ház azonos felületei z-fightingot és hibásnak látszó homlokzatokat okozhattak.
- Az ablaküvegek átlátszatlan, kétoldalas felületek lettek, méretük jobban kitölti a nyílásokat. Az épület alapvető külső anyagai kétoldalas renderelést kapnak.
- A változásokat automatizált regressziós ellenőrzések fedik; valódi Android/iOS böngészős ellenőrzés továbbra is szükséges.


## Mobil joystick – hibajavítás
- A joystick külön, fix pozíciójú mobilvezérlő lett, így nem zsugorodik össze az alsó HUD üzenetsávjával.
- A vezérlő a teljes ablakon figyeli a saját pointer-azonosítójának mozgását, így az érintéskövetés nem szakad meg, ha az ujj a joystick körén kívülre csúszik.
- Az érintés felengedése, megszakítása és a pointer capture elvesztése minden esetben nullázza a mozgásvektort.
- A kamera jobb oldali húzásának meglévő logikáját nem módosítottuk.


## Szabad mobilos/asztali irányítás, ütközés és terepfizika – új iteráció
- A mobil joystick lebegő vezérlő: a kijelző bal alsó negyedében bárhol megkezdhető az érintés, a joystick vizuálisan az érintés helyén jelenik meg, és az ujj elmozdulását analóg irányvektorrá alakítja. A megjelenése áttetsző, elengedéskor eltűnik.
- A jobb oldali képernyőterület továbbra is a kamera orbitját kezeli; a mobilos ugrógomb külön marad. Asztali gépen WASD/nyilak és az alsó-bal egérhúzásos analóg vezérlés használható.
- A joystick függőleges tengelyének előre/hátra leképezése megfordult a visszajelzés alapján.
- A karakter a látható fák, kidőlt rönkök, barlangsziklák, tóparti sziklák, házfalak és megemelt platformok ütközőit tiszteletben tartja; a platformok oldala nem járható át, a tetejükre ugrással fel lehet jutni.
- A sziget széle nem vált ki azonnali visszateleportálást: a terep fokozatosan lesüllyed, a karakter a peremen túl leesik, és csak a pálya alá zuhanás után éled újra.
- A tó alatti terep sekély medencévé süllyed, így a vízfelület nem lebeg a domboldal felett.
- A paraméterezett arc hálójának háromszögsorrendje kifelé mutató normálokat ad; ezzel a korábbi belső felület láthatósági hibáját javítjuk.
- Automatikus ellenőrzések fedik a vezérlőzónát, a tengelyleképezést, a leesést, a platformütközést, a tómedencét és az arc hálóindexelését.


## Ütközésfinomítás – új iteráció
- A játékos vízszintes mozgása legfeljebb 0,2 világ-egység hosszú részlépésekre bontva ellenőrzi az akadályokat, így gyors futáskor sem tud könnyen átsiklani vékony ütközőkön.
- Az X és Z tengely külön kerül feloldásra: falnak vagy fának ütközéskor a karakter a szabad tengely mentén tovább tud csúszni.
- A tóparti sziklák külön ütközőlistát kaptak, így nem lehet átsétálni rajtuk.
- A módosítások integrációs regressziós tesztet kaptak.


## Élővilág-viselkedés – új iteráció
- A szarvasok és nyulak önálló, változó célpontú barangolást használnak.
- Smuky közeledésére menekülő állapotba váltanak, gyorsabb mozgással és intenzívebb lábmozgással.
- A folyópart közelében időnként vízhez sétálnak, rövid ideig isznak, majd visszatérnek a barangoláshoz.
- A mozgás minden lépésben a helyi terepmagassághoz igazodik.
- A viselkedési állapotokat integrációs regressziós tesztek ellenőrzik.


## Élővilág-viselkedés – új iteráció
- A szarvasok és nyulak önálló, változó célpontú barangolást használnak.
- Smuky közeledésére menekülő állapotba váltanak, gyorsabb mozgással és intenzívebb lábmozgással.
- A folyópart közelében időnként vízhez sétálnak, rövid ideig isznak, majd visszatérnek a barangoláshoz.
- A mozgás minden lépésben a helyi terepmagassághoz igazodik.
- A viselkedési állapotokat integrációs regressziós tesztek ellenőrzik.


## Úszás és vízhatások – új iteráció
- A játékos a folyó és tó kijelölt vízfelületén úszó állapotba vált; függőleges helyzetét a vízfelszínhez igazítja, a gravitációs talajfogást erre az időre kikapcsolja.
- Vízben a normál járási/futási sebesség 62%-ára lassul, a futásanimáció nem aktiválódik.
- Belépéskor nagyobb, úszás közben időszakos kisebb vízfröccsenés-részecskék jelennek meg.
- Rövid szintetizált csobbanáshang szólal meg; az AudioContext csak felhasználói érintés vagy billentyűzetes interakció után jön létre.
- Az úszó mozgás, a fröccsenés-részecskék és a hang regressziós ellenőrzést kapott. A sodrás, mélységváltozás és parton kimászás további iteráció tárgya.


## Karakter, épület és gyűjthető tárgyak – hibajavítás
- A világdemóban az arc/haj geometriát kizárólag a `createFaceModel` állítja elő; a külön, második hajsapka megszűnt.
- A játékos egységesen 0,78-as méretskálát kap, így könnyebben fér be a házakba és az ajtónyílásokon.
- A fő fogadóház falai közös alapmagasságból épülnek, az emeleti födém és falak azonos alaprajzhoz igazodnak; a tető két egymásba futó nyeregtető-síkból és gerincből áll.
- A fénygömbök felvétele a teljes, kisebb karaktert körülvevő 3D ütközési tartományt használja, ezért a fejjel történő érintkezés is érvényes.
- A folyó hálójának normálvektorai nem számolódnak újra minden képkockában; a vízfelület vertex-animációja megmarad, de csökken a CPU-terhelés.
- Automatizált regressziós ellenőrzés védi az egyszeres hajgenerálást, a játékos méretét, az épületillesztést, a teljes karakteres felvételt és a folyóanimáció optimalizálását.


## Nagyobb világ, tesztkarakter és vízi interakciók
- A pálya alapértelmezett karaktere Bubi, az öt tesztelt Smuki közül; az admin beállításból Bubi, Lili, Ferkó, Zola és Galaxis közül választható.
- A víz sekély peremzónája gázolható, a mélyebb részen úszás indul. A folyó középvonalának érintője enyhe sodrást ad, tóban nincs folyósodrás.
- Úszás közben a SPACE rövid kiemelkedést és csobbanást vált ki; a vízbe lépés és a haladás fröccsenései megmaradnak.
- A Zöldsziget bejárható területe megnőtt, új erdős perem, sziklás gerinc és vízeséses kis medence került bele.
- Négy piros, lefelé mutató nyíl jelöli a későbbi búvóhely-jelölteket. Az admin oldalon egyetlen kapcsolóval elrejthetők/megjeleníthetők.
- A beállítások a böngésző helyi tárhelyén maradnak; ez fejlesztői admin, nem hitelesített, éles jogosultságkezelő felület.


## Fejlesztői búvóhelyrendszer és világadmin
- Négy kijelölt helyen fizikai, bejárható búvóház/menedék épül.
- A játékos az E billentyűvel a közeli, adminban engedélyezett búvóhelyre léphet; ismét E-vel előbújik.
- Elrejtőzés alatt a karakter láthatatlanná válik és az állatok nem reagálnak a játékos jelenlétére.
- A fejlesztői admin minden búvóhely használhatóságát külön kapcsolja, és globálisan a piros helyjelölőket is elrejtheti.
- A beállítások böngészőnkénti localStorage-ban élnek, nem szerveroldali admin jogosultságok.
- Javítva a vízi úszás animáció állapotának megosztása: az animációs ciklus által olvasott swimming állapot most közös változó.


### Stabilizálási javítások: karakter, víz, ház és érintés
- A Zöldsziget egyetlen `createSmuki` karaktergyökeret használ; a régi procedurális Character Core arc és külön statikus hajsapka nem kerül mellé, így nincs duplázott fej és a haj a karakter fej-csoportjához tartozik.
- A vízállapotot a ténylegesen megtett mozgás után újra lekérdezzük. Vízből kilépéskor, ha a karakter a talajszint alá került, a talajkontaktus és a függőleges sebesség azonnal helyreáll.
- A mobil joystick és kameraforgatás külön pointerazonosítót kezel; a két érintés külön pointer capture-rel párhuzamosan használható a bal és jobb alsó képernyőnegyedben.
- A kétszintes ház felső homlokzati ablakainak oldalsó falpilléreit a tényleges nyílásszélességből számítjuk, a tető eresze és gerince pedig a felső fal tetejéhez igazodik.


### Asztali vezérlés, tómegjelenítés és házbejárat finomhangolása
- A függőleges asztali vezérlés megfordítva: W/FEL a karakter hátrafelé (a kamera szerinti lefelé), S/LE előrefelé (felfelé) mozgatja; a vízszintes irányok változatlanok.
- A tó és folyó közös vízanyaga áttetsző, kétoldalas, `depthWrite:false` beállítású, hogy a víz alá kerülő karakter ne tűnjön el a vízfelület mélységírása miatt.
- A kamera célpontja külön, simított vektor; vízben a talajhoz viszonyított magasságot követi, nem a karakter vízi lebegésének teljes kilengését.
- A Smuki méretaránya 0.72-ről 0.56-ra csökkent.
- A főház földszinti ajtónyílása 1.9-ről 2.9 egységnyi méretarányos szélességre nőtt a bejutás megkönnyítésére.


## Házarány, lépcsőjárás és falütközés – javítás
- A fő fogadóház egységes méretezési paramétere nőtt; a karakter teljes modellje egyenletesen, torzítás nélkül kisebb lett.
- A falütközés a karakter méretezett magasságát figyelembe veszi, és a falpaneleket külön kezeli, így az ajtó- és ablaknyílások nem kapnak automatikusan teljes fal-ütközőt.
- A lépcsőfokok külön, járható platformként vannak jelölve. A játékos a tényleges lépcsőfok-footprintre lépve annak felső szintjére emelkedik; a lépcső nem blokkoló fal.
- A vízszintes mozgás továbbra is kis részlépésekben, külön X/Z tengelyen ellenőrzi az ütközést.
- Automatizált regressziós ellenőrzés vizsgálja a méretarányt, a lépcsőfelismerést és a falütközést. A valódi böngészős bejárási próba külön elfogadási teszt.


## Vizuális és többérintéses javítás – új iteráció
- A fő fogadóházat egységes, zárt alsó falszerkezettel, valódi középső bejárati nyílással és az alsó szint fölé közvetlenül illesztett felső födémmel építjük újra.
- A felső szint és a két ferde tetősík egyetlen építészeti tömeget alkot; a lépcső kilenc járható fokból áll, amelyek a belső padlóról a felső szintre vezetnek.
- A Smuky arca a törzs fölé került, a korábbi különálló, túlméretezett második hajkupak eltávolítva; a karakter egyetlen gyökérhez tartozik, egységes méretezéssel.
- Mobilon a joystick és a kamera külön pointer-azonosítót birtokol. A második érintés fogadása nem függ az első érintés típusától vagy sorrendjétől; felengedéskor csak az adott vezérlő állapota szabadul fel.
- Regressziós ellenőrzés vizsgálja a ház szerkezeti elemeit, a lépcsőjárást, a karakterfej illesztését és a két egyidejű pointer útvonalát.
- A böngészős vizuális és tényleges kétujjas elfogadási teszt továbbra is szükséges.


## Touch routing and entrance clearance follow-up
- A kamera/joystick érintésindítás immár a window capture fázisában történik, ezért a HUD feliratai és átlátszó vezérlőrétegei nem nyelik el a kamera második érintését.
- A kamera és a joystick mozgása globális pointermove eseményből, külön pointerId alapján történik; egyik vezérlő felengedése nem állítja le a másikat.
- Az ugrásgomb továbbra is kizárólag az ugrásvezérléshez tartozik, a kamera-segédszöveg viszont nem foglal érintési területet.
- A fogadóház bejárati nyílása 2,5 egység szélesre nőtt a könnyebb belépés érdekében.


## Földszinti bejárhatóság – ütközési korrekció
- Javítva a felső födém ütközésvizsgálata: a földszinten tartózkodó karaktert a felső padló nem blokkolja, ha a karakter teljes magassága a födém alatt marad.
- A platform továbbra is akadályozza a karaktert, ha a testmagasság ténylegesen metszi a födém síkját; a feljutást a függőleges landing/leesésvizsgálat kezeli.
- Ez célzottan a földszinti házba belépést akadályozó korábbi platformütközést javítja.


## Collision and multitouch follow-up
- A földszinten járó karaktert a felső platform alja nem blokkolja, ha a teljes karakter a platform alatt van.
- A kamera és joystick érintése globális capture fázisban, külön pointerazonosítóval működik.
