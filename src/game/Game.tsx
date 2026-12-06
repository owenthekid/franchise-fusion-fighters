import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ARENAS, FIGHTERS, type Arena, type Fighter, type ParticleKind } from "./roster";
import { FighterModel } from "./FighterModel";
import {
  blankFighter, BUTTON_LABEL, cpu, emptyInput, kitFor, MAX_HP, MOTION_LABEL, newMatch, step, WINS_NEEDED,
  type FightEvent, type Input, type KitKey, type Match, type Motion,
} from "./sim";
import { fightAudio } from "./audio";

const KEYS: Record<string, keyof Input> = {
  a: "left", arrowleft: "left", d: "right", arrowright: "right",
  w: "up", arrowup: "up", " ": "up",
  s: "down", arrowdown: "down",
  j: "punch", k: "kick", u: "grab", l: "block",
};

type Ref<T> = { current: T };
type FightSetup = { p1: Fighter; p2: Fighter; arena: Arena };

const safeBottom = { paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.9rem)" };
const safeTop = { paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.75rem)" };

function useCheckerTexture(a: string, b: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    for (let y = 0; y < 8; y += 1) for (let x = 0; x < 8; x += 1) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); }
    for (let i = 0; i < 1200; i += 1) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 3);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [a, b]);
}

const particleColor: Record<ParticleKind, string> = { none: "#ffffff", snow: "#eaf6ff", dust: "#e7b578", stars: "#d6e8ff", embers: "#ff8a35", motes: "#ffe5a3", petals: "#ffc0d0", rain: "#a8c9e8", sparks: "#ffba68" };

function ArenaParticles({ kind }: { kind: ParticleKind }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: 42 }, (_, i) => ({ a: ((i * 0.618033) % 1), b: ((i * 0.414213) % 1), c: ((i * 0.73205) % 1) })), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    seeds.forEach((s, i) => {
      let x = (s.a - 0.5) * 24;
      let y = 0.4 + s.b * 7;
      let z = -2 - s.c * 12;
      if (kind === "snow" || kind === "petals" || kind === "rain") { y = 0.3 + ((s.b * 8 - t * (kind === "rain" ? 5 : 0.65) + 80) % 8); x += Math.sin(t + s.a * 8) * 0.7; }
      if (kind === "dust") { x = ((s.a * 28 + t * 2.4) % 28) - 14; y = 0.2 + s.b * 2; }
      if (kind === "embers" || kind === "sparks" || kind === "motes") y = 0.2 + ((s.b * 5 + t * (0.25 + s.a * 0.6)) % 5);
      if (kind === "stars") { z = -10; y = 2 + s.b * 7; x = ((s.a * 26 + t * 1.4) % 26) - 13; }
      dummy.position.set(x, y, z);
      const size = kind === "rain" ? 0.025 : kind === "petals" ? 0.09 : 0.045 + s.c * 0.045;
      dummy.scale.set(kind === "rain" ? 0.35 : 1, kind === "rain" ? 4 : kind === "petals" ? 0.45 : 1, 1).multiplyScalar(size);
      dummy.rotation.z = t * (0.2 + s.a) + s.c * 5;
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  if (kind === "none") return null;
  return <instancedMesh ref={mesh} args={[undefined, undefined, seeds.length]} frustumCulled={false}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={particleColor[kind]} transparent opacity={kind === "rain" ? 0.45 : 0.75} depthWrite={false} side={THREE.DoubleSide} /></instancedMesh>;
}

function Crowd({ color }: { color: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    if (!mesh.current) return;
    for (let i = 0; i < 48; i += 1) {
      dummy.position.set((i % 16 - 7.5) * 0.75, 2.3 + Math.floor(i / 16) * 0.6, -7.5 - Math.floor(i / 16) * 0.45);
      dummy.scale.setScalar(0.75 + (i % 3) * 0.12);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);
  return <instancedMesh ref={mesh} args={[undefined, undefined, 48]}><sphereGeometry args={[0.11, 6, 6]} /><meshStandardMaterial color={color} roughness={1} /></instancedMesh>;
}

function ArenaDecor({ arena }: { arena: Arena }) {
  const s = arena.scenery;
  if (s === "desert") return <group><mesh position={[-6, 8, -20]}><sphereGeometry args={[1.25, 20, 16]} /><meshBasicMaterial color="#fff0b0" /></mesh><mesh position={[-3.8, 7.2, -20]}><sphereGeometry args={[0.8, 20, 16]} /><meshBasicMaterial color="#ffd49a" /></mesh>{[-8, 7].map((x) => <group key={x} position={[x, 0, -4]}><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.18, 0.28, 2.8, 10]} /><meshStandardMaterial color="#8c8171" metalness={0.5} /></mesh><mesh position={[0, 2.9, 0]}><boxGeometry args={[0.9, 0.15, 0.25]} /><meshStandardMaterial color="#a89a84" /></mesh></group>)}</group>;
  if (s === "city" || s === "ruins") return <group>{Array.from({ length: 14 }, (_, i) => { const h = 3 + (i * 1.73) % 6; return <mesh key={i} position={[(i - 6.5) * 1.8, h / 2 - (s === "ruins" && i % 3 === 0 ? 1 : 0), -8 - (i % 3)]} rotation-z={s === "ruins" && i % 3 === 0 ? 0.18 : 0}><boxGeometry args={[1.45, h, 1.8]} /><meshStandardMaterial color={i % 2 ? arena.pillar : arena.groundAlt} roughness={0.9} /></mesh>; })}{arena.id === "avengers" && <mesh position={[0, 0.025, 0]} rotation-x={-Math.PI / 2}><torusGeometry args={[2.1, 0.09, 8, 48]} /><meshBasicMaterial color="#e9d88b" /></mesh>}</group>;
  if (s === "tech") return <group><mesh position={[0, 3.5, -10]}><boxGeometry args={[28, 7, 0.5]} /><meshStandardMaterial color={arena.pillar} roughness={0.55} metalness={0.35} /></mesh><mesh position={[0, 4.2, -9.7]}><planeGeometry args={[12, 3.8]} /><meshStandardMaterial color={arena.sky} emissive={arena.sky} emissiveIntensity={0.7} /></mesh>{[-7, -4, 4, 7].map((x) => <group key={x} position={[x, 0, -4.5]}><mesh position={[0, 0.65, 0]} rotation-x={-0.15}><boxGeometry args={[2.1, 1.3, 0.8]} /><meshStandardMaterial color={arena.groundAlt} metalness={0.5} /></mesh><mesh position={[0, 1.34, 0.1]} rotation-x={-0.15}><planeGeometry args={[1.6, 0.6]} /><meshBasicMaterial color={arena.light} /></mesh></group>)}</group>;
  if (s === "volcano") return <group><mesh position={[0, -0.15, -5]} rotation-x={-Math.PI / 2}><planeGeometry args={[36, 8]} /><meshStandardMaterial color="#e04b16" emissive="#ff4c12" emissiveIntensity={1.8} roughness={0.5} /></mesh>{[-10, -7, 7, 10].map((x, i) => <mesh key={x} position={[x, 1.2 + (i % 2), -4 - (i % 2) * 2]} rotation-z={x * 0.02}><coneGeometry args={[1.1, 4 + (i % 2) * 2, 7]} /><meshStandardMaterial color={arena.pillar} roughness={1} /></mesh>)}</group>;
  if (s === "garden") return <group>{[-8, -5, 5, 8].map((x, i) => <group key={x} position={[x, 0, -4 - (i % 2) * 2]}><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.16, 0.25, 2.8, 10]} /><meshStandardMaterial color="#5f4230" /></mesh><mesh position={[0, 3, 0]} scale={[1.4, 0.85, 1.1]}><sphereGeometry args={[1.05, 12, 10]} /><meshStandardMaterial color={arena.id === "phantomhive" ? "#6d2437" : "#e9a7b8"} roughness={0.95} /></mesh></group>)}</group>;
  if (s === "stadium" || s === "colosseum") return <group>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.1 + i * 0.65, -8 - i * 0.55]}><boxGeometry args={[26, 0.6, 1.3]} /><meshStandardMaterial color={i % 2 ? arena.groundAlt : arena.pillar} roughness={0.9} /></mesh>)}<Crowd color={arena.light} />{[-10, 10].map((x) => <mesh key={x} position={[x, 3, -6]}><cylinderGeometry args={[0.5, 0.65, 6, 16]} /><meshStandardMaterial color={arena.pillar} /></mesh>)}</group>;
  if (s === "ice") return <group><mesh position={[0, 4, -10]}><boxGeometry args={[30, 8, 2]} /><meshStandardMaterial color={arena.pillar} roughness={0.85} /></mesh>{[-10, -7, 7, 10].map((x) => <mesh key={x} position={[x, 2, -4]}><coneGeometry args={[0.7, 4, 6]} /><meshStandardMaterial color="#c8e5f2" roughness={0.25} metalness={0.1} /></mesh>)}</group>;
  return <group>{[-9, -5, 5, 9].map((x, i) => <group key={x} position={[x, 0, -4 - (i % 2) * 2]}><mesh position={[0, 2.5, 0]} castShadow><cylinderGeometry args={[0.48, 0.58, 5, 12]} /><meshStandardMaterial color={arena.pillar} roughness={0.8} /></mesh><mesh position={[0, 5.15, 0]}><boxGeometry args={[1.3, 0.35, 1.3]} /><meshStandardMaterial color={arena.groundAlt} /></mesh></group>)}<mesh position={[0, 4, -12]}><boxGeometry args={[40, 8, 1]} /><meshStandardMaterial color={arena.pillar} roughness={0.9} /></mesh>{["hall", "infinity", "bprd"].includes(arena.id) && [-5, 0, 5].map((x) => <group key={x} position={[x, 3.5 + Math.abs(x) * 0.08, -3]}><mesh><cylinderGeometry args={[0.035, 0.035, 0.45, 8]} /><meshStandardMaterial color="#eee0b8" /></mesh><mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.07, 8, 8]} /><meshBasicMaterial color="#ffd27a" /></mesh></group>)}</group>;
}

function ArenaScene({ arena }: { arena: Arena }) {
  const tex = useCheckerTexture(arena.ground, arena.groundAlt);
  return <>
    <color attach="background" args={[arena.sky]} />
    <fog attach="fog" args={[arena.fog, 15, 42]} />
    <hemisphereLight args={[arena.light, arena.groundAlt, 1]} />
    <directionalLight position={[4, 10, 6]} intensity={2.2} color={arena.light} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <Environment resolution={64}><Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} color={arena.light} /><Lightformer intensity={1} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} color={arena.sky} /></Environment>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 16]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
    <ArenaDecor arena={arena} />
    <ArenaParticles kind={arena.particle} />
  </>;
}

function Shots({ match, colors }: { match: Ref<Match>; colors: [string, string] }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    refs.current.forEach((g, i) => {
      if (!g) return;
      const p = match.current.shots[i];
      g.visible = Boolean(p);
      if (!p) return;
      g.position.set(p.x, p.y, 0);
      const bolt = g.children[0];
      const wave = g.children[1];
      if (bolt) bolt.visible = p.kind === "bolt";
      if (wave) { wave.visible = p.kind === "wave"; wave.scale.setScalar(0.5 + p.life * 3); wave.rotation.z = p.life * 4; }
      g.children.forEach((child) => {
        const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial | undefined;
        if (material?.color) material.color.set(colors[p.owner]);
      });
    });
  });
  return <>{[0, 1, 2, 3, 4, 5].map((i) => <group key={i} ref={(r) => { refs.current[i] = r; }} visible={false}><mesh><sphereGeometry args={[0.25, 14, 14]} /><meshStandardMaterial emissiveIntensity={3} /></mesh><mesh><torusGeometry args={[0.6, 0.055, 8, 32]} /><meshBasicMaterial transparent opacity={0.75} depthWrite={false} /></mesh></group>)}</>;
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: THREE.Color };
function HitSparks({ match }: { match: Ref<Match> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const sparks = useRef<Spark[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    for (const event of match.current.events) {
      if (!["hit", "block", "wall", "parry"].includes(event.type)) continue;
      const amount = event.type === "wall" ? 16 : event.type === "hit" ? 10 : 6;
      for (let i = 0; i < amount; i += 1) {
        if (sparks.current.length >= 64) sparks.current.shift();
        const angle = (i / amount) * Math.PI * 2;
        const color = event.type === "block" ? "#8fd9ff" : event.type === "wall" ? "#ff9b50" : event.type === "parry" ? "#c9f0ff" : "#ffe27a";
        sparks.current.push({ x: event.x, y: event.y, vx: Math.cos(angle) * (2 + (i % 3)), vy: Math.sin(angle) * (2 + (i % 4)), life: 0.35, color: new THREE.Color(color) });
      }
    }
    sparks.current.forEach((s) => { s.life -= delta; s.x += s.vx * delta; s.y += s.vy * delta; s.vy -= 8 * delta; });
    sparks.current = sparks.current.filter((s) => s.life > 0);
    for (let i = 0; i < 64; i += 1) {
      const s = sparks.current[i];
      if (s) { dummy.position.set(s.x, s.y, 0.7); dummy.scale.setScalar(Math.max(0.001, s.life * 0.32)); mesh.current.setColorAt(i, s.color); }
      else { dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); }
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, 64]} frustumCulled={false}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffffff" /></instancedMesh>;
}

function Stepper({ match, input, paused, onTick }: { match: Ref<Match>; input: Ref<Input>; paused: Ref<boolean>; onTick: () => void }) {
  const acc = useRef(0);
  const camX = useRef(0);
  const shake = useRef(0);
  useFrame(({ camera }, delta) => {
    const m = match.current;
    if (!paused.current) {
      const dt = Math.min(delta, 0.05);
      step(m, [input.current, cpu(m, 1, Math.random)], dt);
      for (const event of m.events) {
        fightAudio.play(event);
        if (event.type === "hit") shake.current = Math.max(shake.current, 0.12);
        if (event.type === "wall" || event.type === "ko") shake.current = Math.max(shake.current, 0.28);
      }
      shake.current *= Math.exp(-12 * dt);
      const mid = (m.f[0].x + m.f[1].x) / 2;
      const spread = Math.abs(m.f[0].x - m.f[1].x);
      camX.current += (mid - camX.current) * Math.min(1, dt * 4);
      camera.position.x = camX.current + (Math.random() - 0.5) * shake.current;
      camera.position.y = 2.6 + (Math.random() - 0.5) * shake.current;
      camera.position.z += (8 + spread * 0.4 - camera.position.z) * Math.min(1, dt * 3);
      camera.lookAt(camX.current, 1.4, 0);
      acc.current += dt;
      if (acc.current > 0.1) { acc.current = 0; onTick(); }
    }
  });
  return null;
}

function WinPips({ wins, flip }: { wins: number; flip?: boolean }) {
  return <div className={`mt-1 flex gap-1 ${flip ? "justify-end" : ""}`} aria-label={`${wins} round wins`}>{[0, 1].map((i) => <span key={i} className={`h-2 w-4 border ${i < wins ? "border-game-gold bg-game-gold" : "border-game-line bg-game-panel"}`} />)}</div>;
}

function Bar({ hp, meter, name, wins, flip }: { hp: number; meter: number; name: string; wins: number; flip?: boolean }) {
  return <div className={`min-w-0 flex-1 ${flip ? "text-right" : ""}`}>
    <div className="truncate font-display text-[10px] uppercase tracking-wider text-game-text sm:text-xs">{name}</div>
    <div className={`flex h-4 border-2 border-game-text/70 bg-game-bg/80 ${flip ? "justify-end" : ""}`}><div className="h-full bg-game-gold transition-all" style={{ width: `${(hp / MAX_HP) * 100}%` }} /></div>
    <div className={`mt-1 flex h-1.5 w-2/3 bg-game-bg/70 ${flip ? "ml-auto justify-end" : ""}`}><div className="h-full bg-game-meter" style={{ width: `${meter}%` }} /></div>
    <WinPips wins={wins} flip={flip ?? false} />
  </div>;
}

function MoveList({ fighter }: { fighter: Fighter }) {
  const kit = kitFor(fighter);
  const rows = (Object.keys(kit) as KitKey[]).flatMap((key) => {
    const move = kit[key];
    if (!move) return [];
    const [motion, button] = key.split("_") as [Motion, "punch" | "kick"];
    return [{ command: `${MOTION_LABEL[motion]} + ${BUTTON_LABEL[button]}`, name: move.name, cost: move.cost ?? 0 }];
  });
  return <div className="mt-3 space-y-1 text-left text-xs">
    {rows.map((row) => <div key={row.command} className="flex items-baseline justify-between gap-3 border-b border-game-line/60 pb-1">
      <span className="font-display tracking-wider text-game-gold">{row.command}</span>
      <span className="text-game-text">{row.name}{row.cost ? <span className="text-game-muted"> · {row.cost} meter</span> : null}</span>
    </div>)}
    <div className="flex items-baseline justify-between gap-3 border-b border-game-line/60 pb-1">
      <span className="font-display tracking-wider text-game-gold">TH</span>
      <span className="text-game-text">{fighter.specialStyle === "push" ? fighter.special : "Throw"} · breaks guard</span>
    </div>
    <div className="flex items-baseline justify-between gap-3">
      <span className="font-display tracking-wider text-game-gold">↓</span>
      <span className="text-game-text">Crouch · slips under high strikes</span>
    </div>
  </div>;
}

declare global {
  interface Window {
    __game?: { readonly state: Match; sim: (seconds: number) => void; winRound: (winner?: 0 | 1) => void };
  }
}

function Fight({ p1, p2, arena, onExit }: { p1: Fighter; p2: Fighter; arena: Arena; onExit: () => void }) {
  const match = useRef(newMatch(p1, p2));
  const input = useRef<Input>(emptyInput());
  const pausedRef = useRef(false);
  const [, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [panel, setPanel] = useState<"menu" | "moves" | "settings">("menu");
  const [touch, setTouch] = useState(false);

  const setPausedBoth = (value: boolean) => { pausedRef.current = value; setPaused(value); setPanel("menu"); };

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    const set = (e: KeyboardEvent, v: boolean) => {
      if (e.key === "Escape") { if (v) setPausedBoth(!pausedRef.current); return; }
      const k = KEYS[e.key.toLowerCase()];
      if (k) { fightAudio.unlock(); input.current[k] = v; e.preventDefault(); }
    };
    const d = (e: KeyboardEvent) => set(e, true);
    const u = (e: KeyboardEvent) => set(e, false);
    const unlock = () => fightAudio.unlock();
    window.addEventListener("keydown", d);
    window.addEventListener("keyup", u);
    window.addEventListener("pointerdown", unlock);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); window.removeEventListener("pointerdown", unlock); };
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__game = {
      get state() { return match.current; },
      sim(seconds) { for (let t = 0; t < seconds; t += 1 / 60) step(match.current, [emptyInput(), emptyInput()], 1 / 60); setTick((tick) => tick + 1); },
      winRound(winner = 0) { match.current.f[winner === 0 ? 1 : 0].hp = 0; },
    };
    return () => { delete window.__game; };
  }, []);

  const m = match.current;
  const hold = (k: keyof Input) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); fightAudio.unlock(); input.current[k] = true; },
    onPointerUp: () => { input.current[k] = false; },
    onPointerLeave: () => { input.current[k] = false; },
    onPointerCancel: () => { input.current[k] = false; },
  });
  const pad = (label: string, key: keyof Input, glyph: string, extra = "") => (
    <button aria-label={label} {...hold(key)} className={`h-16 w-16 touch-none select-none rounded-full border border-game-line bg-game-panel/70 font-display text-lg text-game-text backdrop-blur-sm active:bg-game-gold active:text-game-gold-ink ${extra}`}>{glyph}</button>
  );
  const winner = m.matchWinner === null ? null : m.matchWinner === 0 ? p1 : p2;

  return <div className="fixed inset-0 bg-game-bg" data-scene-ready={ready ? "" : undefined}>
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.6, 9], fov: 45 }} onCreated={() => setReady(true)}>
      <ArenaScene arena={arena} />
      <FighterModel f={p1} stateRef={() => match.current.f[0]} />
      <FighterModel f={p2} stateRef={() => match.current.f[1]} />
      <Shots match={match} colors={[p1.specialColor, p2.specialColor]} />
      <HitSparks match={match} />
      <Stepper match={match} input={input} paused={pausedRef} onTick={() => setTick((t) => t + 1)} />
    </Canvas>

    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-2 px-3" style={safeTop}>
      <Bar hp={m.f[0].hp} meter={m.f[0].meter} name={p1.name} wins={m.wins[0]} />
      <div className="w-12 shrink-0 text-center font-display text-2xl text-game-text sm:text-3xl">{Math.ceil(m.time)}</div>
      <Bar hp={m.f[1].hp} meter={m.f[1].meter} name={p2.name} wins={m.wins[1]} flip />
    </div>
    <div className="pointer-events-none absolute left-1/2 top-[4.7rem] -translate-x-1/2 text-center text-[10px] uppercase tracking-widest text-game-muted sm:top-24 sm:text-xs">Round {m.roundNumber} · First to {WINS_NEEDED}<br />{arena.name}</div>

    <div className="absolute right-3 top-16 z-10 flex flex-col items-end gap-2" style={safeTop}>
      <button aria-label="Pause" className="rounded bg-game-panel/80 px-3 py-2 font-display text-sm text-game-text" onClick={() => { fightAudio.ui(); setPausedBoth(!paused); }}>⏸</button>
      <button aria-label={muted ? "Unmute sound" : "Mute sound"} className="rounded bg-game-panel/80 px-3 py-1 text-xs text-game-text" onClick={() => { const next = !muted; setMuted(next); fightAudio.setMuted(next); if (!next) fightAudio.unlock(); }}>{muted ? "Sound off" : "Sound on"}</button>
    </div>

    {m.round === "roundOver" && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-game-bg/35"><div className="font-display text-4xl text-game-gold sm:text-6xl">{m.winner === null ? "DRAW" : m.winner === 0 ? "ROUND WON" : "K.O."}</div><div className="mt-2 text-sm text-game-text">{m.winner === null ? "No point awarded" : `${(m.winner === 0 ? p1 : p2).name} takes round ${m.roundNumber}`}</div></div>}
    {m.round === "matchOver" && winner && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-game-bg/75 p-6 text-center"><div className="font-display text-5xl text-game-gold sm:text-7xl">{m.matchWinner === 0 ? "YOU WIN" : "K.O."}</div><div className="text-xl font-bold text-game-text">{winner.name} wins the match</div><blockquote className="max-w-md text-lg italic text-game-muted">“{winner.quote}”</blockquote><div className="mt-3 flex gap-3"><button className="rounded bg-game-gold px-5 py-2 font-bold text-game-gold-ink" onClick={() => { fightAudio.ui(); match.current = newMatch(p1, p2); setTick((t) => t + 1); }}>Rematch</button><button className="rounded border border-game-line bg-game-panel px-5 py-2 font-bold text-game-text" onClick={onExit}>Change fighters</button></div></div>}

    {paused && <div className="absolute inset-0 z-30 flex items-center justify-center bg-game-bg/85 p-5 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl border border-game-line bg-game-panel p-5">
        <div className="font-display text-2xl text-game-gold">PAUSED</div>
        <div className="mt-1 text-xs text-game-muted">{p1.name} vs {p2.name} · {arena.name}</div>
        {panel === "menu" && <div className="mt-4 grid gap-2">
          <button className="rounded-lg bg-game-gold px-4 py-3 font-bold text-game-gold-ink" onClick={() => { fightAudio.ui(); setPausedBoth(false); }}>Resume</button>
          <button className="rounded-lg border border-game-line px-4 py-3 font-bold text-game-text" onClick={() => { fightAudio.ui(); setPanel("moves"); }}>Move List</button>
          <button className="rounded-lg border border-game-line px-4 py-3 font-bold text-game-text" onClick={() => { fightAudio.ui(); setPanel("settings"); }}>Settings</button>
          <button className="rounded-lg border border-game-line px-4 py-3 font-bold text-game-text" onClick={() => { fightAudio.ui(); onExit(); }}>Quit Match</button>
        </div>}
        {panel === "moves" && <div><MoveList fighter={p1} /><button className="mt-4 w-full rounded-lg border border-game-line px-4 py-2 font-bold text-game-text" onClick={() => setPanel("menu")}>Back</button></div>}
        {panel === "settings" && <div className="mt-4 grid gap-2">
          <button className="rounded-lg border border-game-line px-4 py-3 font-bold text-game-text" onClick={() => { const next = !muted; setMuted(next); fightAudio.setMuted(next); if (!next) fightAudio.unlock(); }}>{muted ? "Sound: off" : "Sound: on"}</button>
          <button className="rounded-lg border border-game-line px-4 py-2 font-bold text-game-text" onClick={() => setPanel("menu")}>Back</button>
        </div>}
      </div>
    </div>}

    {touch && !paused && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-4" style={safeBottom}>
      <div className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1">
        <span />{pad("Jump", "up", "▲")}<span />
        {pad("Move back", "left", "◀")}<span />{pad("Move forward", "right", "▶")}
        <span />{pad("Crouch", "down", "▼")}<span />
      </div>
      <div className="pointer-events-auto grid grid-cols-2 gap-2">
        {pad("Punch", "punch", "P")}
        {pad("Kick", "kick", "K")}
        {pad("Throw", "grab", "TH")}
        {pad("Block", "block", "BLK")}
      </div>
    </div>}

    {!touch && <div className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-full border border-game-line bg-game-bg/85 px-4 py-1.5 text-xs text-game-muted backdrop-blur-sm sm:block">A/D move · W jump · S crouch · J punch · K kick · U throw · L block · Esc pause</div>}
  </div>;
}

const PREVIEW = blankFighter();

function PreviewCamera({ fighter }: { fighter: Fighter }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(0, 1.28 * fighter.scale, Math.max(3.1, (fighter.id === "jedi" ? 4.6 : 3.8) * fighter.scale));
    camera.lookAt(0, (fighter.id === "jedi" ? 1.25 : 1.04) * fighter.scale, 0);
    camera.updateProjectionMatrix();
  }, [camera, fighter]);
  return null;
}

function FighterCard({ fighter, selected, onSelect }: { fighter: Fighter; selected: boolean; onSelect: () => void }) {
  return <button aria-pressed={selected} onClick={onSelect} className={`min-w-0 rounded-md border-2 p-2 text-left transition ${selected ? "border-game-gold bg-game-panel" : "border-game-line bg-game-panel/45 hover:border-game-muted"}`}>
    <div className="mb-2 flex items-center gap-1"><span className="h-5 w-5 rounded-sm" style={{ background: fighter.body }} /><span className="h-5 w-5 rounded-sm" style={{ background: fighter.accent }} /><span className="h-4 w-4 rounded-full" style={{ background: fighter.specialColor }} /><span className="ml-auto text-[8px] uppercase tracking-wider text-game-muted">{fighter.role}</span></div>
    <div className="truncate text-xs font-bold leading-tight text-game-text">{fighter.name}</div>
    <div className="truncate text-[9px] text-game-muted">{fighter.inspiredBy}</div>
  </button>;
}

function randomFighter(exclude?: string) {
  const pool = FIGHTERS.filter((f) => f.id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export default function Game() {
  const [p1Id, setP1Id] = useState<string | null>("jedi");
  const [p2Id, setP2Id] = useState<string | null>(null);
  const [arenaId, setArenaId] = useState<string | null>(null);
  const [side, setSide] = useState<"p1" | "p2">("p1");
  const [fight, setFight] = useState<FightSetup | null>(null);
  const [previewReady, setPreviewReady] = useState(false);
  if (fight) return <Fight p1={fight.p1} p2={fight.p2} arena={fight.arena} onExit={() => setFight(null)} />;

  const activeId = side === "p1" ? p1Id : p2Id;
  const preview = FIGHTERS.find((f) => f.id === activeId) ?? FIGHTERS.find((f) => f.id === "jedi")!;
  const p1 = FIGHTERS.find((f) => f.id === p1Id);
  const p2 = FIGHTERS.find((f) => f.id === p2Id);
  const start = () => {
    fightAudio.unlock();
    fightAudio.ui();
    const first = p1 ?? randomFighter(p2?.id);
    const second = p2 && p2.id !== first.id ? p2 : randomFighter(first.id);
    const arena = ARENAS.find((a) => a.id === arenaId) ?? ARENAS[Math.floor(Math.random() * ARENAS.length)]!;
    setFight({ p1: first, p2: second, arena });
  };
  const selectFighter = (id: string | null) => {
    fightAudio.unlock();
    fightAudio.ui();
    if (side === "p1") setP1Id(id); else setP2Id(id);
  };
  return <div className="min-h-screen bg-game-bg p-4 pb-28 text-game-text sm:p-6 sm:pb-24" data-scene-ready={previewReady ? "" : undefined}>
    <div className="mx-auto max-w-7xl">
      <header className="text-center"><h1 className="font-display text-4xl tracking-tight text-game-text sm:text-6xl"><span className="text-game-gold">MULTIVERSE</span> CLASH</h1><p className="mt-1 text-xs text-game-muted sm:text-sm">44 fighters. 22 worlds. First to two rounds.</p></header>
      <section className="mt-5 overflow-hidden rounded-xl border border-game-line bg-game-panel/55">
        <div className="grid grid-cols-2 border-b border-game-line">{(["p1", "p2"] as const).map((slot) => <button key={slot} onClick={() => setSide(slot)} className={`px-3 py-3 text-left ${side === slot ? "bg-game-gold text-game-gold-ink" : "bg-game-panel text-game-text"}`}><span className="block text-[9px] font-bold uppercase tracking-widest">{slot === "p1" ? "Choose you" : "Choose CPU"}</span><span className="block truncate text-sm font-bold">{(slot === "p1" ? p1 : p2)?.name ?? "? Random"}</span></button>)}</div>
        <div className="grid items-center md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="h-64 sm:h-72"><Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.3, 4], fov: 40 }} onCreated={() => setPreviewReady(true)}><PreviewCamera fighter={preview} /><hemisphereLight args={["#fff4df", "#30251f", 1.4]} /><directionalLight position={[2, 4, 3]} intensity={2.4} /><group rotation-y={-Math.PI / 2 - 0.35}><FighterModel f={preview} stateRef={() => PREVIEW} /></group></Canvas></div>
          <div className="border-t border-game-line p-4 text-center md:border-l md:border-t-0"><div className="text-[10px] uppercase tracking-[0.2em] text-game-gold">{activeId ? preview.role : "Random selection"}</div><div className="mt-1 font-display text-xl sm:text-2xl">{activeId ? preview.name : "ANY FIGHTER"}</div><div className="mt-1 text-xs text-game-muted">{activeId ? `${preview.title} · ${preview.inspiredBy}` : `A surprise ${side === "p1" ? "fighter for you" : "CPU opponent"}`}</div>{activeId && <div className="mt-3 inline-flex rounded-full border border-game-line px-3 py-1 text-[10px] uppercase tracking-wider text-game-muted">Special: {preview.special}</div>}<button onClick={() => selectFighter(null)} className={`mt-4 w-full rounded-lg border-2 border-dashed px-4 py-3 text-sm font-bold ${activeId === null ? "border-game-gold text-game-gold" : "border-game-line text-game-text"}`}>? Random {side === "p1" ? "my fighter" : "opponent"}</button></div>
        </div>
      </section>
      <section className="mt-6"><div className="mb-2 flex items-end justify-between"><h2 className="font-display text-sm uppercase tracking-widest text-game-text">{side === "p1" ? "Your fighter" : "CPU opponent"}</h2><span className="text-[10px] text-game-muted">Select a portrait or random</span></div><div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">{FIGHTERS.map((fighter) => <FighterCard key={fighter.id} fighter={fighter} selected={activeId === fighter.id} onSelect={() => selectFighter(fighter.id)} />)}</div></section>
      <section className="mt-7"><h2 className="mb-2 font-display text-sm uppercase tracking-widest text-game-text">Arena</h2><div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6"><button aria-pressed={arenaId === null} onClick={() => { fightAudio.unlock(); fightAudio.ui(); setArenaId(null); }} className={`rounded-lg border-2 bg-game-panel p-4 text-left ${arenaId === null ? "border-game-gold" : "border-game-line"}`}><div className="font-display text-lg text-game-text">? RANDOM</div><div className="text-[10px] uppercase text-game-muted">Any world</div></button>{ARENAS.map((arena) => <button key={arena.id} aria-pressed={arenaId === arena.id} onClick={() => { fightAudio.unlock(); fightAudio.ui(); setArenaId(arena.id); }} className={`min-h-20 rounded-lg border-2 p-3 text-left ${arenaId === arena.id ? "border-game-gold" : "border-game-line"}`} style={{ background: `linear-gradient(160deg, ${arena.sky}, ${arena.ground})` }}><div className="text-xs font-bold text-game-text [text-shadow:0_1px_3px_black]">{arena.name}</div><div className="mt-1 text-[9px] uppercase text-game-text/80 [text-shadow:0_1px_3px_black]">{arena.inspiredBy}</div></button>)}</div></section>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-game-line bg-game-bg/95 p-3 backdrop-blur" style={safeBottom}><div className="mx-auto flex max-w-3xl items-center gap-3"><div className="min-w-0 flex-1 text-[10px] text-game-muted"><span className="block truncate">{p1?.name ?? "Random"} vs {p2?.name ?? "Random"}</span><span className="block truncate">{ARENAS.find((a) => a.id === arenaId)?.name ?? "Random arena"}</span></div><button onClick={start} className="rounded-lg bg-game-gold px-10 py-3 font-display text-xl text-game-gold-ink shadow-lg transition hover:brightness-110">FIGHT!</button></div></div>
  </div>;
}
