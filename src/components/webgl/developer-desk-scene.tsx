"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { silk, surgeEnvelope } from "@/lib/silk-bus"

/** Fraction of real time the silk moves at rest (was 1.0). */
const BASE_SPEED = 0.35
/** Extra speed at the peak of a page-change surge. */
const SURGE_SPEED = 2.4

const vertexShader = /* glsl */ `
void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const fragmentShader = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform float uSurge;   // 0..1 during a page change: the silk folds tighter and brightens
uniform vec3 uTint;     // pastel colour of the current page

vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(dot(hash(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
            dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
        mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
            dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
        u.y
    );
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 3; i++) {
        value += amplitude * noise(p * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
    }
    return value;
}

float domainWarpedFbm(vec2 p) {
    float t = uTime;
    vec2 q = vec2(
        fbm(p + vec2(0.0, 0.0) + t * 0.35),
        fbm(p + vec2(5.2, 1.3) + t * 0.28)
    );
    vec2 r = vec2(
        fbm(p + 2.6 * q + vec2(1.7, 9.2) + t * 0.2),
        fbm(p + 2.6 * q + vec2(8.3, 2.8) + t * 0.16)
    );
    // Gentler warp than before (was 4.0 / 3.5): soft liquid forms, not fine silk folds.
    return fbm(p + 2.0 * r);
}

void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;

    float angle = uTime * 0.025;
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    p = rot * p;

    p += vec2(sin(p.y * 3.0 + uTime * 0.13), cos(p.x * 2.5 + uTime * 0.1)) * 0.08;

    // Zoom in so the forms are larger and fewer.
    p *= 0.78;

    // Surge: zoom into the fabric a little so the folds tighten during a page change.
    p *= 1.0 - uSurge * 0.14;

    float h = domainWarpedFbm(p);
    // Larger forms have gentler slopes; boost the bump so the shading keeps its depth.
    vec3 normal = normalize(vec3(-dFdx(h) * 2.0, -dFdy(h) * 2.0, 1.0));

    normal.x += sin(uTime * 0.35 + p.y * 5.0) * 0.03;
    normal.y += cos(uTime * 0.28 + p.x * 5.0) * 0.03;
    normal = normalize(normal);

    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float lt = uTime * 0.03;
    float c = cos(lt), s = sin(lt);
    vec3 lightDir1 = normalize(vec3(c * 1.0 + s * 2.0, -s * 1.0 + c * 2.0, 2.0));
    vec3 lightDir2 = normalize(vec3(-1.5, 0.5, 1.0 + sin(uTime * 0.3) * 0.5));

    float diff = max(dot(normal, lightDir1), 0.0) * 0.1
               + max(dot(normal, lightDir2), 0.0) * 0.06;

    vec3 halfDir1 = normalize(lightDir1 + viewDir);
    vec3 halfDir2 = normalize(lightDir2 + viewDir);
    // Broad, soft sheen instead of sharp silk glints.
    float spec1 = pow(max(dot(normal, halfDir1), 0.0), 70.0);
    float spec2 = pow(max(dot(normal, halfDir2), 0.0), 50.0);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.0);
    vec3 iridescent = 0.5 + 0.5 * cos(6.28318 * (fresnel * vec3(0.2, 0.5, 0.8) + vec3(0.0, 0.05, 0.1)));

    vec3 refl = reflect(-viewDir, normal);
    float env = smoothstep(-0.2, 0.8, refl.y);
    vec3 envColor = mix(vec3(0.6, 0.62, 0.65), vec3(0.95, 0.96, 0.98), env);

    vec3 baseColor = vec3(0.78, 0.80, 0.83);

    vec3 color = vec3(0.0);
    color += baseColor * diff;
    color += spec1 * vec3(1.0) * 1.4;
    color += spec2 * vec3(0.95, 0.97, 1.0) * 0.7;
    color += fresnel * envColor * 0.6;
    color += fresnel * iridescent * 0.11;
    color += baseColor * 0.12;

    color *= 0.68 + h * 0.8;

    vec2 uv = gl_FragCoord.xy / uResolution;
    float vignette = 1.0 - 0.12 * length(uv - 0.5);
    color *= vignette;

    // Map the chrome shading onto a pastel. The raw shading sits mostly in
    // 0.05-0.4, so stretch it hard: deep folds go well below the page colour,
    // crests lift toward white, and highlights stay white. That contrast is
    // what makes the silk read as cloth instead of a flat fill.
    float lum = dot(color, vec3(0.299, 0.587, 0.114));
    float shade = smoothstep(0.03, 0.42, lum);
    shade = pow(shade, 0.85);
    // Blend in the height field so big light and shadow masses carry the contrast.
    shade = mix(shade, smoothstep(-0.35, 0.4, h), 0.3);
    vec3 deep = uTint * vec3(0.58, 0.56, 0.62);
    vec3 mid = uTint;
    vec3 lift = mix(uTint, vec3(1.0), 0.7);
    vec3 pastel = shade < 0.5
        ? mix(deep, mid, shade * 2.0)
        : mix(mid, lift, (shade - 0.5) * 2.0);
    pastel += vec3(spec1 * 0.55 + spec2 * 0.3);
    pastel += fresnel * 0.08;
    pastel *= 1.0 + uSurge * 0.06;
    color = pastel;

    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
}
`

/** "#rrggbb" → raw 0..1 triplet. Skips three's sRGB→linear conversion on purpose. */
function hexToVec3(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16)
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

function LiquidChrome() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uSurge: { value: 0 },
      uTint: { value: hexToVec3(silk.tint) },
    }),
    [],
  )

  const timeRef = useRef(0)
  const tintRef = useRef(hexToVec3(silk.tint))
  const tintTarget = useRef(hexToVec3(silk.tint))
  const tintHex = useRef(silk.tint)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const vertices = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0])
    geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3))
    return geo
  }, [])

  useFrame(({ size }, delta) => {
    const mat = materialRef.current
    if (!mat) return

    // Slow, calm drift; a page change briefly multiplies the speed.
    // No pointer input: the silk never reacts to hover.
    const surge = surgeEnvelope(performance.now())
    const dt = Math.min(delta, 0.05)
    timeRef.current += dt * (BASE_SPEED + surge * SURGE_SPEED)
    if (tintHex.current !== silk.tint) {
      tintHex.current = silk.tint
      tintTarget.current.copy(hexToVec3(silk.tint))
    }
    tintRef.current.lerp(tintTarget.current, Math.min(1, dt * 2.2))

    mat.uniforms.uTime.value = timeRef.current
    mat.uniforms.uSurge.value = surge
    mat.uniforms.uTint.value.copy(tintRef.current)
    mat.uniforms.uResolution.value.set(size.width, size.height)
  })

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}

export function DeveloperDeskScene() {
  return <LiquidChrome />
}
