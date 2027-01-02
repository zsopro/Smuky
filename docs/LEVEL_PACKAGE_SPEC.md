# Smuky Level Package Specification

## Első pályacsomag: LVL-0001 – Green Island

A pálya önálló, verziózott csomag. A geometria és a látvány GLB assetekben, a pályaszerkezet, zónák, spawnpontok, interakciók, fizikai csoportok és optimalizálási beállítások JSON fájlokban szerepelnek.

## Könyvtár

`assets/levels/LVL-0001_GreenIsland/`

- `manifest.json`: pályaazonosító, verzió, belépési pont és könyvtárak.
- `level.json`: központi pályakonfiguráció és fájlhivatkozások.
- `environment/`: terep, víz, növényzet, utak és dekorációs GLB-k.
- `zones/zone-registry.json`: streamelhető pályaterületek jegyzéke.
- `gameplay/`: spawnpontok, búvóhelyek és interakciók.
- `physics/`: collider-csoportok és későbbi fizikai assetek.
- `optimization/`: zónabetöltés és adaptív minőségi profilok.

## Azonosítók

- Pálya: `LVL-xxxx`
- Zóna: `ZONE-xxxx`
- Collider-csoport: `COL-xxxx`
- A pálya által használt karakterek és objektumok a központi asset-registry saját azonosítóit használják.

## Tervezési szabályok

1. Ne csomagoljunk teljes pályát egyetlen óriási GLB-be.
2. Az ismétlődő növényeket és dekorációkat instancingre alkalmas assetként készítsük.
3. A zónák önállóan betölthetők és felszabadíthatók legyenek.
4. A látható geometria és a collider legyen összhangban.
5. A búvóhelyek legyenek elérhetők és a játékszabályok szerint megtalálhatók.
6. A minőségi profilok célértékek; valós eszközökön kell őket mérni.
7. Minden hivatkozott asset szerepeljen a registryben vagy a pályacsomag manifestjében.

## Állapot

A pályacsomag struktúrája és leíró JSON-fájljai elkészültek. Nincs még hozzá terepgeometria, épület, növényzet, collider mesh vagy játszható pályatartalom. Ez az alap a következő szerkesztői és tartalomépítési lépésekhez.
