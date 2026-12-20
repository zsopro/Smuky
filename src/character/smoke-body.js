/**
 * Smuky smoke-body style: compact torso and hands taper into a floating,
 * softly swirling vapor tail. No conventional legs or feet are generated.
 * Three.js is injected so the character core remains renderer-independent.
 */
export function createSmokeBody(THREE, materials = {}, options = {}) {
  const group = new THREE.Group();
  const shirtColor = options.shirtColor ?? 0x42b9b0;
  const smokeColor = options.smokeColor ?? 0x8bded7;
  const shirt = materials.shirt ?? new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.78 });
  const skin = materials.skin ?? new THREE.MeshStandardMaterial({ color: 0xf0c7a6, roughness: 0.82 });
  const smoke = materials.smoke ?? new THREE.MeshStandardMaterial({
    color: smokeColor, roughness: 0.92, transparent: true, opacity: 0.78
  });
  const add = (geometry, material, name, x, y, z, scale) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    if (scale) mesh.scale.set(...scale);
    group.add(mesh);
    return mesh;
  };

  // A small upper body keeps the oversized, personal face as the focal point.
  const torso = add(new THREE.CapsuleGeometry(0.25, 0.32, 5, 10), shirt,
    "smuky-torso", 0, -0.92, 0, [0.92, 0.9, 0.72]);
  torso.userData.role = "torso";

  for (const side of [-1, 1]) {
    const arm = add(new THREE.CapsuleGeometry(0.075, 0.28, 4, 8), shirt,
      side < 0 ? "smuky-arm-left" : "smuky-arm-right",
      side * 0.34, -0.86, 0, [0.9, 1, 0.9]);
    arm.rotation.z = side * -0.42;
    add(new THREE.SphereGeometry(0.095, 12, 10), skin,
      side < 0 ? "smuky-hand-left" : "smuky-hand-right",
      side * 0.47, -1.08, 0.015, [1, 0.9, 0.8]);
  }

  // Layered translucent puffs create a soft taper instead of feet/legs.
  const puffs = [
    { y: -1.22, r: 0.31, sx: 1.15, sz: 0.86 },
    { y: -1.43, r: 0.29, sx: 1.28, sz: 0.9 },
    { y: -1.66, r: 0.235, sx: 1.2, sz: 0.82 },
    { y: -1.86, r: 0.17, sx: 1.12, sz: 0.8 }
  ];
  const vaporParts = puffs.map((puff, index) =>
    add(new THREE.SphereGeometry(puff.r, 16, 12), smoke,
      "smuky-vapor-" + index, index % 2 ? 0.035 : -0.025, puff.y, 0,
      [puff.sx, 0.88, puff.sz])
  );

  const arms = group.children.filter(part => part.name === "smuky-arm-left" || part.name === "smuky-arm-right");
  const armRest = arms.map(arm => arm.rotation.z);
  const wisps = [];
  if (THREE.CatmullRomCurve3 && THREE.Vector3 && THREE.TubeGeometry) {
    for (let i = 0; i < 3; i++) {
      const sign = i - 1;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.06, -1.35, 0),
        new THREE.Vector3(sign * 0.2, -1.52, 0.02),
        new THREE.Vector3(-sign * 0.16, -1.72, 0.04),
        new THREE.Vector3(sign * 0.12, -1.98, 0.02)
      ]);
      const wisp = add(new THREE.TubeGeometry(curve, 14, 0.045, 6, false), smoke,
        "smuky-wisp-" + i, 0, 0, 0);
      wisps.push(wisp);
    }
  }

  group.userData.style = "smuky-smoke-spirit";
  group.userData.hasConventionalLegs = false;
  group.userData.vaporParts = vaporParts;
  group.userData.wisps = wisps;
  group.userData.arms = arms;
  let motion = { speed: 0, running: false, airborne: false };
  group.userData.setMotionState = (state = {}) => {
    motion = {
      speed: Number.isFinite(state.speed) ? Math.max(0, Math.min(1, state.speed)) : 0,
      running: state.running === true,
      airborne: state.airborne === true
    };
  };
  group.userData.update = (time = 0) => {
    const t = Number.isFinite(time) ? time : 0;
    const activity = motion.running ? 1 : motion.speed;
    const lift = motion.airborne ? 1.35 : 1;
    vaporParts.forEach((part, index) => {
      const phase = t * (1.7 + activity * 2.8) + index * 0.9;
      part.position.x = (index % 2 ? 0.035 : -0.025) + Math.sin(phase) * (0.035 + activity * 0.055);
      part.position.z = Math.cos(phase * 0.72) * (0.018 + activity * 0.035);
      part.scale.x = (index % 2 ? 1.28 : 1.15) * (1 + activity * 0.09);
      part.scale.y = (0.88 + Math.sin(t * (2 + activity * 4) + index) * 0.045) * lift;
    });
    arms.forEach((arm, index) => {
      const side = index === 0 ? 1 : -1;
      arm.rotation.z = armRest[index] + Math.sin(t * (motion.running ? 12 : 5) + index * Math.PI) * activity * 0.22 * side;
    });
    wisps.forEach((part, index) => {
      part.rotation.y = Math.sin(t * (1.4 + activity * 2) + index * 2) * (0.16 + activity * 0.2);
      part.rotation.z = Math.cos(t * (1.2 + activity * 2.4) + index) * (0.12 + activity * 0.16);
    });
  };
  return group;
}
