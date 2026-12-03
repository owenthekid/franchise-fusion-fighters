import { createFileRoute } from "@tanstack/react-router";
import Game from "../game/Game";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Multiverse Clash — 3D Fighting Game" },
      { name: "description", content: "A 3D fighting game with fighters and arenas inspired by your favorite universes." },
      { property: "og:title", content: "Multiverse Clash — 3D Fighting Game" },
      { property: "og:description", content: "A 3D fighting game with fighters and arenas inspired by your favorite universes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
