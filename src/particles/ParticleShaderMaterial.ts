import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aFromPos;
  attribute vec3 aToPos;
  attribute vec3 aFromColor;
  attribute vec3 aToColor;
  attribute float aFromSize;
  attribute float aToSize;
  attribute float aFromRole;
  attribute float aToRole;
  attribute vec3 aSeed;

  uniform float uTime;
  uniform float uMorph;
  uniform float uScatterFactor;
  uniform float uTurbulence;
  uniform vec3 uMouseWorld;
  uniform float uMouseActive;
  uniform float uInteractionMode;
  uniform float uWaveTime;
  uniform vec3 uWaveOrigin;
  uniform float uWaveStrength;
  uniform float uWaveColorMix;
  uniform float uShineProgress;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uScrollVelocity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vRole;
  varying float vFacetAngle;
  varying float vSpeed;
  varying vec2 vMoveDir;
  varying float vShine;

  float quintic(float t) {
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  }

  vec3 imperialWind(vec3 p, float t, vec3 seed) {
    float wx = sin(p.y * 1.15 + t * 0.78 + seed.x * 6.2831) * cos(p.z * 0.95 - t * 0.55);
    float wy = sin(p.z * 1.05 - t * 0.65 + seed.y * 6.2831) * cos(p.x * 1.1 + t * 0.52);
    float wz = cos(p.x * 1.12 + t * 0.7 + seed.z * 6.2831) * sin(p.y * 1.05 - t * 0.6);
    return vec3(wx, wy, wz);
  }

  void main() {
    float stagger = aSeed.z * 0.28;
    float localT = clamp((uMorph - stagger) / (1.0 - 0.28), 0.0, 1.0);
    float eased = quintic(localT);
    float transit = sin(eased * 3.14159265);

    vec3 basePos = mix(aFromPos, aToPos, eased);

    // Deterministic helical trajectories so particles arc gracefully through the chamber
    vec3 delta = aToPos - aFromPos;
    float travelDist = length(delta);
    vec3 dir = travelDist > 0.001 ? delta / travelDist : vec3(0.0, 1.0, 0.0);
    vec3 randAxis = normalize(vec3(aSeed.x - 0.5, aSeed.y - 0.5, (aSeed.z - 0.5) * 1.2) + vec3(0.001, 0.002, 0.003));
    vec3 perpA = normalize(cross(dir, randAxis) + vec3(0.0001, 0.0002, 0.0003));
    vec3 perpB = cross(dir, perpA);

    float arcAngle = eased * 6.28318 * (0.35 + aSeed.x * 0.5) + aSeed.y * 6.28318;
    float arcAmp = transit * (0.16 + min(travelDist, 6.2) * 0.15);
    basePos += (perpA * cos(arcAngle) + perpB * sin(arcAngle)) * arcAmp;
    basePos.z += transit * (aSeed.y - 0.42) * 1.25;

    float role = mix(aFromRole, aToRole, eased);
    vRole = role;

    // Stage 1: royal dust orbital rotation in the dark chamber
    if (uScatterFactor > 0.001) {
      float spin = uTime * (0.075 + aSeed.x * 0.055) * uScatterFactor;
      float cs = cos(spin);
      float sn = sin(spin);
      vec2 xz = vec2(basePos.x * cs - basePos.z * sn, basePos.x * sn + basePos.z * cs);
      basePos.x = mix(basePos.x, xz.x, uScatterFactor);
      basePos.z = mix(basePos.z, xz.y, uScatterFactor);
    }

    // Wind & turbulence: subtle environmental drift when settled, sweeping currents mid-transit
    float windAmp = mix(0.012, 0.25, transit) + (1.0 - role) * 0.09 + uScatterFactor * 0.15;
    basePos += imperialWind(basePos * 0.45, uTime * 0.72, aSeed) * uTurbulence * windAmp;

    // Gentle scroll wake
    basePos.y += clamp(uScrollVelocity, -1.5, 1.5) * (0.03 + (1.0 - role) * 0.07) * (0.4 + aSeed.x);

    // Mouse repulsion / attraction field
    float interactionEnergy = 0.0;
    if (uMouseActive > 0.001) {
      vec2 toP = basePos.xy - uMouseWorld.xy;
      float mDist = length(toP);
      float radius = mix(1.6, 2.25, step(0.0, -uInteractionMode));
      if (mDist < radius) {
        float falloff = pow(1.0 - mDist / radius, 2.0) * uMouseActive;
        vec2 pushDir = mDist > 0.0005
          ? toP / mDist
          : vec2(cos(aSeed.x * 6.2831), sin(aSeed.y * 6.2831));
        float force = mix(0.86, 1.08, step(0.0, -uInteractionMode));
        basePos.xy += pushDir * falloff * force * uInteractionMode;
        basePos.z += falloff * 0.42 * uInteractionMode;
        interactionEnergy = falloff;
      }
    }

    // Propagating golden & emerald energy waves
    float waveBand = 0.0;
    if (uWaveStrength > 0.001) {
      float waveRadius = uWaveTime * 6.6;
      float dOrigin = length(basePos - uWaveOrigin);
      waveBand = exp(-pow((dOrigin - waveRadius) * 1.05, 2.0)) * uWaveStrength;
      vec3 waveNormal = normalize(basePos - uWaveOrigin + vec3(0.0001));
      basePos += waveNormal * waveBand * 0.11;
    }

    // Diagonal metallic shine sweep across assembled typography/structures
    float shineDist = abs((basePos.x * 0.18 + basePos.y * 0.07) - uShineProgress);
    vShine = exp(-shineDist * shineDist * 28.0) * step(-1.25, uShineProgress) * step(uShineProgress, 1.25);

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Velocity & trail direction for fast-moving particles
    vSpeed = clamp(transit * min(travelDist * 0.28, 1.0) * (0.5 + aSeed.x * 0.5), 0.0, 1.0);
    vMoveDir = length(delta.xy) > 0.001 ? normalize(delta.xy) : vec2(0.0, 1.0);
    vFacetAngle = aSeed.x * 6.28318 + transit * (aSeed.y - 0.5) * 5.0 + uTime * 0.25 * (1.0 - role * 0.75);

    float baseSize = mix(aFromSize, aToSize, eased);
    float glintPulse = 1.0 + sin(uTime * 1.65 + aSeed.x * 14.0) * 0.08 * (1.0 - role * 0.55);
    float energyBoost = 1.0 + waveBand * 0.52 + interactionEnergy * 0.35 + vShine * 0.35 + vSpeed * 0.28;

    float perspective = 165.0 / max(-mvPosition.z, 1.2);
    gl_PointSize = clamp(baseSize * glintPulse * energyBoost * uSizeScale * uPixelRatio * perspective * 0.082, 1.4, 24.0);

    vec3 col = mix(aFromColor, aToColor, eased);
    vec3 champagneGold = vec3(0.894, 0.788, 0.545); // #E4C98B
    vec3 royalEmerald = vec3(0.045, 0.46, 0.335);   // #075C43 lifted slightly for specular clarity
    vec3 waveColor = mix(champagneGold, royalEmerald, uWaveColorMix);
    col = mix(col, waveColor, clamp(waveBand * 0.8 + interactionEnergy * 0.35, 0.0, 0.88));
    col = mix(col, vec3(0.957, 0.937, 0.898), vShine * 0.85);

    vColor = col;
    vEnergy = clamp(waveBand + interactionEnergy * 0.65 + vShine * 0.75, 0.0, 1.2);

    float depthFade = smoothstep(-15.0, -2.0, mvPosition.z);
    vAlpha = clamp(mix(0.45, 1.0, role) * (0.76 + 0.24 * depthFade) + vEnergy * 0.18, 0.16, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vRole;
  varying float vFacetAngle;
  varying float vSpeed;
  varying vec2 vMoveDir;
  varying float vShine;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);

    // Subtle directional trail elongation for fast-moving particles
    float trailMask = 0.0;
    if (vSpeed > 0.12) {
      vec2 trailAxis = normalize(vec2(vMoveDir.x, -vMoveDir.y));
      float along = dot(uv, trailAxis);
      float perp = abs(dot(uv, vec2(-trailAxis.y, trailAxis.x)));
      trailMask = smoothstep(0.18, 0.0, perp) * smoothstep(-0.48, 0.04, along) * smoothstep(0.14, 0.0, along) * vSpeed * 0.55;
    }

    // Rotate UV per particle to form faceted metallic shards rather than circular blobs
    float c = cos(vFacetAngle);
    float s = sin(vFacetAngle);
    vec2 ruv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);

    // Asymmetric beveled diamond / crystalline shard SDF
    float facetDist = abs(ruv.x) * 1.22 + abs(ruv.y) * 0.88;
    float body = smoothstep(0.42, 0.24, facetDist);

    // Faceted surface normal for metallic directional light glint
    vec3 facetNormal = normalize(vec3(sign(ruv.x) * 0.55, sign(ruv.y) * 0.45, 0.82));
    vec3 lightDir = normalize(vec3(0.48, 0.72, 0.52));
    float specular = pow(max(dot(facetNormal, lightDir), 0.0), 3.0);

    float rim = smoothstep(0.42, 0.28, facetDist) * (1.0 - smoothstep(0.26, 0.12, facetDist));
    float combinedMask = max(body, trailMask);
    if (combinedMask < 0.015) discard;

    vec3 ivoryHighlight = vec3(0.957, 0.937, 0.898); // #F4EFE5
    vec3 champagne = vec3(0.894, 0.788, 0.545);      // #E4C98B
    vec3 shaded = vColor * (0.72 + specular * 0.58) + champagne * rim * 0.28;
    shaded = mix(shaded, ivoryHighlight, clamp(specular * 0.36 + vShine * 0.55, 0.0, 0.85));

    float alpha = (body * 0.94 + trailMask * 0.45) * vAlpha;
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(shaded * (1.0 + vEnergy * 0.35), alpha);
  }
`;

export function createRoyalParticleMaterial(
  pixelRatio: number,
  sizeScale: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uScatterFactor: { value: 1 },
      uTurbulence: { value: 1 },
      uMouseWorld: { value: new THREE.Vector3(0, 0, 0) },
      uMouseActive: { value: 0 },
      uInteractionMode: { value: 1 },
      uWaveTime: { value: 10 },
      uWaveOrigin: { value: new THREE.Vector3(0, 0, 0) },
      uWaveStrength: { value: 0 },
      uWaveColorMix: { value: 0 }, // 0 = champagne gold, 1 = royal emerald
      uShineProgress: { value: -2.0 },
      uPixelRatio: { value: pixelRatio },
      uSizeScale: { value: sizeScale },
      uScrollVelocity: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
