# Smuky – karakterek egyedi füstprofiljai

## Elfogadott alap
Minden Smuki azonos, könnyen felismerhető mesebeli arculati nyelvet használ, de a füstmozgása saját személyiséget kap. A füst a test alsó részéből indul, a felső gomolyok a testbe simulnak; nincs különálló talp, gyűrű vagy díszfarok.

## Az első öt aláírásmozgás
| Karakter | Profil | Mozgás |
|---|---|---|
| Bubi | curl | Játékos kunkorodás, változó oldalirányú hullámok |
| Lili | ribbon | Lágy, szalagszerű sodródás és lassú hullámzás |
| Ferkó | burst | Gyors, energikus kitörések és pulzáló gomolyok |
| Zola | spiral | Felfelé csavarodó spirális füstoszlop |
| Galaxis | orbit | Lassú, mély, térbeli keringés |

## Hangulat és füst
Az öt hangulat a karakter arcát és a füst energiáját is befolyásolja. Örömnél élénkebb, szomorúságnál lassabb, haragnál erőteljesebb, meglepetésnél röviden gyorsuló mozgást használunk.

## Modulhatárok
- `src/character/smuki-cast.js`: karakteradatok, füstprofilok, procedurális modell és animáció.
- `tests/smoke-profiles.test.js`: az öt különböző füstprofil konfigurációs regressziós tesztje.
- `character-studio.html`: interaktív Three.js megjelenítő.

## Korlátok
A jelenlegi füst stilizált, rétegzett áttetsző térfogatgomolyokból áll. Ez szándékos: mobilon is könnyebb és stabilabb, mint egy teljes volumetrikus fluid szimuláció. Később shaderes zaj/deformáció és GPU-részecskék adhatnak finomabb füstperemeket, de csak teljesítménymérés után.


## Procedurális füstmegjelenítés – következő prototípus

A füstgomolyok külön, animált GLSL ShaderMaterial felületet használnak:
- három oktávú fraktál zaj (FBM) alakítja a belső sűrűséget;
- a vertex shader enyhe, időfüggő felületi deformációt ad;
- a fragment shader lágy, zajos peremeket és áttetsző belső rétegeket rajzol;
- minden gomolyag külön seedet kap, így nem egyszerre lélegeznek;
- a felső gomolyok továbbra is átfedik a törzset, az alsó wispek pedig leválnak és visszahullámoznak.

A `SMOKE_RENDER_CONFIG` korlátozza a prototípus geometriakeretét (19 fő gomolyag és 5 vékony wisp). Ez egy mobilbarát célérték, nem helyettesíti a valós eszközökön végzett FPS- és GPU-mérést.

### Ellenőrzési szempontok
- A füst peremén ne legyen felismerhető kemény gömbkontúr.
- A karakter alsó teste és a füst között ne legyen látható rés.
- A különböző karakterek füstmozgása maradjon megkülönböztethető.
- A füst ne takarja el az arcot és a karakter fő sziluettjét.
- A mozgás ne okozzon villódzást vagy túlzott áttetszőségi rétegezést.
- Mobilon a felbontás és a geometriakeret maradjon korlátozott.


## Folytonos test–füst átmenet

A következő prototípus egy kúpos, enyhén görbülő, folyamatos füstgerincet ad a karakter alsó teste alá. Ez a réteg köti össze a törzset a különálló, zajos felületű gomolyokkal, így a füst nem kizárólag egymástól elkülönülő gömbökből áll.

- 28 hosszanti gyűrűből és 16 keresztmetszeti szegmensből álló alacsony poligonszámú felület.
- Időfüggő oldalirányú deformáció.
- Zajvezérelt átlátszóság és a gerinc végein lágy kifutás.
- A füstgerinc intenzitása együtt változik a karakter hangulatával.
- A gerinc a füstcsoport része, ezért együtt forog és mozog a karakter saját füstprofiljával.

Ez továbbra is stilizált, nem fizikai fluid szimuláció. A végleges vizuális elfogadáshoz WebGL böngészős ellenőrzés és valós Android eszközös FPS-mérés szükséges.


## Dúsabb füst, láthatóság és tehetetlenség

A következő iterációban a látványosabb füst érdekében a fő gomolyagok száma 19-ről 27-re, a különálló, elnyúló füstcsóvák száma 5-ről 11-re nőtt. A csóvák eltérő fázissal, mérettel és oldalirányú kitéréssel mozognak, hogy ne egyenletes sorban jelenjenek meg.

A `smokeVisibility` paraméter a shaderes rétegek láthatóságát szabályozza. A nagyobb érték nem egyszerűen minden réteget teljesen átlátszatlanná tesz: a zajos felületi sűrűség és az egyes rétegek külön opacitása megmarad.

A füst tehetetlensége a karakter lassú oldalirányú sodródásából és fordulásából származtatott sebesség alapján jelenik meg:
- a test irányváltásakor a füst ellenkező irányba késik;
- a füstgerinc és a csóvák együtt követik a késleltetést;
- a mozgás hangulatfüggő füstsebességgel kombinálódik.

### Mértékek és ellenőrzés
- 27 fő füstgomolyag.
- 11 kisebb füstcsóva.
- 1 folyamatos füstgerinc.
- Inerciaparaméter: 0,16.
- A renderkeret továbbra is konfigurálható, de a mobil GPU-terhelést valós készüléken kell mérni.

A füst láthatóságának növelése szándékos vizuális irány, nem „láthatatlanná tétel”. A végleges értéket a karakterstúdióban, világos és sötét háttéren is ellenőrizni kell.


## Karaktermozgás és alsó törzsből induló füst

A karakter testének nagyjából felső kétharmada maradjon jól olvasható; a füst a törzs alsó harmadánál induljon. A folytonos füstgerinc kezdőpontja ezért lejjebb került, a test alsó részével átfedve.

### Akcióvezérlés
A karakter példány `userData.setAction(type, at)` metódussal vezérelhető:
- `idle`: nyugodt lebegés.
- `run`: gyorsabb testrezgés, előredőlés és hátranyúló, erősebb füstcsóva.
- `jump`: egy lendületes ugrás, megnyúló füstgerinccel.
- `doubleJump`: két egymást követő füstös emelkedési impulzus, a második csúcsa magasabb.

Az `at` paraméter ugyanabban az időalapban értendő, mint az `update(time, mood)` hívás. A játékmenetnek az akció kezdetekor kell meghívnia a `setAction` metódust.

### Mimika
A szomorú és mérges hangulat külön szájat kapott:
- szomorú: lefelé forduló száj, befelé/enyhén felfelé emelkedő belső szemöldökrész;
- mérges: feszes, határozott száj és erősen befelé dőlő szemöldök.

### Füstmozgás
A futás és ugrás növeli a füst animációs sebességét és intenzitását. Ugráskor a füstgerinc megnyúlik és a gomolyok felfelé sodródnak; futáskor a csóvák hátrafelé húzódnak. A karakter sodródásából és fordulásából származtatott tehetetlenség megmarad.

A jelenlegi mozgás akcióvezérelt prototípus; a játék tényleges input- és fizikai rendszerével való összekötés külön integrációs lépés. Böngészős vizuális és Androidos teljesítményteszt szükséges a végleges elfogadáshoz.


## Character studio movement controls

The character studio exposes four action controls for the selected Smuki: idle, run, jump, and double jump. The UI calls `userData.setAction(type, performance.now() / 1000)`; this clock matches the seconds-based timestamp passed to `userData.update(time, mood)` in the animation loop. Selecting a different character resets its action to idle. The double jump uses two distinct lift pulses and a slightly higher peak than the single jump.

These controls are a character-studio demonstration, not yet a full gameplay input/physics system. Browser WebGL visual checks and Android device performance checks are still required.


## Smoke motion refinement

The smoke plume was revised after visual review showed a narrow, trembling column rather than soft billowing smoke. The central spine now has substantially lower opacity and slower deformation. Adjacent cloud puffs share a slow buoyant drift with overlapping, low-frequency motion; their scale pulses and rotations are reduced. Detached wisps are broader and drift away gently rather than oscillating rapidly. This aims for a cohesive volumetric plume while preserving character-specific drift and run/jump response.

Visual acceptance still requires checking the deployed WebGL scene at normal playback speed on desktop and Android. The automated test validates source-level motion settings only.


## 3-as kategória – Tüzes Muky első 3D karaktere

A korábbi Bubi helyett külön karakterként bekerült Parázs, munkanéven. Nem Bubi átszínezése: saját C03 kategóriacímkével, meleg barackos arccal, barna szemmel, rétegzett vörös-narancs lánghajjal, piros felsőtesttel és széles, kunkorodó, narancs-arany lángtesttel rendelkezik. A lángtest külön animált, folytonos, Frenet-keretes csőfelületből épül, amelyet három elvékonyodó lángszalag egészít ki. A karakterstúdió induláskor ezt választja ki, a régi öt mintakarakter továbbra is elérhető.

A munkanév és a végleges karakteridentitás később módosítható. Ez a commit a procedurális modell első változata; a tényleges formai elfogadás forgatható böngészős ellenőrzést igényel.
