# Smuky

Moduláris, újrahasznosítható karaktergeneráló rendszer és későbbi 3D kalandjáték.

> Jelenlegi állapot: koncepció + első böngészős karakterbemutató (prototípus). A fotóból történő valódi, AI-alapú, felismerhető 3D arc- és modellrekonstrukció még nincs bekötve.

## Célok
- Fényképből felismerhető, stilizált karakter készítése.
- Egységes testarányok, variálható ruhák és kiegészítők.
- A karaktergenerátor leválasztása a Smuky játékmenetéről, hogy más projektek is használhassák.
- Helyi adatkezelés: a feltöltött kép a prototípusban a böngészőben marad, nem kerül szerverre.
- Moduláris architektúra, dokumentált függőségek, regressziós tesztek és változáskövetés.

## Demo
A GitHub Pages bekapcsolása után: https://zsopro.github.io/Smuky/

A demo jelenleg a feltöltött fotót textúraként használja egy egyszerű, böngészőben felépített 3D figura fején. Ez vizuális technikai próba, nem valódi AI-alapú arcrekonstrukció és nem exportálható, teljes értékű 3D karaktermodell.

## Dokumentáció
- [Projekt alapelvek](docs/PROJECT_CHARTER.md)
- [Architektúra](docs/ARCHITECTURE.md)
- [Modul- és fájltérkép](docs/FILE_MAP.md)
- [Függőségek és kapcsolatok](docs/DEPENDENCIES.md)
- [Fejlesztési terv](docs/ROADMAP.md)
- [Tesztelési stratégia](docs/TEST_STRATEGY.md)
- [Változásnapló](CHANGELOG.md)

## Helyi futtatás
A demo statikus weboldal. Nyisd meg a repository gyökerében lévő `index.html` fájlt böngészőben, vagy futtasd például a `python -m http.server 8000` parancsot, majd nyisd meg a `http://localhost:8000` címet. A Three.js modul CDN-ről töltődik be, ezért internetkapcsolat szükséges.

## Fontos adatvédelmi megjegyzés
A demó fotófeldolgozása kliensoldali. Ne tölts fel más személyről képet az illető hozzájárulása nélkül. A későbbi AI-szolgáltatás kiválasztásakor külön ellenőrizni kell az adatfeldolgozást, megőrzési időt, továbbítást és törlést.