# Modulfüggőségek és kapcsolatok

## Célállapot
```text
Demo App
  ├── Character Core
  ├── Image Input
  ├── Character Builder
  │     ├── Character Core
  │     └── Face Identity Adapter
  ├── Rendering Adapter (Three.js)
  ├── Animation
  ├── Persistence
  └── Export Adapter
```

## Függőségi szabályok
- A függőség iránya a felülettől a domain/Core réteg felé mutat.
- A Character Core nem függhet a Three.js-től.
- A Face Identity adapter-interfészt valósítson meg; a szolgáltató cserélhető legyen.
- A Persistence ne függjön a Demo App felületétől.
- Éles modul nem függhet tesztkódtól.

## Minden új modulnál rögzítendő
Bemenet/kimenet, publikus interfész, közvetlen függőségek, függő modulok, adatvédelmi besorolás, tesztcsomag és regressziós hatókör.

## Jelenlegi implementáció
A demo egyetlen statikus HTML-fájl. A Three.js CDN-ről töltődik be. A további modulkapcsolatok célarchitektúrát jelentenek, nem megvalósult kódot.