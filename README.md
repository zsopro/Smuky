# Smuky

Moduláris, újrahasznosítható, saját algoritmusokra épülő karaktergeneráló rendszer és 3D kalandjáték.

## Alapirány
- Simított, stilizált, mesefilmes 3D karakterek.
- Nincs AI/ML-alapú arcfeldolgozás vagy külső arcfelismerő szolgáltatás.
- A fotó mérési forrás; nem kerül textúraként a kész arcra.
- A karaktergenerátor a játéktól független, újrahasznosítható motor.

## Demók
- Karakterlabor: https://zsopro.github.io/Smuky/
- Zöldsziget világdemó: https://zsopro.github.io/Smuky/world.html (a GitHub Pages publikálásának engedélyezése és a fejlesztési ág publikálása szükséges).

A világ forrása a `feature/green-island-world` ágon található. A világot a karakterlabor `world.html` linkje is megnyitja, ha ugyanabból a publikált buildből szolgálják ki.

## Karakterlabor
- Kameraengedély kérése explicit gombnyomásra.
- Öt vezetett nézet, helyi fotórögzítés, kézi landmark-editor.
- Négy különálló, forgatható 3D arcjelölt.
- A kameraképek a böngészőben maradnak; nincs képfeltöltési végpont.

**Fontos:** a zöld jelzés a nézet kézi rögzítését és megerősítését jelenti, nem automatikus anatómiai arcfelismerést.

## Zöldsziget – első bejárható világ
- Nagyobb, domborzatos sziget: erdő, tópart, kis falu, gombás domb, sziklás kilátó és rejtett barlang.
- Harmadik személyű, szabad mozgás, követő kamera és ugrás.
- Füstlény-alapú Smuky karaktertest és a karakter Core arcmesh adapterének használata.
- Tíz gyűjthető fénygömb, köztük rejtett jutalom.
- Billentyűzetes és mobil érintőképernyős irányítás.
- Leeséskor visszaállás a kezdőrétre.
- A platformok ütközése a látható felső felület tényleges geometriájához igazodik (kör, doboz, hosszúkás farönk); a föld- és tereptárgyanyagok UV-vel textúrázottak, az oldalfelületeken is.

### Fontos műszaki korlátok
A jelenlegi világ prototípus, nem kész játék. A fák egyszerű kör alapú ütközői, a domborzat és a tereptárgyak ütközése még iterálandó. A karakter arcának jelenlegi paraméterei játékbeli alapértékek; a Character Lab-ban kiválasztott személyes karakter tartós betöltése még integrációs feladat. A mobil kamera húzással forgatható; az érintőgombok a mozgást és ugrást kezelik.

## Tesztelés
```bash
npm test
```
A GitHub Actions minden push esetén futtatja a Node unit teszteket.

## Dokumentáció
- [Projekt alapelvek](docs/PROJECT_CHARTER.md)
- [Architektúra](docs/ARCHITECTURE.md)
- [Modul- és fájltérkép](docs/FILE_MAP.md)
- [Függőségek és kapcsolatok](docs/DEPENDENCIES.md)
- [Fejlesztési terv](docs/ROADMAP.md)
- [Tesztelési stratégia](docs/TEST_STRATEGY.md)
- [Zöldsziget világterv](docs/GREEN_ISLE_WORLD.md)
- [Változásnapló](CHANGELOG.md)

## Adatvédelem
A karakterfotók nem kerülhetnek naplóba, analitikába, URL-be vagy külső szolgáltatáshoz. Más személy fotójának feldolgozásához az illető hozzájárulása szükséges.
