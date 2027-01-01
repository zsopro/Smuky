# Fájltérkép

| Útvonal | Felelősség | Állapot |
|---|---|---|
| `index.html` | Vezetett szelfifotózás, ötnézetes felvétel, kézi landmark-editor, négy 3D jelölt | Első integrált demo |
| `src/capture/capture-session.js` | Ötnézetes felvételi állapotgép és zöld/narancs státusz | Első változat |
| `src/character/face-parameters.js` | Landmark-validáció és arcparaméterek | Első változat |
| `src/character/face-variants.js` | Négy determinisztikus geometriai jelölt | Első változat |
| `src/character/face-mesh.js` | Paraméterezett fejfelület és különálló arcvonások | Első változat |
| `src/image/quality-analysis.js` | Helyi fény-, kontraszt- és élességmérés | Első változat |
| `src/image/face-landmarks.js` | Klasszikus YCbCr bőrszín-szegmentálás, összefüggő arcterület és kontrasztos szem-/szájkörnyéki jelzések | Heurisztikus javaslat, nem biometrikus landmark |
| `tests/capture-session.test.js` | Felvételi állapotgép tesztjei | Új |
| `tests/face-engine.test.js` | Arc Core és mesh unit tesztek | Bővített |
| `tests/capture-quality.test.js` | Fotóminőség-mérés unit tesztjei | Első változat |
| `package.json` | Node tesztparancsok és ES module beállítás | Alap |
| `.github/workflows/tests.yml` | Automatikus Node tesztfuttatás push/PR eseményre | Bekötve |

## Modulkapcsolatok
- A kamera és a felület az `index.html`-ben van; a kamera csak gombnyomás után indul, és a lap elhagyásakor leáll.
- `capture-session.js` kezeli az öt nézet rögzítését. A zöld státusz a rögzített és megerősített nézetet jelzi, nem automatikus CV-észlelést.
- A 16 landmarkot a felhasználó kézzel pontosíthatja a frontális fotón.
- `face-landmarks.js` a kamera alacsony felbontású képkockáján helyben fut; javaslatot ad, nem igazol anatómiai landmarkot.
- `face-parameters.js` nem függ a Three.js-től vagy a felülettől.
- `face-variants.js` négy paraméterjelöltet állít elő.
- `face-mesh.js` Three.js injektálásával építi a simított 3D arcot.
- A kamera képei data URL-ként csak a böngésző memóriájában maradnak; nincs képfeltöltési API.

## Bővítési szabály
Minden új forrásfájlt fel kell venni ebbe a táblázatba, és dokumentálni kell a bemenetét, kimenetét, függőségeit és tesztjeit.

| `src/capture/capture-guidance.js` | Nézetenkénti középre igazítási, méret- és arcrész-jelzés | Első konzervatív változat |
| `tests/capture-guidance.test.js` | Front/oldal/fel-le útmutatási állapotok tesztjei | Új |
| `src/capture/frame-dimensions.js` | A teljes kameraképkocka képaránytartó méretezése kivágás nélkül | Kamera-előnézet és mentés |
| `tests/frame-dimensions.test.js` | Teljes képkocka képarányának és méretezésének regressziós tesztjei | Kamera-előnézet és mentés |
| `world.html` | Zöldsziget 3D világdemó, karakter, terep, gyűjthetők, mobil HUD | Első játszható prototípus |
| `src/world/world-physics.js` | Terepmagasság, szigethatár, platform-footprint és érkezés | Rendererfüggetlen |
| `tests/world-physics.test.js` | Terep, határ, kör/doboz/farönk platform és érkezés tesztek | Első változat |
| `src/character/smoke-body.js` | Újrahasznosítható lebegő füstlény-test | A világdemó használja |
| `docs/GREEN_ISLE_WORLD.md` | Világterületek, fizikai és vizuális elfogadási kritériumok | Első változat |
| `src/capture/contain-rect.js` | A teljes kép pontos, középre igazított object-fit: contain megjelenítési téglalapja | Unit tesztelt |
| `tests/contain-rect.test.js` | Álló/fekvő preview és letterbox geometria regressziós tesztjei | Új |

## Arcpont-javaslatok
- `src/image/landmark-suggestions.js` – az észlelt arcterülethez viszonyított, szerkeszthető 16 pontos kezdőbecslés; a szemkörnyéki kontrasztcue-k korlátozott felhasználása.
- `tests/landmark-suggestions.test.js` – arcdobozhoz kötött pontok és arcterület nélküli bemenet regressziós tesztje.

| `world.html` | Zöldsziget: többemeletes bejárható házak, lépcsők, ablaknyílások, animált folyó, híd, sűrűbb erdő és automatikus élővilág | Élővilág és épületbejárás prototípus |
| `docs/GREEN_ISLE_WORLD.md` | A bejárható házak, folyó, híd, állatmozgás és elfogadási kritériumok dokumentációja | Frissítve |
| `world.html` | Domborzatra simuló homokos és kavicsos ösvények, földszintes búvóházak, kidőlt fatörzsek, futás közbeni homokpor és finomított mozgásanimáció | Természetes világ iteráció |

- `src/image/landmark-symmetry.js` – kétoldali arcvonás-jelöltek szimmetrikus kiegészítése az észlelt arcközép körül; nincs külső függőség.
- `tests/landmark-symmetry.test.js` – egyoldali jelzés tükrözése, kétoldali átlagolás, sablonos visszaesés és hibás bemenet tesztje.

### Zöldsziget – karaktermozgás és víz
A Smuky füstteste a járás, futás és ugrás állapotához igazítja a pára mozgását, nyúlását és a karok lendülését. A folyó felszínén finoman pulzáló vízgyűrűk teszik élőbbé a látványt. A víz továbbra is vizuális elem, úszás és sodrás még nincs.

### Zöldsziget irányítás és épületmegjelenítés
A kamera függőlegesen is dönthető, a mobilos karakterirányítást analóg joystick és külön ugrógomb biztosítja. A nagy fogadóház duplikált példánya eltávolítva, az ablakfelületek és külső anyagok átlátszósági/kétoldalas beállításai javítva.

### Zöldsziget – irányítás és terepfizika
A bal alsó képernyőnegyedből indítható lebegő, áttetsző joystick, jobb oldali kamerahúzás, asztali WASD/nyilak és egérrel indítható analóg vezérlés. A világ tárgyainak ütközése, fokozatos szigetszéli leesés, süllyesztett tómeder és kifelé néző arcgeometria regressziós tesztekkel védett.

A Zöldsziget lebegő joystickja a bal alsó képernyőnegyed bármely pontjáról indítható.

A Zöldsziget ütközéskezelése részlépéses, tengelyenkénti mozgásfeloldást használ; a tóparti sziklák is blokkolják a karaktert.

A Zöldsziget állatai önállóan barangolnak, Smuky közeledésére elmenekülnek, és időnként a folyópartra mennek inni.

A Zöldsziget folyójában és tavában úszás, lassított vízi mozgás, fröccsenés-részecskék és felhasználói interakció után engedélyezett csobbanáshang érhető el.


A Zöldsziget legutóbbi javítása eltávolította a duplikált hajmodellt, 0,78-as méretre állította a játékost, újraillesztette a fogadóház szerkezetét, kiterjesztette a fénygömbök felvételi tartományát a teljes karakterre, és megszüntette a folyóháló normálvektorainak képkockánkénti újraszámítását.


A Zöldsziget új verziója az öt kipróbált Smuki mintakarakterből Bubit tölti be alapértelmezetten, támogatja a vízmélységhez igazodó gázolást/úszást, folyósodrást és vízi ugrófröccsenést, nagyobb felfedezhető területet, valamint adminból kapcsolható búvóhely-jelölőket.


### Zöldsziget fejlesztői admin
A `admin.html` oldalon az öt tesztelt Smuki közül választható karakter, a piros búvóhely-jelölők és a négy külön-külön engedélyezhető búvóhely kezelhető. A `world.html` pályán az E billentyűvel lehet elrejtőzni és előbújni. A beállítások helyi böngészőtárban tárolódnak.


### Stabilizálási javítások: karakter, víz, ház és érintés
- A Zöldsziget egyetlen `createSmuki` karaktergyökeret használ; a régi procedurális Character Core arc és külön statikus hajsapka nem kerül mellé, így nincs duplázott fej és a haj a karakter fej-csoportjához tartozik.
- A vízállapotot a ténylegesen megtett mozgás után újra lekérdezzük. Vízből kilépéskor, ha a karakter a talajszint alá került, a talajkontaktus és a függőleges sebesség azonnal helyreáll.
- A mobil joystick és kameraforgatás külön pointerazonosítót kezel; a két érintés külön pointer capture-rel párhuzamosan használható a bal és jobb alsó képernyőnegyedben.
- A kétszintes ház felső homlokzati ablakainak oldalsó falpilléreit a tényleges nyílásszélességből számítjuk, a tető eresze és gerince pedig a felső fal tetejéhez igazodik.


### Asztali vezérlés, tómegjelenítés és házbejárat finomhangolása
- A függőleges asztali vezérlés megfordítva: W/FEL a karakter hátrafelé (a kamera szerinti lefelé), S/LE előrefelé (felfelé) mozgatja; a vízszintes irányok változatlanok.
- A tó és folyó közös vízanyaga áttetsző, kétoldalas, `depthWrite:false` beállítású, hogy a víz alá kerülő karakter ne tűnjön el a vízfelület mélységírása miatt.
- A kamera célpontja külön, simított vektor; vízben a talajhoz viszonyított magasságot követi, nem a karakter vízi lebegésének teljes kilengését.
- A Smuki méretaránya 0.72-ről 0.56-ra csökkent.
- A főház földszinti ajtónyílása 1.9-ről 2.9 egységnyi méretarányos szélességre nőtt a bejutás megkönnyítésére.

## Multi-View Character Engine – A verzió
- Tesztoldal: [multiview-studio.html](./multiview-studio.html)
- Részletes architektúra: [docs/MULTIVIEW_CHARACTER_ENGINE.md](./docs/MULTIVIEW_CHARACTER_ENGINE.md)
- A `src/multiview/` modul két ortografikus sziluett metszetéből épít determinisztikus visual-hull hálót.
- Kötelező bemenet: front- és oldalnézet. A hátulnézet és a háromnegyedes kép további vetületi sziluettkorlátot ad; a háromnegyedes kamera szöge és iránya állítható.
- A core Three.js- és AI-független; a Three.js adapter külön réteg.
- A tesztoldal helyben dolgozza fel a képeket, forgatható előnézetet és GLB exportot biztosít.
- Regressziós tesztek: `tests/multiview-engine.test.js`.


| `src/character/core/asset-quality.js` | Mesh-, triangle-, scale-, bounds- and named-part acceptance gate for imported character assets | Új |
| `tests/character-asset-quality.test.js` | Asset QA gate bounds, required-part and malformed-asset tesztek | Új |
| `tests/parazs-model.test.js` | Parázs tömör lángsziluett és haj/kar regressziós tesztek | Új |
