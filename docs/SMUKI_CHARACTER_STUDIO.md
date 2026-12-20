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
