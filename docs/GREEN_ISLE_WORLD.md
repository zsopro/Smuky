# Zöldsziget – élő, bejárható világ (következő fejlesztési kör)

## Irány és hangulat
Barátságos, mesefilmes, stilizált 3D sziget lekerekített low-poly formákkal, lágy fényekkel, természetes, de élénk színekkel. A Smuky karakter lebegő füsttesttel, nem hagyományos lábakkal jelenik meg.

## Területek
- Kezdőrét és fő ösvény.
- Mohás erdő és virágos tisztások.
- Türkiz tópart, átléphető kövek és széles, kanyargó folyó.
- Fából épített gyaloghíd a folyó fölött.
- Farönk- és sziklaugró útvonalak.
- Színes kis falu és több új, nagyobb, kétszintes ház.
- Bejárható házbelsők, lépcsős feljárók, felső szint és nyitott ablakokon át lehetséges kiugrás.
- Gombás domb, emelt platformok.
- Sziklás kilátó és fa híd.
- Rejtett barlangbejárat és eldugott fénygömb.

## Játékmenet
- Harmadik személyű mozgás, WASD/nyilak vagy mobil érintőgombok.
- Ugrás SPACE-szel vagy a nagy mobilgombbal.
- Egérrel vagy érintéssel forgatható követő kamera, görgővel zoom.
- Tíz fénygömb gyűjthető.
- Automatikusan barangoló szarvasok és nyulak, repülő madarak, virágok körül lebegő pillangók.
- Sűrűbb erdőfoltok és változatosabb természetes környezet.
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
- A házak belső padlója, emelete és lépcsőfokai a platform-landolási rendszert használják.
- A folyó felszíne hullámzik; a víz jelenleg látványelem, nem úszás- vagy sodrásrendszer.
- A vadállatok mozgása procedurális és automatikus; a jelenlegi modellek stilizált prototípusok.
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
- Leeséskor a játékos visszaéledik.
- A fő nagy ház bejárati nyílásán keresztül beléphető, a lépcsőkön fel lehet jutni a felső szintre.
- A felső szinti ablaknyílásokon keresztül ki lehet ugrani, a külső terepre érkezés működik.
- A folyó és a híd vizuálisan elkülönül; a folyó vízfelülete animált.
- Többféle állat és repülő élőlény automatikus mozgást végez.
- Tíz fénygömb egyenként gyűjthető.
- Mobil érintőgombokkal irányítható.
- A világfizika unit tesztjei sikeresek.
