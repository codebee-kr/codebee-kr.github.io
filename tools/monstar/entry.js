// MonStar의 캐릭터 기술(거리함수로 빚기, 단계 음영, 외곽선, 뼈대와 걸음)을 홈페이지에서 쓸 수 있게 묶는 입구입니다.
import { make } from '../../../MonStar/prototypes/animals200/body.js';
import { FACE } from '../../../MonStar/prototypes/animals200/face.js';
import { DIM, NEAR, paint, line } from '../../../MonStar/prototypes/animals200/look.js';
import { E, C, B, T, union, bounds, mesh } from '../../../MonStar/prototypes/animals200/sdf.js';
import { rig } from '../../../MonStar/prototypes/walk/rig.js';
import { SPECIES } from '../../../MonStar/prototypes/play/src/species.js';
import * as THREE from 'three';
FACE.srgb = true;
export { DIM, NEAR, E, C, B, T };
// 동물 한 마리: { root, tick(dt, 동작, 빠르기), tall }
export function animal(key, lod = 1) {
  const S = SPECIES[key], M = make({ ...S.d, pose: 'st' }, { lod: S.lod * lod });
  M.root.traverse((o) => { if (o.isMesh && o.layers.mask === 1) o.castShadow = true; });
  const r = rig(M); r.fx = () => {};
  return { root: M.root, tick: r.tick, tall: M.bb.max.y, size: S.size, tris: M.tris };
}
// 조각 하나: 거리함수 도형들을 k만큼 부드럽게 이어 붙인 표면과 외곽선
export function sculpt(parts) {
  const g = new THREE.Group();
  for (const p of parts) {
    const m = mesh(union(p.prims, p.k || 0), bounds(p.prims), p.cell || .04), n = m.P.length / 3, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(m.P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(m.N, 3));
    geo.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); geo.setIndex(m.I);
    const a = new THREE.Mesh(geo, paint(p.color, p.c1 || p.color, p)), b = new THREE.Mesh(geo, line(p.color, p.line || .018));
    a.castShadow = true; b.layers.set(1); g.add(a, b);
  }
  return g;
}
