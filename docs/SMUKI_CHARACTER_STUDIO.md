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
