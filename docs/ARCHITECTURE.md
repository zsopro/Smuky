# Architektúra – saját algoritmusú karaktergenerátor

## Alapelv
A Smuky karaktergeneráló motorja nem használ AI/ML-alapú arcfelismerést, generatív modellt vagy külső arcfeldolgozó szolgáltatást. Helyi, determinisztikus képfeldolgozásból, felhasználó által ellenőrizhető arcpontokból és parametrikus geometriából építkezik.

## Rétegek
- **Character Core:** technológiafüggetlen, verziózott karakteradatok és validáció.
- **Capture & Guidance:** kameraengedély, vezetett felvétel, gyors és többnézetes mód.
- **Image Quality:** helyi fényerő-, kontraszt- és élességmérés; nem azonosít személyt.
- **Landmark Editor:** arcpontok kézi/vezetett elhelyezése és ellenőrzése.
- **Face Geometry Engine:** arányok származtatása, négy kontrollált változat és 3D fejgeometria.
- **Body Engine:** egységes stilizált test, végtagok és kéz.
- **Appearance Engine:** bőr-, haj-, szemöldök-, ruha- és kiegészítő-anyagok.
- **Rendering Adapter:** Three.js-alapú megjelenítés.
- **Animation:** alap karakterállapotok és mozgás.
- **Persistence:** helyi mentés, verziózás, export/import.
- **Game Adapter:** a karaktergenerátortól különálló játéklogika.

## Adatfolyam
1. Gyors vagy pontos fotózási mód kiválasztása.
2. Helyi képkészítés és minőségi ellenőrzés.
3. Arc kivágása/igazítása és arcpontok ellenőrzése.
4. Normalizált arányok származtatása.
5. Négy, egymáshoz közeli geometriai jelölt generálása.
6. Felhasználói kiválasztás és finomhangolás.
7. 3D fej + egységes test + megjelenés összeállítása.
8. Helyi mentés vagy export.

## Korlátok
Egyetlen 2D fotóból a rejtett oldalak és valódi mélységek nem mérhetők közvetlenül. A gyors mód ezért becslést ad; a pontos mód több nézetből dolgozik. Az automatikus, megbízható arcpont-észlelés saját klasszikus képfeldolgozó algoritmust igényel, és amíg ez nincs igazolva, kézi arcpont-ellenőrzés szükséges. A rendszer nem állíthatja, hogy az arcfelismerés már teljesen automatikus.

## Architektúra-szabályok
- A Core nem importálhat UI- vagy renderer-kódot.
- A Face Geometry Engine nem függhet a játéktól.
- A képfeldolgozás böngészőben, helyben történik.
- A fotó nem kerülhet hálózati kérésbe, naplóba vagy analitikába.
- A bizonytalan mérések confidence/quality jelzést kapnak, és felhasználói ellenőrzést kérnek.
- Minden geometriai jelölt reprodukálható seed és bemeneti paraméterek mellett.
- Minden új modulhoz unit és integrációs teszt tartozik.

## Technológiai irány
JavaScript ES modules + Three.js; a Core és a mérési algoritmusok rendererfüggetlenek maradnak. TypeScriptre váltás később külön döntés.
