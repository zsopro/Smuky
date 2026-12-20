/**
 * Smuky Character Cast — five reusable, procedural 3D prototype characters.
 * Three.js is injected by the caller. No photos, remote assets or AI are used.
 * Coordinates: Y up, face toward +Z. All characters float on a smoke tail.
 */
export const SMUKI_CAST = Object.freeze([
  { id: "bubi", name: "Bubi", role: "A kíváncsi", group: "Alap", body: "round", skin: 0x78c9f5, accent: 0xffd45b, smoke: 0x70d9ed, hair: 0x258fc8, accessory: "star", mood: "curious", description: "Kerek, barátságos, csillaggal a mellkasán." },
  { id: "lili", name: "Lili", role: "A kedves", group: "Alap", body: "drop", skin: 0xffc0d8, accent: 0xf38bb9, smoke: 0xff9ed0, hair: 0xe875ac, accessory: "flower", mood: "gentle", description: "Csepp alakú, virágdísszel és lágy mozdulatokkal." },
  { id: "ferko", name: "Ferkó", role: "A felfedező", group: "Tüzes", body: "pear", skin: 0xffb35d, accent: 0xff743e, smoke: 0xff9a42, hair: 0xf47a28, accessory: "goggles", mood: "energetic", description: "Narancsszínű, kócos és mindig mozgásban van." },
  { id: "zola", name: "Zola", role: "A bölcs", group: "Varázslatos", body: "cloud", skin: 0xb9a4f3, accent: 0xffd66e, smoke: 0xa98af2, hair: 0x7256ba, accessory: "wizard", mood: "wise", description: "Puha lila felhőlény apró varázskalappal." },
  { id: "galaxis", name: "Galaxis", role: "A különleges", group: "Ritka", body: "orb", skin: 0x5c5b91, accent: 0x9de8ef, smoke: 0x7774c9, hair: 0x35345f, accessory: "stars", mood: "mysterious", description: "Éjkék, csillagfényes lény saját galaxisával." }
]);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const material = (THREE, color, roughness = 0.78, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

function mesh(THREE, parent, geometry, mat, position, scale) {
  const part = new THREE.Mesh(geometry, mat);
  part.position.set(...position);
  if (scale) part.scale.set(...scale);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}

function puff(THREE, parent, mat, x, y, z, sx, sy, sz) {
  return mesh(THREE, parent, new THREE.SphereGeometry(1, 24, 18), mat, [x, y, z], [sx, sy, sz]);
}

function addAccessory(THREE, root, spec, mats) {
  if (spec.accessory === "star") {
    const star = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), mats.accent);
    star.position.set(0, -.77, .39); star.scale.set(1, 1, .35); root.add(star);
  } else if (spec.accessory === "flower") {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      puff(THREE, root, mats.accent, Math.cos(a) * .14, .88 + Math.sin(a) * .12, .28, .105, .13, .07);
    }
    puff(THREE, root, mats.gold, 0, .88, .37, .09, .09, .06);
  } else if (spec.accessory === "goggles") {
    for (const x of [-.22, .22]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 8, 24), mats.dark);
      ring.position.set(x, .64, .48); root.add(ring);
      puff(THREE, root, mats.glass, x, .64, .47, .095, .095, .025);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .2, 8), mats.dark);
    bridge.rotation.z = Math.PI / 2; bridge.position.set(0, .64, .47); root.add(bridge);
  } else if (spec.accessory === "wizard") {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(.29, .55, 24), mats.hair);
    hat.position.set(0, .98, 0); hat.rotation.z = -.12; root.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .055, 28), mats.accent);
    brim.position.set(0, .72, 0); root.add(brim);
    puff(THREE, root, mats.gold, .13, 1.12, .19, .07, .07, .07);
  } else if (spec.accessory === "stars") {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399;
      const r = .42 + (i % 2) * .13;
      const star = new THREE.Mesh(new THREE.IcosahedronGeometry(.045 + (i % 3) * .012, 0), mats.accent);
      star.position.set(Math.cos(a) * r, .18 + Math.sin(a) * .48, .34);
      root.add(star);
    }
  }
}

export function createSmuki(THREE, specOrId) {
  const spec = typeof specOrId === "string" ? SMUKI_CAST.find(x => x.id === specOrId) : specOrId;
  if (!spec) throw new Error("Unknown Smuki character.");
  const root = new THREE.Group();
  root.name = "smuki-" + spec.id;
  const mats = {
    skin: material(THREE, spec.skin),
    accent: material(THREE, spec.accent),
    smoke: material(THREE, spec.smoke, .92, { transparent: true, opacity: .76, depthWrite: false }),
    hair: material(THREE, spec.hair),
    dark: material(THREE, 0x493a42),
    glass: material(THREE, 0x9fe5f4, .22, { transparent: true, opacity: .7 }),
    gold: material(THREE, 0xffe6a0)
  };
  const head = new THREE.Group();
  head.name = "head";
  root.add(head);

  // Distinct soft silhouettes, but a shared friendly face language.
  const bodyScale = {
    round: [ .68, .68, .54 ],
    drop: [ .62, .78, .54 ],
    pear: [ .72, .62, .57 ],
    cloud: [ .7, .61, .54 ],
    orb: [ .65, .65, .58 ]
  }[spec.body];
  puff(THREE, head, mats.skin, 0, 0, 0, ...bodyScale);
  if (spec.body === "cloud") {
    puff(THREE, head, mats.skin, -.43, -.12, -.015, .35, .37, .42);
    puff(THREE, head, mats.skin, .43, -.1, -.015, .35, .36, .42);
    puff(THREE, head, mats.skin, -.25, .35, -.01, .35, .32, .4);
    puff(THREE, head, mats.skin, .25, .34, -.01, .35, .32, .4);
  }
  if (spec.body === "orb") {
    const aura = new THREE.Mesh(new THREE.SphereGeometry(.76, 28, 20), material(THREE, spec.accent, .4, { transparent: true, opacity: .13, side: THREE.BackSide }));
    head.add(aura);
  }

  // Large, simple, expressive eyes with warm highlights.
  const white = material(THREE, 0xfffbf2, .38);
  const iris = material(THREE, spec.id === "galaxis" ? 0x80e5ee : 0x5c8b91, .35);
  const pupil = material(THREE, 0x263344, .3);
  const shine = material(THREE, 0xffffff, .2);
  for (const side of [-1, 1]) {
    const x = side * .235;
    puff(THREE, head, white, x, .09, .465, .145, .19, .075);
    puff(THREE, head, iris, x + .018, .075, .526, .085, .115, .04);
    puff(THREE, head, pupil, x + .025, .075, .559, .046, .075, .022);
    puff(THREE, head, shine, x - .012, .13, .58, .027, .035, .015);
    const brow = puff(THREE, head, mats.hair, x, .34, .47, .12, .035, .035);
    brow.rotation.z = side * -.08;
  }
  // Tiny button nose and curved smile.
  puff(THREE, head, material(THREE, spec.id === "galaxis" ? 0xaaa9d8 : 0xe99b83), 0, -.09, .535, .075, .055, .045);
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-.13, -.23, .51), new THREE.Vector3(0, -.32, .55), new THREE.Vector3(.13, -.23, .51)
  );
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 14, .018, 6, false), material(THREE, 0x754b51));
  head.add(smile);
  // Rosy cheeks soften the silhouette.
  for (const side of [-1, 1]) puff(THREE, head, material(THREE, 0xf58fa1, .95, { transparent: true, opacity: .48 }), side * .43, -.12, .405, .105, .055, .025);

  // Small upper body and hands; no conventional legs.
  const torso = puff(THREE, root, mats.accent, 0, -.76, 0, .31, .31, .25);
  for (const side of [-1, 1]) {
    const arm = puff(THREE, root, mats.accent, side * .39, -.68, .02, .105, .25, .105);
    arm.rotation.z = side * -.52;
    puff(THREE, root, mats.skin, side * .52, -.83, .06, .105, .105, .09);
  }
  addAccessory(THREE, head, spec, mats);

  // Layered translucent vapor tail, tapering into a curled tip.
  const tail = new THREE.Group();
  tail.name = "smoke-tail";
  root.add(tail);
  const tailParts = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const r = .28 * (1 - t * .66);
    const part = puff(THREE, tail, mats.smoke, 0, -1.02 - t * .2, 0, r * 1.15, r, r * .88);
    tailParts.push(part);
  }
  const curlMat = material(THREE, spec.smoke, .85, { transparent: true, opacity: .66 });
  const curl = new THREE.Mesh(new THREE.TorusGeometry(.2, .055, 8, 28, Math.PI * 1.65), curlMat);
  curl.rotation.x = Math.PI / 2; curl.position.set(.13, -2.13, 0); tail.add(curl);

  root.userData.smuki = spec;
  root.userData.head = head;
  root.userData.tail = tail;
  root.userData.tailParts = tailParts;
  root.userData.mood = "idle";
  root.userData.update = (time, mood = root.userData.mood) => {
    const t = Number.isFinite(time) ? time : 0;
    root.userData.mood = mood;
    const energy = mood === "happy" ? 1.8 : mood === "surprised" ? 1.45 : mood === "angry" ? 1.35 : mood === "sad" ? .48 : 1;
    const bob = mood === "sad" ? -.035 : mood === "surprised" ? .12 * Math.max(0, Math.sin(t * 5)) : Math.sin(t * 2.2) * .045;
    head.position.y = bob;
    head.rotation.z = mood === "sad" ? -.06 : mood === "angry" ? Math.sin(t * 9) * .025 : Math.sin(t * 1.5) * .018;
    torso.scale.y = mood === "happy" ? 1 + Math.max(0, Math.sin(t * 7)) * .2 : 1;
    tailParts.forEach((part, i) => {
      const u = i / (tailParts.length - 1);
      const phase = t * (mood === "angry" ? 5.2 : 2.1) - u * 2.2;
      const amp = .055 + u * .13;
      part.position.x = Math.sin(phase + (spec.id.length * .3)) * amp * energy;
      part.position.y = -1.02 - u * .2 + Math.cos(phase * .8) * .035 * energy;
      part.scale.setScalar((.28 * (1 - u * .66)) * (1 + Math.sin(phase * 1.4) * .06));
    });
    curl.rotation.z = Math.sin(t * 1.7) * .35 + (mood === "happy" ? Math.sin(t * 5) * .16 : 0);
    tail.rotation.z = mood === "sad" ? -.12 : Math.sin(t * 1.4) * .045 * energy;
    root.position.y = Math.sin(t * 2 + spec.id.length) * .035 + (mood === "happy" ? Math.max(0, Math.sin(t * 6)) * .09 : 0);
    if (mood === "sad") root.position.y -= .04;
    if (mood === "surprised") root.scale.setScalar(1 + Math.max(0, Math.sin(t * 5)) * .045);
    else root.scale.setScalar(1);
  };
  root.userData.update(0, "idle");
  return root;
}

export const SMUKI_MOODS = Object.freeze([
  { id: "idle", label: "Lebegés" },
  { id: "happy", label: "Öröm" },
  { id: "sad", label: "Szomorúság" },
  { id: "surprised", label: "Meglepetés" },
  { id: "angry", label: "Harag" }
]);
