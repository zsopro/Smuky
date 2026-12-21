# Character Engine – felhasználói elfogadási teszt

## Tesztkörnyezet
- Nyisd meg a GitHub Pagesen a Character Engine tesztoldalt és a Fotóalapú Karakterstúdiót.
- Első körben asztali Chrome/Edge, majd Android Chrome; jegyezd fel az eszköz és böngésző verzióját.
- A fotótesztekhez kizárólag saját vagy kifejezetten tesztelésre engedélyezett képet használj. A képek helyben maradnak.

## A. Stabilitás és geometria
- [ ] Mind az öt fejforma és mindkét hajstílus hiba nélkül betölt.
- [ ] A kiegészítők cseréje nem hagy hátra régi mesh-eket.
- [ ] A karakter minden nézetből teljes 3D testként jelenik meg; nincs véletlenül megfordult felület.
- [ ] A szem, szemöldök, orr és száj aránya változik, ha eltérő mért arckarakter-profilt töltesz be.
- [ ] Nincs látható mesh-szakadás, villogás, NaN, eltűnő felület vagy indokolatlan árnyék.
- [ ] Mobilon a forgatás, nagyítás és vezérlők nem fedik el egymást.

## B. Animáció és viselkedés
- [ ] Idle, wave, cheer, look és turn akciók lejátszhatók.
- [ ] Akcióváltáskor nincs hirtelen ízületi ugrás; az átmenet befejeződik.
- [ ] Mind a hat arckifejezés láthatóan különbözik.
- [ ] A tekintet balra, középre és jobbra állítható.
- [ ] A kézi és automatikus pislogás nem hagyja zárva a szemet.
- [ ] Hosszabb használat után sincs fokozatos időeltérés vagy animációs akadás.

## C. Fotóalapú arcgenerálás
- [ ] Éles, szemből készült portréval a képminőség-jelzés értelmes.
- [ ] Gyengébb fényű és enyhén elfordított portrénál figyelmeztet, nem állít biztos anatómiai felismerést.
- [ ] A 16 javasolt pont látható és külön-külön mozgatható.
- [ ] A pontok visszaállítása visszaállítja az automatikus javaslatot.
- [ ] Szemüveges, szakállas, világos és sötétebb bőrtónusú tesztképnél ellenőrizd a javaslatokat; a hibás pontokat kézzel javítsd.
- [ ] A négy 3D arcjelölt mind megjelenik, eltérő, de azonos személyhez közelítő arányokkal.
- [ ] A kiválasztott profil JSON-ként menthető és később visszaolvasható.
- [ ] A fotó nem kerül a profil JSON-ba, és a hálózati panelen nem látszik fotófeltöltés.

## D. Többnézetes testrekonstrukció
- [ ] Azonos léptékű front- és oldalnézetből nem üres, forgatható térfogat keletkezik.
- [ ] Hátul- és háromnegyedes nézet módosítja a vizuális burkot.
- [ ] A küszöb és felbontás változtatása kiszámíthatóan módosítja a modellt.
- [ ] Összetett háttér esetén a felhasználó észreveszi a sziluetthibát, és új referenciát készít.
- [ ] A modell megjelenítési célra használható; 3D nyomtatási/manifold minősítést nem szabad feltételezni.

## E. Export, import és profilmentés
- [ ] GLB export elkészül, és a fájl megnyílik Bambu Studio-n kívüli GLB nézegetőben vagy Three.js viewerben.
- [ ] A Character Engine oldalon a GLB visszaimport teszt sikeres.
- [ ] A visszaimportált modell mérete, anyagai, színei és ízületi csoportjai megmaradnak.
- [ ] Hibás GLB fejlécet és hibás geometriát az import elutasítja.
- [ ] A JSON profil mentése, betöltése, listázása és törlése működik a tárolóadapterrel.
- [ ] Ismeretlen profilverziót a rendszer egyértelmű hibával utasít el.

## Eredménylap
Minden hibához rögzítsd:
- tesztpont azonosítója;
- böngésző/eszköz;
- pontos reprodukciós lépések;
- várt és tényleges eredmény;
- képernyőkép vagy rövid videó;
- súlyosság (blokkoló / jelentős / kisebb).

## Ismert műszaki határok
- A fotóelemzés klasszikus, helyi képfeldolgozás. A landmarkok javaslatok, nem automatikusan igazolt anatómiai pontok.
- A pislogás külön felső és alsó 3D szemhéj-geometriát mozgat; stilizált megoldás, nem teljes anatómiai szemhéjrig.
- A többnézetes motor sziluettalapú visual hull rekonstrukció. Nem rekonstruál minden takart konkáv részletet, és nem garantál gyártásra alkalmas manifold hálót.
- A GLB visszaimportot a böngészőben, a ténylegesen használt Three.js verzióval is ellenőrizni kell.
- A szerveroldali fiókszinkron, mobilos adatvédelmi és kiadási elfogadás külön platformintegrációs feladat.
