# Smuky

Moduláris, újrahasznosítható, saját algoritmusokra épülő karaktergeneráló rendszer és későbbi 3D kalandjáték.

> Jelenlegi állapot: korai böngészős karakterbemutató és a karaktergeneráló motor első, tesztelhető alapmoduljai. A teljes fotóvezérelt arcrekonstrukció és a játszható világ még fejlesztés alatt áll.

## Alapirány
- AI/ML-alapú arcfeldolgozás és külső arcfelismerő szolgáltatás nem része a tervnek.
- Saját, determinisztikus képfeldolgozás és geometriai paraméterezés készül.
- A fotó a karakter jellemzőinek mérésére szolgál; nem egyszerűen textúraként kerül a 3D fejre.
- A karakterek egységes, stilizált, alacsonyabb mesefilmes testarányokat kapnak.
- Négy közeli geometriai változat készül, amelyek közül a felhasználó választ, majd finomíthat.
- A fotók feldolgozása helyben történik; szerverre feltöltés nem cél.
- A karaktergenerátor a játéktól független, más projektekben is újrahasznosítható.

## Aktuális fejlesztési alap
- Normalizált, kézzel igazítható arclandmark-adatmodell.
- Arányokból származtatott arcparaméterek.
- Determinisztikus, négyváltozatos jelöltgenerálás.
- Parametrikus 3D fejfelület és különálló geometriai arcvonások (szemek, íriszek, pupillák, szemöldökök, orr, száj, fülek).
- Simított, mesefilmes arcmodell, cserélhető anyagokkal; a fotó nem kerül textúraként a kész arcra.
- Helyi fény-, kontraszt- és élességvizsgálat a fotóminőséghez.
- Node beépített tesztfuttatóval futtatható unit tesztek.

## Demo
A GitHub Pages bekapcsolása után: https://zsopro.github.io/Smuky/

A jelenlegi `index.html` korai vizuális prototípus, amely még fotótextúrát illeszt egy egyszerű fejre. Nem szabad összekeverni az új, geometriai alapú motorral. A két megoldás közötti átállás külön fejlesztési feladat.

## Tesztelés
```bash
npm test
```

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
