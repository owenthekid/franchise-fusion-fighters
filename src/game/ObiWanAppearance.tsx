import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import type * as THREE from "three";
import model from "@/assets/models/obi-wan-kenobi.glb.asset.json";
import { rigObiWan } from "./obiWanRig";

type Joint = RefObject<THREE.Group | null>;

export function ObiWanAppearance({ armR, armL, legR, legL }: { armR: Joint; armL: Joint; legR: Joint; legL: Joint }) {
  const { scene } = useGLTF(model.url);
  const rig = useMemo(() => rigObiWan(scene), [scene]);
  useFrame(() => {
    rig.armR.rotation.x = armR.current?.rotation.x ?? 0;
    rig.armL.rotation.x = armL.current?.rotation.x ?? 0;
    rig.legR.rotation.x = legR.current?.rotation.x ?? 0;
    rig.legL.rotation.x = legL.current?.rotation.x ?? 0;
  });
  useEffect(() => {
    return () => {
      for (const mesh of rig.meshes) {
        mesh.geometry.dispose();
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) material.dispose();
      }
      rig.skeleton.dispose();
    };
  }, [rig]);
  return <primitive object={rig.group} dispose={null} />;
}

useGLTF.preload(model.url);