import * as THREE from "three";

// Painted canvas surfaces give the Jedi woven cloth, grained leather and stranded hair
// instead of flat plastic colour. Browser-only: built lazily and cached per kind+colour.
export type Surface = "linen" | "wool" | "leather" | "hair" | "skin" | "metal";
const cache = new Map<string, { map: THREE.CanvasTexture; bump: THREE.CanvasTexture }>();

function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function paint(kind: Surface, base: string) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const b = document.createElement("canvas");
  b.width = b.height = size;
  const h = b.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  h.fillStyle = "#808080"; h.fillRect(0, 0, size, size);
  const r = rand(kind.length * 977 + base.charCodeAt(1));
  const line = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, w: number) => {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  if (kind === "linen" || kind === "wool") {
    // Long vertical drape folds: light ridges and dark valleys.
    for (let x = 0; x < size; x += 2) {
      const v = Math.sin(x * 0.07) * 0.6 + Math.sin(x * 0.19 + 1.3) * 0.4;
      g.fillStyle = v > 0 ? `rgba(255,248,230,${v * 0.13})` : `rgba(40,25,10,${-v * 0.2})`;
      g.fillRect(x, 0, 2, size);
      h.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) * 0.5})`;
      h.fillRect(x, 0, 2, size);
    }
    const step = kind === "linen" ? 3 : 4;
    for (let i = 0; i < size; i += step) {
      line(g, 0, i, size, i, "rgba(0,0,0,0.05)", 1);
      line(g, i, 0, i, size, "rgba(255,255,255,0.04)", 1);
      line(h, 0, i, size, i, "rgba(0,0,0,0.25)", 1);
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "255,255,240" : "30,20,10"},0.06)`;
      g.fillRect(r() * size, r() * size, 1 + r() * 3, 1);
    }
  } else if (kind === "leather") {
    for (let i = 0; i < 2500; i++) {
      const x = r() * size, y = r() * size;
      g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(x, y, 2, 2);
      h.fillStyle = `rgba(0,0,0,${r() * 0.5})`; h.fillRect(x, y, 2, 2);
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * size, y = r() * size;
      line(g, x, y, x + r() * 30 - 15, y + r() * 8, "rgba(255,220,180,0.06)", 1);
    }
  } else if (kind === "hair") {
    // Swept strands running along U with highlight bands.
    for (let i = 0; i < 1400; i++) {
      const y = r() * size, x = r() * size, len = 20 + r() * 60;
      const light = r() > 0.6;
      line(g, x, y, x + len, y + (r() - 0.5) * 6, light ? "rgba(255,200,140,0.18)" : "rgba(30,10,0,0.22)", 1);
      line(h, x, y, x + len, y + (r() - 0.5) * 6, light ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", 1);
    }
  } else if (kind === "skin") {
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(170,70,50,0.05)" : "rgba(255,230,210,0.05)";
      g.fillRect(r() * size, r() * size, 2, 2);
      h.fillStyle = `rgba(0,0,0,${r() * 0.2})`; h.fillRect(r() * size, r() * size, 1, 1);
    }
  } else {
    for (let y = 0; y < size; y++) {
      g.fillStyle = `rgba(255,255,255,${(Math.sin(y * 0.3) * 0.5 + 0.5) * 0.06})`;
      g.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < size; i += 16) line(h, 0, i, size, i, "rgba(0,0,0,0.6)", 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  return { map, bump };
}

export function surface(kind: Surface, base: string) {
  if (typeof document === "undefined") return null;
  const key = kind + base;
  let t = cache.get(key);
  if (!t) { t = paint(kind, base); cache.set(key, t); }
  return t;
}
