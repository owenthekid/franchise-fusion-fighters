import * as THREE from "three";
import type { Fighter } from "./roster";
import { surface, type Surface } from "./jediTextures";

// Object materials, not UI colors: the roster supplies the character's key colors.
const finish = {
  linenShade: "#c8b899", inner: "#5b4434", boot: "#493125", seam: "#9b8060",
  leather: "#543722", steel: "#c4cbd0", grip: "#24282b", eye: "#617b83",
  pupil: "#171b1c", ivory: "#e4d8c9", lip: "#a56f59", core: "#f2fcff",
};
function Material({ color, roughness = 0.9, metalness = 0, kind, double }: { color: string; roughness?: number; metalness?: number; kind?: Surface; double?: boolean }) {
  // The painted texture carries the colour, so the material tint stays white.
  const t = kind ? surface(kind, color) : null;
  if (!t) return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} side={double ? THREE.DoubleSide : THREE.FrontSide} />;
  return <meshStandardMaterial map={t.map} bumpMap={t.bump} bumpScale={kind === "hair" ? 0.012 : 0.02} roughness={roughness} metalness={metalness} side={double ? THREE.DoubleSide : THREE.FrontSide} />;
}

// Ring profiles give the body a continuous, tailored surface instead of stacked primitives.
function profile(rings: [number, number][], depth: number, segments = 32) {
  const g = new THREE.LatheGeometry(rings.map(([r, y]) => new THREE.Vector2(r, y)), segments);
  g.scale(1, 1, depth);
  g.computeVertexNormals();
  return g;
}
const torso = profile([[0.24, 0.97], [0.27, 1.08], [0.29, 1.23], [0.335, 1.48], [0.34, 1.58], [0.27, 1.68], [0.12, 1.73]], 0.64);
const skirt = profile([[0.35, 0.59], [0.34, 0.64], [0.31, 0.82], [0.26, 1.03]], 0.68);
const sleeve = profile([[0.092, -0.5], [0.115, -0.46], [0.14, -0.34], [0.145, -0.2], [0.13, -0.06], [0.075, 0.055]], 0.92, 24);
const boot = profile([[0.11, -0.74], [0.115, -0.65], [0.10, -0.54], [0.12, -0.39], [0.137, -0.35]], 0.9, 24);

function clothPanel(side: number, back = false) {
  const positions: number[] = [], indices: number[] = [];
  const rows = 18, cols = 6;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const y = 0.58 + t * 1.11;
    const center = side * (0.135 + Math.sin(t * Math.PI) * 0.014);
    const width = t > 0.82 ? 0.15 + (t - 0.82) * 0.27 : 0.148;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const x = center + (u - 0.5) * width;
      const silhouette = y < 1.04 ? 0.255 - (y - 0.58) * 0.09 : 0.2 + Math.sin((y - 1.04) / 0.65 * Math.PI) * 0.026;
      const fold = Math.cos(u * Math.PI * 4) * 0.009 + Math.sin(t * 8 + side) * 0.006;
      positions.push(x, y + (1 - t) * Math.sin(u * Math.PI) * 0.018, (back ? -1 : 1) * (silhouette + fold));
      if (i < cols && j < rows) {
        const a = j * (cols + 1) + i, b = a + cols + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices); g.computeVertexNormals();
  return g;
}
const panels = [clothPanel(-1), clothPanel(1), clothPanel(-1, true), clothPanel(1, true)];

function sweptHair() {
  const g = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 1.7);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(x, z);
    // The back falls to the nape; the front rises off the forehead with a side part.
    const wave = Math.sin(a * 9 + y * 3) * 0.004 * (1 - y * y);
    pos.setXYZ(i, x * (0.211 + wave) + y * 0.018, y * 0.238 + (z > 0 ? 0.035 : -0.02), z * (0.179 + wave) - 0.022);
  }
  g.computeVertexNormals(); return g;
}
const hair = sweptHair();

export function JediHead({ f }: { f: Fighter }) {
  const auburn = f.look.hair?.color ?? f.accent;
  return <group position={[0, 1.95, 0]} scale={0.9}>
    <mesh position={[0, -0.23, 0]}><cylinderGeometry args={[0.083, 0.102, 0.18, 24]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    <mesh castShadow scale={[0.87, 1.18, 0.84]}><sphereGeometry args={[0.22, 40, 32]} /><Material color={f.skin} roughness={0.7} kind="skin" /></mesh>
    <mesh position={[0, -0.12, 0.047]} scale={[0.86, 0.64, 0.8]}><sphereGeometry args={[0.19, 32, 24]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 0.185, -0.005, -0.004]} scale={[0.4, 0.8, 0.55]}><sphereGeometry args={[0.069, 20, 16]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
      <mesh position={[side * 0.072, 0.025, 0.162]} scale={[1.3, 0.47, 0.42]}><sphereGeometry args={[0.034, 20, 16]} /><Material color={finish.ivory} roughness={0.55} /></mesh>
      <mesh position={[side * 0.071, 0.025, 0.177]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.011, 0.011, 0.003, 16]} /><Material color={finish.eye} roughness={0.4} /></mesh>
      <mesh position={[side * 0.071, 0.025, 0.179]}><sphereGeometry args={[0.005, 12, 8]} /><Material color={finish.pupil} /></mesh>
      <mesh position={[side * 0.077, 0.062, 0.155]} rotation-z={side * 0.1} scale={[1.5, 0.3, 0.5]}><sphereGeometry args={[0.037, 20, 12]} /><Material color={auburn} kind="hair" /></mesh>
      <mesh position={[side * 0.119, -0.123, 0.086]} rotation-z={side * 0.35} scale={[0.46, 0.85, 0.43]}><sphereGeometry args={[0.112, 24, 20]} /><Material color={auburn} kind="hair" /></mesh>
      <mesh position={[side * 0.177, -0.008, 0.026]} rotation-z={side * 0.09} scale={[0.25, 1, 0.45]}><sphereGeometry args={[0.07, 20, 16]} /><Material color={auburn} kind="hair" /></mesh>
    </group>)}
    <mesh position={[0, -0.011, 0.172]} rotation-x={-0.16} scale={[0.42, 1.1, 0.66]}><sphereGeometry args={[0.065, 24, 20]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    <mesh position={[0, -0.05, 0.196]} scale={[0.86, 0.58, 0.74]}><sphereGeometry args={[0.034, 24, 16]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    <mesh position={[0, -0.173, 0.084]} scale={[1, 0.58, 0.58]}><sphereGeometry args={[0.143, 32, 24]} /><Material color={auburn} kind="hair" /></mesh>
    <mesh position={[0, -0.113, 0.178]} scale={[1, 0.17, 0.23]}><sphereGeometry args={[0.059, 24, 12]} /><Material color={finish.lip} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[side * 0.034, -0.085, 0.173]} rotation-z={side * 0.18} scale={[1, 0.28, 0.33]}><sphereGeometry args={[0.045, 24, 16]} /><Material color={auburn} kind="hair" /></mesh>)}
    <mesh geometry={hair} position={[0, 0.065, 0]} castShadow><Material color={auburn} roughness={0.86} kind="hair" /></mesh>
    <mesh position={[0.028, 0.211, 0.071]} rotation-z={-0.19} scale={[1.55, 0.36, 0.85]}><sphereGeometry args={[0.109, 32, 20]} /><Material color={auburn} kind="hair" /></mesh>
    <mesh position={[0, 0.008, -0.135]} scale={[0.94, 1.1, 0.36]}><sphereGeometry args={[0.17, 32, 24]} /><Material color={auburn} kind="hair" /></mesh>
  </group>;
}

export function JediTunic({ f }: { f: Fighter }) {
  return <>
    <mesh geometry={torso} castShadow><Material color={f.body} kind="linen" /></mesh>
    <mesh geometry={skirt} castShadow><Material color={finish.linenShade} kind="linen" /></mesh>
    <mesh position={[0, 1.63, 0.075]} scale={[1, 0.8, 0.5]}><sphereGeometry args={[0.148, 24, 16]} /><Material color={finish.inner} kind="wool" /></mesh>
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 0.064, 1.55, 0.186]} rotation-z={side * -0.36}><capsuleGeometry args={[0.028, 0.29, 6, 16]} /><Material color={finish.linenShade} kind="linen" /></mesh>
      <mesh position={[side * 0.245, 1.61, 0]} scale={[1, 0.5, 0.78]}><sphereGeometry args={[0.14, 24, 20]} /><Material color={f.body} kind="linen" /></mesh>
    </group>)}
    {panels.map((g, i) => <mesh key={i} geometry={g} castShadow><Material color={f.body} roughness={0.98} kind="linen" double /></mesh>)}
    <mesh position={[0, 1.06, 0]} scale={[1, 1, 0.75]}><cylinderGeometry args={[0.29, 0.29, 0.14, 40]} /><Material color={finish.leather} roughness={0.6} kind="leather" /></mesh>
    {[-0.043, 0.043].map(y => <mesh key={y} position={[0, 1.06 + y, 0]} rotation-x={Math.PI / 2} scale={[1, 0.75, 1]}><torusGeometry args={[0.294, 0.008, 6, 40]} /><Material color={f.accent} /></mesh>)}
    <mesh position={[0, 1.06, 0.224]}><boxGeometry args={[0.097, 0.073, 0.018]} /><Material color={finish.steel} metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 1.06, 0.237]}><boxGeometry args={[0.069, 0.045, 0.008]} /><Material color={finish.leather} /></mesh>
    {[-0.22, 0.21].map(x => <mesh key={x} position={[x, 1.06, 0.156]} rotation-y={x * 2}><boxGeometry args={[0.065, 0.09, 0.044]} /><Material color={f.accent} roughness={0.7} /></mesh>)}
    {[-0.13, 0.13].map(x => <mesh key={x} position={[x, 1.06, 0.219]}><cylinderGeometry args={[0.016, 0.016, 0.091, 12]} /><Material color={finish.steel} metalness={0.8} roughness={0.3} /></mesh>)}
  </>;
}

export function JediArm({ f }: { f: Fighter }) {
  return <>
    <mesh geometry={sleeve} castShadow><Material color={f.body} kind="linen" /></mesh>
    <mesh position={[0, -0.43, 0]}><cylinderGeometry args={[0.112, 0.112, 0.047, 24]} /><Material color={finish.linenShade} kind="linen" /></mesh>
    <mesh position={[0, -0.53, 0]}><capsuleGeometry args={[0.056, 0.1, 6, 16]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    <mesh position={[0, -0.615, 0.015]} scale={[0.76, 0.98, 0.66]} castShadow><sphereGeometry args={[0.091, 24, 16]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
    <mesh position={[0.054, -0.605, 0.045]} rotation-z={-0.35}><capsuleGeometry args={[0.022, 0.047, 4, 12]} /><Material color={f.skin} kind="skin" roughness={0.7} /></mesh>
  </>;
}

export function JediLeg({ f }: { f: Fighter }) {
  return <>
    <mesh position={[0, -0.22, 0]} scale={[1, 1, 0.9]} castShadow><capsuleGeometry args={[0.112, 0.26, 8, 20]} /><Material color={f.look.legs ?? f.body} kind="wool" /></mesh>
    <mesh geometry={boot} castShadow><Material color={finish.boot} roughness={0.55} kind="leather" /></mesh>
    <mesh position={[0, -0.37, 0]}><cylinderGeometry args={[0.14, 0.135, 0.055, 24]} /><Material color={f.accent} roughness={0.65} /></mesh>
    <mesh position={[0, -0.766, 0.062]} scale={[0.82, 0.5, 1.65]} castShadow><sphereGeometry args={[0.14, 24, 20]} /><Material color={finish.boot} roughness={0.55} kind="leather" /></mesh>
    <mesh position={[0, -0.819, 0.057]} scale={[0.83, 0.11, 1.65]}><sphereGeometry args={[0.14, 24, 16]} /><Material color={finish.grip} /></mesh>
    <mesh position={[0, -0.56, 0.101]}><capsuleGeometry args={[0.004, 0.29, 4, 8]} /><Material color={finish.seam} /></mesh>
  </>;
}

export function JediSaber({ f }: { f: Fighter }) {
  return <group position={[0, -0.62, 0.04]} rotation-x={Math.PI / 2}>
    <mesh><cylinderGeometry args={[0.035, 0.039, 0.255, 24]} /><Material color={finish.steel} metalness={0.92} roughness={0.23} /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.037, 0.037, 0.11, 24]} /><Material color={finish.grip} roughness={0.52} metalness={0.3} kind="metal" /></mesh>
    {[0, 1, 2, 3, 4, 5].map(i => <mesh key={i} position={[0, -0.094 + i * 0.019, 0]}><cylinderGeometry args={[0.04, 0.04, 0.006, 24]} /><Material color={finish.steel} metalness={0.9} roughness={0.25} /></mesh>)}
    {[-0.139, 0.053, 0.091, 0.133].map((y, i) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[i === 3 ? 0.05 : 0.046, 0.043, i === 3 ? 0.04 : 0.017, 24]} /><Material color={finish.steel} metalness={0.95} roughness={0.2} /></mesh>)}
    <mesh position={[0, 0.033, 0.039]}><boxGeometry args={[0.03, 0.046, 0.016]} /><Material color={finish.grip} /></mesh>
    <mesh position={[0.039, 0.016, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.011, 0.011, 0.012, 12]} /><Material color={f.specialColor} metalness={0.6} /></mesh>
    <mesh position={[0, 0.717, 0]}><capsuleGeometry args={[0.023, 1.1, 8, 20]} /><meshBasicMaterial color={finish.core} /></mesh>
    <mesh position={[0, 0.717, 0]}><capsuleGeometry args={[0.048, 1.1, 8, 20]} /><meshBasicMaterial color={f.specialColor} transparent opacity={0.24} depthWrite={false} /></mesh>
    <pointLight position={[0, 0.52, 0]} color={f.specialColor} intensity={1.4} distance={3} />
  </group>;
}