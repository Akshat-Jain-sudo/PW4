# Architectural & Aesthetic Decisions

## Color & Metallic Materiality
- **Primary Gold (`#C5A15B` / `#E4C98B` / `#8A6B33`)**: Implemented with brushed-metal roughness maps, directional bevel normals in the GLSL fragment shader, and `<Environment>` lightformers (`metalness >= 0.9`, `roughness 0.25–0.45`) so gold behaves like physical brushed metal rather than flat yellow CSS gradients.
- **Secondary Emerald (`#075C43` / `#06382C`)**: Used strictly as restrained gemstone accents, rim lighting, and secondary knowledge-network conduits—never cyberpunk neon.

## Single Continuous Particle System
- **`ParticleEngine` Singleton**: Owns one `THREE.Points`, one `THREE.BufferGeometry` (`aTargetA`, `aTargetB`, `aRandom`, `aSize`, `aColor`, `aSeed`), and one `THREE.ShaderMaterial` for the entire app lifetime.
- **Adaptive Density**: Targets `120,000` particles on desktop (`40,000` tablet, `18,000` mobile, halved under `prefers-reduced-motion`) with tight crystal-fragment point sizing so text and silhouettes remain razor-sharp without filling VRAM or stalling integrated laptop GPUs.
- **Deterministic Mapping**: Mulberry32 seeded PRNG (`src/utils/seededRandom.ts`) plus spatial sweep sorting ensures every particle *i* maps consistently between `scatter`, `heroName`, `profileSilhouette`, `skillsNetwork`, `projectCards`, `achievementsTimeline`, and `contactSeal`, making reverse scroll mathematically exact.

## UI & Scroll Synchronization
- **Zero Per-Frame React Re-renders**: Scroll progress and particle assembly state update `--assembly` CSS custom properties directly on DOM stage refs; Zustand stores only discrete UI milestones (settled sections, active project/skill, audio toggle, easter eggs).
- **Editorial Readability**: Body copy uses Framer Motion / typewriter reveals triggered *after* the corresponding particle formation settles, ensuring high contrast and effortless reading on top of dark marble (`#080706` / `#12100D`).
