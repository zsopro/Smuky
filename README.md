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

## Első bejárható világ – Zöldsziget
A karakterlabor mellett külön fejlesztési ágon elindult az első játékvilág prototípusa. Nyisd meg a world.html oldalt HTTPS-en vagy localhoston. A Zöldsziget egy simított, mesefilmes low-poly sziget ösvényekkel, tóval, kis faluval, ugrálható farönkökkel/kövekkel/gombákkal és nyolc gyűjthető fénygömbbel. A játékos jelenleg ideiglenes figura; a következő integrációs lépés a karakter Core bekötése. Részletek: docs/GREEN_ISLE_WORLD.md.

## Karakterstílus – füstlény
A karakterlabor négy jelöltjének előnézete mostantól a Smuky saját lebegő szellemtest-koncepcióját használja: nagy személyes fej, kis felsőtest és kezek, hagyományos lábak nélkül, rétegzett és animálható füstfarokkal. A `src/character/smoke-body.js` újrahasznosítható Three.js adapter. Az arcpontokhoz enyhe, állítható kétoldali szimmetria-korrekció is elérhető.

A frontfotó betöltésekor a helyi klasszikus képelemző megpróbál arcterületet javasolni, és ennek keretén belül automatikusan elhelyezi a 16 szerkeszthető kiinduló arcpontot. Sikertelen javaslat esetén a kézi sablon marad. A pontok minden esetben ellenőrizhetők és húzhatók.

### Automatikus, stabil nézetrögzítés
A kamera a frontális és a bal/jobb oldalnézeti lépésnél három egymást követő megfelelő képelemzési eredmény után automatikusan készít helyi fotót, majd továbblép a következő útmutatásra. A fel/le billentési lépések továbbra is kézi rögzítést igényelnek, mert a jelenlegi klasszikus 2D heurisztika nem választja szét megbízhatóan a fej pitch mozgását és a kamera dőlését. A kézi felvétel minden lépésnél elérhető marad.
