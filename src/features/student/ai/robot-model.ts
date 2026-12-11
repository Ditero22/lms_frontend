import { Bone, SkinnedMesh, Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadRobot() {
  const { scene: root } = await new GLTFLoader().loadAsync('/discover-mascot.glb');
  function joint(name: string) {
    const bone = root.getObjectByName(name);
    if (!(bone instanceof Bone)) throw new Error('Missing mascot joint ' + name);
    return bone;
  }
  const torso = joint('Torso');
  const neck = joint('Neck');
  const shoulder = joint('PresentingShoulder');
  const elbow = joint('PresentingElbow');
  const wrist = joint('PresentingWrist');
  const restingWrist = joint('RestingWrist');
  const surfaces: SkinnedMesh[] = [];
  root.traverse(object => {
    if (object instanceof SkinnedMesh) surfaces.push(object);
  });

  function pose(seconds: number) {
    const t = seconds % 6;
    const beat = Math.floor(t / 2);
    const progress = (t % 2) / 2;
    const lift = Math.sin(Math.PI * progress) ** 2;
    const present = beat === 1 ? 0 : lift;
    const nod = beat === 1 ? Math.sin(2 * Math.PI * progress) * lift : 0;
    const wave = beat === 2 ? Math.sin(4 * Math.PI * progress) * lift : 0;

    torso.rotation.y = (beat === 0 ? -0.13 : 0.11) * lift;
    neck.rotation.y = 0.09 * lift;
    neck.rotation.z = (beat === 2 ? -0.1 : 0.07) * lift;
    neck.rotation.x = 0.15 * nod;
    shoulder.rotation.z = -0.05 * present;
    elbow.rotation.z = -0.16 * present;
    wrist.rotation.z = -0.12 * present + 0.11 * wave;
    wrist.rotation.x = 0.16 * present;
    restingWrist.rotation.z = 0.065 * lift;
    const blink = Math.exp(-Math.pow(((t % 2) - 1.1) / 0.12, 2));
    for (const mesh of surfaces) {
      if (!mesh.morphTargetInfluences) continue;
      mesh.morphTargetInfluences[0] = blink;
      mesh.morphTargetInfluences[1] = -lift;
    }
  }

  function dispose() {
    const materials = new Set(surfaces.flatMap(mesh => [mesh.material].flat()));
    const textures = new Set(Array.from(materials).map(material => 'map' in material ? material.map : undefined));
    for (const texture of textures) {
      if (texture instanceof Texture) {
        texture.dispose();
        if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close();
      }
    }
    materials.forEach(material => material.dispose());
    new Set(surfaces.map(mesh => mesh.geometry)).forEach(geometry => geometry.dispose());
    new Set(surfaces.map(mesh => mesh.skeleton)).forEach(skeleton => skeleton.dispose());
  }
  return { root, pose, dispose };
}
