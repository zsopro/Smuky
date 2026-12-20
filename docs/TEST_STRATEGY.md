# Tesztelési és regressziós stratégia

## Tesztrétegek
1. **Unit:** landmark-validáció, arányképzés, determinisztikus változatok, minőségmérés.
2. **Geometry:** mesh-topológia, véges koordináták, normálok, paraméterhatárok.
3. **Integration:** fotó → minőségvizsgálat → arcpontok → arcparaméterek → négy jelölt → render.
4. **Visual regression:** rögzített landmark-készletek és kameraállások összehasonlítása.
5. **E2E:** gyors/pontos fotózás, kiválasztás, finomítás, mentés és törlés.
6. **Privacy:** fotó nem kerül hálózati kérésbe, naplóba vagy URL-be.
7. **Compatibility:** mobil és asztali böngészők, kameraengedély megtagadása, eltérő képarányok.

## Kötelező regressziós ellenőrzések
- Hiányos, hibás és tartományon kívüli arcpontok elutasítása.
- Azonos bemenet és seed azonos négy jelöltet ad.
- Minden paraméter a megengedett tartományban marad.
- Mesh minden csúcsa véges; nincs NaN vagy Infinity.
- A mesh indexei érvényesek és normáljai kiszámíthatók.
- Alul-/túlexponált és életlen fotó érthető visszajelzést kap.
- Fotócsere és törlés után a korábbi képadat felszabadul.
- A fotó nem hagyja el a böngészőt.

## Jelenlegi automatizált tesztek
- `npm test`: landmark-validáció, arcparaméterek, négy jelölt, hibás bemenet és képpont-alapú minőségmérés.
- A 3D mesh tesztje és böngészős vizuális ellenőrzése még hiányzik.

## Elfogadási kritérium
A tesztek zöld futása önmagában nem bizonyítja az emberi hasonlóságot. A karaktergenerátor csak valós, hozzájárulással használt tesztfotókon végzett felhasználói összehasonlítás után fogadható el.
