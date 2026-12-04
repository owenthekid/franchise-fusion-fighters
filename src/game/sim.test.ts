import { describe, expect, it } from "vitest";
import { emptyInput, MAX_HP, newMatch, STAGE_HALF, step, WINS_NEEDED } from "./sim";

const hero = { speed: 1, power: 1, weapon: "saber", specialStyle: "push" as const };
const rival = { speed: 1, power: 1, weapon: "fists", specialStyle: "projectile" as const };
const idle: [ReturnType<typeof emptyInput>, ReturnType<typeof emptyInput>] = [emptyInput(), emptyInput()];

function winRound(match: ReturnType<typeof newMatch>, winner: 0 | 1) {
  match.f[winner === 0 ? 1 : 0].hp = 0;
  step(match, idle, 1 / 60);
  step(match, idle, 2.3);
}

describe("best-of-three match rules", () => {
  it("resets both fighters to full HP and carries meter into the next round", () => {
    const match = newMatch(hero, rival);
    match.f[0].meter = 35;
    match.f[1].meter = 70;
    match.f[1].hp = 0;
    step(match, idle, 1 / 60);
    expect(match.round).toBe("roundOver");
    expect(match.wins).toEqual([1, 0]);
    step(match, idle, 2.3);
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
    step(match, idle, 1 / 60);
    expect(match.winner).toBeNull();
    expect(match.wins).toEqual([0, 0]);
  });
});

describe("Obi-Wan Force Push and wall bounce", () => {
  it("spends half a full meter and creates a visible wave projectile", () => {
    const match = newMatch(hero, rival);
    match.f[0].meter = 50;
    const inputs: typeof idle = [{ ...emptyInput(), special: true }, emptyInput()];
    step(match, idle, 1 / 60);
    step(match, inputs, 1 / 60);
    expect(match.f[0].meter).toBe(0);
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
    step(match, idle, 0.02);
    expect(fighter.bounceUsed).toBe(true);
    expect(fighter.vx).toBeLessThan(0);
    expect(match.events.some((event) => event.type === "wall")).toBe(true);

    fighter.x = STAGE_HALF - 0.05;
    fighter.vx = 12;
    step(match, idle, 0.02);
    expect(fighter.vx).toBe(0);
    expect(match.events.some((event) => event.type === "wall")).toBe(false);

    fighter.x = 0;
    fighter.y = 0;
    fighter.vy = 0;
    fighter.vx = 0;
    fighter.action = "hit";
    fighter.t = 1;
    step(match, idle, 1 / 60);
    expect(fighter.action).toBe("idle");
    expect(fighter.bounceUsed).toBe(false);
  });
});
