# Változásnapló

## 0.3.0 – Simított mesefilmes arcmodell
- A fejfelület mellé különálló, geometriai szemeket, íriszeket, pupillákat, szemöldököket, orrot, szájat és füleket építő `createFaceModel` került.
- A Three.js továbbra is injektált függőség; a karakter Core rendererfüggetlen marad.
- Az anyagok kívülről megadhatók, előkészítve a bőr/haj/szem/ruha megjelenési rendszer későbbi bővítését.
- Bővültek a geometriai és arcmodell-egységtesztek.
- Frissült a fájltérkép, függőségi leírás, roadmap és tesztstratégia.
- A böngészős integráció és vizuális ellenőrzés még hátravan.

## 0.2.0 – Karaktergeneráló motor alapjai
- Rögzítve a saját, AI/ML nélküli képfeldolgozási és geometriai irány.
- Hozzáadva a normalizált arclandmark-adatmodell és az arcparaméterek származtatása.
- Hozzáadva a determinisztikus, négyváltozatos arcjelölt-generálás.
- Hozzáadva a parametrikus 3D fejfelület első alapja.
- Hozzáadva a helyi fényerő-, kontraszt- és élességmérés.
- Hozzáadva a Node beépített tesztfuttatójára épülő unit tesztcsomag.
- A régi fotótextúrás demo továbbra is csak korábbi prototípus; az új geometriai motorral még nincs összekötve.

## 0.1.0 – Első prototípus
- Statikus fotófeltöltő és procedurális 3D bemutató.
- Alap projekt- és fejlesztési dokumentáció.
