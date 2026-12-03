import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ARENAS, FIGHTERS, type Arena, type Fighter } from "./roster";
import { cpu, emptyInput, MAX_HP, newMatch, step, type FighterState, type Input, type Match } from "./sim";

const KEYS: Record<string, keyof Input> = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up", " ": "up", j: "punch", k: "kick", l: "special", s: "block", arrowdown: "block" };

function useCheckerTexture(a: string, b: string) {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [a, b]);
}

function ArenaScene({ arena }: { arena: Arena }) {
  const tex = useCheckerTexture(arena.ground, arena.groundAlt);
  return (
    <>
      <color attach="background" args={[arena.sky]} />
      <fog attach="fog" args={[arena.fog, 14, 40]} />
      <hemisphereLight args={[arena.light, arena.groundAlt, 0.8]} />
      <directionalLight position={[4, 10, 6]} intensity={2} color={arena.light} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} color={arena.light} />
        <Lightformer intensity={1} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} color={arena.sky} />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 16]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
      {[-9, -5, 5, 9].map((x, i) => (
        <group key={x} position={[x, 0, -4 - (i % 2) * 2]}>
          <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[0.9, 5, 0.9]} /><meshStandardMaterial color={arena.pillar} roughness={0.7} /></mesh>
          <mesh position={[0, 5.2, 0]}><boxGeometry args={[1.3, 0.4, 1.3]} /><meshStandardMaterial color={arena.groundAlt} /></mesh>
        </group>
      ))}
      <mesh position={[0, 4, -12]}><boxGeometry args={[40, 8, 1]} /><meshStandardMaterial color={arena.pillar} roughness={0.9} /></mesh>
    </>
  );
}

function Weapon({ f }: { f: Fighter }) {
  if (f.weapon === "saber") return <mesh position={[0, -0.75, 0.15]}><cylinderGeometry args={[0.04, 0.04, 1.1]} /><meshStandardMaterial color={f.specialColor} emissive={f.specialColor} emissiveIntensity={2} /></mesh>;
  if (f.weapon === "sword") return <mesh position={[0, -0.7, 0.15]}><boxGeometry args={[0.06, 1.0, 0.02]} /><meshStandardMaterial color="#d8dde3" metalness={0.9} roughness={0.25} /></mesh>;
  if (f.weapon === "staff") return <mesh position={[0, -0.3, 0.15]}><cylinderGeometry args={[0.04, 0.04, 1.8]} /><meshStandardMaterial color="#5b3a1e" /></mesh>;
  if (f.weapon === "claws") return <mesh position={[0, -0.45, 0.12]}><coneGeometry args={[0.08, 0.3, 4]} /><meshStandardMaterial color="#cfefff" metalness={0.8} /></mesh>;
  if (f.weapon === "gauntlet") return <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.2, 0.2, 0.2]} /><meshStandardMaterial color="#b8bcc2" metalness={0.9} roughness={0.3} /></mesh>;
  return null;
}

function FighterModel({ f, stateRef }: { f: Fighter; stateRef: () => FighterState }) {
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null), armL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null), legL = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const s = stateRef(); const t = clock.elapsedTime;
    if (!root.current || !body.current || !armR.current || !armL.current || !legR.current || !legL.current) return;
    root.current.position.set(s.x, s.y, 0);
    root.current.rotation.y = s.face === 1 ? Math.PI / 2 : -Math.PI / 2;
    let ar = -0.3, al = -0.5, lr = 0, ll = 0, lean = 0, bob = Math.sin(t * 4) * 0.03;
    if (s.action === "walk") { lr = Math.sin(t * 10) * 0.6; ll = -lr; }
    if (s.action === "punch") ar = -Math.PI / 2 * Math.min(1, s.t / 0.1);
    if (s.action === "kick") { lr = -Math.PI / 2 * Math.min(1, s.t / 0.15); lean = 0.25; }
    if (s.action === "special") { ar = al = -Math.PI / 2; }
    if (s.action === "block") { ar = al = -2.4; lean = 0.15; }
    if (s.action === "jump") { lr = -0.8; ll = -0.3; }
    if (s.action === "hit") lean = 0.4;
    root.current.rotation.z = 0;
    if (s.action === "ko") { body.current.rotation.x = -Math.min(Math.PI / 2, s.t * 4); body.current.position.y = 0.3 * Math.min(1, s.t * 4) * 0; }
    else { body.current.rotation.x = -lean; body.current.position.y = bob; }
    armR.current.rotation.x = ar; armL.current.rotation.x = al; legR.current.rotation.x = lr; legL.current.rotation.x = ll;
  });
  const mat = (c: string, r = 0.6) => <meshStandardMaterial color={c} roughness={r} />;
  return (
    <group ref={root}>
      <group ref={body}>
        <mesh position={[0, 1.35, 0]} castShadow><boxGeometry args={[0.6, 0.75, 0.35]} />{mat(f.body)}</mesh>
        <mesh position={[0, 1.0, 0]} castShadow><boxGeometry args={[0.62, 0.12, 0.37]} />{mat(f.accent)}</mesh>
        <mesh position={[0, 1.95, 0]} castShadow><sphereGeometry args={[0.22, 16, 16]} />{mat(f.skin, 0.8)}</mesh>
        <mesh position={[0, 2.08, -0.03]}><sphereGeometry args={[0.23, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat(f.accent)}</mesh>
        <mesh position={[0, 1.4, -0.2]}><boxGeometry args={[0.55, 0.8, 0.04]} />{mat(f.accent, 0.9)}</mesh>
        <group ref={armR} position={[0.4, 1.65, 0]}><mesh position={[0, -0.32, 0]} castShadow><boxGeometry args={[0.18, 0.65, 0.18]} />{mat(f.body)}</mesh><Weapon f={f} /></group>
        <group ref={armL} position={[-0.4, 1.65, 0]}><mesh position={[0, -0.32, 0]} castShadow><boxGeometry args={[0.18, 0.65, 0.18]} />{mat(f.body)}</mesh></group>
        <group ref={legR} position={[0.15, 0.95, 0]}><mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[0.22, 0.9, 0.22]} />{mat(f.accent)}</mesh></group>
        <group ref={legL} position={[-0.15, 0.95, 0]}><mesh position={[0, -0.45, 0]} castShadow><boxGeometry args={[0.22, 0.9, 0.22]} />{mat(f.accent)}</mesh></group>
      </group>
    </group>
  );
}

function Shots({ match, colors }: { match: React.MutableRefObject<Match>; colors: [string, string] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(() => {
    refs.current.forEach((m, i) => {
      if (!m) return; const p = match.current.shots[i];
      m.visible = !!p; if (p) { m.position.set(p.x, p.y, 0); (m.material as THREE.MeshStandardMaterial).emissive.set(colors[p.owner]); }
    });
  });
  return <>{[0, 1, 2, 3].map((i) => <mesh key={i} ref={(r) => { refs.current[i] = r; }} visible={false}><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#fff" emissiveIntensity={3} /></mesh>)}</>;
}

function Stepper({ match, input, onTick }: { match: React.MutableRefObject<Match>; input: React.MutableRefObject<Input>; onTick: () => void }) {
  const acc = useRef(0);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const m = match.current;
    step(m, [input.current, cpu(m, 1, Math.random)], dt);
    const mid = (m.f[0].x + m.f[1].x) / 2, spread = Math.abs(m.f[0].x - m.f[1].x);
    camera.position.x += (mid - camera.position.x) * Math.min(1, dt * 4);
    camera.position.z += (8 + spread * 0.4 - camera.position.z) * Math.min(1, dt * 3);
    camera.lookAt(camera.position.x, 1.4, 0);
    acc.current += dt; if (acc.current > 0.1) { acc.current = 0; onTick(); }
  });
  return null;
}

function Bar({ hp, meter, name, flip }: { hp: number; meter: number; name: string; flip?: boolean }) {
  return (
    <div className={`flex-1 ${flip ? "text-right" : ""}`}>
      <div className="text-xs font-bold uppercase tracking-wider text-white drop-shadow">{name}</div>
      <div className={`h-4 border-2 border-white/80 bg-black/60 flex ${flip ? "justify-end" : ""}`}><div className="h-full bg-gradient-to-r from-yellow-300 to-red-500 transition-all" style={{ width: `${(hp / MAX_HP) * 100}%` }} /></div>
      <div className={`mt-1 h-1.5 w-2/3 bg-black/50 flex ${flip ? "ml-auto justify-end" : ""}`}><div className="h-full bg-sky-400" style={{ width: `${meter}%` }} /></div>
    </div>
  );
}

function Fight({ p1, p2, arena, onExit }: { p1: Fighter; p2: Fighter; arena: Arena; onExit: () => void }) {
  const match = useRef(newMatch(p1, p2));
  const input = useRef<Input>(emptyInput());
  const [, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const set = (e: KeyboardEvent, v: boolean) => { const k = KEYS[e.key.toLowerCase()]; if (k) { input.current[k] = v; e.preventDefault(); } };
    const d = (e: KeyboardEvent) => set(e, true), u = (e: KeyboardEvent) => set(e, false);
    window.addEventListener("keydown", d); window.addEventListener("keyup", u);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); };
  }, []);
  const m = match.current;
  const btn = (k: keyof Input, label: string, cls = "") => (
    <button className={`select-none touch-none rounded-full bg-white/20 border border-white/50 text-white font-bold backdrop-blur-sm active:bg-white/50 ${cls}`}
      onPointerDown={(e) => { e.preventDefault(); input.current[k] = true; }} onPointerUp={() => (input.current[k] = false)} onPointerLeave={() => (input.current[k] = false)} onPointerCancel={() => (input.current[k] = false)}>{label}</button>
  );
  return (
    <div className="fixed inset-0 bg-black" data-scene-ready={ready ? "" : undefined}>
      <Canvas shadows camera={{ position: [0, 2.6, 9], fov: 45 }} onCreated={() => setReady(true)}>
        <ArenaScene arena={arena} />
        <FighterModel f={p1} stateRef={() => match.current.f[0]} />
        <FighterModel f={p2} stateRef={() => match.current.f[1]} />
        <Shots match={match} colors={[p1.specialColor, p2.specialColor]} />
        <Stepper match={match} input={input} onTick={() => setTick((t) => t + 1)} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-3 p-3 sm:p-5">
        <Bar hp={m.f[0].hp} meter={m.f[0].meter} name={p1.name} />
        <div className="text-3xl font-black text-white drop-shadow w-12 text-center">{Math.ceil(m.time)}</div>
        <Bar hp={m.f[1].hp} meter={m.f[1].meter} name={p2.name} flip />
      </div>
      <div className="absolute left-1/2 top-20 -translate-x-1/2 text-center text-xs text-white/80 drop-shadow">{arena.name}</div>
      {m.round === "over" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/50">
          <div className="text-5xl font-black text-yellow-300 drop-shadow-lg">{m.winner === 0 ? "YOU WIN" : "K.O."}</div>
          <div className="text-white">{(m.winner === 0 ? p1 : p2).name} wins</div>
          <div className="flex gap-3">
            <button className="rounded bg-yellow-400 px-5 py-2 font-bold text-black" onClick={() => { match.current = newMatch(p1, p2); setTick((t) => t + 1); }}>Rematch</button>
            <button className="rounded bg-white/90 px-5 py-2 font-bold text-black" onClick={onExit}>Change fighters</button>
          </div>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:hidden">
        <div className="grid grid-cols-3 gap-2">{btn("left", "◀", "h-14 w-14")}{btn("up", "▲", "h-14 w-14")}{btn("right", "▶", "h-14 w-14")}</div>
        <div className="grid grid-cols-2 gap-2">{btn("punch", "P", "h-14 w-14")}{btn("kick", "K", "h-14 w-14")}{btn("block", "B", "h-14 w-14")}{btn("special", "★", "h-14 w-14")}</div>
      </div>
      <div className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-xs text-white/80 sm:block">A/D move · W jump · S block · J punch · K kick · L special (needs half meter)</div>
      <button className="absolute right-3 top-24 rounded bg-black/50 px-3 py-1 text-xs text-white" onClick={onExit}>Quit</button>
    </div>
  );
}

export default function Game() {
  const [p1, setP1] = useState<Fighter>(FIGHTERS[0]!);
  const [arena, setArena] = useState<Arena>(ARENAS[0]!);
  const [cpuF, setCpu] = useState<Fighter | null>(null);
  if (cpuF) return <Fight p1={p1} p2={cpuF} arena={arena} onExit={() => setCpu(null)} />;
  const start = () => { const others = FIGHTERS.filter((f) => f.id !== p1.id); setCpu(others[Math.floor(Math.random() * others.length)]!); };
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#3b1d1d,#0b0b10_70%)] p-4 text-white sm:p-8">
      <h1 className="text-center text-4xl font-black tracking-tight sm:text-6xl"><span className="text-yellow-400">MULTIVERSE</span> CLASH</h1>
      <p className="mt-1 text-center text-sm text-white/60">Choose your fighter. A random rival from another universe awaits.</p>
      <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-widest text-white/70">Fighter</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {FIGHTERS.map((f) => (
          <button key={f.id} onClick={() => setP1(f)} className={`rounded-lg border-2 p-3 text-left transition ${p1.id === f.id ? "border-yellow-400 bg-white/10" : "border-white/10 bg-white/5 hover:border-white/40"}`}>
            <div className="mb-2 flex gap-1"><span className="h-6 w-6 rounded" style={{ background: f.body }} /><span className="h-6 w-6 rounded" style={{ background: f.accent }} /><span className="h-6 w-6 rounded-full" style={{ background: f.specialColor }} /></div>
            <div className="text-sm font-bold leading-tight">{f.name}</div>
            <div className="text-xs text-white/60">{f.title}</div>
            <div className="mt-1 text-[10px] uppercase text-yellow-300/70">{f.inspiredBy}</div>
          </button>
        ))}
      </div>
      <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-widest text-white/70">Arena</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ARENAS.map((a) => (
          <button key={a.id} onClick={() => setArena(a)} className={`rounded-lg border-2 p-3 text-left ${arena.id === a.id ? "border-yellow-400" : "border-white/10"}`} style={{ background: `linear-gradient(160deg, ${a.sky}, ${a.ground})` }}>
            <div className="text-sm font-bold text-white drop-shadow">{a.name}</div>
            <div className="text-[10px] uppercase text-white/80 drop-shadow">{a.inspiredBy}</div>
          </button>
        ))}
      </div>
      <div className="mt-8 flex justify-center"><button onClick={start} className="rounded-xl bg-yellow-400 px-10 py-4 text-xl font-black text-black shadow-lg hover:bg-yellow-300">FIGHT!</button></div>
    </div>
  );
}
