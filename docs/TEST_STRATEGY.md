# Tesztelési és regressziós stratégia

## Automatizált tesztek
- Landmark-validáció, arcparaméterek és négy determinisztikus jelölt.
- Mesh csúcspontok, indexek és normálok.
- Arcvonásokat tartalmazó 3D csoport felépítése.
- Ötnézetes capture session: kezdeti narancssárga állapot, megerősített nézetek zöldre váltása, hibás és meg nem erősített bemenet elutasítása.
- Képminőség-elemzés érvényes és hibás képadaton.

Futtatás: `npm test`.

## Böngészős kézi elfogadási teszt
1. HTTPS-en vagy localhoston nyisd meg a demót.
2. Kamera indítása gomb → böngésző engedélykérése. Elutasítás esetén jelenjen meg érthető hiba.
3. Engedélyezés után előlapi kamera és tükrözött szelfikép jelenjen meg.
4. Kamera váltása kapcsoljon a másik elérhető kamerára.
5. Ellenőrizd az öt lépés sorrendjét: front, bal, jobb, fel, le.
6. Minden lépésnél a hozzá tartozó arcrészek narancssárgák legyenek, rögzítés után zöldüljenek.
7. Az öt nézet után a kamera álljon le, a frontfotó és a 16 húzható mérési pont jelenjen meg.
8. Mozgasd a pontokat, majd generáld le a négy karaktert.
9. Mind a négy 3D előnézet jelenjen meg, forgatható legyen, és a választás látható státuszt adjon.
10. Lapfrissítés vagy lapelhagyás után a kamera ne maradjon aktív.

## Korlátok
- A zöld jelzés jelenleg kézi rögzítést és megerősítést jelent; a rendszer nem állít automatikus szem-/orr-/száj-felismerést.
- A landmarkok első helyzete csak kiinduló sablon, ezért generálás előtt kézi pontosítás szükséges.
- A jelenlegi öt nézet még nem olvad össze egy teljes, többnézetes 3D rekonstrukcióvá.
- Valódi eszközös kamera-, böngésző- és vizuális tesztet a fejlesztői környezet nem tud helyettesíteni.
- A fotó nem kerül hálózatra; a Three.js könyvtár CDN-ről töltődik be.
