import * as THREE from 'three';

export interface GuardianRig {
  root: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  auraLight: THREE.PointLight;
  wisps: THREE.Mesh[];
}

export function buildGuardianGhost(): GuardianRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x161020,
    roughness: 0.88,
    metalness: 0.08,
    emissive: 0x261238,
    emissiveIntensity: 0.6,
  });

  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x241830,
    roughness: 0.78,
    transparent: true,
    opacity: 0.9,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffb3b2,
    emissive: 0xff3b4e,
    emissiveIntensity: 3.5,
  });

  // Lower spectral cloak
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.7, 12, 1, true), cloakMat);
  skirt.position.y = 1.05;
  skirt.castShadow = true;
  body.add(skirt);

  // Upper tattered mantle
  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 0.85, 10), shroudMat);
  mantle.position.y = 1.65;
  body.add(mantle);

  // Hooded skull head
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 10), cloakMat);
  hood.position.set(0, 2.28, -0.02);
  body.add(hood);

  const face = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x100c14, roughness: 0.9 })
  );
  face.position.set(0, 2.15, 0.06);
  body.add(face);

  // Glowing spectral eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.06, 2.18, 0.2);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.06;
  body.add(eyeL, eyeR);

  // Long reaching claw arms
  const buildClawArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.42, 1.88, 0.05);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.95, 8), cloakMat);
    arm.rotation.x = Math.PI / 2.2;
    arm.position.set(0, -0.1, 0.42);
    pivot.add(arm);

    const clawMat = new THREE.MeshStandardMaterial({
      color: 0xdabaf5,
      emissive: 0x6b2848,
      emissiveIntensity: 0.8,
      roughness: 0.35,
    });
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), clawMat);
      finger.rotation.x = Math.PI / 2;
      finger.position.set(f * 0.03, -0.14, 0.94);
      pivot.add(finger);
    }
    return pivot;
  };

  const leftArm = buildClawArm(-1);
  const rightArm = buildClawArm(1);
  body.add(leftArm, rightArm);

  // Orbiting ghostly wisps
  const wisps: THREE.Mesh[] = [];
  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xdabaf5,
    transparent: true,
    opacity: 0.45,
  });
  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), wispMat);
    body.add(w);
    wisps.push(w);
  }

  const auraLight = new THREE.PointLight(0xd9667a, 3.5, 9, 1.8);
  auraLight.position.set(0, 1.8, 0.3);
  body.add(auraLight);

  return { root, body, leftArm, rightArm, auraLight, wisps };
}

export function updateGuardianGhost(rig: GuardianRig, elapsed: number) {
  rig.body.position.y = Math.sin(elapsed * 2.1) * 0.14;
  rig.leftArm.rotation.x = Math.sin(elapsed * 2.8) * 0.18;
  rig.rightArm.rotation.x = Math.cos(elapsed * 2.5) * 0.18;
  rig.auraLight.intensity = 3.0 + Math.sin(elapsed * 5.2) * 0.9;

  rig.wisps.forEach((w, idx) => {
    const angle = elapsed * 1.6 + (idx * Math.PI * 2) / rig.wisps.length;
    const rad = 0.72 + Math.sin(elapsed * 2 + idx) * 0.12;
    w.position.set(
      Math.cos(angle) * rad,
      0.8 + ((idx * 0.25 + elapsed * 0.3) % 1.4),
      Math.sin(angle) * rad
    );
  });
}

export interface BatSwarmRig {
  root: THREE.Group;
  bats: { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh; phase: number }[];
}

export function buildBatSwarm(): BatSwarmRig {
  const root = new THREE.Group();
  const bats: BatSwarmRig['bats'] = [];
  const batMat = new THREE.MeshStandardMaterial({ color: 0x1e1824, roughness: 0.7 });

  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), batMat);
    body.scale.set(0.8, 0.8, 1.4);
    g.add(body);

    const wingGeo = new THREE.PlaneGeometry(0.42, 0.18);
    wingGeo.translate(0.21, 0, 0);
    const leftWing = new THREE.Mesh(
      wingGeo,
      new THREE.MeshStandardMaterial({ color: 0x261f2e, side: THREE.DoubleSide, roughness: 0.8 })
    );
    leftWing.rotation.y = Math.PI;
    const rightWing = new THREE.Mesh(
      wingGeo,
      new THREE.MeshStandardMaterial({ color: 0x261f2e, side: THREE.DoubleSide, roughness: 0.8 })
    );
    g.add(leftWing, rightWing);
    root.add(g);
    bats.push({ group: g, leftWing, rightWing, phase: i * 1.25 });
  }

  return { root, bats };
}

export function updateBatSwarm(swarm: BatSwarmRig, elapsed: number) {
  swarm.bats.forEach((b, i) => {
    const t = elapsed * 2.2 + b.phase;
    b.group.position.set(
      Math.cos(t) * (1.2 + i * 0.2),
      Math.sin(t * 2) * 0.35,
      Math.sin(t) * (0.9 + i * 0.15)
    );
    b.group.rotation.y = -t;
    const flap = Math.sin(elapsed * 16 + b.phase) * 0.75;
    b.leftWing.rotation.z = flap;
    b.rightWing.rotation.z = flap;
  });
}
