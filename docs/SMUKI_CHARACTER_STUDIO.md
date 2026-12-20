# Smuky Character Studio – első öt karakter

## Cél
A `character-studio.html` egy különálló, interaktív Three.js bemutató az első öt, puha mesefigurás Smuki prototípushoz. A felület nem igényel kamerát, fényképet vagy AI-szolgáltatást.

## Elfogadott vizuális alap
- Vegyes sziluettek: gömbölyű, csepp, körte, felhő és aura-gömb.
- Nagy, barátságos, kifejező szemek.
- Puha, lekerekített, gyurma/plüss ihletésű anyagok.
- Hagyományos lábak helyett lebegő, rétegzett füstfarok.
- Egységes arány- és arcvonásnyelv, de karakterenként eltérő sziluett, szín, dísz és mozgás.

## Prototípus-készlet
| ID | Név | Csoport | Fő jelleg |
|---|---|---|---|
| `bubi` | Bubi | Alap | Kerek, csillagdíszes, kíváncsi |
| `lili` | Lili | Alap | Cseppforma, virágdísz, lágy |
| `ferko` | Ferkó | Tüzes | Körteforma, pilóta-szemüveg, energikus |
| `zola` | Zola | Varázslatos | Felhőforma, varázskalap, spirális |
| `galaxis` | Galaxis | Ritka | Éjkék aura, csillagok, titokzatos |

## Megtekintés és vezérlés
Nyisd meg a `character-studio.html` oldalt GitHub Pages-en vagy helyi HTTP szerveren.
- Egérrel vagy érintéssel forgatható a karakter.
- Görgővel / pinch mozdulattal nagyítható.
- Karakterválasztóval váltható az öt prototípus.
- Hangulatgombok: lebegés, öröm, szomorúság, meglepetés, harag.
- Automatikus forgatás be- és kikapcsolható; a kamera visszaállítható.

## Modulhatárok
- `src/character/smuki-cast.js`: karakteradatok, közös procedurális modellépítés, hangulatfüggő füstfrissítés.
- `src/character/replacement-options.js`: véletlenszerű, ismétlésmentes karaktercsere-jelöltek kiválasztása.
- `character-studio.html`: Three.js megjelenítő adapter és interaktív bemutató.
- `tests/replacement-options.test.js`: a három egyedi cserejelölt kiválasztásának tesztjei.

## Karaktercsere – elfogadott szabály
A későbbi, teljes 50-es katalógus átadásakor a `chooseReplacementCandidates(roster, random, 3)` három különböző, véletlenszerű cserelehetőséget ad vissza. A játékos maga választ, majd külön megerősítés szükséges. A kiválasztott slotot cseréljük; a többi 49 változatlan marad. A segédfüggvény nem módosítja a katalógust, és nem ment automatikusan.

## Korlátok / következő iteráció
- Ez vizuális prototípus, nem végleges, riggelt, exportálható karaktermodell.
- A füstmozgás jelenleg procedurális, hangulatváltással vezérelt; külön, fizikai részecskealapú füstszimuláció későbbi feladat.
- A jelenlegi öt prototípus adatmodellje bővíthető az 50 karakter teljes katalógusával.
- A végleges játékbeli cserefolyamhoz mentés, visszavonás, ütközésvédelem és a 50 slotos roster állapotkezelése szükséges.
