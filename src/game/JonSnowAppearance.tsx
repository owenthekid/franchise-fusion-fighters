import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import model from "@/assets/models/jon-snow.glb.asset.json";
import type { FighterState } from "./sim";

const HEIGHT = 2.2;
// Fight action -> clip baked into the uploaded model.
const CLIP: Partial<Record<FighterState["action"], string>> = {
  walk: "walk", dash: "run", slide: "run", punch: "attack1", kick: "attack2", flurry: "attack2",
  special: "heavy_attack", throw: "heavy_attack", flip: "heavy_attack", counter: "attack1",
};
const ONE_SHOT = new Set(["attack1", "attack2", "heavy_attack"]);

export function JonSnowAppearance({ stateRef }: { stateRef: () => FighterState }) {
  const { scene, animations } = useGLTF(model.url);
  const { group, mixer, actions } = useMemo(() => {
    const inner = clone(scene);
    inner.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.frustumCulled = false; } });
    inner.updateWorldMatrix(true, true);
    // Measure from the skeleton: skinned-mesh bounds are unreliable before the first pose.
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    inner.traverse((o) => { if (o instanceof THREE.Bone) box.expandByPoint(o.getWorldPosition(v)); });
    if (box.isEmpty()) box.setFromObject(inner);
    const s = HEIGHT / Math.max(0.001, box.max.y - box.min.y);
    const c = box.getCenter(new THREE.Vector3());
    inner.scale.setScalar(s);
    inner.position.set(-c.x * s, -box.min.y * s, -c.z * s);
    const group = new THREE.Group();
    group.add(inner);
    const mixer = new THREE.AnimationMixer(inner);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const clip of animations) {
      // Keep the fighter in place: the sim owns movement, so drop root motion.
      const c2 = clip.clone();
      c2.tracks = c2.tracks.filter((t) => !/Hips\.position$/.test(t.name));
      const a = mixer.clipAction(c2);
      if (ONE_SHOT.has(clip.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      actions[clip.name] = a;
    }
    actions["idle"]?.play();
    return { group, mixer, actions };
  }, [scene, animations]);
  const current = useRef("idle");
  const lastAction = useRef<FighterState["action"]>("idle");

  useFrame((_, dt) => {
    const s = stateRef();
    const want = CLIP[s.action] ?? "idle";
    const restart = s.action !== lastAction.current && ONE_SHOT.has(want);
    lastAction.current = s.action;
    if (want !== current.current || restart) {
      const next = actions[want];
      const prev = actions[current.current];
      if (next) {
        next.reset();
        if (ONE_SHOT.has(want)) next.setDuration(Math.max(0.35, s.action === "special" ? 0.55 : 0.45));
        else next.setEffectiveTimeScale(1);
        next.play();
        if (prev && prev !== next) prev.crossFadeTo(next, 0.12, false);
        current.current = want;
      }
    }
    mixer.update(Math.min(dt, 0.05));
  });
  useEffect(() => () => { mixer.stopAllAction(); }, [mixer]);
  return <primitive object={group} dispose={null} />;
}

useGLTF.preload(model.url);
