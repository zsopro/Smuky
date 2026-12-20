# Fejlesztési terv

## S00 – Alapozás és prototípus
- [x] Repository és alapdokumentáció.
- [x] Fotófeltöltő demo és procedurális 3D előnézet.
- [ ] Böngészős kézi teszt több eszközön.
- [ ] GitHub Pages publikálás ellenőrzése.

## S01 – Projektváz és minőségi kapuk
- [ ] TypeScript/Vite projektváz.
- [ ] Modulhatárok és publikus interfészek.
- [ ] Lint, típusellenőrzés, automatikus tesztek CI-ben.
- [ ] Determinisztikus tesztkörnyezet.

## S02 – Karakteradat-modell
- [ ] Verziózott Character DTO.
- [ ] Validáció és migráció.
- [ ] Karakterprofil, ruházat és színvariánsok.

## S03 – Fotó-előkészítés
- [ ] Helyi képbetöltés és orientációkezelés.
- [ ] Arc kivágása/pozicionálása.
- [ ] Adatvédelmi és hibakezelési tesztek.

## S04 – Arcazonosságot őrző generálás
- [ ] AI/3D rekonstrukciós megoldások összehasonlítása.
- [ ] Szolgáltatófüggetlen adapter.
- [ ] Arc-hasonlósági és vizuális minőségértékelés.
- [ ] Felhasználói jóváhagyás és újragenerálás.

## S05 – 3D modell és export
- [ ] Egységes test és cserélhető ruházat.
- [ ] Anyagok és alapanimációk.
- [ ] GLB/glTF export és visszaimport teszt.

## S06 – Újrahasznosítható csomag
- [ ] Rendererfüggetlen Core.
- [ ] Verziózott publikus API.
- [ ] Integráció egy másik tesztalkalmazásban.

## S07 – Mobil és Smuky játék
- [ ] Mobilcsomagolási próba.
- [ ] Helyi profil- és karaktertárolás.
- [ ] Játékbeli integráció külön alkalmazásrétegként.

Szakasz csak sikeres ellenőrzés és dokumentált elfogadási kritériumok után zárható le.