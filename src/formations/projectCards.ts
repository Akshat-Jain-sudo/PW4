import type { ProjectEntry } from '../data/projects';
import {
  packDeterministicFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import {
  sampleCanvasLuminancePoints,
  sampleCanvasTextPoints,
  sampleChamferedCardPoints,
  type SampledPoint,
} from '../utils/canvasTextSampler';

function sampleProjectSilhouette(
  kind: ProjectEntry['silhouetteKind'],
  seed: number
): SampledPoint[] {
  const size = 340;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const cx = size * 0.5;
  const cy = size * 0.5;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 3.5;

  if (kind === 'symbiote') {
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ox = cx + Math.cos(a) * 118;
      const oy = cy + Math.sin(a) * 118;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.lineTo(ox, oy);
      ctx.stroke();
      ctx.strokeRect(ox - 16, oy - 16, 32, 32);
    }
  } else if (kind === 'codetoword') {
    ctx.beginPath();
    ctx.moveTo(64, 108);
    ctx.lineTo(36, 180);
    ctx.lineTo(64, 252);
    ctx.moveTo(132, 108);
    ctx.lineTo(160, 180);
    ctx.lineTo(132, 252);
    ctx.moveTo(110, 102);
    ctx.lineTo(86, 258);
    ctx.stroke();

    ctx.strokeRect(202, 74, 118, 212);
    ctx.fillStyle = '#ffffff';
    for (let row = 0; row < 6; row++) {
      const w = row === 0 ? 74 : row % 2 === 0 ? 86 : 64;
      ctx.fillRect(218, 98 + row * 28, w, 8);
    }
  } else if (kind === 'placeholder-iii') {
    for (let i = 0; i < 3; i++) {
      const oy = 96 + i * 56;
      ctx.beginPath();
      ctx.moveTo(cx, oy - 36);
      ctx.lineTo(cx + 96, oy);
      ctx.lineTo(cx, oy + 36);
      ctx.lineTo(cx - 96, oy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = cx + Math.cos(a) * 118;
      const py = cy + Math.sin(a) * 118;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.stroke();
  }

  return sampleCanvasLuminancePoints(ctx, size, size, {
    centerX: -1.65,
    centerY: -0.56,
    worldWidth: 2.9,
    worldHeight: 2.25,
    seed,
  });
}

export function buildProjectCardFormation(
  project: ProjectEntry,
  index: number,
  particleCount: number,
  customImagePoints?: SampledPoint[] | null
): PackedFormation {
  const pts: SampledPoint[] = [];

  pts.push(
    ...sampleCanvasTextPoints('PROJECTS', {
      worldWidth: 3.55,
      centerX: -2.2,
      centerY: 2.52,
      centerZ: 0.14,
      fontSizePx: 136,
      step: 2,
      seed: 4001,
    })
  );

  // Gold card outline + interior marble dust fill
  pts.push(
    ...sampleChamferedCardPoints({
      centerX: -1.65,
      centerY: -0.12,
      centerZ: 0.06,
      width: 4.95,
      height: 3.85,
      chamfer: 0.24,
      edgeDensity: 130,
      interiorFillCount: 950,
      seed: 4100 + index,
      role: 0.88,
    })
  );

  // Particle-assembled Project Title
  pts.push(
    ...sampleCanvasTextPoints(project.title, {
      worldWidth: Math.min(3.9, Math.max(2.1, project.title.length * 0.35)),
      centerX: -1.65,
      centerY: 1.22,
      centerZ: 0.18,
      fontSizePx: 118,
      step: 2,
      seed: 4200 + index,
    })
  );

  // Particle-formed image silhouette
  pts.push(
    ...(customImagePoints && customImagePoints.length > 0
      ? customImagePoints
      : sampleProjectSilhouette(project.silhouetteKind, 4300 + index))
  );

  // Right artifact card frame
  pts.push(
    ...sampleChamferedCardPoints({
      centerX: 2.48,
      centerY: 0.08,
      centerZ: -0.18,
      width: 3.3,
      height: 4.15,
      chamfer: 0.18,
      edgeDensity: 72,
      seed: 4400 + index,
      role: 0.55,
    })
  );

  return packDeterministicFormation(
    `projects-${project.id}`,
    pts,
    particleCount,
    4001 + index,
    0.14
  );
}
