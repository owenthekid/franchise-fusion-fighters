// Original fighters and arenas inspired by (not copied from) the user's favorite franchises.
export type Fighter = {
  id: string; name: string; title: string; inspiredBy: string;
  body: string; accent: string; skin: string;
  weapon: "sword" | "saber" | "staff" | "fists" | "claws" | "gauntlet";
  speed: number; power: number; special: string; specialColor: string;
};
export const FIGHTERS: Fighter[] = [
  { id: "wolf", name: "Ser Rhodric Frost", title: "Warden of the Wall", inspiredBy: "Game of Thrones", body: "#2b2d33", accent: "#9aa7b8", skin: "#d9b49a", weapon: "sword", speed: 1, power: 1.15, special: "Winter Cleave", specialColor: "#bfe6ff" },
  { id: "monk", name: "Kael Vantor", title: "Exiled Saber Monk", inspiredBy: "Star Wars", body: "#5a4630", accent: "#c9b48a", skin: "#c99a78", weapon: "saber", speed: 1.1, power: 1, special: "Force Wave", specialColor: "#4fd1ff" },
  { id: "witch", name: "Vesna of Rivia Pass", title: "Silver Hunter", inspiredBy: "The Witcher", body: "#1f1f24", accent: "#d8d8d8", skin: "#e2c4ad", weapon: "sword", speed: 1.05, power: 1.05, special: "Igni Burst", specialColor: "#ff8a3d" },
  { id: "wizard", name: "Aldric Greymantle", title: "Wandering Wizard", inspiredBy: "Lord of the Rings / Wizarding World", body: "#6b6f78", accent: "#e8e2cf", skin: "#e6c8b0", weapon: "staff", speed: 0.9, power: 1.2, special: "Arcane Bolt", specialColor: "#c7a6ff" },
  { id: "hero", name: "Captain Valor", title: "Star-Spangled Bruiser", inspiredBy: "Marvel / DC / The Boys", body: "#1d3c8f", accent: "#d62f2f", skin: "#e4b896", weapon: "fists", speed: 1, power: 1.1, special: "Heat Vision", specialColor: "#ff3b3b" },
  { id: "invinc", name: "Nova Kid", title: "Rookie Superhuman", inspiredBy: "Invincible / MHA", body: "#f2c230", accent: "#1d4fa8", skin: "#e0b18f", weapon: "fists", speed: 1.25, power: 0.95, special: "Smash Rush", specialColor: "#ffe14d" },
  { id: "slayer", name: "Ren Mizuhara", title: "Water-Breath Swordsman", inspiredBy: "Demon Slayer", body: "#1e5a3a", accent: "#111", skin: "#e8c2a2", weapon: "sword", speed: 1.15, power: 1, special: "Tidal Arc", specialColor: "#3fa9ff" },
  { id: "alch", name: "Edric Steelarm", title: "Prodigy Alchemist", inspiredBy: "Fullmetal Alchemist", body: "#a3241e", accent: "#d9b23d", skin: "#e5c09f", weapon: "gauntlet", speed: 1.1, power: 1.05, special: "Stone Spike", specialColor: "#e3b04b" },
  { id: "ninja", name: "Frostbyte", title: "Cryomancer Ninja", inspiredBy: "Mortal Kombat", body: "#1f5fbf", accent: "#0c1a33", skin: "#cfa585", weapon: "claws", speed: 1.15, power: 1, special: "Ice Shard", specialColor: "#9fe8ff" },
  { id: "brawler", name: "Ryota", title: "World Warrior", inspiredBy: "Street Fighter", body: "#f1efe8", accent: "#c0262c", skin: "#d4a07a", weapon: "fists", speed: 1.05, power: 1.05, special: "Spirit Blast", specialColor: "#6ab8ff" },
];
export type Arena = { id: string; name: string; inspiredBy: string; sky: string; fog: string; ground: string; groundAlt: string; light: string; pillar: string };
export const ARENAS: Arena[] = [
  { id: "wall", name: "The Frozen Wall", inspiredBy: "Game of Thrones", sky: "#b9c9d6", fog: "#c9d6e0", ground: "#dfe8ee", groundAlt: "#b8c6d1", light: "#eaf4ff", pillar: "#8fa3b5" },
  { id: "desert", name: "Twin-Sun Dunes", inspiredBy: "Star Wars", sky: "#f0b97a", fog: "#e8a96a", ground: "#d9a066", groundAlt: "#c28450", light: "#ffe0b0", pillar: "#a8714a" },
  { id: "forge", name: "Mount Ember Forge", inspiredBy: "Lord of the Rings", sky: "#3a1d1a", fog: "#5a2a1f", ground: "#3b2f2c", groundAlt: "#2a211f", light: "#ffb070", pillar: "#4a3a35" },
  { id: "dojo", name: "Sakura Rooftop Dojo", inspiredBy: "Demon Slayer / Street Fighter", sky: "#f3c6cf", fog: "#f0d2d8", ground: "#9b6b45", groundAlt: "#7f5434", light: "#fff0e8", pillar: "#8a2c2c" },
];
