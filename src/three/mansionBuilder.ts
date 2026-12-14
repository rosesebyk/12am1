import * as THREE from 'three';
import { ROOM_HOTSPOTS } from '../data/gameData';
import { RoomHotspot, RoomId } from '../types/game';
import { BatSwarmRig, buildBatSwarm } from './guardianBuilder';
import { MansionTextureSet } from './textures';

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Interactive3DNode {
  hotspot: RoomHotspot;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  proxyMesh: THREE.Mesh;
}

export interface BuiltRoom3D {
  group: THREE.Group;
  roomBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  obstacles: ObstacleBox[];
  interactiveNodes: Interactive3DNode[];
  candleLights: THREE.PointLight[];
  batSwarm: BatSwarmRig | null;
  vaultWheel: THREE.Mesh | null;
  clueMeshes: THREE.Mesh[];
}

export function buildMansionRoom(
  roomId: RoomId,
  textures: MansionTextureSet,
  completedHotspots: string[],
  baggedSuspiciousIds: string[],
  isSoftwareGl: boolean
): BuiltRoom3D {
  const group = new THREE.Group();
  const obstacles: ObstacleBox[] = [];
  const interactiveNodes: Interactive3DNode[] = [];
  const candleLights: THREE.PointLight[] = [];
  const clueMeshes: THREE.Mesh[] = [];
  let batSwarm: BatSwarmRig | null = null;
  let vaultWheel: THREE.Mesh | null = null;

  const isBasement = roomId === 'basement';
  const roomW = 18;
  const roomD = 15;
  const wallH = 6.2;

  // Materials
  const floorMat = new THREE.MeshStandardMaterial({
    map: isBasement ? textures.stoneFloor : textures.woodFloor,
    roughness: isBasement ? 0.85 : 0.62,
    metalness: 0.05,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: isBasement ? textures.stoneWall : textures.damaskWall,
    roughness: 0.88,
    metalness: 0.04,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: isBasement ? 0x1c1b22 : 0x2b1912,
    roughness: 0.58,
    metalness: 0.08,
  });
  const mahoganyMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f14,
    roughness: 0.5,
    metalness: 0.06,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd6a645,
    roughness: 0.25,
    metalness: 0.88,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x6b141e,
    roughness: 0.85,
    metalness: 0.02,
  });

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Ceiling (subtle dark beams)
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ color: 0x120f16, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = wallH;
  group.add(ceiling);

  // Walls (North, West, East, South partial framing)
  const northWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, wallH), wallMat);
  northWall.position.set(0, wallH / 2, -roomD / 2);
  northWall.receiveShadow = true;
  group.add(northWall);

  const westWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, wallH), wallMat);
  westWall.rotation.y = Math.PI / 2;
  westWall.position.set(-roomW / 2, wallH / 2, 0);
  westWall.receiveShadow = true;
  group.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, wallH), wallMat);
  eastWall.rotation.y = -Math.PI / 2;
  eastWall.position.set(roomW / 2, wallH / 2, 0);
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // Wainscoting Trim around walls
  const trimNorth = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.25, 0.16), wainscotMat);
  trimNorth.position.set(0, 0.625, -roomD / 2 + 0.08);
  const trimWest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, roomD), wainscotMat);
  trimWest.position.set(-roomW / 2 + 0.08, 0.625, 0);
  const trimEast = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, roomD), wainscotMat);
  trimEast.position.set(roomW / 2 - 0.08, 0.625, 0);
  group.add(trimNorth, trimWest, trimEast);

  // Wall Sconces / Chandeliers (max 2-3 PointLights per room for smooth FPS)
  const addWallSconce = (x: number, y: number, z: number, color = 0xffb85c, intensity = 5) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.18), brassMat);
    bracket.position.set(x, y, z);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe49e })
    );
    flame.position.set(x, y + 0.24, z);
    group.add(bracket, flame);

    const light = new THREE.PointLight(color, intensity, 14, 1.7);
    light.position.set(x, y + 0.35, z);
    group.add(light);
    candleLights.push(light);
  };

  // Room-Specific Architecture & Props
  if (roomId === 'hall') {
    // Ornate Persian Rug Runner
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 9.8),
      new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, 0.4);
    rug.receiveShadow = true;
    group.add(rug);

    // Grand Staircase at North Wall
    const stairGroup = new THREE.Group();
    for (let s = 0; s < 8; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.32, 0.55),
        s % 2 === 0 ? mahoganyMat : wainscotMat
      );
      step.position.set(0, 0.16 + s * 0.32, -3.5 - s * 0.45);
      step.castShadow = true;
      step.receiveShadow = true;
      stairGroup.add(step);
    }
    // Banister pillars
    [-2.35, 2.35].forEach((bx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.4, 10), mahoganyMat);
      post.position.set(bx, 0.7, -3.3);
      post.castShadow = true;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), brassMat);
      finial.position.set(bx, 1.45, -3.3);
      stairGroup.add(post, finial);
    });
    group.add(stairGroup);
    obstacles.push({ minX: -2.6, maxX: 2.6, minZ: -7.5, maxZ: -3.1 });

    // Overhead Chandelier
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), brassMat);
    chain.position.set(0, 5.4, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 20), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 4.6, 0);
    group.add(chain, ring);
    const chandLight = new THREE.PointLight(0xffcf73, 14, 20, 1.4);
    chandLight.position.set(0, 4.4, 0);
    if (!isSoftwareGl) {
      chandLight.castShadow = true;
      chandLight.shadow.bias = -0.001;
    }
    group.add(chandLight);
    candleLights.push(chandLight);

    addWallSconce(-6.5, 2.8, -7.2);
    addWallSconce(6.5, 2.8, -7.2);

    if (!completedHotspots.includes('hall_bats')) {
      batSwarm = buildBatSwarm();
      batSwarm.root.position.set(5.4, 3.4, -1.2);
      group.add(batSwarm.root);
    }
  } else if (roomId === 'living') {
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 6.4),
      new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.2, 0.02, 0.2);
    rug.receiveShadow = true;
    group.add(rug);

    const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.2), velvetMat);
    sofa.position.set(-3.6, 0.55, 1.6);
    sofa.castShadow = true;
    group.add(sofa);
    obstacles.push({ minX: -5.4, maxX: -1.8, minZ: 0.9, maxZ: 2.3 });

    const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.1), mahoganyMat);
    table.position.set(0.4, 0.35, -0.4);
    table.castShadow = true;
    group.add(table);
    obstacles.push({ minX: -0.8, maxX: 1.6, minZ: -1.1, maxZ: 0.3 });

    const portrait = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.1, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x1a1418, roughness: 0.6, metalness: 0.2 })
    );
    portrait.position.set(0.2, 2.4, -7.35);
    group.add(portrait);

    const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 0.2), velvetMat);
    curtainL.position.set(-5.2, 2.2, -7.2);
    const curtainR = curtainL.clone();
    curtainR.position.x = 5.2;
    group.add(curtainL, curtainR);

    addWallSconce(-6.2, 2.8, -7.2, 0xffb85c, 5);
    addWallSconce(6.2, 2.8, -7.2, 0xd4a5f5, 4);
  } else if (roomId === 'library') {
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 7.5),
      new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, -0.2);
    rug.receiveShadow = true;
    group.add(rug);

    // Tall Mahogany Bookshelves along North Wall
    const bookColors = [0x6e1f27, 0x26422c, 0x2a3254, 0x6b4b22, 0x4b264f];
    [-5.5, -2.5, 2.8, 5.8].forEach((bx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.4, 0.7), mahoganyMat);
      shelf.position.set(bx, 2.2, -6.9);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      group.add(shelf);
      obstacles.push({ minX: bx - 1.35, maxX: bx + 1.35, minZ: -7.5, maxZ: -6.2 });

      // Decorative book rows
      for (let row = 0; row < 4; row++) {
        for (let b = 0; b < 6; b++) {
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.42, 0.42),
            new THREE.MeshStandardMaterial({
              color: bookColors[(row + b) % bookColors.length],
              roughness: 0.78,
            })
          );
          book.position.set(bx - 0.95 + b * 0.36, 1.0 + row * 0.85, -6.5);
          group.add(book);
        }
      }
    });

    // Solicitor Mahogany Desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.3), mahoganyMat);
    desk.position.set(4.2, 0.45, -1.2);
    desk.castShadow = true;
    desk.receiveShadow = true;
    group.add(desk);
    obstacles.push({ minX: 2.8, maxX: 5.6, minZ: -2.0, maxZ: -0.4 });

    addWallSconce(-4.5, 2.9, -7.2, 0xffc66e, 7);
    addWallSconce(4.2, 1.6, -1.2, 0xb8f09c, 6); // Banker's lamp glow on desk
  } else if (roomId === 'bedroom') {
    // Victorian Four-Poster Bed
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 4.2), mahoganyMat);
    bedBase.position.set(0, 0.375, -4.6);
    bedBase.castShadow = true;
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.35, 3.9),
      new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.9 })
    );
    mattress.position.set(0, 0.85, -4.6);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.25, 2.6), velvetMat);
    blanket.position.set(0, 0.94, -3.9);
    group.add(bedBase, mattress, blanket);
    [
      [-1.5, -6.5],
      [1.5, -6.5],
      [-1.5, -2.7],
      [1.5, -2.7],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 8), mahoganyMat);
      post.position.set(px, 1.8, pz);
      group.add(post);
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.16, 4.3), velvetMat);
    canopy.position.set(0, 3.6, -4.6);
    group.add(canopy);
    obstacles.push({ minX: -1.7, maxX: 1.7, minZ: -6.9, maxZ: -2.3 });

    // Side Table holding the Music Box
    const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.85, 12), mahoganyMat);
    sideTable.position.set(2.8, 0.425, -2.4);
    sideTable.castShadow = true;
    group.add(sideTable);
    obstacles.push({ minX: 2.2, maxX: 3.4, minZ: -3.0, maxZ: -1.8 });

    addWallSconce(-5.5, 2.8, -7.2, 0xe8b57d, 6);
    addWallSconce(5.5, 2.8, -7.2, 0xd4a5f5, 5);
  } else if (roomId === 'basement') {
    // Iron Support Pillars & Boiler Pipes
    [-5.2, 5.2].forEach((px) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, wallH, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x292930, roughness: 0.45, metalness: 0.75 })
      );
      pillar.position.set(px, wallH / 2, -2.8);
      pillar.castShadow = true;
      group.add(pillar);
      obstacles.push({ minX: px - 0.35, maxX: px + 0.35, minZ: -3.15, maxZ: -2.45 });
    });

    // Overhead Iron Pipe
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, roomW - 1, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b2c25, roughness: 0.5, metalness: 0.7 })
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 4.9, -4.2);
    group.add(pipe);

    // Dim eerie basement lighting
    addWallSconce(-5.5, 2.6, -7.2, 0xff8a7a, 4.5);
    addWallSconce(5.5, 2.6, -7.2, 0xc792ea, 4.0);
  }

  // Build Interactive 3D Hotspot Props
  const hotspots = ROOM_HOTSPOTS.filter((h) => h.roomId === roomId);
  hotspots.forEach((h) => {
    const isCompleted =
      h.type !== 'door' &&
      h.type !== 'vault_door' &&
      (completedHotspots.includes(h.id) ||
        (h.type === 'suspicious' && h.suspiciousId && baggedSuspiciousIds.includes(h.suspiciousId)));

    if (isCompleted) return;

    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(h.pos3d[0], 0, h.pos3d[2]);

    // Ground glow / interaction ring
    const ringColor =
      h.type === 'door'
        ? 0xe8e0ea
        : h.type === 'vault_door'
          ? 0xeec05b
          : h.type === 'hazard'
            ? 0xffb3b2
            : h.type === 'clue' || h.type === 'suspicious'
              ? 0xdabaf5
              : 0xeec05b;

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.76, 24),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.035;
    nodeGroup.add(ringMesh);

    // Prop geometry per hotspot type
    if (h.id === 'hall_crate') {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.9, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.85 })
      );
      crate.position.y = 0.45;
      crate.castShadow = true;
      nodeGroup.add(crate);
    } else if (h.id === 'hall_curtains') {
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.25), velvetMat);
      curtain.position.y = 1.6;
      const stain = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({
          map: textures.bloodSplatter,
          transparent: true,
          depthWrite: false,
        })
      );
      stain.position.set(0, 1.2, 0.14);
      nodeGroup.add(curtain, stain);
    } else if (h.type === 'clean') {
      if (h.id === 'bsmt_stains' || h.id === 'bed_plaster') {
        const decal = new THREE.Mesh(
          new THREE.PlaneGeometry(1.9, 1.9),
          new THREE.MeshBasicMaterial({
            map: h.id === 'bsmt_stains' ? textures.bloodSplatter : textures.cobwebAlpha,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
          })
        );
        decal.rotation.x = -Math.PI / 2;
        decal.position.y = 0.04;
        nodeGroup.add(decal);
      } else {
        const web = new THREE.Mesh(
          new THREE.PlaneGeometry(1.8, 1.8),
          new THREE.MeshBasicMaterial({
            map: textures.cobwebAlpha,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        web.position.y = 1.25;
        nodeGroup.add(web);
      }
    } else if (h.type === 'suspicious') {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.34, 0.36),
        h.id === 'bed_music_box' ? velvetMat : brassMat
      );
      box.position.y = h.id === 'bed_music_box' ? 0.95 : 0.25;
      box.castShadow = true;
      nodeGroup.add(box);
    } else if (h.type === 'clue') {
      const glint = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: 0xdabaf5,
          emissive: 0x9c6ade,
          emissiveIntensity: 1.75,
          roughness: 0.2,
          metalness: 0.35,
        })
      );
      glint.position.y = 1.2;
      nodeGroup.add(glint);
      clueMeshes.push(glint);
    } else if (h.type === 'door') {
      const isLeft = h.pos3d[0] < 0;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.1, 1.8), mahoganyMat);
      frame.position.set(isLeft ? -0.6 : 0.6, 1.55, 0);
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 2.8, 1.45),
        new THREE.MeshStandardMaterial({ color: 0x24120c, roughness: 0.55 })
      );
      panel.position.set(isLeft ? -0.65 : 0.65, 1.4, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 2.0), brassMat);
      lintel.position.set(isLeft ? -0.6 : 0.6, 3.15, 0);
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), brassMat);
      handle.position.set(isLeft ? -0.45 : 0.45, 1.35, 0.48);
      nodeGroup.add(frame, panel, lintel, handle);
    } else if (h.type === 'vault_door') {
      const vaultDoor = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.45, 0.32, 24),
        new THREE.MeshStandardMaterial({ color: 0x3b3d45, roughness: 0.35, metalness: 0.88 })
      );
      vaultDoor.rotation.x = Math.PI / 2;
      vaultDoor.position.set(0, 1.65, -0.5);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 8, 16), brassMat);
      wheel.position.set(0, 1.65, -0.3);
      vaultWheel = wheel;
      nodeGroup.add(vaultDoor, wheel);
    }

    // Invisible raycast proxy box for easy clicking
    const proxyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.5, 1.7),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxyMesh.position.y = 1.25;
    proxyMesh.layers.set(1);
    proxyMesh.userData.hotspotId = h.id;
    nodeGroup.add(proxyMesh);

    group.add(nodeGroup);
    interactiveNodes.push({ hotspot: h, group: nodeGroup, ringMesh, proxyMesh });
  });

  return {
    group,
    roomBounds: { minX: -8.3, maxX: 8.3, minZ: -6.4, maxZ: 6.4 },
    obstacles,
    interactiveNodes,
    candleLights,
    batSwarm,
    vaultWheel,
    clueMeshes,
  };
}
