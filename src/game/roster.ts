// Personal, non-commercial fan project: each fighter and arena belongs to exactly one franchise.
export type Look = {
  hair?: { color: string; style: "short" | "long" | "spiky" | "ponytail" | "curly" | "slick" | "messy" };
  hat?: "wizard" | "hood" | "cap" | "tiara" | "helmet" | "ninjaMask" | "headband" | "domino" | "cowl";
  hatColor?: string;
  cape?: string;
  beard?: string;
  mustache?: string;
  ears?: "pointed" | "mouse";
  tail?: boolean;
  cheeks?: string;
  glasses?: boolean;
  horns?: boolean;
  emblem?: string;
  eyes?: string;
  scarf?: string;
  legs?: string;
  arm?: string;
  stripe?: string;
  shell?: string;
};

export type Fighter = {
  id: string;
  name: string;
  title: string;
  inspiredBy: string;
  role: "hero" | "rival";
  body: string;
  accent: string;
  skin: string;
  look: Look;
  weapon: "sword" | "saber" | "staff" | "wand" | "fists" | "gauntlet" | "blaster" | "knives" | "rod" | "crowbar" | "hammer" | "tonfas" | "book" | "none";
  speed: number;
  power: number;
  scale: number;
  bulk: number;
  special: string;
  specialColor: string;
  specialStyle: "projectile" | "push";
  quote: string;
};

const F = (f: Fighter) => f;

export const FIGHTERS: Fighter[] = [
  F({ id: "watch", name: "Jon Snow", title: "King in the North", inspiredBy: "Game of Thrones", role: "hero", body: "#1c1c1f", accent: "#2a2420", skin: "#e0bca2", weapon: "sword", speed: 1, power: 1.15, scale: 1, bulk: 1, special: "Winter Cleave", specialColor: "#bfe6ff", specialStyle: "projectile", quote: "The North remembers.", look: { hair: { color: "#1a120c", style: "long" }, beard: "#1a120c", cape: "#141414" } }),
  F({ id: "jaime", name: "Jaime Lannister", title: "The Kingslayer", inspiredBy: "Game of Thrones", role: "rival", body: "#b78a28", accent: "#7d171c", skin: "#e4bd9c", weapon: "sword", speed: 1.1, power: 1.1, scale: 1.02, bulk: 1.05, special: "Lion's Thrust", specialColor: "#ffd76a", specialStyle: "projectile", quote: "There are no men like me.", look: { hair: { color: "#d9b45b", style: "short" }, cape: "#7d171c", arm: "#c9a43c", emblem: "#e7c35d" } }),
  F({ id: "jedi", name: "Obi-Wan Kenobi", title: "Jedi Master", inspiredBy: "Star Wars", role: "hero", body: "#e8dcc0", accent: "#6b482b", skin: "#c99a78", weapon: "saber", speed: 1.1, power: 1, scale: 1, bulk: 0.96, special: "Force Push", specialColor: "#65cfff", specialStyle: "push", quote: "So uncivilized.", look: { hair: { color: "#8a4f2d", style: "short" }, beard: "#8a4f2d", legs: "#d8c9a8" } }),
  F({ id: "dooku", name: "Count Dooku", title: "Darth Tyranus", inspiredBy: "Star Wars", role: "rival", body: "#241b1b", accent: "#76513a", skin: "#d8b79b", weapon: "saber", speed: 1.08, power: 1.12, scale: 1.05, bulk: 0.98, special: "Force Lightning", specialColor: "#9f8cff", specialStyle: "projectile", quote: "Your moves are clumsy.", look: { hair: { color: "#d5d0c8", style: "slick" }, beard: "#d5d0c8", cape: "#241b1b", legs: "#1a1515" } }),
  F({ id: "trek", name: "Spock", title: "Science Officer", inspiredBy: "Star Trek", role: "hero", body: "#2b5aa8", accent: "#111111", skin: "#e6c9a8", weapon: "blaster", speed: 1, power: 1, scale: 1.03, bulk: 0.94, special: "Phaser Beam", specialColor: "#ff5a3c", specialStyle: "projectile", quote: "Fascinating.", look: { hair: { color: "#0d0d0d", style: "slick" }, ears: "pointed", emblem: "#d9b23d", legs: "#111111" } }),
  F({ id: "khan", name: "Khan Noonien Singh", title: "Augment Tyrant", inspiredBy: "Star Trek", role: "rival", body: "#6d665b", accent: "#23201d", skin: "#d2a783", weapon: "fists", speed: 1.12, power: 1.2, scale: 1.08, bulk: 1.14, special: "Augment Barrage", specialColor: "#ff9b52", specialStyle: "projectile", quote: "I am superior.", look: { hair: { color: "#d8d2c8", style: "long" }, legs: "#28251f" } }),
  F({ id: "lotr", name: "Gandalf", title: "The Grey Wizard", inspiredBy: "Lord of the Rings", role: "hero", body: "#8a8d93", accent: "#6b6e74", skin: "#e6c8b0", weapon: "staff", speed: 0.9, power: 1.2, scale: 1.08, bulk: 1, special: "Flame of Anor", specialColor: "#ffffff", specialStyle: "projectile", quote: "You shall not pass!", look: { hat: "wizard", hatColor: "#7d8087", beard: "#d9d9d9", cape: "#6b6e74", legs: "#8a8d93" } }),
  F({ id: "saruman", name: "Saruman", title: "The White Wizard", inspiredBy: "Lord of the Rings", role: "rival", body: "#e5e2d8", accent: "#b8b5aa", skin: "#d7b89c", weapon: "staff", speed: 0.92, power: 1.22, scale: 1.08, bulk: 1, special: "Orthanc Grasp", specialColor: "#e8e2ff", specialStyle: "projectile", quote: "Your time is over.", look: { hair: { color: "#eeeeea", style: "long" }, beard: "#eeeeea", cape: "#dedbd1", legs: "#e5e2d8" } }),
  F({ id: "witcher", name: "Geralt of Rivia", title: "The White Wolf", inspiredBy: "The Witcher", role: "hero", body: "#1f1f24", accent: "#3a2a1c", skin: "#e2c4ad", weapon: "sword", speed: 1.05, power: 1.05, scale: 1.06, bulk: 1.08, special: "Igni Sign", specialColor: "#ff8a3d", specialStyle: "projectile", quote: "Hmm. Expected more.", look: { hair: { color: "#eeeeee", style: "ponytail" }, eyes: "#ffcc22", legs: "#1a1a1a" } }),
  F({ id: "eredin", name: "Eredin", title: "King of the Wild Hunt", inspiredBy: "The Witcher", role: "rival", body: "#303841", accent: "#8c969d", skin: "#b7c2c4", weapon: "sword", speed: 1, power: 1.25, scale: 1.12, bulk: 1.16, special: "White Frost", specialColor: "#a8efff", specialStyle: "projectile", quote: "All shall kneel.", look: { hat: "helmet", hatColor: "#414a50", cape: "#20262b", arm: "#737e85", horns: true } }),
  F({ id: "dc", name: "Superman", title: "Man of Steel", inspiredBy: "DC", role: "hero", body: "#1f4fbf", accent: "#c8202a", skin: "#e8c2a0", weapon: "fists", speed: 1.05, power: 1.15, scale: 1.12, bulk: 1.2, special: "Solar Vision", specialColor: "#ff3b3b", specialStyle: "projectile", quote: "This looks like a job for Superman.", look: { hair: { color: "#0d0d0d", style: "slick" }, cape: "#c8202a", emblem: "#f5d000", legs: "#1f4fbf" } }),
  F({ id: "darkseid", name: "Darkseid", title: "Lord of Apokolips", inspiredBy: "DC", role: "rival", body: "#3c4653", accent: "#20262e", skin: "#7f8587", weapon: "fists", speed: 0.82, power: 1.45, scale: 1.25, bulk: 1.38, special: "Omega Beams", specialColor: "#ff3434", specialStyle: "projectile", quote: "Darkseid is.", look: { hat: "helmet", hatColor: "#303944", eyes: "#ff3030", legs: "#252c35", arm: "#46515e" } }),
  F({ id: "marvel", name: "Iron Man", title: "Armored Avenger", inspiredBy: "Marvel", role: "hero", body: "#b3141c", accent: "#d9a622", skin: "#d9a622", weapon: "fists", speed: 1, power: 1.1, scale: 1.1, bulk: 1.12, special: "Repulsor Blast", specialColor: "#9fe8ff", specialStyle: "projectile", quote: "Genius, billionaire, winner.", look: { hat: "helmet", hatColor: "#b3141c", emblem: "#bff4ff", eyes: "#bff4ff", legs: "#b3141c", arm: "#d9a622" } }),
  F({ id: "apocalypse", name: "Apocalypse", title: "En Sabah Nur", inspiredBy: "Marvel", role: "rival", body: "#344f72", accent: "#8b9db2", skin: "#72869a", weapon: "gauntlet", speed: 0.88, power: 1.4, scale: 1.24, bulk: 1.34, special: "Celestial Surge", specialColor: "#70d9ff", specialStyle: "projectile", quote: "Only the strong survive.", look: { hat: "helmet", hatColor: "#344f72", arm: "#9daaba", emblem: "#70d9ff", legs: "#293e5a" } }),
  F({ id: "darkhorse", name: "Hellboy", title: "B.P.R.D. Agent", inspiredBy: "Dark Horse Comics", role: "hero", body: "#4a3a2a", accent: "#2a1f16", skin: "#b0221a", weapon: "gauntlet", speed: 0.95, power: 1.2, scale: 1.22, bulk: 1.35, special: "Hellfire Shot", specialColor: "#ff7a1a", specialStyle: "projectile", quote: "Aw, crap.", look: { hair: { color: "#0d0d0d", style: "ponytail" }, horns: true, cape: "#4a3a2a", eyes: "#ffd23a", arm: "#5b4f45" } }),
  F({ id: "kroenen", name: "Karl Ruprecht Kroenen", title: "Clockwork Assassin", inspiredBy: "Dark Horse Comics", role: "rival", body: "#24262a", accent: "#565d62", skin: "#a7a39b", weapon: "tonfas", speed: 1.22, power: 1, scale: 1.04, bulk: 0.94, special: "Clockwork Flurry", specialColor: "#b9d3d8", specialStyle: "projectile", quote: "Precision is inevitable.", look: { hat: "helmet", hatColor: "#35393c", cape: "#1c1d20", eyes: "#b9d3d8", legs: "#1c1d20" } }),
  F({ id: "butcher", name: "Billy Butcher", title: "Leader of The Boys", inspiredBy: "The Boys", role: "hero", body: "#202225", accent: "#4a4d50", skin: "#d0a384", weapon: "crowbar", speed: 1.08, power: 1.14, scale: 1.03, bulk: 1.08, special: "Temp V Blast", specialColor: "#ffd23a", specialStyle: "projectile", quote: "Diabolical.", look: { hair: { color: "#17130f", style: "short" }, beard: "#17130f", legs: "#202225" } }),
  F({ id: "boys", name: "Homelander", title: "Leader of The Seven", inspiredBy: "The Boys", role: "rival", body: "#1b2f6b", accent: "#c41e2a", skin: "#ecc9a8", weapon: "fists", speed: 1.05, power: 1.15, scale: 1.12, bulk: 1.2, special: "Laser Glare", specialColor: "#ff2020", specialStyle: "projectile", quote: "I'm the hero here.", look: { hair: { color: "#e8c868", style: "slick" }, cape: "#c41e2a", emblem: "#d9b23d", stripe: "#ffffff", legs: "#1b2f6b" } }),
  F({ id: "invincible", name: "Invincible", title: "Mark Grayson", inspiredBy: "Invincible", role: "hero", body: "#f2c230", accent: "#1d4fa8", skin: "#e0b18f", weapon: "fists", speed: 1.25, power: 0.95, scale: 1.05, bulk: 1.04, special: "Flying Haymaker", specialColor: "#ffe14d", specialStyle: "projectile", quote: "I'm just getting started.", look: { hair: { color: "#111111", style: "messy" }, hat: "domino", hatColor: "#1d4fa8", legs: "#1d4fa8", arm: "#1d4fa8" } }),
  F({ id: "omniman", name: "Omni-Man", title: "Nolan Grayson", inspiredBy: "Invincible", role: "rival", body: "#eeeae0", accent: "#c52c32", skin: "#d5aa8c", weapon: "fists", speed: 1.12, power: 1.35, scale: 1.16, bulk: 1.26, special: "Viltrumite Rush", specialColor: "#ff5b5b", specialStyle: "projectile", quote: "Think, Mark!", look: { hair: { color: "#302b28", style: "slick" }, mustache: "#302b28", cape: "#c52c32", emblem: "#c52c32", legs: "#eeeae0" } }),
  F({ id: "mass", name: "Commander Shepard", title: "N7 Spectre", inspiredBy: "Mass Effect", role: "hero", body: "#2a2d33", accent: "#c41e2a", skin: "#e6c3a5", weapon: "blaster", speed: 1, power: 1.05, scale: 1.04, bulk: 1.08, special: "Biotic Charge", specialColor: "#9b5bff", specialStyle: "projectile", quote: "I've had enough of this.", look: { hair: { color: "#5a3a22", style: "short" }, stripe: "#c41e2a", legs: "#2a2d33" } }),
  F({ id: "saren", name: "Saren Arterius", title: "Reaper Agent", inspiredBy: "Mass Effect", role: "rival", body: "#48515c", accent: "#8c3035", skin: "#7b8a8c", weapon: "blaster", speed: 1.02, power: 1.18, scale: 1.1, bulk: 1.12, special: "Sovereign Barrage", specialColor: "#ff4f65", specialStyle: "projectile", quote: "You cannot stop the inevitable.", look: { hat: "helmet", hatColor: "#647174", arm: "#8c3035", eyes: "#ff4f65", legs: "#353d45" } }),
  F({ id: "fe", name: "Marth", title: "Hero-King", inspiredBy: "Fire Emblem", role: "hero", body: "#2a4fa0", accent: "#e8e2cf", skin: "#efd2b8", weapon: "sword", speed: 1.15, power: 1, scale: 1.02, bulk: 0.94, special: "Critical Strike", specialColor: "#ffe9a8", specialStyle: "projectile", quote: "For Altea!", look: { hair: { color: "#2d4fb8", style: "long" }, hat: "tiara", hatColor: "#d9b23d", cape: "#1d3a7a", legs: "#e8e2cf" } }),
  F({ id: "zelgius", name: "Zelgius", title: "The Black Knight", inspiredBy: "Fire Emblem", role: "rival", body: "#191c25", accent: "#5d6475", skin: "#8c929e", weapon: "sword", speed: 0.9, power: 1.35, scale: 1.18, bulk: 1.28, special: "Eclipse", specialColor: "#d6b5ff", specialStyle: "projectile", quote: "You are no match for me.", look: { hat: "helmet", hatColor: "#191c25", cape: "#11131a", arm: "#414857", horns: true } }),
  F({ id: "nintendo", name: "Mario", title: "Super Plumber", inspiredBy: "Nintendo", role: "hero", body: "#d4202a", accent: "#2850b8", skin: "#f1c6a2", weapon: "fists", speed: 1.05, power: 1, scale: 0.82, bulk: 1.18, special: "Fireball", specialColor: "#ff6a1a", specialStyle: "projectile", quote: "Let's-a go!", look: { hat: "cap", hatColor: "#d4202a", mustache: "#3a1f0e", legs: "#2850b8", hair: { color: "#3a1f0e", style: "short" } } }),
  F({ id: "bowser", name: "Bowser", title: "King of the Koopas", inspiredBy: "Nintendo", role: "rival", body: "#d88a24", accent: "#3f7b37", skin: "#e4a536", weapon: "none", speed: 0.82, power: 1.4, scale: 1.18, bulk: 1.4, special: "Fire Breath", specialColor: "#ff7020", specialStyle: "projectile", quote: "Gwar har har!", look: { hair: { color: "#b72c1f", style: "spiky" }, horns: true, shell: "#3f7b37", tail: true, legs: "#d88a24" } }),
  F({ id: "poke", name: "Pikachu", title: "Electric Mouse", inspiredBy: "Pokémon", role: "hero", body: "#f7d02c", accent: "#f7d02c", skin: "#f7d02c", weapon: "none", speed: 1.3, power: 0.9, scale: 0.75, bulk: 1.16, special: "Thunder Jolt", specialColor: "#fff35a", specialStyle: "projectile", quote: "Pika-pi!", look: { ears: "mouse", tail: true, cheeks: "#e8332a", legs: "#f7d02c", arm: "#f7d02c" } }),
  F({ id: "mewtwo", name: "Mewtwo", title: "Genetic Legend", inspiredBy: "Pokémon", role: "rival", body: "#c8c1d8", accent: "#8b62a9", skin: "#c8c1d8", weapon: "none", speed: 1.12, power: 1.25, scale: 1.12, bulk: 1.02, special: "Shadow Ball", specialColor: "#ad6cff", specialStyle: "projectile", quote: "I was created to be strongest.", look: { ears: "pointed", tail: true, eyes: "#b56cff", legs: "#c8c1d8", arm: "#c8c1d8" } }),
  F({ id: "hp", name: "Harry Potter", title: "The Boy Who Lived", inspiredBy: "Wizarding World", role: "hero", body: "#141414", accent: "#141414", skin: "#efcfb2", weapon: "wand", speed: 1.05, power: 1.05, scale: 0.92, bulk: 0.92, special: "Disarming Hex", specialColor: "#ff3030", specialStyle: "projectile", quote: "Expelliarmus!", look: { hair: { color: "#111111", style: "messy" }, glasses: true, scarf: "#8a1c1c", cape: "#141414", legs: "#222222" } }),
  F({ id: "grindelwald", name: "Gellert Grindelwald", title: "Dark Revolutionary", inspiredBy: "Wizarding World", role: "rival", body: "#34383d", accent: "#a5a8aa", skin: "#e1c3aa", weapon: "wand", speed: 1.06, power: 1.2, scale: 1.04, bulk: 0.96, special: "Protego Diabolica", specialColor: "#48a8ff", specialStyle: "projectile", quote: "For the greater good.", look: { hair: { color: "#dedbd2", style: "slick" }, cape: "#272b30", legs: "#272b30" } }),
  F({ id: "mha", name: "Deku", title: "Izuku Midoriya", inspiredBy: "My Hero Academia", role: "hero", body: "#2f7a5a", accent: "#111111", skin: "#efcfb2", weapon: "fists", speed: 1.15, power: 1.05, scale: 0.9, bulk: 0.98, special: "Full Smash", specialColor: "#7dff8a", specialStyle: "projectile", quote: "I can do it!", look: { hair: { color: "#1f5a3a", style: "curly" }, legs: "#2f7a5a", stripe: "#d4202a" } }),
  F({ id: "allforone", name: "All For One", title: "Symbol of Evil", inspiredBy: "My Hero Academia", role: "rival", body: "#24262b", accent: "#8b929b", skin: "#a5a7aa", weapon: "fists", speed: 0.96, power: 1.3, scale: 1.13, bulk: 1.18, special: "Air Cannon", specialColor: "#d47cff", specialStyle: "projectile", quote: "I am here.", look: { hat: "helmet", hatColor: "#33363c", eyes: "#ff5252", legs: "#24262b" } }),
  F({ id: "fma", name: "Edward Elric", title: "Fullmetal Alchemist", inspiredBy: "Fullmetal Alchemist", role: "hero", body: "#111111", accent: "#a3241e", skin: "#e5c09f", weapon: "gauntlet", speed: 1.1, power: 1.05, scale: 0.8, bulk: 0.94, special: "Stone Spike", specialColor: "#e3b04b", specialStyle: "projectile", quote: "Don't call me short!", look: { hair: { color: "#e2b93b", style: "ponytail" }, cape: "#a3241e", arm: "#b8bcc2", legs: "#111111" } }),
  F({ id: "scar", name: "Scar", title: "Ishvalan Avenger", inspiredBy: "Fullmetal Alchemist", role: "rival", body: "#544b45", accent: "#8d302b", skin: "#a87352", weapon: "gauntlet", speed: 1.08, power: 1.18, scale: 1.05, bulk: 1.14, special: "Deconstruction", specialColor: "#ff6959", specialStyle: "projectile", quote: "This is my judgment.", look: { hair: { color: "#e8e4dd", style: "short" }, eyes: "#a83232", arm: "#a87352", legs: "#3d3733" } }),
  F({ id: "butler", name: "Sebastian Michaelis", title: "One Hell of a Butler", inspiredBy: "Black Butler", role: "hero", body: "#0e0e10", accent: "#ffffff", skin: "#f2dcc8", weapon: "knives", speed: 1.15, power: 1, scale: 1.08, bulk: 0.9, special: "Silverware Volley", specialColor: "#d0d6dd", specialStyle: "projectile", quote: "Simply one hell of a butler.", look: { hair: { color: "#0a0a0a", style: "long" }, eyes: "#e01a2a", legs: "#0e0e10", cape: "#0e0e10" } }),
  F({ id: "claude", name: "Claude Faustus", title: "Spider Butler", inspiredBy: "Black Butler", role: "rival", body: "#16151b", accent: "#c2a44c", skin: "#e6c8ad", weapon: "knives", speed: 1.18, power: 1.05, scale: 1.08, bulk: 0.9, special: "Demon's Waltz", specialColor: "#d8bd59", specialStyle: "projectile", quote: "Your soul is my prize.", look: { hair: { color: "#3b2d22", style: "slick" }, glasses: true, eyes: "#d8bd59", legs: "#16151b", cape: "#16151b" } }),
  F({ id: "ds", name: "Tanjiro Kamado", title: "Demon Slayer", inspiredBy: "Demon Slayer", role: "hero", body: "#1a1a1a", accent: "#1e7a4a", skin: "#e8c2a2", weapon: "sword", speed: 1.15, power: 1, scale: 0.94, bulk: 0.96, special: "Tidal Arc", specialColor: "#3fa9ff", specialStyle: "projectile", quote: "I'll keep moving forward.", look: { hair: { color: "#6a1a14", style: "short" }, cape: "#1e7a4a", legs: "#1a1a1a" } }),
  F({ id: "muzan", name: "Muzan Kibutsuji", title: "Demon King", inspiredBy: "Demon Slayer", role: "rival", body: "#e5e0d7", accent: "#631c28", skin: "#e0c1ad", weapon: "fists", speed: 1.16, power: 1.24, scale: 1.06, bulk: 1, special: "Blood Shockwave", specialColor: "#d52c4b", specialStyle: "projectile", quote: "You are an eyesore.", look: { hair: { color: "#171316", style: "curly" }, eyes: "#a52848", cape: "#631c28", legs: "#e5e0d7" } }),
  F({ id: "hxh", name: "Gon Freecss", title: "Rookie Hunter", inspiredBy: "Hunter x Hunter", role: "hero", body: "#2e7a3a", accent: "#111111", skin: "#e8c2a2", weapon: "rod", speed: 1.2, power: 1, scale: 0.82, bulk: 0.94, special: "Rock Fist", specialColor: "#ffd84a", specialStyle: "projectile", quote: "I'm not giving up!", look: { hair: { color: "#0f2a14", style: "spiky" }, legs: "#2e7a3a" } }),
  F({ id: "chrollo", name: "Chrollo Lucilfer", title: "Phantom Troupe Leader", inspiredBy: "Hunter x Hunter", role: "rival", body: "#292936", accent: "#e0d8c8", skin: "#e5c3a5", weapon: "book", speed: 1.12, power: 1.12, scale: 1.02, bulk: 0.96, special: "Skill Hunter", specialColor: "#bda2ff", specialStyle: "projectile", quote: "Everything is within my book.", look: { hair: { color: "#17161a", style: "slick" }, cape: "#292936", emblem: "#bda2ff", legs: "#202029" } }),
  F({ id: "sf", name: "Ryu", title: "World Warrior", inspiredBy: "Street Fighter", role: "hero", body: "#f1efe8", accent: "#111111", skin: "#d4a07a", weapon: "fists", speed: 1.05, power: 1.05, scale: 1.05, bulk: 1.15, special: "Spirit Blast", specialColor: "#6ab8ff", specialStyle: "projectile", quote: "The fight is everything.", look: { hair: { color: "#111111", style: "short" }, hat: "headband", hatColor: "#c0262c", legs: "#f1efe8" } }),
  F({ id: "akuma", name: "Akuma", title: "Master of the Fist", inspiredBy: "Street Fighter", role: "rival", body: "#333038", accent: "#7f2426", skin: "#a96c50", weapon: "fists", speed: 1.12, power: 1.25, scale: 1.1, bulk: 1.25, special: "Raging Demon", specialColor: "#ff493d", specialStyle: "projectile", quote: "I am the master of the fist.", look: { hair: { color: "#9d2d27", style: "spiky" }, hat: "headband", hatColor: "#19171b", legs: "#333038" } }),
  F({ id: "mk", name: "Sub-Zero", title: "Lin Kuei Cryomancer", inspiredBy: "Mortal Kombat", role: "hero", body: "#1f5fbf", accent: "#0c1a33", skin: "#cfa585", weapon: "fists", speed: 1.15, power: 1, scale: 1.05, bulk: 1.15, special: "Ice Shard", specialColor: "#9fe8ff", specialStyle: "projectile", quote: "This fight will be your last.", look: { hat: "ninjaMask", hatColor: "#1f5fbf", eyes: "#dff6ff", legs: "#0c1a33" } }),
  F({ id: "shao", name: "Shao Kahn", title: "Emperor of Outworld", inspiredBy: "Mortal Kombat", role: "rival", body: "#6e4935", accent: "#b9a36b", skin: "#b77c57", weapon: "hammer", speed: 0.85, power: 1.45, scale: 1.25, bulk: 1.4, special: "Emperor's Wrath", specialColor: "#8dff68", specialStyle: "projectile", quote: "You will never win.", look: { hat: "helmet", hatColor: "#4b4034", horns: true, cape: "#4b1f23", arm: "#b9a36b", legs: "#4b3027" } }),
];

export type ParticleKind = "none" | "snow" | "dust" | "stars" | "embers" | "motes" | "petals" | "rain" | "sparks";
export type SceneryKind = "ice" | "desert" | "tech" | "volcano" | "castle" | "garden" | "city" | "stadium" | "ruins" | "vault" | "colosseum";
export type Arena = {
  id: string;
  name: string;
  inspiredBy: string;
  sky: string;
  fog: string;
  ground: string;
  groundAlt: string;
  light: string;
  pillar: string;
  particle: ParticleKind;
  scenery: SceneryKind;
};

export const ARENAS: Arena[] = [
  { id: "wall", name: "The Frozen Wall", inspiredBy: "Game of Thrones", sky: "#b9c9d6", fog: "#c9d6e0", ground: "#dfe8ee", groundAlt: "#b8c6d1", light: "#eaf4ff", pillar: "#8fa3b5", particle: "snow", scenery: "ice" },
  { id: "desert", name: "Twin-Sun Dunes", inspiredBy: "Star Wars", sky: "#f0b97a", fog: "#e8a96a", ground: "#d9a066", groundAlt: "#c28450", light: "#ffe0b0", pillar: "#a8714a", particle: "dust", scenery: "desert" },
  { id: "bridge", name: "Starship Bridge", inspiredBy: "Star Trek", sky: "#0a0f22", fog: "#1a2240", ground: "#3a3f4a", groundAlt: "#2c313b", light: "#cfe0ff", pillar: "#5a6070", particle: "stars", scenery: "tech" },
  { id: "forge", name: "Mount Ember Forge", inspiredBy: "Lord of the Rings", sky: "#3a1d1a", fog: "#5a2a1f", ground: "#3b2f2c", groundAlt: "#2a211f", light: "#ffb070", pillar: "#4a3a35", particle: "embers", scenery: "volcano" },
  { id: "hall", name: "Castle Great Hall", inspiredBy: "Wizarding World", sky: "#1c1830", fog: "#2a2445", ground: "#6b4a2e", groundAlt: "#55391f", light: "#ffd9a0", pillar: "#6e6a62", particle: "motes", scenery: "castle" },
  { id: "dojo", name: "Sakura Rooftop Dojo", inspiredBy: "Street Fighter", sky: "#f3c6cf", fog: "#f0d2d8", ground: "#9b6b45", groundAlt: "#7f5434", light: "#fff0e8", pillar: "#8a2c2c", particle: "petals", scenery: "garden" },
  { id: "gotham", name: "Gotham City Rooftop", inspiredBy: "DC", sky: "#111827", fog: "#202b3b", ground: "#3e454c", groundAlt: "#292f35", light: "#9fb7d8", pillar: "#343b43", particle: "rain", scenery: "city" },
  { id: "avengers", name: "Avengers Tower Helipad", inspiredBy: "Marvel", sky: "#8bbbd8", fog: "#b4cfdd", ground: "#65727b", groundAlt: "#49545c", light: "#eef8ff", pillar: "#8a9aa5", particle: "none", scenery: "city" },
  { id: "vought", name: "Vought Tower Penthouse", inspiredBy: "The Boys", sky: "#4a2820", fog: "#725044", ground: "#d7d1c5", groundAlt: "#b8b0a2", light: "#ffe0a3", pillar: "#c8a85b", particle: "motes", scenery: "tech" },
  { id: "groundzero", name: "Ruined City Ground Zero", inspiredBy: "Invincible", sky: "#b77d69", fog: "#a9887a", ground: "#69625c", groundAlt: "#4d4945", light: "#ffd2b0", pillar: "#595550", particle: "dust", scenery: "ruins" },
  { id: "kaermorhen", name: "Kaer Morhen Courtyard", inspiredBy: "The Witcher", sky: "#7f929e", fog: "#87969b", ground: "#77756b", groundAlt: "#5d5c54", light: "#dce8e8", pillar: "#62665f", particle: "snow", scenery: "castle" },
  { id: "bowsercastle", name: "Bowser's Castle Keep", inspiredBy: "Nintendo", sky: "#351b1a", fog: "#5b2a1d", ground: "#55423a", groundAlt: "#382d29", light: "#ffad62", pillar: "#6f4a35", particle: "embers", scenery: "volcano" },
  { id: "indigo", name: "Indigo Plateau Stadium", inspiredBy: "Pokémon", sky: "#79a8d8", fog: "#a7c5dd", ground: "#c8b88e", groundAlt: "#a99a78", light: "#fff3d0", pillar: "#7b85a1", particle: "motes", scenery: "stadium" },
  { id: "citadel", name: "Citadel Presidium", inspiredBy: "Mass Effect", sky: "#12364c", fog: "#285a6d", ground: "#c4d0d2", groundAlt: "#8da3a9", light: "#c7f4ff", pillar: "#9fb8bd", particle: "stars", scenery: "tech" },
  { id: "bprd", name: "B.P.R.D. Occult Vault", inspiredBy: "Dark Horse Comics", sky: "#151b19", fog: "#26312b", ground: "#514c40", groundAlt: "#39362e", light: "#d3c995", pillar: "#57594b", particle: "motes", scenery: "vault" },
  { id: "pit", name: "The Pit", inspiredBy: "Mortal Kombat", sky: "#727d82", fog: "#7e8788", ground: "#5b554d", groundAlt: "#403c37", light: "#d8ded6", pillar: "#4b4a45", particle: "embers", scenery: "volcano" },
  { id: "ua", name: "U.A. Sports Stadium", inspiredBy: "My Hero Academia", sky: "#8fc7e8", fog: "#c2dfed", ground: "#b9a884", groundAlt: "#93846a", light: "#fff6dc", pillar: "#4c7c91", particle: "motes", scenery: "stadium" },
  { id: "central", name: "Central City Square", inspiredBy: "Fullmetal Alchemist", sky: "#9fb6c5", fog: "#bac7ca", ground: "#a4967c", groundAlt: "#81745f", light: "#ffe8bd", pillar: "#8b7658", particle: "motes", scenery: "city" },
  { id: "infinity", name: "Infinity Castle", inspiredBy: "Demon Slayer", sky: "#17131d", fog: "#30243a", ground: "#6d4b37", groundAlt: "#493326", light: "#efc79d", pillar: "#735040", particle: "sparks", scenery: "vault" },
  { id: "heavens", name: "Heavens Arena 200F", inspiredBy: "Hunter x Hunter", sky: "#809fd0", fog: "#a8b9d2", ground: "#b5a98f", groundAlt: "#8f856f", light: "#f2f5ff", pillar: "#7888a3", particle: "motes", scenery: "colosseum" },
  { id: "phantomhive", name: "Phantomhive Rose Garden", inspiredBy: "Black Butler", sky: "#a7b6c4", fog: "#bdc6ce", ground: "#56704f", groundAlt: "#40573d", light: "#f4e9df", pillar: "#d2c7b6", particle: "petals", scenery: "garden" },
  { id: "archanea", name: "Colosseum of Archanea", inspiredBy: "Fire Emblem", sky: "#8aa7c6", fog: "#b3c1cf", ground: "#b9a67f", groundAlt: "#948466", light: "#fff0c9", pillar: "#9d8d72", particle: "motes", scenery: "colosseum" },
];
