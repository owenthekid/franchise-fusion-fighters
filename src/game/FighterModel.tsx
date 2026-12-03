import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { Fighter } from "./roster";
import type { FighterState } from "./sim";

const M = ({ c, r = 0.6, e, m = 0 }: { c: string; r?: number; e?: string; m?: number }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} {...(e ? { emissive: e, emissiveIntensity: 1.5 } : {})} />
);

function Weapon({ f }: { f: Fighter }) {
  switch (f.weapon) {
    case "saber": return <group><mesh position={[0, -0.62, 0.05]}><cylinderGeometry args={[0.04, 0.04, 0.22]} /><M c="#999" m={0.9} /></mesh><mesh position={[0, -0.62, 0.65]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.035, 0.035, 1.1]} /><M c="#fff" e={f.specialColor} /></mesh></group>;
    case "sword": return <mesh position={[0, -0.62, 0.55]} rotation-x={Math.PI / 2}><boxGeometry args={[0.07, 1.0, 0.02]} /><M c="#d8dde3" m={0.9} r={0.25} /></mesh>;
    case "staff": return <group position={[0, -0.62, 0]}><mesh><cylinderGeometry args={[0.04, 0.04, 2]} /><M c="#5b3a1e" /></mesh><mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.09]} /><M c="#fff" e="#ffffff" /></mesh></group>;
    case "wand": return <mesh position={[0, -0.62, 0.2]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.015, 0.02, 0.35]} /><M c="#4a2c16" /></mesh>;
    case "blaster": return <mesh position={[0, -0.62, 0.15]}><boxGeometry args={[0.1, 0.12, 0.3]} /><M c="#333" m={0.7} /></mesh>;
    case "knives": return <mesh position={[0, -0.62, 0.2]} rotation-x={Math.PI / 2}><boxGeometry args={[0.03, 0.3, 0.01]} /><M c="#e6e9ee" m={1} r={0.2} /></mesh>;
    case "rod": return <mesh position={[0, -0.62, 0.6]} rotation-x={Math.PI / 2.4}><cylinderGeometry args={[0.02, 0.025, 1.4]} /><M c="#c8a060" /></mesh>;
    default: return null;
  }
}

function Head({ f }: { f: Fighter }) {
  const L = f.look, hc = L.hatColor ?? f.accent, h = L.hair;
  return (
    <group position={[0, 1.95, 0]}>
      <mesh castShadow><sphereGeometry args={[0.22, 16, 16]} /><M c={f.skin} r={0.8} /></mesh>
      {/* eyes (face +z) */}
      {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.03, 0.2]}><sphereGeometry args={[0.03]} /><M c={L.eyes ?? "#111"} {...(L.eyes ? { e: L.eyes } : {})} /></mesh>)}
      {h?.style === "short" && <mesh position={[0, 0.08, -0.02]}><sphereGeometry args={[0.235, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2]} /><M c={h.color} r={0.9} /></mesh>}
      {h?.style === "slick" && <><mesh position={[0, 0.06, -0.02]}><sphereGeometry args={[0.235, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2]} /><M c={h.color} r={0.3} /></mesh><mesh position={[0.05, 0.12, 0.2]} rotation-z={0.6}><torusGeometry args={[0.04, 0.012, 6, 10, Math.PI]} /><M c={h.color} /></mesh></>}
      {(h?.style === "long" || h?.style === "ponytail") && <mesh position={[0, 0.05, -0.03]}><sphereGeometry args={[0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={h.color} r={0.9} /></mesh>}
      {h?.style === "long" && <mesh position={[0, -0.22, -0.13]}><boxGeometry args={[0.42, 0.5, 0.12]} /><M c={h.color} r={0.9} /></mesh>}
      {h?.style === "ponytail" && <mesh position={[0, -0.15, -0.25]} rotation-x={0.3}><cylinderGeometry args={[0.05, 0.03, 0.5]} /><M c={h.color} /></mesh>}
      {(h?.style === "messy" || h?.style === "curly") && [...Array(9)].map((_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.15, 0.17 + (i % 2) * 0.03, Math.sin(a) * 0.15 - 0.03]}><sphereGeometry args={[h.style === "curly" ? 0.11 : 0.09, 8, 8]} /><M c={h.color} r={0.9} /></mesh>; })}
      {h?.style === "spiky" && [...Array(7)].map((_, i) => { const a = (i / 7) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.1, 0.33, Math.sin(a) * 0.1 - 0.02]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}><coneGeometry args={[0.08, 0.4, 5]} /><M c={h.color} /></mesh>; })}
      {L.hat === "wizard" && <><mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.45, 0.45, 0.03, 20]} /><M c={hc} /></mesh><mesh position={[0, 0.45, -0.05]} rotation-x={-0.25}><coneGeometry args={[0.22, 0.65, 16]} /><M c={hc} /></mesh></>}
      {L.hat === "hood" && <mesh position={[0, 0.02, -0.03]}><sphereGeometry args={[0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.6]} /><M c={hc} r={0.95} /></mesh>}
      {L.hat === "cap" && <><mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={hc} /></mesh><mesh position={[0, 0.1, 0.2]}><boxGeometry args={[0.3, 0.03, 0.18]} /><M c={hc} /></mesh><mesh position={[0, 0.24, 0.16]}><circleGeometry args={[0.07, 16]} /><M c="#fff" /></mesh></>}
      {L.hat === "tiara" && <mesh position={[0, 0.13, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.22, 0.02, 6, 20]} /><M c={hc} m={1} r={0.2} /></mesh>}
      {L.hat === "headband" && <><mesh position={[0, 0.08, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.225, 0.03, 6, 20]} /><M c={hc} /></mesh><mesh position={[0.05, 0.02, -0.3]} rotation-z={0.3}><boxGeometry args={[0.05, 0.25, 0.02]} /><M c={hc} /></mesh></>}
      {L.hat === "helmet" && <><mesh><sphereGeometry args={[0.25, 16, 16]} /><M c={hc} m={0.8} r={0.3} /></mesh><mesh position={[0, -0.03, 0.17]}><boxGeometry args={[0.28, 0.3, 0.1]} /><M c={f.accent} m={0.8} r={0.3} /></mesh>{[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.03, 0.225]}><boxGeometry args={[0.08, 0.025, 0.01]} /><M c="#fff" e={L.eyes ?? "#fff"} /></mesh>)}</>}
      {L.hat === "ninjaMask" && <><mesh position={[0, -0.06, 0.02]}><sphereGeometry args={[0.235, 16, 8, 0, Math.PI * 2, Math.PI / 2.1, Math.PI / 2]} /><M c={hc} /></mesh><mesh position={[0, 0.07, -0.02]}><sphereGeometry args={[0.235, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4]} /><M c={f.accent} /></mesh></>}
      {L.hat === "domino" && <mesh position={[0, 0.03, 0.19]}><boxGeometry args={[0.3, 0.08, 0.06]} /><M c={hc} /></mesh>}
      {L.ears === "pointed" && [-1, 1].map((s) => <mesh key={s} position={[s * 0.22, 0.05, 0]} rotation-z={-s * 0.4}><coneGeometry args={[0.04, 0.16, 6]} /><M c={f.skin} /></mesh>)}
      {L.ears === "mouse" && [-1, 1].map((s) => <group key={s} position={[s * 0.14, 0.32, 0]} rotation-z={-s * 0.35}><mesh><coneGeometry args={[0.07, 0.45, 8]} /><M c={f.skin} /></mesh><mesh position={[0, 0.16, 0]}><coneGeometry args={[0.035, 0.13, 8]} /><M c="#111" /></mesh></group>)}
      {L.cheeks && [-1, 1].map((s) => <mesh key={s} position={[s * 0.15, -0.06, 0.14]}><sphereGeometry args={[0.05]} /><M c={L.cheeks!} /></mesh>)}
      {L.beard && <mesh position={[0, -0.25, 0.1]}><coneGeometry args={[0.16, f.id === "lotr" ? 0.55 : 0.25, 10]} rotation={[Math.PI, 0, 0]} /><M c={L.beard} r={1} /></mesh>}
      {L.mustache && <mesh position={[0, -0.07, 0.2]}><boxGeometry args={[0.2, 0.05, 0.05]} /><M c={L.mustache} /></mesh>}
      {L.glasses && [-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.03, 0.215]}><torusGeometry args={[0.05, 0.01, 6, 16]} /><M c="#111" /></mesh>)}
      {L.horns && [-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 0.16, 0.08]}><cylinderGeometry args={[0.05, 0.06, 0.06]} /><M c="#c9b8a0" /></mesh>)}
    </group>
  );
}

export function FighterModel({ f, stateRef }: { f: Fighter; stateRef: () => FighterState }) {
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null), armL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null), legL = useRef<THREE.Group>(null);
  const L = f.look, legs = L.legs ?? f.accent, arm = L.arm ?? f.body;
  useFrame(({ clock }) => {
    const s = stateRef(); const t = clock.elapsedTime;
    if (!root.current || !body.current || !armR.current || !armL.current || !legR.current || !legL.current) return;
    root.current.position.set(s.x, s.y, 0);
    root.current.rotation.y = s.face === 1 ? Math.PI / 2 : -Math.PI / 2;
    let ar = -0.3, al = -0.5, lr = 0, ll = 0, lean = 0;
    const bob = Math.sin(t * 4) * 0.03;
    if (s.action === "walk") { lr = Math.sin(t * 10) * 0.6; ll = -lr; }
    if (s.action === "punch") ar = -Math.PI / 2 * Math.min(1, s.t / 0.1);
    if (s.action === "kick") { lr = -Math.PI / 2 * Math.min(1, s.t / 0.15); lean = 0.25; }
    if (s.action === "special") { ar = al = -Math.PI / 2; }
    if (s.action === "block") { ar = al = -2.4; lean = 0.15; }
    if (s.action === "jump") { lr = -0.8; ll = -0.3; }
    if (s.action === "hit") lean = 0.4;
    if (s.action === "ko") { body.current.rotation.x = -Math.min(Math.PI / 2, s.t * 4); body.current.position.y = 0; }
    else { body.current.rotation.x = -lean; body.current.position.y = bob; }
    armR.current.rotation.x = ar; armL.current.rotation.x = al; legR.current.rotation.x = lr; legL.current.rotation.x = ll;
  });
  return (
    <group ref={root}>
      <group ref={body}>
        <mesh position={[0, 1.35, 0]} castShadow><boxGeometry args={[0.6, 0.75, 0.35]} /><M c={f.body} /></mesh>
        <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.62, 0.12, 0.37]} /><M c={f.accent} /></mesh>
        {L.emblem && <mesh position={[0, 1.45, 0.18]} rotation-z={Math.PI / 4}><boxGeometry args={[0.2, 0.2, 0.02]} /><M c={L.emblem} {...(f.id === "marvel" ? { e: L.emblem } : {})} /></mesh>}
        {L.stripe && <mesh position={[0.15, 1.35, 0.18]}><boxGeometry args={[0.08, 0.75, 0.01]} /><M c={L.stripe} /></mesh>}
        {L.scarf && <mesh position={[0, 1.72, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.2, 0.07, 8, 16]} /><M c={L.scarf} /></mesh>}
        {L.cape && <mesh position={[0, 1.15, -0.22]} rotation-x={0.08}><boxGeometry args={[0.62, 1.3, 0.04]} /><M c={L.cape} r={0.9} /></mesh>}
        {L.tail && <group position={[0, 1.0, -0.2]}>{[0, 1, 2].map((i) => <mesh key={i} position={[(i % 2) * 0.15 - 0.05, 0.25 * i, -0.15 - 0.1 * i]} rotation-z={i % 2 ? -0.8 : 0.8}><boxGeometry args={[0.1, 0.35, 0.05]} /><M c={i === 0 ? "#7a4a1e" : f.body} /></mesh>)}</group>}
        <Head f={f} />
        <group ref={armR} position={[0.4, 1.65, 0]}><mesh position={[0, -0.32, 0]} castShadow><boxGeometry args={[0.18, 0.65, 0.18]} /><M c={arm} {...(f.id === "fma" || f.id === "marvel" ? { m: 0.9, r: 0.3 } : {})} /></mesh>{f.weapon === "gauntlet" && <mesh position={[0, -0.65, 0]}><boxGeometry args={[0.3, 0.3, 0.3]} /><M c={L.arm ?? "#888"} m={0.6} /></mesh>}<Weapon f={f} /></group>
        <group ref={armL} position={[-0.4, 1.65, 0]}><mesh position={[0, -0.32, 0]} castShadow><boxGeometry args={[0.18, 0.65, 0.18]} /><M c={f.id === "fma" ? f.body : arm} /></mesh>{f.id === "witcher" && <mesh position={[0, 0.2, -0.25]} rotation-z={0.6}><boxGeometry args={[0.05, 1, 0.02]} /><M c="#ccc" m={0.9} /></mesh>}</group>
        <group ref={legR} position={[0.15, 0.95, 0]}><mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[0.22, 0.9, 0.22]} /><M c={legs} /></mesh></group>
        <group ref={legL} position={[-0.15, 0.95, 0]}><mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[0.22, 0.9, 0.22]} /><M c={legs} /></mesh></group>
      </group>
    </group>
  );
}
