import * as THREE from "three";

export const OBI_WAN_HEIGHT = 2.2;
export const OBI_WAN_SHOULDER = { x: 0.27, y: 1.72 };

// The upload has no skeleton. Add smooth shoulder/hip weights without cutting
// triangles or changing its original UVs, texture, normals, or silhouette.
export function rigObiWan(source: THREE.Object3D) {
  source.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(source);
  const height = bounds.max.y - bounds.min.y;
  if (height <= 0) throw new Error("Obi-Wan model has no usable geometry");
  const scale = OBI_WAN_HEIGHT / height;
  const center = bounds.getCenter(new THREE.Vector3());
  const normalize = new THREE.Matrix4().makeScale(scale, scale, scale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z));
  const group = new THREE.Group();
  group.name = "ImportedObiWan";
  const torso = new THREE.Bone();
  torso.name = "ObiWanTorso";
  const armR = new THREE.Bone();
  const armL = new THREE.Bone();
  const legR = new THREE.Bone();
  const legL = new THREE.Bone();
  armR.position.set(OBI_WAN_SHOULDER.x, OBI_WAN_SHOULDER.y, 0);
  armL.position.set(-OBI_WAN_SHOULDER.x, OBI_WAN_SHOULDER.y, 0);
  legR.position.set(0.13, 1.08, 0);
  legL.position.set(-0.13, 1.08, 0);
  [armR, armL, legR, legL].forEach((bone, index) => { bone.name = `ObiWanLimb${index}`; torso.add(bone); });
  group.add(torso);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([torso, armR, armL, legR, legL]);
  const meshes: THREE.SkinnedMesh[] = [];
  source.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry.clone();
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(normalize, object.matrixWorld));
    const positions = geometry.getAttribute("position");
    const indices: number[] = [], weights: number[] = [];
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i);
      let bone = 0, weight = 0;
      if (y > 1.52 && Math.abs(x) > 0.18) {
        bone = x > 0 ? 1 : 2;
        weight = THREE.MathUtils.smoothstep(Math.abs(x), 0.18, 0.39);
      } else if (y < 1.16) {
        bone = x > 0 ? 3 : 4;
        weight = 1 - THREE.MathUtils.smoothstep(y, 0.88, 1.16);
      }
      indices.push(0, bone, 0, 0);
      weights.push(1 - weight, weight, 0, 0);
    }
    geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
    geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
    const material = Array.isArray(object.material) ? object.material.map((m) => m.clone()) : object.material.clone();
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.name = "ObiWanTexturedBody";
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    mesh.bind(skeleton);
    meshes.push(mesh);
  });
  // Bind in the source T-pose first, then lower the arms into combat stance.
  armR.rotation.z = -Math.PI / 2;
  armL.rotation.z = Math.PI / 2;
  group.updateMatrixWorld(true);
  return { group, armR, armL, legR, legL, meshes, skeleton };
}