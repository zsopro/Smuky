# Smuky – projektalapító dokumentum

## Küldetés
Fényképek alapján felismerhető, játékos, stilizált karaktereket előállító technológia létrehozása. A karaktergeneráló rendszer önálló, más alkalmazásokban is újrahasznosítható komponens legyen.

## Alapelvek
1. **Modularitás:** egy modul egy jól körülhatárolt felelősségért felel.
2. **Leválasztás:** a karaktergenerátor nem függhet a Smuky játékmenetétől.
3. **Újrahasznosíthatóság:** dokumentált bemenet/kimenet és stabil API.
4. **Adatvédelem:** alapértelmezésben helyi képfeldolgozás; külső AI csak tudatosan kiválasztott és dokumentált adatfolyammal.
5. **Tesztelhetőség:** egység-, integrációs és regressziós tesztek.
6. **Visszakövethetőség:** fájlok, modulok, függőségek, döntések és változások dokumentálása.
7. **Fokozatosság:** működő, ellenőrizhető lépések; nincs késznek nyilvánítás teszteredmény nélkül.

## Karakterkoncepció
- Felismerhető, stilizált arc.
- Egységes, játékos testarányok.
- Variálható ruhaszín, ruházat és kiegészítők.
- Később exportálható karaktermodell.
- Képfrissítéskor új karakterverzió és visszakövethető előzmény.

## Jelenlegi korlát
Az első webes demo technikai megjelenítési próba: a feltöltött képet egy procedurális 3D figura fejére vetíti. Nem végez AI-alapú arcfelismerést, arcrekonstrukciót vagy teljes fotóalapú 3D modellgenerálást.

## Első prototípuson kívül
Fiókrendszer, felhőszinkron, szerveres képfeltöltés, valódi AI-modell, 3D mesh rekonstrukció és játékmenet.