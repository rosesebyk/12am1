import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CleanerId, GameSettings, RoomHotspot, RoomId } from '../types/game';
import { soundEngine } from '../utils/audio';
import {
  CleanerRig,
  buildCleanerCharacter,
  setRigEquippedTool,
  updateCleanerRigAnimation,
} from './characterBuilder';
import { updateBatSwarm, buildGuardianGhost, updateGuardianGhost } from './guardianBuilder';
import { BuiltRoom3D, buildMansionRoom } from './mansionBuilder';
import { createMansionTextures } from './textures';

interface MansionViewport3DProps {
  cleanerId: CleanerId;
  currentRoom: RoomId;
  equippedTool: 'primary' | 'flashlight';
  fear: number;
  completedHotspots: string[];
  baggedSuspiciousIds: string[];
  paused: boolean;
  settings: GameSettings;
  onInteractHotspot: (hotspot: RoomHotspot) => void;
  onTriggerGhostEncounter: () => void;
  onOpenInventory: () => void;
  onToggleTool: (tool: 'primary' | 'flashlight') => void;
}

const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export function MansionViewport3D({
  cleanerId,
  currentRoom,
  equippedTool,
  fear,
  completedHotspots,
  baggedSuspiciousIds,
  paused,
  settings,
  onInteractHotspot,
  onTriggerGhostEncounter,
  onOpenInventory,
  onToggleTool,
}: MansionViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const promptBtnRef = useRef<HTMLButtonElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [nearestHotspot, setNearestHotspot] = useState<RoomHotspot | null>(null);

  // Mutable refs for latest props inside the stable WebGL loop
  const callbacksRef = useRef({
    onInteractHotspot,
    onTriggerGhostEncounter,
    onOpenInventory,
    onToggleTool,
  });
  callbacksRef.current = {
    onInteractHotspot,
    onTriggerGhostEncounter,
    onOpenInventory,
    onToggleTool,
  };

  const stateRef = useRef({
    cleanerId,
    currentRoom,
    equippedTool,
    fear,
    completedHotspots,
    baggedSuspiciousIds,
    paused,
    settings,
  });
  stateRef.current = {
    cleanerId,
    currentRoom,
    equippedTool,
    fear,
    completedHotspots,
    baggedSuspiciousIds,
    paused,
    settings,
  };

  // Trigger room rebuild signal
  const rebuildRoomRef = useRef<(() => void) | null>(null);
  const updateToolRef = useRef<(() => void) | null>(null);
  const rebuildCleanerRef = useRef<(() => void) | null>(null);
  const triggerInteractRef = useRef<((h: RoomHotspot) => void) | null>(null);
  const resetPlayerOnRoomRef = useRef(false);

  useEffect(() => {
    resetPlayerOnRoomRef.current = true;
    rebuildRoomRef.current?.();
  }, [currentRoom, completedHotspots, baggedSuspiciousIds]);

  useEffect(() => {
    updateToolRef.current?.();
  }, [equippedTool, cleanerId]);

  useEffect(() => {
    rebuildCleanerRef.current?.();
  }, [cleanerId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x100d14);
    scene.fog = new THREE.FogExp2(0x100d14, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      54,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      80
    );

    // Warm/Cool 3-Point Rig
    const hemiLight = new THREE.HemisphereLight(0x6e5c8f, 0x241914, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffd79e, 1.15);
    keyLight.position.set(6, 12, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const textures = createMansionTextures(
      isSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy())
    );

    const disposeObjectTree = (rootObj: THREE.Object3D) => {
      rootObj.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    };

    // Cleaner Character
    let cleanerRig: CleanerRig = buildCleanerCharacter(stateRef.current.cleanerId, textures);
    cleanerRig.root.position.set(0, 0, 3.8);
    cleanerRig.root.rotation.y = Math.PI;
    scene.add(cleanerRig.root);
    setRigEquippedTool(cleanerRig, stateRef.current.cleanerId, stateRef.current.equippedTool);

    rebuildCleanerRef.current = () => {
      const pos = cleanerRig.root.position.clone();
      const rotY = cleanerRig.root.rotation.y;
      scene.remove(cleanerRig.root);
      disposeObjectTree(cleanerRig.root);
      cleanerRig = buildCleanerCharacter(stateRef.current.cleanerId, textures);
      cleanerRig.root.position.copy(pos);
      cleanerRig.root.rotation.y = rotY;
      scene.add(cleanerRig.root);
      setRigEquippedTool(cleanerRig, stateRef.current.cleanerId, stateRef.current.equippedTool);
    };

    updateToolRef.current = () => {
      setRigEquippedTool(cleanerRig, stateRef.current.cleanerId, stateRef.current.equippedTool);
    };

    // Floor click-to-walk destination indicator
    const walkMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.38, 20),
      new THREE.MeshBasicMaterial({
        color: 0xeec05b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    walkMarker.rotation.x = -Math.PI / 2;
    walkMarker.position.y = 0.04;
    walkMarker.visible = false;
    scene.add(walkMarker);

    // Roaming 3D Guardian Ghost
    const guardian = buildGuardianGhost();
    guardian.root.position.set(2.5, 0, -4.5);
    guardian.root.visible = false;
    scene.add(guardian.root);

    // Floating Atmospheric Dust Motes
    const moteCount = 140;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 16;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 4.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xeec05b,
        size: 0.055,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    scene.add(motes);

    // Sweep / Clean Burst Particles
    const burstCount = 24;
    const burstPositions = new Float32Array(burstCount * 3);
    const burstVelocities: THREE.Vector3[] = Array.from({ length: burstCount }, () => new THREE.Vector3());
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xffdf80,
      size: 0.14,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);
    let burstLife = 0;

    const triggerCleanBurst = (x: number, y: number, z: number) => {
      burstLife = 0.55;
      burstMat.opacity = 0.95;
      for (let i = 0; i < burstCount; i++) {
        burstPositions[i * 3] = x;
        burstPositions[i * 3 + 1] = y + 0.6;
        burstPositions[i * 3 + 2] = z;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 2.2;
        burstVelocities[i].set(
          Math.cos(angle) * speed,
          1.2 + Math.random() * 2.0,
          Math.sin(angle) * speed
        );
      }
      burstGeo.attributes.position.needsUpdate = true;
    };

    // Active Room Geometry
    let builtRoom: BuiltRoom3D | null = null;
    const loadRoom = () => {
      if (builtRoom) {
        scene.remove(builtRoom.group);
        disposeObjectTree(builtRoom.group);
      }
      builtRoom = buildMansionRoom(
        stateRef.current.currentRoom,
        textures,
        stateRef.current.completedHotspots,
        stateRef.current.baggedSuspiciousIds,
        isSoftwareGl
      );
      scene.add(builtRoom.group);

      if (resetPlayerOnRoomRef.current) {
        cleanerRig.root.position.set(0, 0, 4.2);
        cleanerRig.root.rotation.y = Math.PI;
        resetPlayerOnRoomRef.current = false;
      }
    };
    rebuildRoomRef.current = loadRoom;
    loadRoom();

    triggerInteractRef.current = (h: RoomHotspot) => {
      cleanerRig.actionType = h.promptKey === 'SPACE' ? 'clean' : 'interact';
      cleanerRig.actionTimer = 0.42;
      if (h.promptKey === 'SPACE') {
        triggerCleanBurst(h.pos3d[0], 0, h.pos3d[2]);
      }
      callbacksRef.current.onInteractHotspot(h);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Camera Orbit & Click-to-Walk / Raycast State
    let camYaw = 0;
    let camPitch = 0.42;
    let camDist = 6.2;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let walkGoal: THREE.Vector3 | null = null;
    let nearestHotspotRef: RoomHotspot | null = null;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const keys: Record<string, boolean> = {};

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragDistance += Math.hypot(dx, dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      camYaw -= dx * 0.0065;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.005, 0.18, 1.05);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance > 6 || stateRef.current.paused) return;

      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // 1. Check interactive 3D props on layer 1
      if (builtRoom) {
        raycaster.layers.set(1);
        raycaster.setFromCamera(ndc, camera);
        const proxies = builtRoom.interactiveNodes.map((n) => n.proxyMesh);
        const hits = raycaster.intersectObjects(proxies, false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.hotspotId as string;
          const node = builtRoom.interactiveNodes.find((n) => n.hotspot.id === hitId);
          if (node) {
            const h = node.hotspot;
            const dist = Math.hypot(
              cleanerRig.root.position.x - h.pos3d[0],
              cleanerRig.root.position.z - h.pos3d[2]
            );
            if (dist < 3.6) {
              cleanerRig.actionType = h.promptKey === 'SPACE' ? 'clean' : 'interact';
              cleanerRig.actionTimer = 0.42;
              if (h.promptKey === 'SPACE') {
                triggerCleanBurst(h.pos3d[0], 0, h.pos3d[2]);
              }
              callbacksRef.current.onInteractHotspot(h);
            } else {
              walkGoal = new THREE.Vector3(h.pos3d[0], 0, h.pos3d[2]);
            }
            return;
          }
        }
      }

      // 2. Otherwise click floor to walk there
      raycaster.layers.set(0);
      raycaster.setFromCamera(ndc, camera);
      const hitFloor = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(floorPlane, hitFloor)) {
        walkGoal = hitFloor;
      }
    };

    const onWheel = (e: WheelEvent) => {
      camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.004, 3.6, 10.5);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (stateRef.current.paused) return;

      if (k === 'tab') {
        e.preventDefault();
        soundEngine.playClick(stateRef.current.settings);
        callbacksRef.current.onOpenInventory();
      } else if (k === '1') {
        callbacksRef.current.onToggleTool('primary');
      } else if (k === '2') {
        callbacksRef.current.onToggleTool('flashlight');
      } else if (k === 'c') {
        camYaw = cleanerRig.root.rotation.y + Math.PI;
      } else if (k === 'e') {
        if (nearestHotspotRef && nearestHotspotRef.promptKey === 'E') {
          e.preventDefault();
          cleanerRig.actionType = 'interact';
          cleanerRig.actionTimer = 0.42;
          callbacksRef.current.onInteractHotspot(nearestHotspotRef);
        }
      } else if (k === ' ') {
        e.preventDefault();
        cleanerRig.actionType = 'clean';
        cleanerRig.actionTimer = 0.42;
        if (nearestHotspotRef && nearestHotspotRef.promptKey === 'SPACE') {
          triggerCleanBurst(
            nearestHotspotRef.pos3d[0],
            0,
            nearestHotspotRef.pos3d[2]
          );
          callbacksRef.current.onInteractHotspot(nearestHotspotRef);
        } else {
          soundEngine.playClean(stateRef.current.settings);
          triggerCleanBurst(
            cleanerRig.root.position.x,
            0,
            cleanerRig.root.position.z
          );
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastPromptId = '';

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let encounterCooldown = 8;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      if (!st.paused && builtRoom) {
        encounterCooldown = Math.max(0, encounterCooldown - dt);

        // Camera-relative movement input
        let inputX = 0;
        let inputZ = 0;
        if (keys['w'] || keys['arrowup']) inputZ += 1;
        if (keys['s'] || keys['arrowdown']) inputZ -= 1;
        if (keys['a'] || keys['arrowleft']) inputX -= 1;
        if (keys['d'] || keys['arrowright']) inputX += 1;

        if (inputX !== 0 || inputZ !== 0) {
          walkGoal = null;
        }

        let speedRatio = 0;
        const isSprinting = Boolean(keys['shift']);
        const moveSpeed = isSprinting ? 5.8 : 3.9;

        if (inputX !== 0 || inputZ !== 0) {
          _camForward.set(-Math.sin(camYaw), 0, -Math.cos(camYaw)).normalize();
          _camRight.set(Math.cos(camYaw), 0, -Math.sin(camYaw)).normalize();
          _moveDir
            .set(0, 0, 0)
            .addScaledVector(_camForward, inputZ)
            .addScaledVector(_camRight, inputX)
            .normalize();
          speedRatio = isSprinting ? 1.25 : 1.0;
        } else if (walkGoal) {
          _moveDir.subVectors(walkGoal, cleanerRig.root.position);
          _moveDir.y = 0;
          const distToGoal = _moveDir.length();
          if (distToGoal > 0.25) {
            _moveDir.divideScalar(distToGoal);
            speedRatio = 1.0;
          } else {
            walkGoal = null;
          }
        }

        if (speedRatio > 0) {
          const nextX = cleanerRig.root.position.x + _moveDir.x * moveSpeed * dt;
          const nextZ = cleanerRig.root.position.z + _moveDir.z * moveSpeed * dt;
          const b = builtRoom.roomBounds;
          let clampedX = THREE.MathUtils.clamp(nextX, b.minX, b.maxX);
          let clampedZ = THREE.MathUtils.clamp(nextZ, b.minZ, b.maxZ);

          // Simple AABB furniture pushback
          for (const obs of builtRoom.obstacles) {
            const pad = 0.45;
            if (
              clampedX > obs.minX - pad &&
              clampedX < obs.maxX + pad &&
              clampedZ > obs.minZ - pad &&
              clampedZ < obs.maxZ + pad
            ) {
              const overlapL = Math.abs(clampedX - (obs.minX - pad));
              const overlapR = Math.abs(obs.maxX + pad - clampedX);
              const overlapT = Math.abs(clampedZ - (obs.minZ - pad));
              const overlapB = Math.abs(obs.maxZ + pad - clampedZ);
              const minO = Math.min(overlapL, overlapR, overlapT, overlapB);
              if (minO === overlapL) clampedX = obs.minX - pad;
              else if (minO === overlapR) clampedX = obs.maxX + pad;
              else if (minO === overlapT) clampedZ = obs.minZ - pad;
              else clampedZ = obs.maxZ + pad;
            }
          }

          cleanerRig.root.position.set(clampedX, 0, clampedZ);
          const desiredAngle = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = desiredAngle - cleanerRig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          cleanerRig.root.rotation.y += diff * Math.min(1, dt * 12);
        }

        updateCleanerRigAnimation(
          cleanerRig,
          dt,
          speedRatio,
          elapsed,
          st.equippedTool === 'flashlight'
        );

        // Animate room candle flicker, bats, vault wheel & spinning clue crystals
        builtRoom.candleLights.forEach((light, idx) => {
          if (st.settings.candlelightFlicker) {
            const base = st.currentRoom === 'basement' ? 4.2 : idx === 0 && st.currentRoom === 'hall' ? 14 : 5.5;
            light.intensity = base + Math.sin(elapsed * 7 + idx * 1.9) * 0.65;
          }
        });
        if (builtRoom.batSwarm) {
          updateBatSwarm(builtRoom.batSwarm, elapsed);
        }
        if (builtRoom.vaultWheel) {
          builtRoom.vaultWheel.rotation.z = Math.sin(elapsed * 0.7) * 0.25;
        }
        builtRoom.clueMeshes.forEach((clueMesh, idx) => {
          clueMesh.rotation.y = elapsed * 1.6 + idx;
          clueMesh.position.y = 1.2 + Math.sin(elapsed * 2.6 + idx) * 0.12;
        });

        // Update click-to-walk floor marker
        if (walkGoal) {
          walkMarker.visible = true;
          walkMarker.position.set(walkGoal.x, 0.04, walkGoal.z);
          walkMarker.scale.setScalar(1 + Math.sin(elapsed * 7) * 0.12);
        } else {
          walkMarker.visible = false;
        }

        // Nearest interactive 3D hotspot
        let bestNode: (typeof builtRoom.interactiveNodes)[0] | null = null;
        let bestDist = 2.9;
        for (const node of builtRoom.interactiveNodes) {
          const d = Math.hypot(
            cleanerRig.root.position.x - node.hotspot.pos3d[0],
            cleanerRig.root.position.z - node.hotspot.pos3d[2]
          );
          node.ringMesh.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.06);
          if (d < bestDist) {
            bestDist = d;
            bestNode = node;
          }
        }
        nearestHotspotRef = bestNode ? bestNode.hotspot : null;

        // Roaming 3D Guardian in Basement or high Fear
        const showGuardian = st.currentRoom === 'basement' || st.fear >= 58;
        guardian.root.visible = showGuardian;
        if (showGuardian) {
          updateGuardianGhost(guardian, elapsed);
          const patrolX = Math.sin(elapsed * 0.55) * 4.5;
          const patrolZ = -2.2 + Math.cos(elapsed * 0.4) * 2.2;
          guardian.root.position.x = THREE.MathUtils.damp(guardian.root.position.x, patrolX, 2.2, dt);
          guardian.root.position.z = THREE.MathUtils.damp(guardian.root.position.z, patrolZ, 2.2, dt);
          guardian.root.lookAt(cleanerRig.root.position.x, 0, cleanerRig.root.position.z);

          const gDist = guardian.root.position.distanceTo(cleanerRig.root.position);
          if (gDist < 1.55 && encounterCooldown <= 0) {
            encounterCooldown = 25;
            callbacksRef.current.onTriggerGhostEncounter();
          }
        }
      }

      // Dust motes & burst particles
      motes.visible = st.settings.driftingFog;
      if (motes.visible) {
        motes.rotation.y = elapsed * 0.02;
      }
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - dt);
        burstMat.opacity = (burstLife / 0.55) * 0.95;
        for (let i = 0; i < burstCount; i++) {
          burstPositions[i * 3] += burstVelocities[i].x * dt;
          burstPositions[i * 3 + 1] += burstVelocities[i].y * dt;
          burstPositions[i * 3 + 2] += burstVelocities[i].z * dt;
          burstVelocities[i].y -= 4.8 * dt;
        }
        burstGeo.attributes.position.needsUpdate = true;
      }

      // Smooth third-person follow camera
      _lookTarget.set(
        cleanerRig.root.position.x,
        1.35,
        cleanerRig.root.position.z
      );
      _targetCamPos.set(
        _lookTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        _lookTarget.y + Math.sin(camPitch) * camDist + 0.5,
        _lookTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 9, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 9, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 9, dt);
      camera.lookAt(_lookTarget);

      renderer.render(scene, camera);

      // Project nearest 3D prompt to screen coordinates (DOM ref avoids 60fps React re-renders)
      if (nearestHotspotRef && !st.paused) {
        if (nearestHotspotRef.id !== lastPromptId) {
          lastPromptId = nearestHotspotRef.id;
          setNearestHotspot(nearestHotspotRef);
        }
        _projVec.set(
          nearestHotspotRef.pos3d[0],
          nearestHotspotRef.pos3d[1] + 0.7,
          nearestHotspotRef.pos3d[2]
        );
        _projVec.project(camera);
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const sx = THREE.MathUtils.clamp(((_projVec.x + 1) / 2) * w, 90, w - 90);
        const sy = THREE.MathUtils.clamp((-(_projVec.y - 1) / 2) * h, 70, h - 70);
        const btn = promptBtnRef.current;
        if (btn) {
          btn.style.left = `${sx}px`;
          btn.style.top = `${sy}px`;
          btn.style.display = _projVec.z < 1 ? 'flex' : 'none';
        }
      } else if (lastPromptId !== '') {
        lastPromptId = '';
        setNearestHotspot(null);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (contextLost) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-surface-dim text-on-surface">
        <p className="font-headline text-headline-md text-primary">
          Restoring 3D Mansion Viewport...
        </p>
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D World Interaction Prompt */}
      {nearestHotspot && !paused && (
        <button
          ref={promptBtnRef}
          type="button"
          onClick={() => triggerInteractRef.current?.(nearestHotspot)}
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -100%)',
          }}
          className="absolute z-15 px-gutter-md py-gutter-xs rounded bg-surface-container-low/95 border border-primary text-primary flex items-center gap-gutter-xs hover:bg-primary hover:text-on-primary transition-colors duration-150 cursor-pointer whitespace-nowrap shadow-lg"
        >
          <span className="font-mono text-mono-sm">[{nearestHotspot.promptKey}]</span>
          <span className="font-label text-label-sm">{nearestHotspot.label}</span>
        </button>
      )}
    </div>
  );
}
