import * as THREE from 'three';
import { createSeededRng } from '../utils/prng';

export interface RoyalMaterialSet {
  darkMarble: THREE.MeshStandardMaterial;
  brushedGold: THREE.MeshStandardMaterial;
  royalEmerald: THREE.MeshStandardMaterial;
  floorStone: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createMarbleMaps(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rng = createSeededRng(9182);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base dark obsidian marble
  cCtx.fillStyle = '#0B0A09';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, size, size);

  // Subtle dark stone mottling
  for (let i = 0; i < 65; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const radius = 35 + rng() * 90;
    const grad = cCtx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, rng() > 0.5 ? 'rgba(24, 21, 17, 0.35)' : 'rgba(5, 5, 5, 0.45)');
    grad.addColorStop(1, 'rgba(11, 10, 9, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);
  }

  // Fine mineral & muted gold-silver veins
  for (let v = 0; v < 18; v++) {
    let x = rng() * size;
    let y = rng() * size;
    const isGoldVein = v % 5 === 0;
    cCtx.strokeStyle = isGoldVein
      ? 'rgba(197, 161, 91, 0.14)'
      : 'rgba(183, 181, 175, 0.08)';
    cCtx.lineWidth = isGoldVein ? 1.1 : 0.8;
    rCtx.strokeStyle = 'rgba(28, 28, 28, 0.5)';
    rCtx.lineWidth = 1.4;

    cCtx.beginPath();
    rCtx.beginPath();
    cCtx.moveTo(x, y);
    rCtx.moveTo(x, y);
    for (let step = 0; step < 14; step++) {
      x += (rng() - 0.35) * 48;
      y += (rng() - 0.5) * 42;
      cCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    cCtx.stroke();
    rCtx.stroke();
  }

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

function createBrushedMetalMap(): THREE.CanvasTexture {
  const size = 256;
  const rng = createSeededRng(4411);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#484848';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const shade = Math.floor(55 + rng() * 45);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createRoyalMaterials(): RoyalMaterialSet {
  const marble = createMarbleMaps();
  const brushed = createBrushedMetalMap();

  const darkMarble = new THREE.MeshStandardMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.015,
    roughness: 0.36,
    metalness: 0.16,
  });

  const floorStone = new THREE.MeshStandardMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.01,
    roughness: 0.22,
    metalness: 0.24,
  });

  const brushedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C5A15B'),
    roughnessMap: brushed,
    bumpMap: brushed,
    bumpScale: 0.008,
    roughness: 0.28,
    metalness: 0.9,
  });

  const royalEmerald = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#075C43'),
    emissive: new THREE.Color('#06382C'),
    emissiveIntensity: 0.38,
    roughness: 0.18,
    metalness: 0.32,
  });

  return {
    darkMarble,
    brushedGold,
    royalEmerald,
    floorStone,
    dispose: () => {
      marble.map.dispose();
      marble.roughnessMap.dispose();
      marble.bumpMap.dispose();
      brushed.dispose();
      darkMarble.dispose();
      brushedGold.dispose();
      royalEmerald.dispose();
      floorStone.dispose();
    },
  };
}
