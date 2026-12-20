# Zöldsziget – első bejárható világ

## Irány és hangulat
A Zöldsziget egy barátságos, mesefilmes, stilizált 3D sziget. Nem voxel/pixelvilág: lekerekített, egyszerű, alacsony poligonszámú formák, lágy fények, élénk, de természetes színek. A karakterek is simított, játékos arányúak lesznek, így a karakterlabor stílusa és a világ egységes marad.

## Területek
- **Kezdőrét:** biztonságos, nyitott induló terület, jól látható fő ösvénnyel.
- **Mohás erdő:** sűrűbb fák, virágok, rejtett fénygömbök.
- **Tópart:** sekély türkiz víz, átléphető kövek és kis ugrókövek.
- **Farönk-ösvény:** egymásra fűzött ugrófelületek.
- **Kis falu:** színes házikók, udvarok és tájékozódási pontok.
- **Gombás domb:** nagy gombakalapok és magasabb platformok.
- **Kilátóperem:** távoli szigetpanoráma és a későbbi bővítés felé vezető kapu.

## Navigáció és játékmenet
- Harmadik személyű, szabad mozgás a sziget járható részén.
- WASD/nyilak a billentyűzeten; érintőképernyőn képernyőgombok.
- Ugrás SPACE-szel vagy a nagy érintőgombbal.
- Egérhúzással forgatható követő kamera, görgővel állítható távolság.
- Emelt farönkök, tuskók, kövek és gombák tetejére lehet felugrani.
- Nyolc fénygömb ad egyszerű felfedezési célt és HUD-visszajelzést.

## Első prototípus technikai kerete
- world.html: önálló, karakterlabortól elkülönített világdemo.
- src/world/world-physics.js: rendererfüggetlen terepmagasság, pályahatár és platformra érkezés segédfüggvények.
- A világ jelenlegi játékosfigurája ideiglenes placeholder; később a karakter Core-ból betöltött kiválasztott karakter váltja.
- A mozgás jelenleg egyszerűsített, síkbeli terepmagasságot használ. A vízbe lépés, összetett lejtőfizika, animációk, ütközőfalak és mentés későbbi iteráció.
- A Three.js CDN-ről töltődik be, ezért internetkapcsolat kell; kameraengedély nem szükséges.

## Következő világfejlesztési lépések
1. Járható területek és ösvények vizuális finomítása, ütközési határok.
2. Ugrásérzet, levegőirányítás, platformperemek és leesés/újraéledés.
3. Karakter Core integráció és járás/ugrás animáció.
4. Interaktív tárgyak, ajtók, NPC-k és egyszerű feladatok.
5. Mobil kamerakezelés, teljesítmény- és eszköztesztek.
6. Világszegmensek és további biomok.

## Elfogadási kritériumok
- A világ betölt HTTPS-en/localhoston.
- A játékos szabadon járhat a kezdőrét és a sziget fő útvonalain.
- A kamera követi a játékost, körbeforgatható és zoomolható.
- Ugrással legalább egy farönk-, kő- és gombaplatform teteje elérhető.
- A nyolc fénygömb egyenként gyűjthető, a számláló pontos.
- Mobil érintőgombokkal is irányítható.
- A mozgássegéd modul tesztjei lefutnak.
