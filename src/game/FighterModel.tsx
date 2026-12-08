import { useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import type { Fighter } from "./roster";
import type { FighterState } from "./sim";
import { JediSaber } from "./JediAppearance";
import { ObiWanAppearance } from "./ObiWanAppearance";
import { JonSnowAppearance } from "./JonSnowAppearance";
import { OBI_WAN_SHOULDER } from "./obiWanRig";

const M = ({ c, r = 0.65, e, m = 0 }: { c: string; r?: number; e?: string; m?: number }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} {...(e ? { emissive: e, emissiveIntensity: 2 } : {})} />
);

function Weapon({ f }: { f: Fighter }) {
  if (f.id === "jedi") return <JediSaber f={f} />;
  switch (f.weapon) {
    case "saber":
      return (
        <group>
          <mesh position={[0, -0.62, 0.04]} rotation-x={Math.PI / 2}>
            {f.id === "dooku" ? <torusGeometry args={[0.11, 0.035, 8, 16, Math.PI * 0.75]} /> : <cylinderGeometry args={[0.045, 0.045, 0.25, 12]} />}
            <M c="#b7bcc2" m={0.95} r={0.2} />
          </mesh>
          <mesh position={[0, -0.62, 0.17]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.055, 0.055, 0.06, 12]} /><M c="#333333" m={0.8} /></mesh>
          <mesh position={[0, -0.62, 0.72]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.032, 0.032, 1.12, 12]} /><M c="#ffffff" e={f.id === "dooku" ? "#ff3030" : f.specialColor} r={0.2} /></mesh>
          <mesh position={[0, -0.62, 0.72]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.065, 0.065, 1.14, 12]} /><meshBasicMaterial color={f.id === "dooku" ? "#ff3030" : f.specialColor} transparent opacity={0.22} /></mesh>
          <pointLight position={[0, -0.62, 0.72]} color={f.id === "dooku" ? "#ff3030" : f.specialColor} intensity={1.4} distance={3.2} />
        </group>
      );
    case "sword":
      return <group position={[0, -0.62, 0.48]} rotation-x={Math.PI / 2}><mesh><boxGeometry args={[0.065, 1.05, 0.025]} /><M c="#d8dde3" m={0.95} r={0.2} /></mesh><mesh position={[0, -0.52, 0]}><boxGeometry args={[0.34, 0.045, 0.06]} /><M c={f.accent} m={0.7} /></mesh></group>;
    case "staff":
      return <group position={[0, -0.62, 0]}><mesh><cylinderGeometry args={[0.04, 0.05, 2.1, 10]} /><M c={f.id === "saruman" ? "#292624" : "#5b3a1e"} /></mesh><mesh position={[0, 1.08, 0]}><sphereGeometry args={[0.1, 12, 12]} /><M c="#ffffff" e={f.specialColor} /></mesh></group>;
    case "wand":
      return <mesh position={[0, -0.62, 0.2]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.012, 0.022, 0.4, 8]} /><M c="#4a2c16" /></mesh>;
    case "blaster":
      return <group position={[0, -0.62, 0.18]}><mesh><boxGeometry args={[0.11, 0.14, 0.34]} /><M c="#333a40" m={0.75} /></mesh><mesh position={[0, 0, 0.22]}><cylinderGeometry args={[0.035, 0.035, 0.24, 8]} /><M c="#777f85" m={0.8} /></mesh></group>;
    case "knives":
      return <mesh position={[0, -0.62, 0.2]} rotation-x={Math.PI / 2}><coneGeometry args={[0.035, 0.38, 4]} /><M c="#e6e9ee" m={1} r={0.15} /></mesh>;
    case "rod":
      return <mesh position={[0, -0.62, 0.6]} rotation-x={Math.PI / 2.4}><cylinderGeometry args={[0.02, 0.025, 1.4, 8]} /><M c="#c8a060" /></mesh>;
    case "crowbar":
      return <group position={[0, -0.62, 0.4]} rotation-x={Math.PI / 2}><mesh><cylinderGeometry args={[0.025, 0.025, 0.9, 8]} /><M c="#7b3030" m={0.8} /></mesh><mesh position={[0, 0.45, 0]} rotation-z={0.6}><torusGeometry args={[0.1, 0.025, 6, 12, Math.PI]} /><M c="#7b3030" m={0.8} /></mesh></group>;
    case "hammer":
      return <group position={[0, -0.62, 0.45]} rotation-x={Math.PI / 2}><mesh><cylinderGeometry args={[0.035, 0.045, 1.1, 10]} /><M c="#4b3525" /></mesh><mesh position={[0, 0.58, 0]}><boxGeometry args={[0.55, 0.3, 0.3]} /><M c="#a99b7a" m={0.75} /></mesh></group>;
    case "tonfas":
      return <group position={[0, -0.62, 0.25]} rotation-x={Math.PI / 2}><mesh><cylinderGeometry args={[0.025, 0.025, 0.65, 8]} /><M c="#aeb9bf" m={0.9} /></mesh><mesh position={[0.12, 0, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.03, 0.03, 0.25, 8]} /><M c="#444b50" /></mesh></group>;
    case "book":
      return <group position={[0, -0.68, 0.15]} rotation-x={-0.4}><mesh><boxGeometry args={[0.35, 0.06, 0.45]} /><M c="#5b2932" /></mesh><mesh position={[0, 0.035, 0]}><boxGeometry args={[0.31, 0.02, 0.4]} /><M c="#e2d8bd" /></mesh></group>;
    default: return null;
  }
}

function Hair({ f }: { f: Fighter }) {
  const h = f.look.hair;
  if (!h) return null;
  return (
    <>
      {(h.style === "short" || h.style === "slick") && <mesh position={[0, 0.075, -0.025]} scale={f.id === "jedi" ? [1.05, 0.8, 1.08] : [1, 1, 1]}><sphereGeometry args={[0.235, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1]} /><M c={h.color} r={h.style === "slick" ? 0.35 : 0.9} /></mesh>}
      {f.id === "jedi" && [-0.12, -0.04, 0.04, 0.12].map((x, i) => <mesh key={x} position={[x, 0.16 + (i % 2) * 0.025, 0.12]} rotation-z={-0.35}><capsuleGeometry args={[0.035, 0.15, 4, 8]} /><M c={h.color} /></mesh>)}
      {h.style === "slick" && <mesh position={[0.05, 0.12, 0.2]} rotation-z={0.6}><torusGeometry args={[0.04, 0.012, 6, 10, Math.PI]} /><M c={h.color} /></mesh>}
      {(h.style === "long" || h.style === "ponytail") && <mesh position={[0, 0.05, -0.03]}><sphereGeometry args={[0.24, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={h.color} r={0.9} /></mesh>}
      {h.style === "long" && <mesh position={[0, -0.2, -0.13]}><capsuleGeometry args={[0.19, 0.32, 6, 12]} /><M c={h.color} r={0.9} /></mesh>}
      {h.style === "ponytail" && <mesh position={[0, -0.15, -0.25]} rotation-x={0.3}><capsuleGeometry args={[0.045, 0.4, 5, 8]} /><M c={h.color} /></mesh>}
      {(h.style === "messy" || h.style === "curly") && [...Array(9)].map((_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.15, 0.17 + (i % 2) * 0.03, Math.sin(a) * 0.15 - 0.03]}><sphereGeometry args={[h.style === "curly" ? 0.105 : 0.09, 10, 10]} /><M c={h.color} r={0.9} /></mesh>; })}
      {h.style === "spiky" && [...Array(7)].map((_, i) => { const a = (i / 7) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.1, 0.33, Math.sin(a) * 0.1 - 0.02]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}><coneGeometry args={[0.08, 0.4, 8]} /><M c={h.color} /></mesh>; })}
    </>
  );
}

function Head({ f }: { f: Fighter }) {
  const L = f.look;
  const hc = L.hatColor ?? f.accent;
  const cheeks = L.cheeks;
  const mustache = L.mustache;
  return (
    <group position={[0, 1.95, 0]} scale={f.id === "poke" ? [1.18, 1.08, 1.12] : [1, 1, 1]}>
      <mesh castShadow scale={f.id === "jedi" ? [0.92, 1.08, 0.94] : [1, 1, 1]}><sphereGeometry args={[0.22, 24, 20]} /><M c={f.skin} r={0.78} /></mesh>
      {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.03, 0.2]} scale={[1, 0.72, 0.55]}><sphereGeometry args={[0.031, 10, 10]} /><M c={L.eyes ?? "#17110e"} {...(L.eyes ? { e: L.eyes } : {})} /></mesh>)}
      <mesh position={[0, -0.025, 0.215]}><coneGeometry args={[0.025, 0.07, 8]} /><M c={f.skin} /></mesh>
      <Hair f={f} />
      {L.hat === "wizard" && <><mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.45, 0.45, 0.03, 24]} /><M c={hc} /></mesh><mesh position={[0, 0.45, -0.05]} rotation-x={-0.25}><coneGeometry args={[0.22, 0.65, 20]} /><M c={hc} /></mesh></>}
      {L.hat === "hood" && <mesh position={[0, 0.02, -0.03]}><sphereGeometry args={[0.28, 20, 16, 0, Math.PI * 2, 0, Math.PI / 1.6]} /><M c={hc} r={0.95} /></mesh>}
      {L.hat === "cap" && <><mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.24, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={hc} /></mesh><mesh position={[0, 0.1, 0.2]}><boxGeometry args={[0.3, 0.03, 0.18]} /><M c={hc} /></mesh><mesh position={[0, 0.24, 0.16]}><circleGeometry args={[0.07, 16]} /><M c="#ffffff" /></mesh></>}
      {L.hat === "tiara" && <mesh position={[0, 0.13, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.22, 0.02, 8, 24]} /><M c={hc} m={1} r={0.2} /></mesh>}
      {L.hat === "headband" && <><mesh position={[0, 0.08, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.225, 0.03, 8, 24]} /><M c={hc} /></mesh><mesh position={[0.05, 0.02, -0.3]} rotation-z={0.3}><boxGeometry args={[0.05, 0.25, 0.02]} /><M c={hc} /></mesh></>}
      {L.hat === "helmet" && <><mesh><sphereGeometry args={[0.25, 20, 16]} /><M c={hc} m={0.65} r={0.35} /></mesh><mesh position={[0, -0.04, 0.17]} scale={[1, 1.2, 0.5]}><sphereGeometry args={[0.16, 16, 12]} /><M c={f.accent} m={0.6} r={0.35} /></mesh>{[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.03, 0.225]}><boxGeometry args={[0.08, 0.025, 0.01]} /><M c="#ffffff" e={L.eyes ?? "#ffffff"} /></mesh>)}</>}
      {L.hat === "ninjaMask" && <><mesh position={[0, -0.06, 0.02]}><sphereGeometry args={[0.235, 20, 12, 0, Math.PI * 2, Math.PI / 2.1, Math.PI / 2]} /><M c={hc} /></mesh><mesh position={[0, 0.07, -0.02]}><sphereGeometry args={[0.235, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} /><M c={f.accent} /></mesh></>}
      {L.hat === "domino" && <mesh position={[0, 0.03, 0.19]}><boxGeometry args={[0.3, 0.08, 0.06]} /><M c={hc} /></mesh>}
      {L.ears === "pointed" && [-1, 1].map((s) => <mesh key={s} position={[s * 0.22, 0.05, 0]} rotation-z={-s * 0.4}><coneGeometry args={[0.04, 0.16, 8]} /><M c={f.skin} /></mesh>)}
      {L.ears === "mouse" && [-1, 1].map((s) => <group key={s} position={[s * 0.14, 0.32, 0]} rotation-z={-s * 0.35}><mesh><coneGeometry args={[0.07, 0.45, 10]} /><M c={f.skin} /></mesh><mesh position={[0, 0.16, 0]}><coneGeometry args={[0.035, 0.13, 10]} /><M c="#111111" /></mesh></group>)}
      {cheeks && [-1, 1].map((s) => <mesh key={s} position={[s * 0.15, -0.06, 0.14]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.05, 12, 12]} /><M c={cheeks} /></mesh>)}
      {L.beard && <><mesh position={[0, -0.17, 0.12]} scale={f.id === "jedi" ? [0.82, 0.65, 0.55] : [1, 1, 0.7]}><sphereGeometry args={[0.17, 16, 12]} /><M c={L.beard} r={0.95} /></mesh><mesh position={[0, -0.25, 0.1]} rotation-x={Math.PI}><coneGeometry args={[0.15, ["lotr", "saruman"].includes(f.id) ? 0.58 : f.id === "jedi" ? 0.18 : 0.28, 16]} /><M c={L.beard} r={1} /></mesh></>}
      {mustache && [-1, 1].map((s) => <mesh key={s} position={[s * 0.055, -0.065, 0.21]} rotation-z={s * 0.22}><capsuleGeometry args={[0.025, 0.09, 4, 8]} /><M c={mustache} /></mesh>)}
      {L.glasses && [-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.03, 0.215]}><torusGeometry args={[0.05, 0.01, 6, 20]} /><M c="#222222" m={0.5} /></mesh>)}
      {L.horns && [-1, 1].map((s) => <mesh key={s} position={[s * 0.14, 0.17, 0.04]} rotation-z={-s * 0.35}><coneGeometry args={[0.055, f.id === "bowser" ? 0.25 : 0.13, 10]} /><M c="#ded0ad" /></mesh>)}
    </group>
  );
}

function Tail({ f }: { f: Fighter }) {
  if (!f.look.tail) return null;
  if (f.id === "mewtwo") return <group position={[0, 0.9, -0.25]} rotation-x={-0.7}><mesh position={[0, 0, -0.45]} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.075, 0.85, 6, 12]} /><M c={f.accent} /></mesh><mesh position={[0, 0.08, -0.95]}><sphereGeometry args={[0.13, 12, 12]} /><M c={f.accent} /></mesh></group>;
  if (f.id === "bowser") return <mesh position={[0, 0.65, -0.5]} rotation-x={-0.8}><coneGeometry args={[0.16, 0.8, 12]} /><M c={f.skin} /></mesh>;
  return <group position={[0, 1, -0.2]}>{[0, 1, 2].map((i) => <mesh key={i} position={[(i % 2) * 0.15 - 0.05, 0.25 * i, -0.15 - 0.1 * i]} rotation-z={i % 2 ? -0.8 : 0.8}><boxGeometry args={[0.1, 0.35, 0.05]} /><M c={i === 0 ? "#7a4a1e" : f.body} /></mesh>)}</group>;
}

export function FighterModel({ f, stateRef }: { f: Fighter; stateRef: () => FighterState }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const cape = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const L = f.look;
  const legs = L.legs ?? f.accent;
  const arm = L.arm ?? f.body;

  useFrame(({ clock }) => {
    const s = stateRef();
    const t = clock.elapsedTime;
    if (!root.current || !body.current || !armR.current || !armL.current || !legR.current || !legL.current) return;
    root.current.position.set(s.x, s.y, 0);
    root.current.rotation.y = s.face === 1 ? Math.PI / 2 : -Math.PI / 2;
    root.current.scale.set(f.bulk, f.scale, f.bulk);
    let ar = f.id === "jedi" ? -0.85 : -0.3;
    let al = f.id === "jedi" ? -1.05 : -0.5;
    let lr = 0;
    let ll = 0;
    let lean = f.id === "jedi" ? 0.06 : 0;
    let squash = 1;
    let lift = 0;
    const bob = Math.sin(t * 4 + s.x) * 0.025;
    if (s.action === "walk") { lr = Math.sin(t * 10) * 0.6; ll = -lr; ar += ll * 0.35; al += lr * 0.35; }
    if (s.action === "punch") { ar = -Math.PI / 2 * Math.min(1, s.t / 0.1); lean = 0.12; }
    if (s.action === "kick") { lr = -Math.PI / 2 * Math.min(1, s.t / 0.15); ar = -1.2; lean = 0.25; }
    if (s.action === "special") { ar = al = -Math.PI / 2; lean = -0.08; }
    if (s.action === "block") { ar = al = -2.4; lean = 0.15; if (s.low) { squash = 0.8; lift = -0.18; } }
    if (s.action === "crouch") { squash = 0.66; lift = -0.24; lr = 0.6; ll = 0.6; ar = -0.55; al = -0.75; }
    if (s.action === "counter") { ar = -2.15; al = -2.35; lean = -0.1; squash = 0.9; lift = -0.08; }
    if (s.action === "flurry") { const swing = Math.sin(s.t * 34); ar = -1.5 + swing * 0.75; al = -1.1 - swing * 0.4; lean = 0.18; }
    if (s.action === "slide") { squash = 0.5; lift = -0.32; lr = -1.5; ll = 0.9; lean = 0.5; ar = -0.4; al = 0.7; }
    if (s.action === "dash") { lean = 0.42; lr = -0.9; ll = 0.6; ar = -1.9; al = 0.4; }
    if (s.action === "throw") { ar = al = -1.7; lean = 0.2; }
    if (s.action === "jump") { lr = -1.35; ll = -0.85; ar = -1.55; al = -1.15; lean = -0.1; }
    if (s.action === "hit") lean = 0.4;
    if (s.action === "ko") {
      body.current.rotation.x = -Math.min(Math.PI / 2, s.t * 4);
      body.current.position.y = 0;
      body.current.scale.set(1, 1, 1);
    } else {
      body.current.rotation.x = -lean;
      body.current.position.y = bob + lift;
      body.current.scale.set(1, squash, 1);
    }
    if (s.action === "flip") {
      body.current.rotation.x = -(0.3 + Math.sin(Math.min(1, s.t / 0.5) * Math.PI) * 1.3);
      body.current.position.y = 0.5;
      body.current.scale.set(1, 0.92, 1);
    }
    body.current.rotation.z = s.action === "walk" ? Math.sin(t * 10) * 0.035 : 0;
    armR.current.rotation.x = ar;
    armL.current.rotation.x = al;
    legR.current.rotation.x = lr;
    legL.current.rotation.x = ll;
    if (cape.current) cape.current.rotation.x = 0.08 + Math.sin(t * 3) * 0.035 + Math.abs(s.vx) * 0.012;
  });

  const roundBody = ["poke", "bowser"].includes(f.id);
  if (f.id === "watch") return (
    <group ref={root}>
      <group ref={body}>
        <Suspense fallback={null}><JonSnowAppearance stateRef={stateRef} /></Suspense>
        <group ref={armR} /><group ref={armL} /><group ref={legR} /><group ref={legL} />
      </group>
    </group>
  );
  return (
    <group ref={root}>
      <group ref={body}>
        {f.id === "jedi" ? <Suspense fallback={null}><ObiWanAppearance armR={armR} armL={armL} legR={legR} legL={legL} /></Suspense> : <>
        <mesh position={[0, 1.35, 0]} castShadow scale={roundBody ? [1.1, 1.05, 0.9] : [1, 1, 1]}>
          {roundBody ? <sphereGeometry args={[0.4, 20, 16]} /> : <cylinderGeometry args={[0.34, 0.28, 0.78, 20]} />}
          <M c={f.body} m={["marvel", "apocalypse", "darkseid", "zelgius"].includes(f.id) ? 0.55 : 0} />
        </mesh>
        <mesh position={[0, 0.98, 0]}><cylinderGeometry args={[0.3, 0.28, 0.15, 20]} /><M c={f.accent} /></mesh>
        </>}
        {L.emblem && <mesh position={[0, 1.45, 0.31]} rotation-z={Math.PI / 4}><boxGeometry args={[0.2, 0.2, 0.025]} /><M c={L.emblem} {...(f.id === "marvel" ? { e: L.emblem } : {})} /></mesh>}
        {L.stripe && <mesh position={[0.15, 1.35, 0.29]}><boxGeometry args={[0.08, 0.7, 0.02]} /><M c={L.stripe} /></mesh>}
        {L.scarf && <mesh position={[0, 1.72, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.2, 0.07, 10, 20]} /><M c={L.scarf} /></mesh>}
        {L.cape && <group ref={cape} position={[0, 1.7, -0.25]}><mesh position={[0, -0.62, 0]} rotation-x={0.08}><boxGeometry args={[0.68, 1.35, 0.035, 4, 6]} /><M c={L.cape} r={0.92} /></mesh></group>}
        {L.shell && <group position={[0, 1.3, -0.3]}><mesh scale={[1.15, 1.25, 0.55]}><sphereGeometry args={[0.43, 20, 16]} /><M c={L.shell} r={0.7} /></mesh>{[-0.25, 0, 0.25].map((x) => <mesh key={x} position={[x, 0.15, -0.32]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.07, 0.25, 8]} /><M c="#e5d8b8" /></mesh>)}</group>}
        <Tail f={f} />
        {f.id !== "jedi" && <Head f={f} />}
        <group ref={armR} position={f.id === "jedi" ? [OBI_WAN_SHOULDER.x, OBI_WAN_SHOULDER.y, 0] : [0.39, 1.64, 0]}>
          {f.id !== "jedi" && <>
          <mesh position={[0, -0.31, 0]} castShadow><capsuleGeometry args={[0.105, 0.42, 6, 12]} /><M c={arm} m={["fma", "marvel", "apocalypse"].includes(f.id) ? 0.8 : 0} r={0.45} /></mesh>
          <mesh position={[0, -0.61, 0]}><sphereGeometry args={[0.115, 12, 12]} /><M c={f.weapon === "gauntlet" ? (L.arm ?? "#888888") : f.skin} m={f.weapon === "gauntlet" ? 0.65 : 0} /></mesh>
          </>}
          {f.weapon === "gauntlet" && <mesh position={[0, -0.64, 0]}><boxGeometry args={[0.28, 0.28, 0.28]} /><M c={L.arm ?? "#888888"} m={0.65} /></mesh>}
          <Weapon f={f} />
        </group>
        <group ref={armL} position={f.id === "jedi" ? [-OBI_WAN_SHOULDER.x, OBI_WAN_SHOULDER.y, 0] : [-0.39, 1.64, 0]}>
          {f.id !== "jedi" && <>
          <mesh position={[0, -0.31, 0]} castShadow><capsuleGeometry args={[0.105, 0.42, 6, 12]} /><M c={f.id === "fma" ? f.body : arm} r={0.5} /></mesh>
          <mesh position={[0, -0.61, 0]}><sphereGeometry args={[0.115, 12, 12]} /><M c={f.skin} /></mesh>
          </>}
          {f.weapon === "tonfas" && <group scale={[-1, 1, 1]}><Weapon f={f} /></group>}
          {f.id === "witcher" && <mesh position={[0, 0.2, -0.25]} rotation-z={0.6}><boxGeometry args={[0.05, 1, 0.02]} /><M c="#cccccc" m={0.9} /></mesh>}
        </group>
        {([1, -1] as const).map((side, index) => <group key={side} ref={index === 0 ? legR : legL} position={[side * 0.16, 0.94, 0]}>{f.id !== "jedi" && <><mesh position={[0, -0.4, 0]} castShadow><capsuleGeometry args={[0.12, 0.56, 6, 12]} /><M c={legs} r={0.65} /></mesh><mesh position={[0, -0.79, 0.055]} scale={[1, 0.65, 1.45]}><sphereGeometry args={[0.14, 12, 10]} /><M c={legs} r={0.75} /></mesh></>}</group>)}
      </group>
    </group>
  );
}
