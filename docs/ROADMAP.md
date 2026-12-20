# Fejlesztési terv

A Smuky elsődleges célja a felismerhető, simított, stilizált 3D karaktergenerálás. A játékvilág fejlesztése csak a karaktergenerátor elfogadható működése után indul.

## C00 – Alapozás és korábbi demo
- [x] Repository és alapdokumentáció.
- [x] Korai fotófeltöltő és procedurális 3D bemutató.
- [ ] Régi textúra-demo leváltása az új geometriai karakterlaborral.

## C01 – Karakter Core és mérési alapok
- [x] Normalizált arclandmark-adatmodell és validáció.
- [x] Arcparaméterek származtatása arcpontokból.
- [x] Determinisztikus négyváltozatos jelöltgenerálás.
- [x] Helyi képminőség-elemzés első változata.
- [x] Első unit tesztek.
- [x] Paraméterezett fejfelület és különálló alap arcvonások (szem, írisz, pupilla, szemöldök, orr, száj, fül).
- [ ] Valós tesztképekkel kalibrált landmark- és paramétertartományok.
- [ ] Arcparaméterek teljes körű, vizuálisan kalibrált leképezése a 3D mesh arcvonásaira.

## C02 – Vezetett fényképezés
- [ ] Kameraengedély és élő előnézet.
- [ ] Gyors, frontális felvétel.
- [ ] Pontos, többnézetes felvétel ugyanazon adatfolyamon.
- [ ] Fény, kontraszt, élesség és képkivágás visszajelzése.
- [ ] Helyi képtárolás és törlés.

## C03 – Arcpontok és geometriai rekonstrukció
- [ ] Saját, nem ML-alapú arcpont-javasló algoritmus.
- [ ] Kézi korrekciós felület és bizonytalansági jelzések.
- [ ] Szimmetria- és többnézetes illesztés.
- [ ] Négy geometriai változat 3D előnézete.
- [ ] Felhasználói kiválasztás, finomhangolás és újragenerálás.

## C04 – Teljes karakter
- [ ] Egységes mesefilmes test és fej illesztése.
- [ ] Karok, kezek, lábak és alapmozgás.
- [ ] Bőr/haj/szemöldök/ruha/kiegészítő színcsoportok.
- [ ] Helyi mentés és karakteradat-verziózás.
- [ ] GLB export és visszaimport teszt.

## C05 – Karaktergenerátor elfogadása
- [ ] Különböző korú és arcformájú önkéntes tesztalanyokkal ellenőrzés.
- [ ] Hasonlósági felhasználói értékelés és torzulási hibák javítása.
- [ ] Mobil és asztali teljesítményteszt.
- [ ] Adatvédelmi és regressziós tesztek.
- [ ] Újrahasznosítható, dokumentált publikus API.

## C06 – Smuky játék
- [ ] Játékos irányítása és animáció.
- [ ] Első kis bejárható tesztterület.
- [ ] Karakterek elhelyezése és megtalálása.
- [ ] Profil, gyűjtemény és mentés.
- [ ] Nagyobb világ és további játékrendszerek.

Szakasz csak sikeres ellenőrzés és dokumentált elfogadási kritériumok után zárható le.
