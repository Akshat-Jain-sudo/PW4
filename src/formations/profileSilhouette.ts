import type { ProfileContent } from '../data/profile';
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

export function buildProfileSilhouetteFormation(
  profile: ProfileContent,
  particleCount: number,
  customPortraitPoints?: SampledPoint[] | null
): PackedFormation {
  const pts: SampledPoint[] = [];

  // Particle-built ABOUT heading
  pts.push(
    ...sampleCanvasTextPoints(profile.aboutHeading, {
      worldWidth: 3.1,
      centerX: -2.55,
      centerY: 2.38,
      centerZ: 0.12,
      fontSizePx: 142,
      step: 2,
      seed: 2001,
    })
  );

  if (customPortraitPoints && customPortraitPoints.length > 0) {
    pts.push(...customPortraitPoints);
  } else {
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

    ctx.beginPath();
    ctx.moveTo(cx - 102, size - 22);
    ctx.lineTo(cx - 82, cy + 52);
    ctx.lineTo(cx - 40, cy + 28);
    ctx.lineTo(cx - 42, cy - 12);
    ctx.quadraticCurveTo(cx - 48, cy - 90, cx, cy - 108);
    ctx.quadraticCurveTo(cx + 48, cy - 90, cx + 42, cy - 12);
    ctx.lineTo(cx + 40, cy + 28);
    ctx.lineTo(cx + 82, cy + 52);
    ctx.lineTo(cx + 102, size - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - 48, 84, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 68, cy + 68);
    ctx.lineTo(cx, cy + 90);
    ctx.lineTo(cx + 68, cy + 68);
    ctx.stroke();

    pts.push(
      ...sampleCanvasLuminancePoints(ctx, size, size, {
        centerX: -2.55,
        centerY: -0.15,
        worldWidth: 3.45,
        worldHeight: 3.55,
        seed: 2002,
      })
    );
  }

  // Left portrait royal frame + right marble card outline
  pts.push(
    ...sampleChamferedCardPoints({
      centerX: -2.55,
      centerY: -0.15,
      centerZ: -0.12,
      width: 3.85,
      height: 3.95,
      chamfer: 0.45,
      edgeDensity: 96,
      seed: 2003,
      role: 0.68,
    })
  );

  pts.push(
    ...sampleChamferedCardPoints({
      centerX: 2.05,
      centerY: -0.05,
      centerZ: -0.22,
      width: 4.55,
      height: 4.1,
      chamfer: 0.18,
      edgeDensity: 78,
      seed: 2004,
      role: 0.56,
    })
  );

  return packDeterministicFormation('about', pts, particleCount, 2001, 0.14);
}
