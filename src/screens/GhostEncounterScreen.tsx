import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildGuardianGhost, updateGuardianGhost } from '../three/guardianBuilder';
import { GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface GhostEncounterScreenProps {
  fear: number;
  sacredCrossCharges: number;
  settings: GameSettings;
  onUseSacredCross: () => void;
  onHideSuccess: () => void;
  onReturnToGameplay: () => void;
}

export function GhostEncounterScreen({
  fear,
  sacredCrossCharges,
  settings,
  onUseSacredCross,
  onHideSuccess,
  onReturnToGameplay,
}: GhostEncounterScreenProps) {
  const [resolved, setResolved] = useState(false);
  const [crossBurst, setCrossBurst] = useState(false);
  const [feedback, setFeedback] = useState(
    'Raise the Sacred Cross to repel the Blackwood Guardian and restore hallway candlelight, or sprint to cover.'
  );
  const [displayFear, setDisplayFear] = useState(Math.max(76, Math.round(fear)));
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef(false);
  burstRef.current = crossBurst;

  useEffect(() => {
    soundEngine.playGuardianAlert(settings);
  }, [settings]);

  // Real-time 3D Guardian Ghost Encounter Viewport
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0810);
    scene.fog = new THREE.FogExp2(0x0c0810, 0.14);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      40
    );
    camera.position.set(0, 1.75, 4.4);
    camera.lookAt(0, 1.65, 0);

    const rimLight = new THREE.DirectionalLight(0x9b6be8, 2.2);
    rimLight.position.set(-3, 4, -4);
    const dangerLight = new THREE.PointLight(0xff4c5b, 6, 12);
    dangerLight.position.set(1.5, 2.2, 2.2);
    const crossLight = new THREE.PointLight(0xeec05b, 0, 18);
    crossLight.position.set(0, 1.8, 3.2);
    scene.add(new THREE.HemisphereLight(0x4f3466, 0x160a10, 0.9), rimLight, dangerLight, crossLight);

    const guardian = buildGuardianGhost();
    scene.add(guardian.root);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: 0x140f18, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      updateGuardianGhost(guardian, elapsed);

      if (burstRef.current) {
        crossLight.intensity = THREE.MathUtils.damp(crossLight.intensity, 28, 6, dt);
        guardian.root.position.z = THREE.MathUtils.damp(guardian.root.position.z, -4.5, 4, dt);
        guardian.root.rotation.y += dt * 2.5;
      } else {
        guardian.root.position.z = Math.sin(elapsed * 0.9) * 0.55 + 0.4;
        guardian.root.rotation.y = Math.sin(elapsed * 0.7) * 0.22;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleCross = useCallback(() => {
    if (sacredCrossCharges <= 0) {
      setFeedback('The Sacred Cross has no charges left! Duck behind cover immediately!');
      return;
    }
    soundEngine.playSacredCross(settings);
    setCrossBurst(true);
    setDisplayFear(35);
    setFeedback(
      'Golden light bursts from the Sacred Cross! The Blackwood Guardian recoils into the shadows.'
    );
    setResolved(true);
    onUseSacredCross();
  }, [onUseSacredCross, sacredCrossCharges, settings]);

  const handleHide = useCallback(() => {
    soundEngine.playClick(settings);
    setDisplayFear((prev) => Math.max(48, prev - 22));
    setFeedback(
      'You duck behind a fallen velvet drape and hold your breath. The Guardian sweeps past into the dark.'
    );
    setResolved(true);
    onHideSuccess();
  }, [onHideSuccess, settings]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (resolved) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onReturnToGameplay();
        }
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        handleCross();
      } else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        handleHide();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCross, handleHide, onReturnToGameplay, resolved]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim">
      {/* Live 3D Blackwood Guardian Viewport */}
      <div ref={canvasMountRef} className="absolute inset-0" />

      {/* Supernatural Crimson & Blackout Vignettes */}
      <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-surface-dim/80 pointer-events-none" />
      <div
        className={`absolute inset-0 border-4 pointer-events-none ${
          resolved ? 'border-primary/50' : 'border-secondary/45'
        }`}
      />

      {/* Top Danger & Chase Warning Header */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="px-gutter-lg py-gutter-md rounded-md bg-secondary-container/95 border border-secondary flex items-center gap-gutter-md">
          <span
            className="material-symbols-outlined text-on-secondary-container text-headline-lg"
            aria-hidden="true"
          >
            {resolved ? 'shield' : 'warning'}
          </span>
          <div>
            <p className="font-label text-label-sm text-secondary uppercase tracking-widest">
              {resolved ? 'Candlelight Restored · Safe' : 'Chase Warning · Blackout Active'}
            </p>
            <h1 className="font-headline text-headline-lg text-on-secondary-container">
              THE BLACKWOOD GUARDIAN
            </h1>
          </div>
        </div>

        {/* Fear Indicator */}
        <div className="p-gutter-md rounded-md bg-surface-container-low/95 border border-secondary/60 w-full sm:w-72 flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-secondary uppercase">Fear Level</span>
            <span className="font-mono text-mono-md text-secondary tabular-nums">
              {displayFear}% {displayFear >= 60 ? 'PANIC' : 'CALMED'}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden">
            <div
              className="h-full bg-secondary transition-all duration-200"
              style={{ width: `${displayFear}%` }}
            />
          </div>
          <p className="font-body text-body-md text-on-surface-variant text-balance">
            {resolved
              ? 'The cold chill fades from the hallway.'
              : 'Bloody footprints detected behind you.'}
          </p>
        </div>
      </header>

      {/* Center Active Ghost Phenomena Indicators */}
      <main className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-col md:flex-row items-end justify-between gap-gutter-lg">
        <aside className="p-gutter-md rounded-md bg-surface-container-low/95 border border-outline-variant flex flex-col gap-gutter-sm max-w-xs">
          <p className="font-label text-label-sm text-tertiary uppercase tracking-wider">
            Supernatural Activity
          </p>
          <div className="flex flex-wrap gap-gutter-xs">
            <span className="px-gutter-sm py-gutter-xs rounded bg-secondary-container/80 text-on-secondary-container font-label text-label-sm">
              Blackout
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-tertiary-container/80 text-on-tertiary-container font-label text-label-sm">
              Moving Curtains
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-secondary-container/80 text-on-secondary-container font-label text-label-sm">
              Bloody Footprints
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            The former owner of Blackwood Manor senses you near the family vault.
          </p>
        </aside>

        {/* Sacred Cross Protection & Survival Actions */}
        <section className="p-gutter-lg rounded-md bg-surface-container-low/95 border border-primary/70 flex flex-col gap-gutter-md max-w-md w-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-primary text-headline-md"
                aria-hidden="true"
              >
                shield
              </span>
              <div>
                <h2 className="font-headline text-headline-md text-primary">
                  Sacred Cross Protection
                </h2>
                <p className="font-mono text-mono-sm text-tertiary">
                  {sacredCrossCharges} {sacredCrossCharges === 1 ? 'CHARGE' : 'CHARGES'} REMAINING
                </p>
              </div>
            </div>
          </div>

          <p className="font-body text-body-md text-on-surface">{feedback}</p>

          {!resolved ? (
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={handleCross}
                disabled={sacredCrossCharges <= 0}
                className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-primary text-on-primary border border-primary hover:bg-primary-container disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  bolt
                </span>
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  USE SACRED CROSS
                </span>
              </button>

              <button
                type="button"
                onClick={handleHide}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">HIDE</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(settings);
                onReturnToGameplay();
              }}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-primary text-on-primary border border-primary hover:bg-primary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                RETURN TO MANSION
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          )}
        </section>
      </main>

      <footer className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-mono text-mono-sm text-on-surface-variant">
          [SPACE] Raise Sacred Cross · [E] Hide Behind Drape
        </p>
        <span className="font-label text-label-sm text-secondary uppercase">
          1 Ghost Active · Bats are Environmental Hazards
        </span>
      </footer>
    </div>
  );
}
