import { describe, expect, it } from "vitest";
import { emptyInput, MAX_HP, newMatch, STAGE_HALF, step, WINS_NEEDED, type Input, type Match } from "./sim";

const hero = { id: "jedi", speed: 1, power: 1, weapon: "saber", specialStyle: "push" as const };
const rival = { id: "khan", speed: 1, power: 1, weapon: "fists", specialStyle: "projectile" as const };
const idle: Input = emptyInput();
const none: [Input, Input] = [idle, idle];
const crouch: Input = { ...emptyInput(), down: true };
const fwd: Input = { ...emptyInput(), right: true };

// A landed hit freezes the sim for a few frames of hit-stop; drain it before the next assertion.
function thaw(match: Match) {
  for (let guard = 0; guard < 30 && match.freeze > 0; guard += 1) step(match, none, 1 / 60);
}

function winRound(match: Match, winner: 0 | 1) {
  thaw(match);
  match.f[winner === 0 ? 1 : 0].hp = 0;
  step(match, none, 1 / 60);
  step(match, none, 2.3);
}

describe("best-of-three match rules", () => {
  it("resets both fighters to full HP and carries meter into the next round", () => {
    const match = newMatch(hero, rival);
    match.f[0].meter = 35;
    match.f[1].meter = 70;
    match.f[1].hp = 0;
    step(match, none, 1 / 60);
    expect(match.round).toBe("roundOver");
    expect(match.wins).toEqual([1, 0]);
    step(match, none, 2.3);
    expect(match.round).toBe("fight");
    expect(match.roundNumber).toBe(2);
    expect(match.f[0].hp).toBe(MAX_HP);
    expect(match.f[1].hp).toBe(MAX_HP);
    expect(match.f[0].meter).toBe(35);
    expect(match.f[1].meter).toBe(70);
  });

  it("ends the match as soon as a fighter wins two rounds", () => {
    const match = newMatch(hero, rival);
    winRound(match, 0);
    expect(match.round).toBe("fight");
    winRound(match, 0);
    expect(match.wins[0]).toBe(WINS_NEEDED);
    expect(match.round).toBe("matchOver");
    expect(match.matchWinner).toBe(0);
  });

  it("does not award a round for a double KO", () => {
    const match = newMatch(hero, rival);
    match.f[0].hp = 0;
    match.f[1].hp = 0;
    step(match, none, 1 / 60);
    expect(match.winner).toBeNull();
    expect(match.wins).toEqual([0, 0]);
  });
});

describe("Obi-Wan Force Push and wall bounce", () => {
  it("fires a Force Push shockwave from the throw button", () => {
    const match = newMatch(hero, rival);
    step(match, [{ ...emptyInput(), grab: true }, idle], 1 / 60);
    expect(match.f[0].action).toBe("special");
    expect(match.shots[0]?.kind).toBe("wave");
    expect(match.events.some((event) => event.type === "special")).toBe(true);
  });

  it("allows one wall bounce per launch and resets it after grounded recovery", () => {
    const match = newMatch(hero, rival);
    const fighter = match.f[0];
    fighter.action = "hit";
    fighter.launched = true;
    fighter.x = STAGE_HALF - 0.05;
    fighter.y = 1;
    fighter.vy = 4;
    fighter.vx = 12;
    step(match, none, 0.02);
    expect(fighter.bounceUsed).toBe(true);
    expect(fighter.vx).toBeLessThan(0);
    expect(match.events.some((event) => event.type === "wall")).toBe(true);

    thaw(match);
    fighter.x = STAGE_HALF - 0.05;
    fighter.vx = 12;
    step(match, none, 0.02);
    expect(fighter.vx).toBe(0);
    expect(match.events.some((event) => event.type === "wall")).toBe(false);

    fighter.x = 0;
    fighter.y = 0;
    fighter.vy = 0;
    fighter.vx = 0;
    fighter.action = "hit";
    fighter.t = 1;
    step(match, none, 1 / 60);
    expect(fighter.action).toBe("idle");
    expect(fighter.bounceUsed).toBe(false);
  });
});

describe("crouch", () => {
  it("drops the fighter into a low stance that slips under a high strike", () => {
    const match = newMatch(hero, rival);
    const [me, foe] = match.f;
    foe.x = me.x + 1;
    step(match, [crouch, crouch], 1 / 60);
    expect(me.action).toBe("crouch");
    expect(me.low).toBe(true);

    const before = foe.hp;
    step(match, [{ ...emptyInput(), punch: true }, crouch], 1 / 60);
    expect(me.action).toBe("punch");
    for (let i = 0; i < 20; i += 1) { step(match, [idle, crouch], 1 / 60); thaw(match); }
    expect(foe.hp).toBe(before);
  });
});

describe("motion inputs", () => {
  it("runs the Jedi Saber Flurry on down-forward punch", () => {
    const match = newMatch(hero, rival);
    const [me, foe] = match.f;
    foe.x = me.x + 1.2;
    step(match, [crouch, idle], 1 / 60);
    step(match, [fwd, idle], 1 / 60);
    step(match, [{ ...fwd, punch: true }, idle], 1 / 60);
    expect(me.action).toBe("flurry");
    for (let i = 0; i < 90; i += 1) { step(match, [idle, idle], 1 / 60); thaw(match); }
    expect(me.hits).toBe(3);
    expect(foe.hp).toBeLessThan(90);
  });

  it("throws a blocking fighter, which guard cannot stop", () => {
    const match = newMatch(rival, hero);
    const [me, foe] = match.f;
    foe.x = me.x + 1;
    const block: Input = { ...emptyInput(), block: true };
    step(match, [idle, block], 1 / 60);
    expect(foe.action).toBe("block");
    const before = foe.hp;
    step(match, [{ ...emptyInput(), grab: true }, block], 1 / 60);
    expect(me.action).toBe("throw");
    for (let i = 0; i < 20; i += 1) { step(match, [idle, block], 1 / 60); thaw(match); }
    expect(foe.hp).toBeLessThan(before);
  });
});
