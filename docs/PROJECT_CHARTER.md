# Smuky – projektalapító dokumentum

## Küldetés
Fényképek alapján felismerhető, játékos, stilizált karaktereket előállító technológia létrehozása. A karaktergeneráló rendszer önálló, más alkalmazásokban is újrahasznosítható komponens legyen.

## Alapelvek
1. **Modularitás:** egy modul egy jól körülhatárolt felelősségért felel.
2. **Leválasztás:** a karaktergenerátor nem függhet a Smuky játékmenetétől.
3. **Újrahasznosíthatóság:** dokumentált bemenet/kimenet és stabil API.
4. **Saját algoritmus:** nincs AI/ML-alapú arcfeldolgozás vagy külső arcfelismerő szolgáltatás. Klasszikus képfeldolgozás, ellenőrizhető arcpontok és parametrikus geometria készül.
5. **Adatvédelem:** alapértelmezésben helyi képfeldolgozás; személyes fotó nem kerülhet szerverre.
6. **Tesztelhetőség:** egység-, integrációs és regressziós tesztek.
7. **Visszakövethetőség:** fájlok, modulok, függőségek, döntések és változások dokumentálása.
8. **Fokozatosság:** működő, ellenőrizhető lépések; nincs késznek nyilvánítás teszteredmény nélkül.

## Karakterkoncepció
- Felismerhető, mesefilmes, emberhez hasonló arc.
- Egységes, alacsonyabb, játékos testarányok.
- Variálható bőr-, haj-, szemöldök-, ruha- és kiegészítőszínek.
- Négy közeli geometriai jelölt és felhasználói kiválasztás.
- Később exportálható karaktermodell.
- Képfrissítéskor új karakterverzió és visszakövethető előzmény.

## Jelenlegi korlát
Az első webes demo technikai megjelenítési próba: a feltöltött képet egy procedurális 3D figura fejére vetíti. Az új geometriai motor első moduljai elkészültek, de a teljes automatikus arcpont-észlelés, a vezetett fotózás és a teljes 3D karakterlabor még nincs kész.

## Első prototípuson kívül
Fiókrendszer, felhőszinkron, szerveres képfeltöltés és a teljes játékmenet.
