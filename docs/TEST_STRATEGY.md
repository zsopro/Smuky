# Tesztelési és regressziós stratégia

## Tesztrétegek
1. **Unit:** karakteradat-validáció, képfeldolgozó segédek, transzformációk.
2. **Integration:** képbetöltés → karakterépítés → renderelés.
3. **Visual regression:** rögzített tesztképek és kameraállások összehasonlítása.
4. **E2E:** feltöltés, előnézet, új kép, hibaállapotok.
5. **Privacy:** fotó nem kerül hálózati kérésbe, naplóba vagy URL-be.
6. **Compatibility:** mobil és asztali böngészők, eltérő képarányok.

## Kötelező regressziós ellenőrzések
- JPEG/PNG betöltése.
- Nem támogatott fájl és túl nagy kép kezelése.
- Üres állapot és új kép kiválasztása.
- 3D jelenet inicializálása és erőforrások felszabadítása.
- Kamera forgatása és méretezés.
- Fotócsere után a régi textúra felszabadítása.
- Hálózati napló ellenőrzése: a kép nem hagyja el a böngészőt.

## Elfogadási kritérium
A demo egyszeri megnyílása nem elegendő a kész állapothoz. A tesztek eredményét, környezetét és ismert korlátait rögzíteni kell.

## Jelenlegi állapot
A statikus prototípushoz még nincs automatizált tesztcsomag. Kézi ellenőrzés szükséges.