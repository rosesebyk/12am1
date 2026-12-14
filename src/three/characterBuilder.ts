import * as THREE from 'three';
import { CleanerId } from '../types/game';
import { MansionTextureSet } from './textures';

export interface CleanerRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  broomGroup: THREE.Group;
  flashlightGroup: THREE.Group;
  wrenchGroup: THREE.Group;
  flashlightSpot: THREE.SpotLight;
  flashlightTarget: THREE.Object3D;
  sacredCrossGroup: THREE.Group;
  walkPhase: number;
  actionTimer: number;
  actionType: 'none' | 'clean' | 'interact';
}

const PALETTES: Record<
  CleanerId,
  {
    coat: number;
    pants: number;
    skin: number;
    hair: number;
    accent: number;
    hat: number;
  }
> = {
  sparky: {
    coat: 0xb87a28, // warm amber utility jacket
    pants: 0x26212c,
    skin: 0xd9a788,
    hair: 0x3b2419,
    accent: 0xeec05b, // brass hardware
    hat: 0x453224,
  },
  mira: {
    coat: 0x6b2235, // investigator burgundy trench
    pants: 0x1e1924,
    skin: 0xe0b59c,
    hair: 0x1e141a,
    accent: 0xdabaf5, // keen-eye amethyst trim
    hat: 0x341926,
  },
  arjun: {
    coat: 0x2f3b52, // technician indigo vest & sleeves
    pants: 0x222229,
    skin: 0xc28a69,
    hair: 0x16141a,
    accent: 0xc89d3c, // brass/iron tools
    hat: 0x4d4338,
  },
};

export function buildCleanerCharacter(
  cleanerId: CleanerId,
  textures: MansionTextureSet
): CleanerRig {
  const pal = PALETTES[cleanerId];
  const root = new THREE.Group();

  // Soft grounded contact shadow disc
  const shadowGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  // Materials (varied roughness >= 0.25 across adjacent parts)
  const coatMat = new THREE.MeshStandardMaterial({
    color: pal.coat,
    roughness: 0.78,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: pal.pants,
    roughness: 0.85,
    metalness: 0.04,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: pal.skin,
    roughness: 0.62,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: pal.hair,
    roughness: 0.9,
    metalness: 0.02,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: pal.accent,
    roughness: 0.28,
    metalness: 0.85,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x181311,
    roughness: 0.45,
    metalness: 0.15,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c361e,
    roughness: 0.68,
    metalness: 0.05,
  });

  // Hips (pivot at y = 0.76m above ground)
  const hips = new THREE.Group();
  hips.position.y = 0.76;
  root.add(hips);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.24), pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Utility Belt + Brass Buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.07, 0.26), bootMat);
  belt.position.y = 0.06;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.065, 0.03), brassMat);
  buckle.position.set(0, 0.06, 0.14);
  hips.add(buckle);

  // Sacred Cross hung on left hip
  const sacredCrossGroup = new THREE.Group();
  sacredCrossGroup.position.set(-0.24, 0.02, 0.04);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.03), brassMat);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), brassMat);
  crossH.position.y = 0.04;
  sacredCrossGroup.add(crossV, crossH);
  hips.add(sacredCrossGroup);

  // Legs (left & right hip pivots)
  const buildLeg = (xOffset: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, -0.06, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.078, 0.36, 10), pantsMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.32, 10), pantsMat);
    shin.position.y = -0.46;
    shin.castShadow = true;
    legPivot.add(shin);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.22), bootMat);
    boot.position.set(0, -0.64, 0.035);
    boot.castShadow = true;
    legPivot.add(boot);

    return legPivot;
  };

  const leftLeg = buildLeg(-0.11);
  const rightLeg = buildLeg(0.11);
  hips.add(leftLeg, rightLeg);

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 0.1;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.27), coatMat);
  chest.position.y = 0.26;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Coat lapels / backpack / satchel detail
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.08, 12), coatMat);
  collar.position.y = 0.54;
  torso.add(collar);

  const satchel = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.32, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.72, metalness: 0.08 })
  );
  satchel.position.set(0, 0.26, -0.18);
  satchel.castShadow = true;
  torso.add(satchel);

  // Head
  const head = new THREE.Group();
  head.position.y = 0.56;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.1, 10), skinMat);
  neck.position.y = 0.03;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.27, 0.26), skinMat);
  skull.position.y = 0.19;
  skull.castShadow = true;
  head.add(skull);

  // Expressive Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161219, roughness: 0.2 });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  leftEye.position.set(-0.06, 0.2, 0.13);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  rightEye.position.set(0.06, 0.2, 0.13);
  head.add(leftEye, rightEye);

  // Hair + Character-specific headwear
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.22), hairMat);
  hairBack.position.set(0, 0.24, -0.04);
  head.add(hairBack);

  if (cleanerId === 'sparky') {
    const capCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: pal.hat, roughness: 0.8 })
    );
    capCrown.position.set(0, 0.34, 0);
    const capBrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.03, 0.16),
      new THREE.MeshStandardMaterial({ color: pal.hat, roughness: 0.75 })
    );
    capBrim.position.set(0, 0.3, 0.13);
    head.add(capCrown, capBrim);
  } else if (cleanerId === 'mira') {
    const beret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.15, 0.09, 14),
      new THREE.MeshStandardMaterial({ color: pal.hat, roughness: 0.75 })
    );
    beret.position.set(0.02, 0.34, -0.01);
    beret.rotation.z = -0.15;
    head.add(beret);
  } else {
    // Arjun's brass technician goggles on forehead
    const goggleStrap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.27), bootMat);
    goggleStrap.position.set(0, 0.29, 0);
    const goggleL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), brassMat);
    goggleL.rotation.x = Math.PI / 2;
    goggleL.position.set(-0.06, 0.3, 0.13);
    const goggleR = goggleL.clone();
    goggleR.position.x = 0.06;
    head.add(goggleStrap, goggleL, goggleR);
  }

  // Arms
  const buildArm = (xOffset: number): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.46, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.26, 10), coatMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    armPivot.add(upper);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.22, 10), coatMat);
    forearm.position.y = -0.34;
    forearm.castShadow = true;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
    hand.position.y = -0.46;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = buildArm(-0.3);
  const rightArm = buildArm(0.3);
  torso.add(leftArm, rightArm);

  // Equipped Tools attached to right hand
  // 1. Brass Broom
  const broomGroup = new THREE.Group();
  broomGroup.position.set(0, -0.46, 0.06);
  broomGroup.rotation.x = Math.PI / 2.6;
  const broomHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.35, 8), woodMat);
  broomHandle.position.y = 0.18;
  broomHandle.castShadow = true;
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.09, 10), brassMat);
  ferrule.position.y = -0.45;
  const bristles = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.18, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x9a7b47, roughness: 0.95 })
  );
  bristles.position.y = -0.56;
  bristles.castShadow = true;
  broomGroup.add(broomHandle, ferrule, bristles);
  rightArm.add(broomGroup);

  // 2. Brass Flashlight + Real 3D SpotLight
  const flashlightGroup = new THREE.Group();
  flashlightGroup.position.set(0, -0.44, 0.06);
  const torchBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.24, 10), brassMat);
  torchBody.rotation.x = Math.PI / 2;
  torchBody.position.z = 0.1;
  const torchHead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.08, 12), brassMat);
  torchHead.rotation.x = Math.PI / 2;
  torchHead.position.z = 0.23;
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.015, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffe082,
      emissiveIntensity: 2.2,
      roughness: 0.1,
    })
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.27;
  flashlightGroup.add(torchBody, torchHead, lens);

  const flashlightSpot = new THREE.SpotLight(0xffe7a8, 18, 16, Math.PI / 4.2, 0.55, 1.4);
  flashlightSpot.position.set(0, 0, 0.28);
  const flashlightTarget = new THREE.Object3D();
  flashlightTarget.position.set(0, -0.25, 6);
  flashlightGroup.add(flashlightSpot);
  flashlightGroup.add(flashlightTarget);
  flashlightSpot.target = flashlightTarget;
  flashlightGroup.visible = false;
  rightArm.add(flashlightGroup);

  // 3. Arjun's Iron Master Wrench
  const wrenchGroup = new THREE.Group();
  wrenchGroup.position.set(0, -0.45, 0.06);
  wrenchGroup.rotation.x = Math.PI / 2.2;
  const wrenchShaft = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.55, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x7a828f, roughness: 0.32, metalness: 0.88 })
  );
  wrenchShaft.position.y = 0.16;
  const wrenchJaw = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 12, Math.PI * 1.4), brassMat);
  wrenchJaw.position.y = 0.45;
  wrenchGroup.add(wrenchShaft, wrenchJaw);
  wrenchGroup.visible = false;
  rightArm.add(wrenchGroup);

  return {
    root,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    broomGroup,
    flashlightGroup,
    wrenchGroup,
    flashlightSpot,
    flashlightTarget,
    sacredCrossGroup,
    walkPhase: 0,
    actionTimer: 0,
    actionType: 'none',
  };
}

export function setRigEquippedTool(
  rig: CleanerRig,
  cleanerId: CleanerId,
  tool: 'primary' | 'flashlight'
) {
  const showFlashlight = tool === 'flashlight';
  rig.flashlightGroup.visible = showFlashlight;
  rig.flashlightSpot.visible = showFlashlight;
  rig.broomGroup.visible = !showFlashlight && cleanerId !== 'arjun';
  rig.wrenchGroup.visible = !showFlashlight && cleanerId === 'arjun';
}

export function updateCleanerRigAnimation(
  rig: CleanerRig,
  dt: number,
  speedRatio: number,
  elapsed: number,
  flashlightActive: boolean
) {
  if (rig.actionTimer > 0) {
    rig.actionTimer = Math.max(0, rig.actionTimer - dt);
  }

  // Walk cycle vs idle breathing
  if (speedRatio > 0.05) {
    rig.walkPhase += dt * (7.5 + speedRatio * 5.0);
    const swing = Math.sin(rig.walkPhase) * 0.65 * Math.min(1, speedRatio);
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.75;
    if (!flashlightActive && rig.actionTimer <= 0) {
      rig.rightArm.rotation.x = swing * 0.65;
    }
    rig.hips.position.y = 0.76 + Math.abs(Math.cos(rig.walkPhase)) * 0.045 * speedRatio;
    rig.torso.rotation.x = THREE.MathUtils.damp(rig.torso.rotation.x, 0.08 * speedRatio, 10, dt);
    rig.torso.rotation.y = Math.sin(rig.walkPhase) * 0.05;
  } else {
    rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 12, dt);
    rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 12, dt);
    rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0, 10, dt);
    rig.hips.position.y = THREE.MathUtils.damp(
      rig.hips.position.y,
      0.76 + Math.sin(elapsed * 2.4) * 0.012,
      8,
      dt
    );
    rig.torso.rotation.x = THREE.MathUtils.damp(rig.torso.rotation.x, 0, 10, dt);
    rig.torso.rotation.y = THREE.MathUtils.damp(rig.torso.rotation.y, 0, 10, dt);
  }

  // Right arm aiming / sweeping / interacting
  if (rig.actionTimer > 0) {
    const p = 1 - rig.actionTimer / 0.42;
    if (rig.actionType === 'clean') {
      rig.rightArm.rotation.x = -1.05 + Math.sin(p * Math.PI * 3) * 0.35;
      rig.rightArm.rotation.z = Math.sin(p * Math.PI * 3) * 0.45;
    } else {
      rig.rightArm.rotation.x = -1.15 * Math.sin(p * Math.PI);
      rig.rightArm.rotation.z = 0;
    }
  } else if (flashlightActive) {
    rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -1.38, 12, dt);
    rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0.05, 12, dt);
  } else if (speedRatio <= 0.05) {
    rig.rightArm.rotation.x = THREE.MathUtils.damp(
      rig.rightArm.rotation.x,
      -0.18 + Math.sin(elapsed * 2.2) * 0.04,
      10,
      dt
    );
    rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0, 10, dt);
  }

  // Subtle head look breath
  rig.head.rotation.y = Math.sin(elapsed * 0.9) * 0.06;
}
