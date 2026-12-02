import * as THREE from 'three';
import { ROYAL_TOKENS } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

export interface ImperialMaterials {
  darkMarble: THREE.MeshStandardMaterial;
  floorStone: THREE.MeshStandardMaterial;
  brushedGold: THREE.MeshStandardMaterial;
  royalEmerald: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createMarbleMaps(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rng = mulberry32(9182);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = ROYAL_TOKENS.bgPrimary;
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 60; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const radius = 32 + rng() * 88;
    const grad = cCtx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, rng() > 0.5 ? ROYAL_TOKENS.bgSecondary : ROYAL_TOKENS.royalBlack);
    grad.addColorStop(1, 'transparent');
    cCtx.globalAlpha = 0.42;
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);
  }
  cCtx.globalAlpha = 1;

  for (let v = 0; v < 20; v++) {
    let x = rng() * size;
    let y = rng() * size;
    const goldVein = v % 5 === 0;
    cCtx.strokeStyle = goldVein ? ROYAL_TOKENS.goldShadow : ROYAL_TOKENS.silverMetal;
    cCtx.globalAlpha = goldVein ? 0.16 : 0.08;
    cCtx.lineWidth = goldVein ? 1.15 : 0.75;

    rCtx.strokeStyle = '#1E1E1E';
    rCtx.globalAlpha = 0.48;
    rCtx.lineWidth = 1.4;

    cCtx.beginPath();
    rCtx.beginPath();
    cCtx.moveTo(x, y);
    rCtx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rng() - 0.35) * 46;
      y += (rng() - 0.5) * 42;
      cCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    cCtx.stroke();
    rCtx.stroke();
  }
  cCtx.globalAlpha = 1;
  rCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(roughCanvas);

  [map, roughnessMap, bumpMap].forEach((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
  });
  map.colorSpace = THREE.SRGBColorSpace;

  return { map, roughnessMap, bumpMap };
}

function createAnisotropicBrushedMap(): THREE.CanvasTexture {
  const size = 256;
  const rng = mulberry32(4411);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const lum = Math.floor(62 + rng() * 44);
    ctx.fillStyle = `rgb(${lum}, ${lum}, ${lum})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createImperialMaterials(): ImperialMaterials {
  const marble = createMarbleMaps();
  const brushed = createAnisotropicBrushedMap();

  const darkMarble = new THREE.MeshStandardMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.015,
    roughness: 0.36,
    metalness: 0.18,
  });

  const floorStone = new THREE.MeshStandardMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.012,
    roughness: 0.24,
    metalness: 0.24,
  });

  // Brushed antique gold: metalness >= 0.9, roughness 0.25-0.45, anisotropic brush map
  const brushedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color(ROYAL_TOKENS.goldAntique),
    roughnessMap: brushed,
    bumpMap: brushed,
    bumpScale: 0.01,
    roughness: 0.32,
    metalness: 0.94,
  });

  const royalEmerald = new THREE.MeshStandardMaterial({
    color: new THREE.Color(ROYAL_TOKENS.emeraldRoyal),
    emissive: new THREE.Color(ROYAL_TOKENS.emeraldDeep),
    emissiveIntensity: 0.36,
    roughness: 0.16,
    metalness: 0.28,
  });

  return {
    darkMarble,
    floorStone,
    brushedGold,
    royalEmerald,
    dispose: () => {
      marble.map.dispose();
      marble.roughnessMap.dispose();
      marble.bumpMap.dispose();
      brushed.dispose();
      darkMarble.dispose();
      floorStone.dispose();
      brushedGold.dispose();
      royalEmerald.dispose();
    },
  };
}
