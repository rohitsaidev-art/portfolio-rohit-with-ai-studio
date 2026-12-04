import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { isHaloTransitionActive } from '../transition/haloTransition';
import {
  DEFAULT_CLOUD_ATLAS_CONFIG,
  hexToNormalizedRgb,
  normalizeCloudAtlasConfig,
  type CloudAtlasConfig,
  type CloudAtlasProps,
} from '../utils/cloudAtlasConfig';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uWindTime;
  uniform float uBillowTime;
  uniform float uAnchorTop;
  uniform float uHeight;
  uniform float uCoverage;
  uniform float uDensity;
  uniform float uScale;
  uniform float uTowers;
  uniform float uOpacity;
  uniform float uSeed;

  uniform vec3 uColorLight;
  uniform vec3 uColorShade;

  uniform vec2 uCursorPos;
  uniform vec2 uCursorVel;
  uniform vec2 uCursorTrailPos;
  uniform vec2 uCursorTrailVel;
  uniform float uCursorStrength;
  uniform float uCursorRadius;
  uniform float uInteractive;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

  float fbm(vec2 p, float churn) {
    float val = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      val += amp * vnoise(p + vec2(churn * 0.22 * float(i + 1), -churn * 0.14 * float(i)));
      p = ROT * p * 2.04 + vec2(13.7, 9.1);
      amp *= 0.5;
    }
    return val;
  }

  float cloudField(vec2 p, out float towerPeak) {
    float invScale = 1.0 / max(0.35, uScale);
    vec2 seedShift = vec2(uSeed * 17.31, uSeed * 7.19);

    // Towering skyline silhouette along horizontal coordinate
    float skylineX = p.x * 1.15 * invScale + uWindTime * 0.18 + seedShift.x;
    float baseRidge = fbm(vec2(skylineX, 1.7 + seedShift.y * 0.1), uBillowTime * 0.35);
    float tallSpire = pow(clamp(vnoise(vec2(skylineX * 0.95 + 2.4, 4.2 + uBillowTime * 0.08)), 0.0, 1.0), 1.65);
    towerPeak = mix(0.28, 1.0, clamp(baseRidge * 0.65 + tallSpire * 0.55, 0.0, 1.0));

    // Domain warp for organic billowing cumulus eddies
    vec2 q = vec2(
      fbm(p * vec2(1.85, 1.65) * invScale + vec2(uWindTime * 0.22, 0.0) + seedShift, uBillowTime * 0.55),
      fbm(p * vec2(1.95, 1.85) * invScale + vec2(5.2 + uWindTime * 0.26, 1.3) + seedShift, uBillowTime * 0.62)
    );

    float detail = fbm(
      p * vec2(2.65, 2.35) * invScale + q * 1.45 + vec2(uWindTime * 0.34, -uBillowTime * 0.12) + seedShift,
      uBillowTime * 0.8
    );

    float micro = fbm(
      p * 5.6 * invScale + q * 2.1 + vec2(uWindTime * 0.42, uBillowTime * 0.18) + seedShift,
      uBillowTime * 1.1
    );

    // Vertical skyline envelope anchored at bottom or top
    float verticalReach = max(0.22, uHeight) * mix(0.48, 1.08, pow(towerPeak, mix(0.42, 1.45, clamp(uTowers / 2.5, 0.0, 1.0))));
    float verticalMask = 1.0 - smoothstep(verticalReach * 0.22, verticalReach, p.y);

    // Rich sculpted cumulus presence + crisp sky openings
    float rawCloud = mix(detail, micro, 0.32) * 1.28 + verticalMask * 0.84 - 0.52;
    float coverageShift = (uCoverage - 0.45) * 0.82;
    float edgeSoftness = mix(0.44, 0.16, clamp(uDensity, 0.3, 0.9));

    float densityOut = smoothstep(0.22 - coverageShift, 0.22 - coverageShift + edgeSoftness, rawCloud);
    // Feather gently only near the far reach so tall towers dissolve cleanly into the sky
    float topFeather = 1.0 - smoothstep(max(0.32, uHeight * 0.84), max(0.42, uHeight * 1.12), p.y);
    return clamp(densityOut * topFeather, 0.0, 1.0);
  }

  void main() {
    float aspect = max(0.25, uResolution.x / max(1.0, uResolution.y));
    float anchorY = uAnchorTop > 0.5 ? (1.0 - vUv.y) : vUv.y;

    vec2 uvCentered = vec2((vUv.x - 0.5) * aspect, anchorY);

    // Pointer wind push & trailing wake disturbance
    vec2 advect = vec2(0.0);
    if (uInteractive > 0.5 && uCursorStrength > 0.001) {
      float rad = max(0.03, uCursorRadius);
      vec2 curAnchor = vec2((uCursorPos.x - 0.5) * aspect, uAnchorTop > 0.5 ? (1.0 - uCursorPos.y) : uCursorPos.y);
      vec2 trailAnchor = vec2((uCursorTrailPos.x - 0.5) * aspect, uAnchorTop > 0.5 ? (1.0 - uCursorTrailPos.y) : uCursorTrailPos.y);

      float dCur = length(uvCentered - curAnchor);
      float wCur = exp(-(dCur * dCur) / (rad * rad * 1.35));

      float dTrail = length(uvCentered - trailAnchor);
      float wTrail = exp(-(dTrail * dTrail) / (rad * rad * 2.1));

      vec2 curVel = vec2(uCursorVel.x * aspect, uAnchorTop > 0.5 ? -uCursorVel.y : uCursorVel.y);
      vec2 trailVel = vec2(uCursorTrailVel.x * aspect, uAnchorTop > 0.5 ? -uCursorTrailVel.y : uCursorTrailVel.y);

      advect = -(curVel * wCur * 1.25 + trailVel * wTrail * 0.8) * uCursorStrength;
    }

    vec2 p = uvCentered + advect;

    float towerPeak = 0.5;
    float d0 = cloudField(p, towerPeak);

    // Directional lighting offset toward the upper sky
    vec2 lightOffset = vec2(-0.028, 0.052);
    float dummyPeak = 0.0;
    float dLit = cloudField(p + lightOffset, dummyPeak);

    // Strong 3D billow contrast: sunlit crests in colors[0], sculpted undersides in colors[1]
    float rimExposure = clamp((d0 - dLit) * 3.4 + (1.0 - d0) * 0.34 + p.y * 0.24, 0.0, 1.0);
    vec3 cloudRgb = mix(uColorShade, uColorLight, smoothstep(0.1, 0.85, rimExposure));

    // Density & opacity modulate final volumetric presence over the sky
    float thicknessFactor = mix(0.84, 1.32, clamp((uDensity - 0.3) / 0.6, 0.0, 1.0));
    float alpha = clamp(d0 * thicknessFactor * uOpacity, 0.0, 1.0);

    // Output premultiplied RGB to match Three.js WebGLRenderer (premultipliedAlpha: true)
    // and prevent muddy gray fringing at soft cloud boundaries.
    gl_FragColor = vec4(cloudRgb * alpha, alpha);
  }
`;

/**
 * Cloud Atlas: Interactive Three.js volumetric billowing cloud sky component
 * supporting 7 curated presets, 21 props, top/bottom anchors, resolution scaling,
 * and velocity-smeared pointer wind disturbance.
 */
export function CloudAtlas({
  presetId,
  colors,
  backgroundColor,
  skyTopColor,
  skyBottomColor,
  skyStrength,
  fadeToPage,
  fadeStrength,
  anchor,
  height,
  coverage,
  density,
  scale,
  towers,
  opacity,
  wind,
  billow,
  speed,
  resolution,
  interactive,
  cursorStrength,
  cursorRadius,
  seed,
  paused,
  className = '',
  style,
  children,
}: CloudAtlasProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sceneLayerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const cfg: CloudAtlasConfig = useMemo(
    () =>
      normalizeCloudAtlasConfig({
        presetId: presetId ?? DEFAULT_CLOUD_ATLAS_CONFIG.presetId,
        colors,
        backgroundColor,
        skyTopColor,
        skyBottomColor,
        skyStrength,
        fadeToPage,
        fadeStrength,
        anchor,
        height,
        coverage,
        density,
        scale,
        towers,
        opacity,
        wind,
        billow,
        speed,
        resolution,
        interactive,
        cursorStrength,
        cursorRadius,
        seed,
        paused,
      }),
    [
      presetId,
      colors,
      backgroundColor,
      skyTopColor,
      skyBottomColor,
      skyStrength,
      fadeToPage,
      fadeStrength,
      anchor,
      height,
      coverage,
      density,
      scale,
      towers,
      opacity,
      wind,
      billow,
      speed,
      resolution,
      interactive,
      cursorStrength,
      cursorRadius,
      seed,
      paused,
    ],
  );

  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const reducedRef = useRef(Boolean(prefersReducedMotion));
  reducedRef.current = Boolean(prefersReducedMotion);

  const uniformsRef = useRef<{
    uResolution: { value: THREE.Vector2 };
    uTime: { value: number };
    uWindTime: { value: number };
    uBillowTime: { value: number };
    uAnchorTop: { value: number };
    uHeight: { value: number };
    uCoverage: { value: number };
    uDensity: { value: number };
    uScale: { value: number };
    uTowers: { value: number };
    uOpacity: { value: number };
    uSeed: { value: number };
    uColorLight: { value: THREE.Color };
    uColorShade: { value: THREE.Color };
    uCursorPos: { value: THREE.Vector2 };
    uCursorVel: { value: THREE.Vector2 };
    uCursorTrailPos: { value: THREE.Vector2 };
    uCursorTrailVel: { value: THREE.Vector2 };
    uCursorStrength: { value: number };
    uCursorRadius: { value: number };
    uInteractive: { value: number };
  } | null>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Sync live prop updates directly into GPU uniforms without recreating WebGL context
  useEffect(() => {
    const u = uniformsRef.current;
    if (!u) return;

    const [lr, lg, lb] = hexToNormalizedRgb(cfg.colors[0], [0.43, 0.36, 0.75]);
    const [sr, sg, sb] = hexToNormalizedRgb(cfg.colors[1], [0.23, 0.18, 0.48]);

    u.uColorLight.value.setRGB(lr, lg, lb);
    u.uColorShade.value.setRGB(sr, sg, sb);
    u.uAnchorTop.value = cfg.anchor === 'top' ? 1 : 0;
    u.uHeight.value = cfg.height;
    u.uCoverage.value = cfg.coverage;
    u.uDensity.value = cfg.density;
    u.uScale.value = cfg.scale;
    u.uTowers.value = cfg.towers;
    u.uOpacity.value = cfg.opacity;
    u.uSeed.value = cfg.seed;
    u.uCursorStrength.value = cfg.cursorStrength;
    u.uCursorRadius.value = cfg.cursorRadius;
    u.uInteractive.value = cfg.interactive ? 1 : 0;

    const el = rootRef.current;
    const renderer = rendererRef.current;
    if (el && renderer) {
      const rect = el.getBoundingClientRect();
      const effectiveScale = Math.min(cfg.resolution, 0.55);
      const w = Math.max(4, Math.round(rect.width * effectiveScale));
      const h = Math.max(4, Math.round(rect.height * effectiveScale));
      renderer.setSize(w, h, false);
      u.uResolution.value.set(Math.max(1, rect.width), Math.max(1, rect.height));
    }
  }, [cfg]);

  useEffect(() => {
    const container = rootRef.current;
    const sceneHost = sceneLayerRef.current;
    if (!container || !sceneHost) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    rendererRef.current = renderer;
    renderer.setPixelRatio(1);
    const canvas = renderer.domElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    sceneHost.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const initial = cfgRef.current;
    const [lr, lg, lb] = hexToNormalizedRgb(initial.colors[0], [0.43, 0.36, 0.75]);
    const [sr, sg, sb] = hexToNormalizedRgb(initial.colors[1], [0.23, 0.18, 0.48]);

    const uniforms = {
      uResolution: { value: new THREE.Vector2(800, 500) },
      uTime: { value: 0 },
      uWindTime: { value: 0 },
      uBillowTime: { value: 0 },
      uAnchorTop: { value: initial.anchor === 'top' ? 1 : 0 },
      uHeight: { value: initial.height },
      uCoverage: { value: initial.coverage },
      uDensity: { value: initial.density },
      uScale: { value: initial.scale },
      uTowers: { value: initial.towers },
      uOpacity: { value: initial.opacity },
      uSeed: { value: initial.seed },
      uColorLight: { value: new THREE.Color(lr, lg, lb) },
      uColorShade: { value: new THREE.Color(sr, sg, sb) },
      uCursorPos: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorVel: { value: new THREE.Vector2(0, 0) },
      uCursorTrailPos: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorTrailVel: { value: new THREE.Vector2(0, 0) },
      uCursorStrength: { value: initial.cursorStrength },
      uCursorRadius: { value: initial.cursorRadius },
      uInteractive: { value: initial.interactive ? 1 : 0 },
    };
    uniformsRef.current = uniforms;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      blending: THREE.NoBlending,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const scaleFactor = Math.min(cfgRef.current.resolution, 0.55);
      const bufW = Math.max(4, Math.round(rect.width * scaleFactor));
      const bufH = Math.max(4, Math.round(rect.height * scaleFactor));
      renderer.setSize(bufW, bufH, false);
      uniforms.uResolution.value.set(Math.max(1, rect.width), Math.max(1, rect.height));
    };
    syncSize();

    let isInViewport = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInViewport = entries.some((entry) => entry.isIntersecting);
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncSize())
        : null;
    resizeObserver?.observe(container);

    // Smooth pointer wind state
    let pointerActive = false;
    let lastX = 0.5;
    let lastY = 0.5;
    let velX = 0;
    let velY = 0;
    let trailPosX = 0.5;
    let trailPosY = 0.5;
    let trailVelX = 0;
    let trailVelY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!cfgRef.current.interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        pointerActive = false;
        return;
      }

      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));

      if (!pointerActive) {
        pointerActive = true;
        lastX = nx;
        lastY = ny;
        trailPosX = nx;
        trailPosY = ny;
      }

      const dx = nx - lastX;
      const dy = ny - lastY;
      lastX = nx;
      lastY = ny;

      velX = Math.max(-0.45, Math.min(0.45, velX * 0.45 + dx * 2.1));
      velY = Math.max(-0.45, Math.min(0.45, velY * 0.45 + dy * 2.1));
      uniforms.uCursorPos.value.set(nx, ny);
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();
    let hasRenderedInitial = false;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !isInViewport || (hasRenderedInitial && isHaloTransitionActive())) {
        lastNow = now;
        return;
      }
      hasRenderedInitial = true;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const c = cfgRef.current;
      const freeze = c.paused || reducedRef.current;
      if (!freeze) {
        const effSpeed = c.speed;
        uniforms.uTime.value += dt * effSpeed;
        uniforms.uWindTime.value += dt * effSpeed * c.wind;
        uniforms.uBillowTime.value += dt * effSpeed * (0.28 + c.billow * 0.36);
      }

      // Exponential settle for pointer wind velocity & wake trail
      const decay = Math.exp(-dt * 4.4);
      velX *= decay;
      velY *= decay;

      const trailFollow = 1 - Math.exp(-dt * 7.5);
      trailPosX += (lastX - trailPosX) * trailFollow;
      trailPosY += (lastY - trailPosY) * trailFollow;
      trailVelX = trailVelX * Math.exp(-dt * 2.8) + velX * 0.16;
      trailVelY = trailVelY * Math.exp(-dt * 2.8) + velY * 0.16;

      uniforms.uCursorVel.value.set(velX, velY);
      uniforms.uCursorTrailPos.value.set(trailPosX, trailPosY);
      uniforms.uCursorTrailVel.value.set(trailVelX, trailVelY);

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentElement === sceneHost) {
        sceneHost.removeChild(canvas);
      }
      rendererRef.current = null;
      uniformsRef.current = null;
    };
  }, []);

  const fallbackBg = useMemo(() => {
    const topDir = cfg.anchor === 'top' ? '180deg' : '0deg';
    return `linear-gradient(${topDir}, ${cfg.colors[1]} 0%, ${cfg.colors[0]} 42%, transparent 86%)`;
  }, [cfg.anchor, cfg.colors]);

  const fadeMask = useMemo(() => {
    if (!cfg.fadeToPage || cfg.fadeStrength <= 0.01) return undefined;
    // Keep top edge solid (under translucent navbar) and clouds visible through hero;
    // feather smoothly across the lower half into the portfolio surface.
    const solidEndPct = Math.round(Math.max(40, 88 - cfg.fadeStrength * 44));
    return `linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) ${solidEndPct}%, rgba(0, 0, 0, 0) 100%)`;
  }, [cfg.fadeToPage, cfg.fadeStrength]);

  return (
    <div
      ref={rootRef}
      data-component="cloud-atlas"
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundColor: cfg.backgroundColor,
        ...style,
      }}
    >
      {/* Sky gradient + Three.js volumetric cloud layer (masked independently of children) */}
      <div
        ref={sceneLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          maskImage: fadeMask,
          WebkitMaskImage: fadeMask,
        }}
      >
        {cfg.skyStrength > 0.005 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to bottom, ${cfg.skyTopColor} 0%, ${cfg.skyBottomColor} 100%)`,
              opacity: cfg.skyStrength,
            }}
          />
        )}
        {webglFailed && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: fallbackBg, opacity: cfg.opacity }}
          />
        )}
      </div>
      {children ? (
        <div className="relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
}
