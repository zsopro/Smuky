# Modulfüggőségek és kapcsolatok

## Célarchitektúra
```text
Character Studio UI
  ├── Capture & Guidance
  │     └── Image Quality
  ├── Landmark Editor
  │     └── Face Geometry Engine
  │            ├── Face Parameters
  │            ├── Face Variants
  │            └── Face Mesh
  ├── Body Engine
  ├── Appearance Engine
  ├── Rendering Adapter (Three.js)
  └── Persistence
         └── Character Core
```

## Megvalósított modulok
- `src/character/face-parameters.js`: normalizált arcpontok validálása és geometriai arányok képzése.
- `src/character/face-variants.js`: négy determinisztikus, korlátozott geometriai jelölt előállítása.
- `src/character/face-mesh.js`: Three.js injektálásával parametrikus fejfelület építése.
- `src/image/quality-analysis.js`: képpontadatból helyi fényerő-, kontraszt- és élességmérés.

## Függőségi szabályok
- A karakter Core és a mérési algoritmusok nem függhetnek a felülettől.
- A Face Geometry Engine nem függhet a játékmenettől.
- A mesh builder a Three.js-t paraméterként kapja, nem importálja.
- Nincs AI/ML arcfelismerő vagy külső arcfeldolgozó függőség.
- A fotófeldolgozás helyben történik.
- Éles modul nem függhet tesztkódtól.

## Minden új modulnál rögzítendő
Bemenet/kimenet, publikus interfész, közvetlen függőségek, függő modulok, adatvédelmi besorolás, tesztcsomag és regressziós hatókör.
