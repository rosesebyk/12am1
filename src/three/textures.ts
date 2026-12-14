import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface MansionTextureSet {
  woodFloor: THREE.CanvasTexture;
  stoneFloor: THREE.CanvasTexture;
  damaskWall: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  persianRug: THREE.CanvasTexture;
  cobwebAlpha: THREE.CanvasTexture;
  bloodSplatter: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createMansionTextures(maxAnisotropy: number): MansionTextureSet {
  // 1. Dark Oak Parquet Wood Floor
  const [woodCanvas, wCtx] = createCanvas(512, 512);
  wCtx.fillStyle = '#241712';
  wCtx.fillRect(0, 0, 512, 512);
  const plankRows = 8;
  const plankH = 512 / plankRows;
  for (let r = 0; r < plankRows; r++) {
    const offset = (r % 2) * 128;
    for (let c = -1; c < 3; c++) {
      const x = c * 256 + offset;
      const y = r * plankH;
      const shade = ((r * 7 + c * 13) & 3) * 4;
      wCtx.fillStyle = `rgb(${38 + shade}, ${24 + shade}, ${18 + Math.floor(shade / 2)})`;
      wCtx.fillRect(x + 2, y + 2, 252, plankH - 4);

      // Wood grain streaks
      wCtx.strokeStyle = 'rgba(12, 7, 5, 0.35)';
      wCtx.lineWidth = 1.5;
      for (let g = 0; g < 5; g++) {
        wCtx.beginPath();
        const gy = y + 8 + g * 10;
        wCtx.moveTo(x + 4, gy);
        wCtx.bezierCurveTo(x + 80, gy + 3, x + 170, gy - 3, x + 250, gy);
        wCtx.stroke();
      }
    }
  }
  const woodFloor = finalizeColorTexture(woodCanvas, maxAnisotropy, 5, 5);

  // 2. Damp Basement Stone Floor
  const [stoneFloorCanvas, sfCtx] = createCanvas(512, 512);
  sfCtx.fillStyle = '#18181d';
  sfCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = 24 + ((row * 11 + col * 17) % 16);
      sfCtx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 5})`;
      sfCtx.fillRect(col * 64 + 3, row * 64 + 3, 58, 58);
      sfCtx.fillStyle = 'rgba(0,0,0,0.22)';
      sfCtx.fillRect(col * 64 + 6, row * 64 + 6, 18, 12);
    }
  }
  const stoneFloor = finalizeColorTexture(stoneFloorCanvas, maxAnisotropy, 5, 5);

  // 3. Gothic Damask Wallpaper
  const [damaskCanvas, dCtx] = createCanvas(256, 256);
  dCtx.fillStyle = '#1d1621';
  dCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    dCtx.fillStyle = x % 64 === 0 ? '#241b29' : '#19131d';
    dCtx.fillRect(x, 0, 32, 256);
  }
  dCtx.strokeStyle = 'rgba(200, 157, 60, 0.14)';
  dCtx.lineWidth = 2;
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      dCtx.beginPath();
      dCtx.moveTo(x, y - 18);
      dCtx.lineTo(x + 14, y);
      dCtx.lineTo(x, y + 18);
      dCtx.lineTo(x - 14, y);
      dCtx.closePath();
      dCtx.stroke();
    }
  }
  const damaskWall = finalizeColorTexture(damaskCanvas, maxAnisotropy, 4, 2);

  // 4. Aged Cellar Brick Wall
  const [stoneWallCanvas, swCtx] = createCanvas(256, 256);
  swCtx.fillStyle = '#141317';
  swCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const v = 26 + ((r * 7 + c * 5) % 14);
      swCtx.fillStyle = `rgb(${v}, ${v - 2}, ${v + 2})`;
      swCtx.fillRect(c * 64 + off + 2, r * 32 + 2, 60, 28);
    }
  }
  const stoneWall = finalizeColorTexture(stoneWallCanvas, maxAnisotropy, 4, 2);

  // 5. Ornate Crimson & Gold Runner Rug
  const [rugCanvas, rCtx] = createCanvas(512, 512);
  rCtx.fillStyle = '#4f151b';
  rCtx.fillRect(0, 0, 512, 512);
  rCtx.strokeStyle = '#c89d3c';
  rCtx.lineWidth = 14;
  rCtx.strokeRect(22, 22, 468, 468);
  rCtx.strokeStyle = '#732128';
  rCtx.lineWidth = 8;
  rCtx.strokeRect(46, 46, 420, 420);
  rCtx.fillStyle = '#2d0c12';
  rCtx.fillRect(88, 88, 336, 336);
  rCtx.strokeStyle = '#eec05b';
  rCtx.lineWidth = 4;
  rCtx.beginPath();
  rCtx.moveTo(256, 110);
  rCtx.lineTo(390, 256);
  rCtx.lineTo(256, 402);
  rCtx.lineTo(122, 256);
  rCtx.closePath();
  rCtx.stroke();
  const persianRug = finalizeColorTexture(rugCanvas, maxAnisotropy, 1, 1);

  // 6. Cobweb Radial Texture
  const [webCanvas, webCtx] = createCanvas(256, 256);
  webCtx.clearRect(0, 0, 256, 256);
  webCtx.strokeStyle = 'rgba(232, 224, 234, 0.85)';
  webCtx.lineWidth = 2;
  const cx = 128;
  const cy = 128;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    webCtx.beginPath();
    webCtx.moveTo(cx, cy);
    webCtx.lineTo(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124);
    webCtx.stroke();
  }
  for (let rad = 22; rad <= 115; rad += 22) {
    webCtx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) webCtx.moveTo(px, py);
      else webCtx.lineTo(px, py);
    }
    webCtx.stroke();
  }
  const cobwebAlpha = finalizeColorTexture(webCanvas, maxAnisotropy, 1, 1);

  // 7. Blood Splatter Texture
  const [bloodCanvas, bCtx] = createCanvas(256, 256);
  bCtx.clearRect(0, 0, 256, 256);
  const bGrad = bCtx.createRadialGradient(128, 128, 12, 128, 128, 110);
  bGrad.addColorStop(0, 'rgba(135, 18, 28, 0.92)');
  bGrad.addColorStop(0.55, 'rgba(95, 10, 18, 0.75)');
  bGrad.addColorStop(1, 'rgba(60, 5, 10, 0)');
  bCtx.fillStyle = bGrad;
  bCtx.beginPath();
  bCtx.arc(128, 128, 110, 0, Math.PI * 2);
  bCtx.fill();
  for (let i = 0; i < 16; i++) {
    const a = i * 0.41;
    const dist = 60 + (i % 5) * 14;
    bCtx.fillStyle = 'rgba(115, 14, 22, 0.78)';
    bCtx.beginPath();
    bCtx.arc(128 + Math.cos(a) * dist, 128 + Math.sin(a) * dist, 6 + (i % 4) * 4, 0, Math.PI * 2);
    bCtx.fill();
  }
  const bloodSplatter = finalizeColorTexture(bloodCanvas, maxAnisotropy, 1, 1);

  // 8. Soft Radial Contact Shadow
  const [shadowCanvas, shCtx] = createCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  shGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.25)');
  shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeColorTexture(shadowCanvas, maxAnisotropy, 1, 1);

  return {
    woodFloor,
    stoneFloor,
    damaskWall,
    stoneWall,
    persianRug,
    cobwebAlpha,
    bloodSplatter,
    contactShadow,
    dispose: () => {
      woodFloor.dispose();
      stoneFloor.dispose();
      damaskWall.dispose();
      stoneWall.dispose();
      persianRug.dispose();
      cobwebAlpha.dispose();
      bloodSplatter.dispose();
      contactShadow.dispose();
    },
  };
}
