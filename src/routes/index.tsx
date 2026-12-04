import { createFileRoute } from "@tanstack/react-router";
import Game from "../game/Game";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Multiverse Clash — 44 Fighters, 22 Worlds" },
      { name: "description", content: "Choose from 44 heroes and rivals, battle across 22 franchise-inspired 3D arenas, and win a best-of-three match against the CPU." },
      { property: "og:title", content: "Multiverse Clash — 44 Fighters, 22 Worlds" },
      { property: "og:description", content: "Choose from 44 heroes and rivals, battle across 22 franchise-inspired 3D arenas, and win a best-of-three match against the CPU." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
