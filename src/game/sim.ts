// Pure fight rules: no React, no three.js.
export const STAGE_HALF = 7, GRAVITY = 30, JUMP_V = 12, WALK = 4.2, MAX_HP = 100;
export type Action = "idle" | "walk" | "jump" | "punch" | "kick" | "special" | "block" | "hit" | "ko";
export type Input = { left: boolean; right: boolean; up: boolean; punch: boolean; kick: boolean; special: boolean; block: boolean };
export const emptyInput = (): Input => ({ left: false, right: false, up: false, punch: false, kick: false, special: false, block: false });
const MOVES = {
  punch: { dur: 0.3, active: [0.08, 0.16], range: 1.3, dmg: 6, push: 2 },
  kick: { dur: 0.45, active: [0.15, 0.26], range: 1.6, dmg: 10, push: 4 },
} as const;
export type FighterState = { x: number; y: number; vy: number; face: 1 | -1; hp: number; meter: number; action: Action; t: number; hitDone: boolean; speed: number; power: number };
export type Projectile = { x: number; y: number; dir: 1 | -1; owner: 0 | 1; alive: boolean };
export type Match = { f: [FighterState, FighterState]; shots: Projectile[]; time: number; winner: 0 | 1 | null; round: "fight" | "over" };
const mk = (x: number, face: 1 | -1, speed: number, power: number): FighterState => ({ x, y: 0, vy: 0, face, hp: MAX_HP, meter: 0, action: "idle", t: 0, hitDone: false, speed, power });
export function newMatch(a: { speed: number; power: number }, b: { speed: number; power: number }): Match {
  return { f: [mk(-3, 1, a.speed, a.power), mk(3, -1, b.speed, b.power)], shots: [], time: 99, winner: null, round: "fight" };
}
const busy = (s: FighterState) => ["punch", "kick", "special", "hit", "ko"].includes(s.action);
function damage(m: Match, target: 0 | 1, dmg: number, push: number, dir: number) {
  const d = m.f[target];
  if (d.action === "ko") return;
  const blocking = d.action === "block";
  d.hp = Math.max(0, d.hp - (blocking ? dmg * 0.2 : dmg));
  d.x += dir * (blocking ? push * 0.15 : push * 0.25);
  d.meter = Math.min(100, d.meter + dmg);
  if (!blocking) { d.action = d.hp <= 0 ? "ko" : "hit"; d.t = 0; }
}
export function step(m: Match, inputs: [Input, Input], dt: number) {
  if (m.round === "over") { m.f.forEach((s) => (s.t += dt)); return; }
  m.time = Math.max(0, m.time - dt);
  for (const i of [0, 1] as const) {
    const s = m.f[i], o = m.f[i === 0 ? 1 : 0], inp = inputs[i];
    s.t += dt;
    if (!busy(s) && s.y === 0) s.face = o.x > s.x ? 1 : -1;
    if (s.action === "hit" && s.t > 0.35) s.action = "idle";
    for (const k of ["punch", "kick"] as const) {
      if (s.action !== k) continue;
      const mv = MOVES[k];
      if (!s.hitDone && s.t >= mv.active[0] && s.t <= mv.active[1] && Math.abs(o.x - s.x) < mv.range && (o.x - s.x) * s.face > 0 && Math.abs(o.y - s.y) < 1.2) {
        s.hitDone = true; s.meter = Math.min(100, s.meter + 8);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face);
      }
      if (s.t > mv.dur) s.action = "idle";
    }
    if (s.action === "special" && s.t > 0.5) s.action = "idle";
    if (!busy(s)) {
      if (inp.special && s.meter >= 50) { s.meter -= 50; s.action = "special"; s.t = 0; m.shots.push({ x: s.x + s.face * 0.8, y: 1.3, dir: s.face, owner: i, alive: true }); }
      else if (inp.punch) { s.action = "punch"; s.t = 0; s.hitDone = false; }
      else if (inp.kick) { s.action = "kick"; s.t = 0; s.hitDone = false; }
      else if (inp.block && s.y === 0) s.action = "block";
      else {
        const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
        s.x += dir * WALK * s.speed * (dir === -s.face ? 0.75 : 1) * dt;
        if (inp.up && s.y === 0) s.vy = JUMP_V;
        s.action = s.y > 0 ? "jump" : dir ? "walk" : "idle";
      }
    }
    if (s.y > 0 || s.vy > 0) { s.vy -= GRAVITY * dt; s.y = Math.max(0, s.y + s.vy * dt); if (s.y === 0) s.vy = 0; }
    s.x = Math.max(-STAGE_HALF, Math.min(STAGE_HALF, s.x));
  }
  const [a, b] = m.f;
  const gap = b.x - a.x;
  if (Math.abs(gap) < 0.8 && Math.abs(a.y - b.y) < 1.5) { const p = (0.8 - Math.abs(gap)) / 2 * Math.sign(gap || 1); a.x -= p; b.x += p; }
  for (const p of m.shots) {
    if (!p.alive) continue;
    p.x += p.dir * 11 * dt;
    const t = m.f[p.owner === 0 ? 1 : 0];
    if (Math.abs(t.x - p.x) < 0.6 && t.y < 2) { p.alive = false; damage(m, p.owner === 0 ? 1 : 0, 16 * m.f[p.owner].power, 5, p.dir); }
    if (Math.abs(p.x) > STAGE_HALF + 3) p.alive = false;
  }
  m.shots = m.shots.filter((p) => p.alive);
  if (a.hp <= 0 || b.hp <= 0 || m.time <= 0) {
    m.round = "over"; m.winner = a.hp >= b.hp ? 0 : 1;
    const loser = m.f[m.winner === 0 ? 1 : 0]; loser.action = "ko"; loser.t = 0;
  }
}
// Simple CPU: approach, attack in range, sometimes block or fire.
export function cpu(m: Match, me: 0 | 1, rand: () => number): Input {
  const s = m.f[me], o = m.f[me === 0 ? 1 : 0], inp = emptyInput();
  const d = o.x - s.x, dist = Math.abs(d);
  if (o.action === "punch" || o.action === "kick") { if (rand() < 0.08) inp.block = true; }
  if (dist > 1.4) { if (d > 0) inp.right = true; else inp.left = true; if (s.meter >= 50 && rand() < 0.02) inp.special = true; if (rand() < 0.004) inp.up = true; }
  else if (rand() < 0.06) { if (rand() < 0.6) inp.punch = true; else inp.kick = true; }
  return inp;
}
