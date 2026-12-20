# Smuky

Moduláris, újrahasznosítható, saját algoritmusokra épülő karaktergeneráló rendszer és későbbi 3D kalandjáték.

## Alapirány
- Simított, stilizált, mesefilmes 3D karakterek.
- Nincs AI/ML-alapú arcfeldolgozás vagy külső arcfelismerő szolgáltatás.
- A fotó mérési forrás; nem kerül textúraként a kész arcra.
- A karaktergenerátor a játéktól független, újrahasznosítható motor.

## Demo funkciói
- Kameraengedély kérése explicit gombnyomásra.
- Szelfikamera, előlapi/hátlapi kamera váltása.
- Öt vezetett nézet: szemből, balra, jobbra, enyhén felfelé és lefelé.
- Arcrész-lista narancssárga (még nincs rögzítve) és zöld (a nézetet elkészítetted és megerősítetted) állapottal.
- Frontfotón 16 kézzel mozgatható landmark.
- Élő, helyi klasszikus képelemzés: arcterület-javaslat, középre igazítás és kontrasztos szem-/szájkörnyéki jelzések.\n- Négy különálló, forgatható simított 3D arcjelölt és kiválasztás.

**Fontos:** a zöld jelzés jelenleg a nézet kézi rögzítését és megerősítését jelenti, nem automatikus szem-/orr-/száj-felismerést. A 16 landmark kezdőpozíciója csak sablon, ezért generálás előtt kézi pontosítás szükséges. Az automatikus, saját klasszikus CV-alapú arckövetés még fejlesztendő.

## Demo
Ha a GitHub Pages aktív: https://zsopro.github.io/Smuky/

A kamera használatához HTTPS vagy localhost szükséges. A fotók és kameraképek a böngésző memóriájában maradnak; nincs képfeltöltési végpont. A Three.js könyvtár CDN-ről töltődik be.

## Tesztelés
```bash
npm test
```

A GitHub Actions minden main push és pull request esetén futtatja a Node unit teszteket.

## Dokumentáció
- [Projekt alapelvek](docs/PROJECT_CHARTER.md)
- [Architektúra](docs/ARCHITECTURE.md)
- [Modul- és fájltérkép](docs/FILE_MAP.md)
- [Függőségek és kapcsolatok](docs/DEPENDENCIES.md)
- [Fejlesztési terv](docs/ROADMAP.md)
- [Tesztelési stratégia](docs/TEST_STRATEGY.md)
- [Változásnapló](CHANGELOG.md)

## Adatvédelem
A karakterfotók nem kerülhetnek naplóba, analitikába, URL-be vagy külső szolgáltatáshoz. Más személy fotójának feldolgozásához az illető hozzájárulása szükséges.

## Élő arcfelvételi útmutatás
A kamera képkockáit helyben elemzi a rendszer. Az arcterületből a szem-, szemöldök-, orr- és szájkörnyéki kontrasztos részletekhez javaslatot készít, majd nézetenkénti útmutatást ad. A frontális nézetnél a középre igazítást, arcméretet, két szemkörnyéket és a szájkörnyéket ellenőrzi. Az oldalnézetnél a szemkörnyékek közötti aszimmetria csak heurisztikus jel. A fel/le billentés automatikus felismerése még nem megbízható, ezért ott a felhasználó vizuális ellenőrzése szükséges. A jelölések nem anatómiai landmarkok és nem biometrikus azonosítás.


## Zöldsziget – első bejárható világ
A különálló világdemó a [world.html](./world.html) oldalon nyitható meg. A világ domborzatos szigetet, erdőt, tavat, falut, kilátót, rejtett barlangot, ugróplatformokat és tíz gyűjthető fénygömböt tartalmaz. A játékos a Smuky füsttest-adaptert és a Character Core arcmeshét használja. Leeséskor a kezdőrétre éled újra.

A platformok ütközési footprintje a látható felső felülethez igazodik; a terep és a tereptárgyak procedurális UV-textúrákat kapnak. Mobilon érintőgombokkal lehet mozogni és ugrani, a kamerát a jobb oldali húzással lehet forgatni.

**Demó:** https://zsopro.github.io/Smuky/world.html (a GitHub Pages publikálásához a változtatásokat a publikált ágra kell integrálni).

Részletek: [Zöldsziget fejlesztési terv](docs/GREEN_ISLE_WORLD.md).


## Zöldsziget – élővilág és bejárható épületek
A Zöldsziget következő fejlesztési köre nagyobb, kétszintes, bejárható házakat, lépcsőket, nyitott ablakokon át történő kiugrást, kanyargó animált folyót, gyaloghidat, sűrűbb erdőt és automatikusan mozgó szarvasokat, nyulakat, madarakat és pillangókat ad a világhoz. A részletes állapot és az ismert korlátozások a [Zöldsziget dokumentációban](docs/GREEN_ISLE_WORLD.md) találhatók.


## Zöldsziget – természetes utak és mozgás
A világban a homokos erdei ösvények és a település köves-kavicsos útburkolata külön textúrájú, a domborzatra simuló felület. A településen földszintes búvóházak és néhány emeletes épület váltakozik; az erdőben kidőlt fatörzsek is akadályozzák a haladást. Gyors futáskor a homokos ösvényen rövid porfelhő keletkezik. A karakter gyorsulása, fordulása, a madarak repülése és a lombkoronák mozgása finomított.
