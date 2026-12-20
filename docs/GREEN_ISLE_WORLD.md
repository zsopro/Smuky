# Zöldsziget – első bejárható világ

## Irány és hangulat
Barátságos, mesefilmes, stilizált 3D sziget lekerekített low-poly formákkal, lágy fényekkel, természetes, de élénk színekkel. A Smuky karakter lebegő füsttesttel, nem hagyományos lábakkal jelenik meg.

## Területek
- Kezdőrét és fő ösvény.
- Mohás erdő és virágos tisztások.
- Türkiz tópart, átléphető kövek.
- Farönk- és sziklaugró útvonalak.
- Színes kis falu.
- Gombás domb, emelt platformok.
- Sziklás kilátó és fa híd.
- Rejtett barlangbejárat és eldugott fénygömb.

## Játékmenet
- Harmadik személyű mozgás, WASD/nyilak vagy mobil érintőgombok.
- Ugrás SPACE-szel vagy a nagy mobilgombbal.
- Egérrel vagy érintéssel forgatható követő kamera, görgővel zoom.
- Tíz fénygömb gyűjthető.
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
- A fák egyszerű kör alapú blokkolása jelenleg közelítés; a későbbi iterációban pontosabb törzs- és terepütközés szükséges.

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
- Tíz fénygömb egyenként gyűjthető.
- Mobil érintőgombokkal irányítható.
- A világfizika unit tesztjei sikeresek.
