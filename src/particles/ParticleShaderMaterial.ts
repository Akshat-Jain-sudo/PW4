import * as THREE from 'three';
import { ROYAL_TOKENS } from '../utils/math';

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aTargetA;
  attribute vec3 aTargetB;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute float aRandom;
  attribute float aSize;
  attribute vec3 aSeed;

  uniform float uTime;
  uniform float uProgress;
  uniform float uBurst;
  uniform float uScatterFactor;
  uniform float uTurbulence;
  uniform vec3 uMouse3D;
  uniform float uMouseActive;
  uniform float uMouseRadius;
  uniform float uInteractionMode;
  uniform float uWaveT;
  uniform vec3 uWaveOrigin;
  uniform float uWaveStrength;
  uniform float uWaveColorMix;
  uniform float uShineProgress;
  uniform vec3 uCardAttractPos;
  uniform float uCardAttractStrength;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uScrollVelocity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vRandom;
  varying float vSpeed;
  varying vec2 vMoveDir;
  varying float vShine;

  float quintic(float t) {
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  }

  // Lightweight 3D simplex-inspired trigonometric turbulence
  vec3 noiseTurbulence(vec3 p, float t, vec3 seed) {
    float nx = sin(p.y * 1.25 + t * 0.82 + seed.x * 6.2831) * cos(p.z * 1.05 - t * 0.62);
    float ny = sin(p.z * 1.15 - t * 0.72 + seed.y * 6.2831) * cos(p.x * 1.2 + t * 0.58);
    float nz = cos(p.x * 1.18 + t * 0.76 + seed.z * 6.2831) * sin(p.y * 1.12 - t * 0.64);
    return vec3(nx, ny, nz);
  }

  void main() {
    float stagger = aSeed.z * 0.28;
    float localT = clamp((uProgress - stagger) / (1.0 - 0.28), 0.0, 1.0);
    float eased = quintic(localT);
    float transit = sin(eased * 3.14159265);

    vec3 basePos = mix(aTargetA, aTargetB, eased);

    // Deterministic helical orbital transit + burst turbulence per transition
    vec3 delta = aTargetB - aTargetA;
    float travelDist = length(delta);
    vec3 dir = travelDist > 0.001 ? delta / travelDist : vec3(0.0, 1.0, 0.0);
    vec3 randAxis = normalize(vec3(aSeed.x - 0.5, aSeed.y - 0.5, (aSeed.z - 0.5) * 1.2) + vec3(0.001, 0.002, 0.003));
    vec3 perpA = normalize(cross(dir, randAxis) + vec3(0.0001, 0.0002, 0.0003));
    vec3 perpB = cross(dir, perpA);

    float arcAngle = eased * 6.28318 * (0.35 + aSeed.x * 0.5) + aSeed.y * 6.28318;
    float arcAmp = transit * (0.16 + min(travelDist, 6.2) * 0.15) * (1.0 + uBurst * 0.45);
    basePos += (perpA * cos(arcAngle) + perpB * sin(arcAngle)) * arcAmp;
    basePos.z += transit * (aSeed.y - 0.42) * 1.25;

    vRandom = aRandom;

    // Initial cloud orbital rotation
    if (uScatterFactor > 0.001) {
      float spin = uTime * (0.07 + aSeed.x * 0.05) * uScatterFactor;
      float cs = cos(spin);
      float sn = sin(spin);
      vec2 xz = vec2(basePos.x * cs - basePos.z * sn, basePos.x * sn + basePos.z * cs);
      basePos.x = mix(basePos.x, xz.x, uScatterFactor);
      basePos.z = mix(basePos.z, xz.y, uScatterFactor);
    }

    // Controlled noise turbulence (whisper-quiet when locked into letters)
    float turbAmp = mix(0.01, 0.24, transit) + (1.0 - aRandom) * 0.09 + uScatterFactor * 0.14;
    basePos += noiseTurbulence(basePos * 0.46, uTime * 0.72, aSeed) * uTurbulence * turbAmp;

    // Scroll velocity micro-wake
    basePos.y += clamp(uScrollVelocity, -1.5, 1.5) * (0.025 + (1.0 - aRandom) * 0.065) * (0.4 + aSeed.x);

    // Hover Attract: nearby free/ambient particles drift toward project card edge
    if (uCardAttractStrength > 0.001 && aRandom < 0.5) {
      vec3 toCard = uCardAttractPos - basePos;
      float cDist = length(toCard);
      if (cDist < 3.4) {
        float pull = pow(1.0 - cDist / 3.4, 1.6) * uCardAttractStrength * 0.48;
        basePos += toCard * pull;
      }
    }

    // Mouse repulsion / click-attraction field
    float interactionEnergy = 0.0;
    if (uMouseActive > 0.001) {
      vec2 toP = basePos.xy - uMouse3D.xy;
      float mDist = length(toP);
      float radius = mix(uMouseRadius, uMouseRadius * 1.38, step(0.0, -uInteractionMode));
      if (mDist < radius) {
        float falloff = pow(1.0 - mDist / radius, 2.0) * uMouseActive;
        vec2 pushDir = mDist > 0.0005
          ? toP / mDist
          : vec2(cos(aSeed.x * 6.2831), sin(aSeed.y * 6.2831));
        float force = mix(0.84, 1.1, step(0.0, -uInteractionMode));
        basePos.xy += pushDir * falloff * force * uInteractionMode;
        basePos.z += falloff * 0.4 * uInteractionMode;
        interactionEnergy = falloff;
      }
    }

    // Radial GLSL energy wave: sin(distance - uWaveT) inside moving ring envelope
    float waveBand = 0.0;
    if (uWaveStrength > 0.001) {
      float distOrigin = length(basePos - uWaveOrigin);
      float phase = distOrigin - uWaveT * 6.4;
      float ringEnv = exp(-phase * phase * 1.15);
      waveBand = (0.65 + 0.35 * sin(phase * 3.0)) * ringEnv * uWaveStrength;
      vec3 waveNormal = normalize(basePos - uWaveOrigin + vec3(0.0001));
      basePos += waveNormal * waveBand * 0.1;
    }

    // Fragment-level metallic shine sweep coordinate
    float shineDist = abs((basePos.x * 0.18 + basePos.y * 0.07) - uShineProgress);
    vShine = exp(-shineDist * shineDist * 28.0) * step(-1.25, uShineProgress) * step(uShineProgress, 1.25);

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vSpeed = clamp(transit * min(travelDist * 0.28, 1.0) * (0.5 + aSeed.x * 0.5), 0.0, 1.0);
    vMoveDir = length(delta.xy) > 0.001 ? normalize(delta.xy) : vec2(0.0, 1.0);

    float glintPulse = 1.0 + sin(uTime * 1.6 + aSeed.x * 14.0) * 0.07 * (1.0 - aRandom * 0.55);
    float energyBoost = 1.0 + waveBand * 0.45 + interactionEnergy * 0.32 + vShine * 0.35 + vSpeed * 0.24;

    float perspective = 165.0 / max(-mvPosition.z, 1.2);
    // Fine particle scale tuned for 120k desktop density without muddy blobs
    gl_PointSize = clamp(aSize * glintPulse * energyBoost * uSizeScale * uPixelRatio * perspective * 0.044, 1.1, 10.5);

    vec3 col = mix(aColorA, aColorB, eased);
    vec3 goldWave = vec3(0.894, 0.788, 0.545);
    vec3 emeraldWave = vec3(0.027, 0.361, 0.263);
    vec3 waveTint = mix(goldWave, emeraldWave, uWaveColorMix);
    col = mix(col, waveTint, clamp(waveBand * 0.8 + interactionEnergy * 0.32, 0.0, 0.88));
    col = mix(col, vec3(0.957, 0.937, 0.898), vShine * 0.82);

    vColor = col;
    vEnergy = clamp(waveBand + interactionEnergy * 0.65 + vShine * 0.75, 0.0, 1.2);

    float depthFade = smoothstep(-15.5, -2.0, mvPosition.z);
    vAlpha = clamp(mix(0.42, 0.96, aRandom) * (0.74 + 0.26 * depthFade) + vEnergy * 0.18, 0.14, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uGoldChampagne;
  uniform vec3 uTextPrimary;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vRandom;
  varying float vSpeed;
  varying vec2 vMoveDir;
  varying float vShine;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);

    // Optional elongated directional trail for fast-moving particles
    float trailMask = 0.0;
    if (vSpeed > 0.14) {
      vec2 trailAxis = normalize(vec2(vMoveDir.x, -vMoveDir.y));
      float along = dot(uv, trailAxis);
      float perp = abs(dot(uv, vec2(-trailAxis.y, trailAxis.x)));
      trailMask = smoothstep(0.16, 0.0, perp) * smoothstep(-0.48, 0.04, along) * smoothstep(0.14, 0.0, along) * vSpeed * 0.5;
    }

    // Soft circular core + subtle fresnel rim shimmer
    float dist = length(uv);
    float circle = smoothstep(0.48, 0.12, dist);
    float fresnelRim = smoothstep(0.46, 0.26, dist) * (1.0 - smoothstep(0.24, 0.06, dist));

    float mask = max(circle, trailMask);
    if (mask < 0.015) discard;

    vec3 metallic = mix(vColor, uGoldChampagne, fresnelRim * 0.42);
    metallic = mix(metallic, uTextPrimary, clamp(vShine * 0.65 + (1.0 - smoothstep(0.0, 0.18, dist)) * 0.28, 0.0, 0.85));

    float alpha = (circle * 0.88 + trailMask * 0.42) * vAlpha;
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(metallic * (1.0 + vEnergy * 0.34), alpha);
  }
`;

export function createParticleShaderMaterial(
  pixelRatio: number,
  sizeScale: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uBurst: { value: 0 },
      uScatterFactor: { value: 1 },
      uTurbulence: { value: 1 },
      uMouse3D: { value: new THREE.Vector3(0, 0, 0) },
      uMouseActive: { value: 0 },
      uMouseRadius: { value: 1.6 },
      uInteractionMode: { value: 1 },
      uWaveT: { value: 10 },
      uWaveOrigin: { value: new THREE.Vector3(0, 0, 0) },
      uWaveStrength: { value: 0 },
      uWaveColorMix: { value: 0 },
      uShineProgress: { value: -2.0 },
      uCardAttractPos: { value: new THREE.Vector3(-1.65, -0.12, 0) },
      uCardAttractStrength: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uSizeScale: { value: sizeScale },
      uScrollVelocity: { value: 0 },
      uGoldChampagne: { value: new THREE.Color(ROYAL_TOKENS.goldChampagne) },
      uTextPrimary: { value: new THREE.Color(ROYAL_TOKENS.textPrimary) },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
