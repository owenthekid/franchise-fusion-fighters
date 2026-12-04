// Pure fight rules: no React and no three.js.
export const STAGE_HALF = 7;
export const GRAVITY = 30;
export const JUMP_V = 12;
export const WALK = 4.2;
export const MAX_HP = 100;
export const ROUND_TIME = 99;
export const WINS_NEEDED = 2;

export type Action = "idle" | "walk" | "jump" | "punch" | "kick" | "special" | "block" | "hit" | "ko";
export type Input = { left: boolean; right: boolean; up: boolean; punch: boolean; kick: boolean; special: boolean; block: boolean };
export type FightEvent = {
  type: "hit" | "block" | "swing" | "special" | "wall" | "ko" | "round";
  x: number;
  y: number;
  owner: 0 | 1;
  color?: string;
};
export type FighterSpec = { speed: number; power: number; weapon: string; specialStyle: "projectile" | "push" };
export type FighterState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  hp: number;
  meter: number;
  action: Action;
  t: number;
  hitDone: boolean;
  speed: number;
  power: number;
  weapon: string;
  specialStyle: "projectile" | "push";
  launched: boolean;
  bounceUsed: boolean;
};
export type Projectile = { x: number; y: number; dir: 1 | -1; owner: 0 | 1; alive: boolean; kind: "bolt" | "wave"; life: number };
export type Match = {
  f: [FighterState, FighterState];
  shots: Projectile[];
  time: number;
  winner: 0 | 1 | null;
  matchWinner: 0 | 1 | null;
  round: "fight" | "roundOver" | "matchOver";
  roundNumber: number;
  wins: [number, number];
  roundDelay: number;
  freeze: number;
  events: FightEvent[];
};

export const emptyInput = (): Input => ({ left: false, right: false, up: false, punch: false, kick: false, special: false, block: false });
const MOVES = {
  punch: { dur: 0.3, active: [0.08, 0.16], range: 1.3, dmg: 6, push: 2 },
  kick: { dur: 0.45, active: [0.15, 0.26], range: 1.6, dmg: 10, push: 4 },
} as const;
const WEAPON_REACH: Record<string, number> = { saber: 0.5, sword: 0.4, staff: 0.55, hammer: 0.5, crowbar: 0.3, tonfas: 0.2, knives: 0.15, rod: 0.65 };
const busy = (s: FighterState) => ["punch", "kick", "special", "hit", "ko"].includes(s.action);
const mk = (x: number, face: 1 | -1, spec: FighterSpec, meter = 0): FighterState => ({
  x, y: 0, vx: 0, vy: 0, face, hp: MAX_HP, meter, action: "idle", t: 0, hitDone: false,
  speed: spec.speed, power: spec.power, weapon: spec.weapon, specialStyle: spec.specialStyle, launched: false, bounceUsed: false,
});

export function newMatch(a: FighterSpec, b: FighterSpec): Match {
  return {
    f: [mk(-3, 1, a), mk(3, -1, b)], shots: [], time: ROUND_TIME, winner: null, matchWinner: null,
    round: "fight", roundNumber: 1, wins: [0, 0], roundDelay: 0, freeze: 0, events: [],
  };
}

function damage(m: Match, target: 0 | 1, dmg: number, push: number, dir: number, launch = false) {
  const d = m.f[target];
  if (d.action === "ko") return;
  const blocking = d.action === "block";
  const actual = blocking ? dmg * 0.2 : dmg;
  d.hp = Math.max(0, d.hp - actual);
  d.vx = dir * push * (blocking ? 0.15 : 0.65);
  d.meter = Math.min(100, d.meter + dmg);
  if (launch && !blocking && d.hp > 0) {
    d.launched = true;
    d.y = Math.max(0.01, d.y);
    d.vy = 7.5;
  }
  if (!blocking) {
    d.action = d.hp <= 0 ? "ko" : "hit";
    d.t = 0;
  }
  m.freeze = blocking ? 0.025 : launch ? 0.075 : 0.05;
  m.events.push({ type: blocking ? "block" : "hit", x: d.x, y: d.y + 1.2, owner: target });
  if (d.hp <= 0) m.events.push({ type: "ko", x: d.x, y: d.y + 1, owner: target });
}

function resetRound(m: Match) {
  const old = m.f;
  m.roundNumber += 1;
  m.time = ROUND_TIME;
  m.f = [mk(-3, 1, old[0], old[0].meter), mk(3, -1, old[1], old[1].meter)];
  m.shots = [];
  m.winner = null;
  m.round = "fight";
  m.freeze = 0;
}

function finishRound(m: Match) {
  const [a, b] = m.f;
  m.winner = a.hp === b.hp ? null : a.hp > b.hp ? 0 : 1;
  if (m.winner !== null) m.wins[m.winner] += 1;
  m.round = "roundOver";
  m.roundDelay = 2.2;
  const loser = m.winner === null ? null : m.f[m.winner === 0 ? 1 : 0];
  if (loser) { loser.action = "ko"; loser.t = 0; }
  m.events.push({ type: "round", x: 0, y: 1.4, owner: m.winner ?? 0 });
}

export function step(m: Match, inputs: [Input, Input], dt: number) {
  m.events = [];
  if (m.round === "matchOver") { m.f.forEach((s) => { s.t += dt; }); return; }
  if (m.freeze > 0) { m.freeze = Math.max(0, m.freeze - dt); return; }
  if (m.round === "roundOver") {
    m.f.forEach((s) => { s.t += dt; });
    m.roundDelay -= dt;
    if (m.roundDelay <= 0) {
      if (m.wins[0] >= WINS_NEEDED || m.wins[1] >= WINS_NEEDED) {
        m.matchWinner = m.wins[0] >= WINS_NEEDED ? 0 : 1;
        m.round = "matchOver";
      } else resetRound(m);
    }
    return;
  }

  m.time = Math.max(0, m.time - dt);
  for (const i of [0, 1] as const) {
    const s = m.f[i];
    const o = m.f[i === 0 ? 1 : 0];
    const inp = inputs[i];
    s.t += dt;
    if (!busy(s) && s.y === 0) s.face = o.x > s.x ? 1 : -1;
    if (s.action === "hit" && s.t > 0.42 && s.y === 0) {
      s.action = "idle";
      s.launched = false;
      s.bounceUsed = false;
      s.vx = 0;
    }

    for (const k of ["punch", "kick"] as const) {
      if (s.action !== k) continue;
      const mv = MOVES[k];
      const range = mv.range + (WEAPON_REACH[s.weapon] ?? 0);
      if (!s.hitDone && s.t >= mv.active[0] && s.t <= mv.active[1] && Math.abs(o.x - s.x) < range && (o.x - s.x) * s.face > 0 && Math.abs(o.y - s.y) < 1.2) {
        s.hitDone = true;
        s.meter = Math.min(100, s.meter + 8);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face);
      }
      if (s.t > mv.dur) s.action = "idle";
    }
    if (s.action === "special" && s.t > 0.55) s.action = "idle";

    if (!busy(s)) {
      if (inp.special && s.meter >= 50) {
        s.meter -= 50;
        s.action = "special";
        s.t = 0;
        m.shots.push({ x: s.x + s.face * 0.8, y: 1.3, dir: s.face, owner: i, alive: true, kind: s.specialStyle === "push" ? "wave" : "bolt", life: 0 });
        m.events.push({ type: "special", x: s.x, y: 1.3, owner: i });
      } else if (inp.punch) {
        s.action = "punch"; s.t = 0; s.hitDone = false;
        m.events.push({ type: "swing", x: s.x, y: 1.2, owner: i });
      } else if (inp.kick) {
        s.action = "kick"; s.t = 0; s.hitDone = false;
        if (s.weapon === "saber") s.vx += s.face * 3;
        m.events.push({ type: "swing", x: s.x, y: 1.2, owner: i });
      } else if (inp.block && s.y === 0) s.action = "block";
      else {
        const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
        s.x += dir * WALK * s.speed * (dir === -s.face ? 0.75 : 1) * dt;
        if (inp.up && s.y === 0) s.vy = JUMP_V;
        s.action = s.y > 0 ? "jump" : dir ? "walk" : "idle";
      }
    }

    s.x += s.vx * dt;
    s.vx *= Math.exp(-(s.launched ? 1.5 : 6) * dt);
    if (Math.abs(s.x) >= STAGE_HALF && s.launched) {
      const outward = Math.sign(s.x) === Math.sign(s.vx);
      if (outward && !s.bounceUsed && Math.abs(s.vx) > 3) {
        s.x = Math.sign(s.x) * STAGE_HALF;
        s.vx = -s.vx * 0.55;
        s.vy = Math.max(4, s.vy);
        s.bounceUsed = true;
        s.hp = Math.max(0, s.hp - 4);
        m.freeze = 0.08;
        m.events.push({ type: "wall", x: s.x, y: s.y + 1, owner: i });
        if (s.hp <= 0) { s.action = "ko"; s.t = 0; m.events.push({ type: "ko", x: s.x, y: s.y + 1, owner: i }); }
      } else if (outward) s.vx = 0;
    }
    s.x = Math.max(-STAGE_HALF, Math.min(STAGE_HALF, s.x));
    if (s.y > 0 || s.vy > 0) {
      s.vy -= GRAVITY * dt;
      s.y = Math.max(0, s.y + s.vy * dt);
      if (s.y === 0) s.vy = 0;
    }
  }

  const [a, b] = m.f;
  const gap = b.x - a.x;
  if (Math.abs(gap) < 0.8 && Math.abs(a.y - b.y) < 1.5) {
    const p = ((0.8 - Math.abs(gap)) / 2) * Math.sign(gap || 1);
    a.x -= p; b.x += p;
  }

  for (const p of m.shots) {
    if (!p.alive) continue;
    p.life += dt;
    p.x += p.dir * (p.kind === "wave" ? 7 : 11) * dt;
    const target = m.f[p.owner === 0 ? 1 : 0];
    if (Math.abs(target.x - p.x) < (p.kind === "wave" ? 0.9 : 0.6) && target.y < 2) {
      p.alive = false;
      damage(m, p.owner === 0 ? 1 : 0, (p.kind === "wave" ? 8 : 16) * m.f[p.owner].power, p.kind === "wave" ? 20 : 5, p.dir, p.kind === "wave");
    }
    if (Math.abs(p.x) > STAGE_HALF + 3 || p.life > 1.5) p.alive = false;
  }
  m.shots = m.shots.filter((p) => p.alive);
  if (a.hp <= 0 || b.hp <= 0 || m.time <= 0) finishRound(m);
}

// Simple CPU: approach, attack in range, sometimes block or fire.
export function cpu(m: Match, me: 0 | 1, rand: () => number): Input {
  const s = m.f[me];
  const o = m.f[me === 0 ? 1 : 0];
  const inp = emptyInput();
  const d = o.x - s.x;
  const dist = Math.abs(d);
  if (o.action === "punch" || o.action === "kick") { if (rand() < 0.08) inp.block = true; }
  if (dist > 1.4) {
    if (d > 0) inp.right = true; else inp.left = true;
    if (s.meter >= 50 && rand() < 0.02) inp.special = true;
    if (rand() < 0.004) inp.up = true;
  } else if (rand() < 0.06) { if (rand() < 0.6) inp.punch = true; else inp.kick = true; }
  return inp;
}
