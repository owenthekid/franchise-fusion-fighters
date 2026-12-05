// Pure fight rules: no React and no three.js.
export const STAGE_HALF = 7;
export const GRAVITY = 24;
export const JUMP_V = 14;
export const WALK = 4.2;
export const MAX_HP = 100;
export const ROUND_TIME = 99;
export const WINS_NEEDED = 2;
export const BUFFER = 0.3;

export type Action =
  | "idle" | "walk" | "jump" | "crouch"
  | "punch" | "kick" | "special" | "flurry" | "slide" | "dash" | "flip" | "counter" | "throw"
  | "block" | "hit" | "ko";

export type Input = { left: boolean; right: boolean; up: boolean; down: boolean; punch: boolean; kick: boolean; grab: boolean; block: boolean };
export type FightEvent = { type: "hit" | "block" | "swing" | "special" | "wall" | "ko" | "round" | "parry"; x: number; y: number; owner: 0 | 1; color?: string };
export type Motion = "qcf" | "qcb" | "qu";
export type MoveKind = "projectile" | "flurry" | "counter" | "slide" | "dash" | "flip" | "grab" | "launch";
export type Move = { name: string; kind: MoveKind; dmg: number; cost?: number };
export type KitKey = `${Motion}_punch` | `${Motion}_kick`;
export type Kit = Partial<Record<KitKey, Move>>;

export type FighterSpec = { id: string; speed: number; power: number; weapon: string; specialStyle: "projectile" | "push" };
export type Dir = "f" | "b" | "u" | "d";

export type FighterState = {
  id: string;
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
  hits: number;
  speed: number;
  power: number;
  weapon: string;
  specialStyle: "projectile" | "push";
  launched: boolean;
  bounceUsed: boolean;
  low: boolean;
  clock: number;
  hist: { dir: Dir; t: number }[];
  lastDir: Dir | null;
  prev: Input;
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

export const emptyInput = (): Input => ({
  left: false, right: false, up: false, down: false, punch: false, kick: false, grab: false, block: false,
});

// ---------------------------------------------------------------- move tables
const MOVES = {
  punch: { dur: 0.3, active: [0.08, 0.16], range: 1.3, dmg: 6, push: 2, low: false },
  kick: { dur: 0.45, active: [0.15, 0.26], range: 1.6, dmg: 10, push: 4, low: false },
  flurry: { dur: 0.62, active: [0.12, 0.28, 0.44], range: 1.75, dmg: 5, push: 1.5, low: false },
  slide: { dur: 0.45, active: [0.1, 0.3], range: 1.5, dmg: 8, push: 5, low: true },
  dash: { dur: 0.42, active: [0.12, 0.3], range: 1.55, dmg: 9, push: 6, low: false },
  flip: { dur: 0.5, active: [0.1, 0.3], range: 1.5, dmg: 9, push: 3, low: false },
  grab: { dur: 0.4, active: [0.08, 0.22], range: 1.2, dmg: 10, push: 7, low: false },
  special: { dur: 0.55 },
  counter: { dur: 0.55 },
} as const;

const WEAPON_REACH: Record<string, number> = { saber: 0.5, sword: 0.4, staff: 0.55, hammer: 0.5, crowbar: 0.3, tonfas: 0.2, knives: 0.15, rod: 0.65 };

// Bespoke kits. Everyone else gets the shared template below.
const KITS: Record<string, Kit> = {
  jedi: {
    qcf_punch: { name: "Jedi Saber Flurry", kind: "flurry", dmg: 5 },
    qcb_punch: { name: "Soresu Parry", kind: "counter", dmg: 0 },
    qcf_kick: { name: "Low Slide Kick", kind: "slide", dmg: 8 },
    qu_kick: { name: "Jedi Flip Kick", kind: "flip", dmg: 9 },
  },
};

export function kitFor(spec: FighterSpec & { special?: string }): Kit {
  const custom = KITS[spec.id];
  if (custom) return custom;
  const beam = spec.special ?? "Special";
  return {
    qcf_punch: { name: beam, kind: "projectile", dmg: 16, cost: 50 },
    qcf_kick: { name: "Dash Strike", kind: "dash", dmg: 9 },
    qcb_punch: { name: "Riposte Guard", kind: "counter", dmg: 0 },
    qu_kick: { name: "Rising Kick", kind: "flip", dmg: 9 },
  };
}

export const MOTION_LABEL: Record<Motion, string> = { qcf: "↓ →", qcb: "↓ ←", qu: "↓ ↑" };
export const BUTTON_LABEL: Record<"punch" | "kick", string> = { punch: "Punch", kick: "Kick" };

// ------------------------------------------------------------------- plumbing
const busy = (s: FighterState) =>
  ["punch", "kick", "special", "flurry", "slide", "dash", "flip", "counter", "throw", "hit", "ko"].includes(s.action);

export function blankFighter(spec?: FighterSpec, x = 0, face: 1 | -1 = 1): FighterState {
  return {
    id: spec?.id ?? "preview", x, y: 0, vx: 0, vy: 0, face, hp: MAX_HP, meter: 0, action: "idle", t: 0,
    hitDone: false, hits: 0, speed: spec?.speed ?? 1, power: spec?.power ?? 1, weapon: spec?.weapon ?? "fists",
    specialStyle: spec?.specialStyle ?? "projectile", launched: false, bounceUsed: false, low: false, clock: 0,
    hist: [], lastDir: null, prev: emptyInput(),
  };
}

export function newMatch(a: FighterSpec, b: FighterSpec): Match {
  return {
    f: [blankFighter(a, -3, 1), blankFighter(b, 3, -1)], shots: [], time: ROUND_TIME, winner: null, matchWinner: null,
    round: "fight", roundNumber: 1, wins: [0, 0], roundDelay: 0, freeze: 0, events: [],
  };
}

function currentDir(inp: Input, face: 1 | -1): Dir | null {
  const fwd = face === 1 ? inp.right : inp.left;
  const back = face === 1 ? inp.left : inp.right;
  if (inp.down) return "d";
  if (inp.up) return "u";
  if (fwd) return "f";
  if (back) return "b";
  return null;
}

function pushDir(s: FighterState, dir: Dir | null) {
  if (dir && dir !== s.lastDir) s.hist.push({ dir, t: s.clock });
  s.lastDir = dir;
  while (s.hist.length > 0 && s.clock - (s.hist[0]?.t ?? 0) > BUFFER) s.hist.shift();
}

function motionOf(s: FighterState, want: Motion): boolean {
  const [first, second]: [Dir, Dir] = want === "qcf" ? ["d", "f"] : want === "qcb" ? ["d", "b"] : ["d", "u"];
  let i = s.hist.length - 1;
  while (i >= 0 && s.hist[i]?.dir !== second) i -= 1;
  if (i < 0) return false;
  const end = s.hist[i]?.t ?? 0;
  let j = i - 1;
  while (j >= 0 && s.hist[j]?.dir !== first) j -= 1;
  if (j < 0) return false;
  return end - (s.hist[j]?.t ?? 0) <= BUFFER;
}

function pendingMotion(s: FighterState, button: "punch" | "kick"): Motion | null {
  const order: Motion[] = button === "punch" ? ["qcf", "qcb"] : ["qu", "qcf"];
  for (const motion of order) {
    if (motionOf(s, motion) && kitFor(s)[`${motion}_${button}` as KitKey]) return motion;
  }
  return null;
}

// ------------------------------------------------------------------- combat
function damage(m: Match, target: 0 | 1, dmg: number, push: number, dir: number, launch = false, throwHit = false) {
  const d = m.f[target];
  if (d.action === "ko") return;
  const attacker = m.f[target === 0 ? 1 : 0];
  if (d.action === "counter" && d.t < MOVES.counter.dur && !throwHit) {
    attacker.action = "hit"; attacker.t = 0; attacker.vx = -dir * 7; attacker.hp = Math.max(0, attacker.hp - 6);
    m.freeze = 0.09;
    m.events.push({ type: "parry", x: d.x, y: d.y + 1.2, owner: target });
    if (attacker.hp <= 0) { attacker.action = "ko"; attacker.t = 0; m.events.push({ type: "ko", x: attacker.x, y: attacker.y + 1, owner: target === 0 ? 1 : 0 }); }
    return;
  }
  const blocking = d.action === "block" && !throwHit;
  const actual = blocking ? dmg * 0.2 : dmg;
  d.hp = Math.max(0, d.hp - actual);
  d.vx = dir * push * (blocking ? 0.15 : 0.65);
  d.meter = Math.min(100, d.meter + dmg);
  if (launch && !blocking && d.hp > 0) {
    d.launched = true;
    d.y = Math.max(0.01, d.y);
    d.vy = 8;
  }
  if (!blocking) {
    d.action = d.hp <= 0 ? "ko" : "hit";
    d.t = 0;
  }
  m.freeze = blocking ? 0.025 : launch ? 0.075 : 0.05;
  m.events.push({ type: blocking ? "block" : "hit", x: d.x, y: d.y + (d.low ? 0.6 : 1.2), owner: target });
  if (d.hp <= 0) m.events.push({ type: "ko", x: d.x, y: d.y + 1, owner: target });
}

function canHit(s: FighterState, o: FighterState, range: number, low: boolean) {
  if (Math.abs(o.x - s.x) > range) return false;
  if ((o.x - s.x) * s.face <= 0) return false;
  if (Math.abs(o.y - s.y) > 1.25) return false;
  if (o.low && !low) return false;
  return true;
}

function fire(m: Match, i: 0 | 1, move: Move) {
  const s = m.f[i];
  if (move.cost) {
    if (s.meter < move.cost) return false;
    s.meter -= move.cost;
  }
  s.action = move.kind === "projectile" || move.kind === "launch" ? "special"
    : move.kind === "flurry" ? "flurry" : move.kind === "counter" ? "counter"
      : move.kind === "slide" ? "slide" : move.kind === "dash" ? "dash" : move.kind === "flip" ? "flip" : "throw";
  s.t = 0;
  s.hitDone = false;
  s.hits = 0;
  s.low = move.kind === "slide";
  m.events.push({ type: "special", x: s.x, y: s.y + 1.3, owner: i });
  if (move.kind === "projectile") {
    m.shots.push({ x: s.x + s.face * 0.8, y: 1.3, dir: s.face, owner: i, alive: true, kind: s.specialStyle === "push" ? "wave" : "bolt", life: 0 });
  }
  if (move.kind === "launch") {
    m.shots.push({ x: s.x + s.face * 0.6, y: 1.2, dir: s.face, owner: i, alive: true, kind: "wave", life: 0 });
  }
  if (move.kind === "flip") { s.vy = 11.5; s.y = Math.max(0.01, s.y); }
  if (move.kind === "slide") s.vx = s.face * 9;
  if (move.kind === "dash") s.vx = s.face * 7.5;
  return true;
}

function resetRound(m: Match) {
  const old = m.f;
  m.roundNumber += 1;
  m.time = ROUND_TIME;
  m.f = [
    { ...blankFighter(old[0], -3, 1), meter: old[0].meter },
    { ...blankFighter(old[1], 3, -1), meter: old[1].meter },
  ];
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
    const kit = kitFor(s);
    s.t += dt;
    s.clock += dt;
    const pressed = (b: "punch" | "kick" | "grab") => inp[b] && !s.prev[b];
    pushDir(s, currentDir(inp, s.face));

    if (!busy(s) && s.y === 0) s.face = o.x > s.x ? 1 : -1;
    if (s.action === "hit" && s.t > 0.42 && s.y === 0) {
      s.action = "idle"; s.launched = false; s.bounceUsed = false; s.low = false; s.vx = 0;
    }

    // ---- resolve active attacks
    if (s.action === "punch" || s.action === "kick") {
      const mv = MOVES[s.action];
      const range = mv.range + (WEAPON_REACH[s.weapon] ?? 0);
      if (!s.hitDone && s.t >= mv.active[0] && s.t <= mv.active[1] && canHit(s, o, range, mv.low)) {
        s.hitDone = true;
        s.meter = Math.min(100, s.meter + 8);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face);
      }
      if (s.t > mv.dur) { s.action = "idle"; s.low = false; }
    }

    if (s.action === "flurry") {
      const mv = MOVES.flurry;
      const range = mv.range + (WEAPON_REACH[s.weapon] ?? 0);
      const next = mv.active[s.hits];
      if (next !== undefined && s.t >= next && canHit(s, o, range, mv.low)) {
        s.hits += 1;
        s.meter = Math.min(100, s.meter + 4);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face);
      }
      if (s.t > mv.dur) { s.action = "idle"; s.low = false; }
    }

    for (const kind of ["slide", "dash", "flip"] as const) {
      if (s.action !== kind) continue;
      const mv = MOVES[kind];
      const range = mv.range + (WEAPON_REACH[s.weapon] ?? 0);
      if (!s.hitDone && s.t >= mv.active[0] && s.t <= mv.active[1] && canHit(s, o, range, mv.low)) {
        s.hitDone = true;
        s.meter = Math.min(100, s.meter + 8);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face, kind === "flip");
      }
      if (s.t > mv.dur) { s.action = "idle"; s.low = false; }
    }

    if (s.action === "throw") {
      const mv = MOVES.grab;
      if (!s.hitDone && s.t >= mv.active[0] && s.t <= mv.active[1] && canHit(s, o, mv.range, false)) {
        s.hitDone = true;
        s.meter = Math.min(100, s.meter + 8);
        damage(m, i === 0 ? 1 : 0, mv.dmg * s.power, mv.push, s.face, false, true);
      }
      if (s.t > mv.dur) { s.action = "idle"; s.low = false; }
    }

    if (s.action === "counter" && s.t > MOVES.counter.dur) { s.action = "idle"; s.low = false; }
    if (s.action === "special" && s.t > MOVES.special.dur) { s.action = "idle"; s.low = false; }

    // ---- start a new action
    if (!busy(s)) {
      const motion = pressed("punch") ? pendingMotion(s, "punch") : pressed("kick") ? pendingMotion(s, "kick") : null;
      const move = motion ? kit[`${motion}_${pressed("punch") ? "punch" : "kick"}` as KitKey] : undefined;
      const started = move ? fire(m, i, move) : false;
      if (!started) {
        if (pressed("grab")) {
          if (s.specialStyle === "push") fire(m, i, { name: "Force Push", kind: "launch", dmg: 8 });
          else { s.action = "throw"; s.t = 0; s.hitDone = false; s.hits = 0; m.events.push({ type: "swing", x: s.x, y: 1.2, owner: i }); }
        } else if (pressed("punch")) {
          s.action = "punch"; s.t = 0; s.hitDone = false; s.hits = 0;
          m.events.push({ type: "swing", x: s.x, y: 1.2, owner: i });
        } else if (pressed("kick")) {
          s.action = "kick"; s.t = 0; s.hitDone = false; s.hits = 0;
          if (s.weapon === "saber") s.vx += s.face * 3;
          m.events.push({ type: "swing", x: s.x, y: 1.2, owner: i });
        } else if (inp.block && s.y === 0) {
          s.action = "block"; s.low = inp.down;
        } else {
          const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
          if (inp.down && s.y === 0) { s.action = "crouch"; s.low = true; }
          else {
            s.low = false;
            s.x += dir * WALK * s.speed * (dir === -s.face ? 0.75 : 1) * dt;
            if (inp.up && s.y === 0) {
              s.vy = JUMP_V;
              if (dir) s.vx = dir * WALK * 1.25;
            }
            s.action = s.y > 0 ? "jump" : dir ? "walk" : "idle";
          }
        }
      }
    }

    s.prev = { ...inp };

    // ---- physics
    s.x += s.vx * dt;
    const decay = s.launched ? 1.5 : s.y > 0 ? 0.55 : 6;
    s.vx *= Math.exp(-decay * dt);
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
      if (s.y === 0) { s.vy = 0; if (s.action === "flip") s.action = "idle"; }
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

// Simple CPU: approach, attack in range, charge a motion, sometimes block or throw.
export function cpu(m: Match, me: 0 | 1, rand: () => number): Input {
  const s = m.f[me];
  const o = m.f[me === 0 ? 1 : 0];
  const inp = emptyInput();
  const d = o.x - s.x;
  const dist = Math.abs(d);
  const toward = d > 0 ? "right" : "left";
  if (o.action === "punch" || o.action === "kick" || o.action === "flurry") { if (rand() < 0.08) inp.block = true; }
  if (dist < 1.1 && rand() < 0.05) { inp.grab = true; return inp; }
  if (s.meter >= 50 && dist > 2.4 && !busy(s)) {
    if (motionOf(s, "qcf") && rand() < 0.4) { inp.punch = true; return inp; }
    if (rand() < 0.04) { inp.down = true; inp[toward] = true; return inp; }
  }
  if (dist > 1.4) {
    inp[toward] = true;
    if (rand() < 0.004) inp.up = true;
  } else if (rand() < 0.06) { if (rand() < 0.6) inp.punch = true; else inp.kick = true; }
  return inp;
}
