// 언덕 세계의 바탕: 하늘, 땅, 길, 나무, 산, 구름. MonStar의 별 언덕을 짓는 방법을 길쭉한 길에 맞췄습니다.
import * as T from "./three.module.min.js";
import { toon } from "./toys.js";

export const STEP = 36;                       // 정거장 사이의 거리
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const pathX = z => 7 * Math.sin(z * .05);
export function height(x, z) {
  const d = Math.abs(x - pathX(z)), far = smooth(38, 120, d);
  const hill = Math.sin(x * .07 + z * .03) * 1.5 + Math.sin(z * .06 + x * .02 + 1.3) * 1.3 + 2.2;
  return Math.sin(z * .04) * .5 + hill * smooth(11, 34, d) + far * (15 + 9 * Math.sin(z * .025 + (x > 0 ? 2 : 0)));
}
function seeded(n) { return () => (n = (n * 48271) % 2147483647) / 2147483647; }

/* ---------- 하늘 ---------- */
const raw = h => new T.Color().setHex(h, T.LinearSRGBColorSpace);
export function makeSky(scene) {
  const back = new T.Group();
  scene.add(back);
  const U = { top: { value: raw(0) }, mid: { value: raw(0) }, low: { value: raw(0) }, disc: { value: raw(0xffffff) }, at: { value: new T.Vector3(0, .2, -1) }, glow: { value: 1 } };
  back.add(new T.Mesh(new T.SphereGeometry(500, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,disc,at;uniform float glow;
void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(low,mid,smoothstep(.0,.17,y));c=mix(c,top,smoothstep(.15,.6,y));
float a=distance(n,normalize(at));c=mix(c,disc,(1.-smoothstep(.05,.3,a))*.35*glow);c=mix(c,disc,1.-smoothstep(.052,.055,a));gl_FragColor=vec4(c,1.);}`,
  })));
  const r = seeded(9), s = [];
  for (let i = 0; i < 420; i++) {
    const a = r() * 6.283, y = .06 + r() ** 1.4 * .9, q = Math.sqrt(1 - y * y);
    s.push(Math.cos(a) * q * 470, y * 470, Math.sin(a) * q * 470);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute("position", new T.Float32BufferAttribute(s, 3));
  const stars = new T.PointsMaterial({ color: 0xfff4d0, size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  back.add(new T.Points(sg, stars));
  const puff = new T.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: .9 });
  const list = [], clouds = new T.Group();
  for (let i = 0; i < 15; i++) {
    const a = i / 15 * 6.283 + r() * .25, R = 330, y = 62 + r() * 60, k = .7 + r() * .7;
    for (let j = 0; j < 4; j++) list.push([Math.cos(a + (j - 1.5) * .036 * k) * R, y + r() * 4 * k, Math.sin(a + (j - 1.5) * .036 * k) * R, (10 + r() * 7) * k, (5 + r() * 4) * k]);
  }
  const im = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), puff, list.length), m = new T.Matrix4();
  list.forEach(([x, y, z, w, h], i) => im.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(w, h, w * .6))));
  im.frustumCulled = false;
  clouds.add(im);
  back.add(clouds);
  return { back, U, stars, puff, clouds };
}

/* ---------- 땅 ---------- */
const wind = { value: 0 };
const GRASS = [0x86b257, 0x9cc060, 0x6fa353, 0xb8c96c], LEAF = [0x58a85a, 0x74b84f, 0x3f9468], FLOWER = [0xffffff, 0xffd53d, 0xff9ac1, 0xff8a5a];
export function makeLand(stops, clear) {
  const land = new T.Group(), z0 = 70, z1 = -(stops - 1) * STEP - 230, r = seeded(77);
  const C = h => new T.Color(h), A = C(0x72ab58), B = C(0x8fba62), RIDGE = C(0x4d8f6a), ROCK = C(0x8f9aa6), SNOW = C(0xf6f3ff);

  // 길에 가까울수록 촘촘한 그물
  const xs = [];
  for (let i = -36; i <= 36; i++) xs.push(Math.sign(i) * (Math.abs(i) * 1.2 + Math.abs(i / 36) ** 3 * 120));
  const nz = Math.ceil((z0 - z1) / 2.6), pos = [], col = [], idx = [], c = new T.Color();
  for (let j = 0; j <= nz; j++) {
    const z = z0 - j * (z0 - z1) / nz;
    for (const u of xs) {
      const x = pathX(z) + u, y = height(x, z);
      pos.push(x, y, z);
      c.copy(A).lerp(B, .5 + .5 * Math.sin(x * .55 + Math.sin(z * .4) * 2) * Math.sin(z * .5));
      c.lerp(RIDGE, smooth(5, 15, y) * .8).lerp(ROCK, smooth(15, 20, y) * .7).lerp(SNOW, smooth(20, 23, y));
      col.push(c.r, c.g, c.b);
    }
  }
  const w = xs.length;
  for (let j = 0; j < nz; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const ground = new T.Mesh(g, toon(0xffffff, { vertexColors: true }));
  ground.receiveShadow = true;
  land.add(ground);

  // 흙길
  const rp = [], ri = [];
  for (let z = z0, k = 0; z > z1 + 150; z -= 1.2, k++) {
    const x = pathX(z), e = .95 + Math.sin(z * .9) * .12;
    for (const s of [-1, 0, 1]) rp.push(x + s * e, height(x + s * e, z) + .05 + (s ? 0 : .02), z);
    if (k) { const a = k * 3; ri.push(a - 3, a - 2, a, a - 2, a + 1, a, a - 2, a - 1, a + 1, a - 1, a + 2, a + 1); }
  }
  const pg = new T.BufferGeometry();
  pg.setAttribute("position", new T.Float32BufferAttribute(rp, 3));
  pg.setIndex(ri);
  pg.computeVertexNormals();
  const road = new T.Mesh(pg, toon(0xf1d9a0));
  road.receiveShadow = true;
  land.add(road);

  // 나무와 풀, 꽃, 돌: 길이 방향으로 나눠 담아 안 보이는 것은 그리지 않습니다.
  const free = (x, z, m) => Math.abs(x - pathX(z)) > m && clear.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + m * .3);
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), s3 = new T.Vector3();
  const many = (geo, mat, list, shadow) => {
    if (!list.length) return;
    const o = new T.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z, a, b, d, turn, color], i) => {
      o.setMatrixAt(i, m4.compose(v.set(x, y, z), q4.setFromAxisAngle(up, turn), s3.set(a, b, d)));
      o.setColorAt(i, c.set(color));
    });
    o.castShadow = shadow;
    o.receiveShadow = true;
    o.computeBoundingSphere();
    land.add(o);
  };
  const facet = q => { q = q.toNonIndexed(); q.computeVertexNormals(); return q; };
  const G = {
    trunk: new T.CylinderGeometry(1, 1.25, 1, 7), leaf: new T.SphereGeometry(1, 11, 8), cone: facet(new T.ConeGeometry(1, 1, 7)),
    rock: new T.DodecahedronGeometry(1, 0), blade: new T.ConeGeometry(.06, 1, 4), dot: new T.SphereGeometry(1, 7, 5),
  };
  const plain = toon(0xffffff), stone = toon(0xffffff), leaf = toon(0xffffff), blade = toon(0xffffff);
  for (const [mat, k] of [[leaf, .035], [blade, .28]]) {   // 바람에 흔들림
    mat.onBeforeCompile = s => {
      s.uniforms.wind = wind;
      s.vertexShader = "uniform float wind;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        { vec3 o = instanceMatrix[3].xyz; transformed.x += sin(wind * 1.7 + o.x * .35 + o.z * .25) * ${k.toFixed(3)} * (position.y + .5); }`);
    };
    mat.customProgramCacheKey = () => "wind" + k;
  }
  const pick = l => l[r() * l.length | 0], CH = 60;
  for (let a = z0; a > z1; a -= CH) {
    const trunk = [], tops = [], pine = [], rocks = [], grass = [], flowers = [];
    const near = a > z1 + 140;
    for (let i = 0; i < (near ? 46 : 26); i++) {
      const z = a - r() * CH, x = pathX(z) + (r() < .5 ? -1 : 1) * (9 + r() ** 1.5 * 62), y = height(x, z), k = 1.7 + r() * 1.5;
      if (!free(x, z, 9) || y > 15) continue;
      if (r() < .42) {
        trunk.push([x, y + .4 * k, z, .1 * k, k, .1 * k, 0, 0x7a5a46]);
        const n = pick([0x2f7f63, 0x3a9070, 0x2a6f62]);
        for (const [h, w2, t] of [[1.05, .95, 1.25], [1.7, .72, 1.05], [2.25, .46, .9]]) pine.push([x, y + h * k * .85, z, w2 * k * .8, t * k * .8, w2 * k * .8, r() * 6, n]);
      } else {
        trunk.push([x, y + .5 * k, z, .1 * k, 1.1 * k, .1 * k, 0, 0x8a6550]);
        const n = pick(LEAF);
        tops.push([x, y + 1.35 * k, z, .72 * k, .66 * k, .72 * k, 0, n], [x + .34 * k, y + 1.78 * k, z + .12 * k, .46 * k, .44 * k, .46 * k, 0, n], [x - .4 * k, y + 1.6 * k, z + .1 * k, .42 * k, .4 * k, .42 * k, 0, n]);
      }
    }
    for (let i = 0; i < 14; i++) {
      const z = a - r() * CH, x = pathX(z) + (r() < .5 ? -1 : 1) * (3 + r() * 28), k = .2 + r() * .6;
      if (free(x, z, 2.2)) rocks.push([x, height(x, z) + k * .25, z, k, k * .72, k, r() * 6, 0xa7b0ba]);
    }
    if (near) for (let i = 0; i < 620; i++) {
      const z = a - r() * CH, x = pathX(z) + (r() < .5 ? -1 : 1) * (1.4 + r() ** 1.6 * 24), y = height(x, z);
      if (i % 3) { const h = .22 + r() * .34; grass.push([x, y + h / 2, z, 1, h, 1, r() * 6, pick(GRASS)]); }
      else flowers.push([x, y + .1, z, .085, .07, .085, 0, pick(FLOWER)]);
    }
    many(G.trunk, plain, trunk, true);
    many(G.leaf, leaf, tops, true);
    many(G.cone, plain, pine, true);
    many(G.rock, stone, rocks, true);
    many(G.blade, blade, grass, false);
    many(G.dot, plain, flowers, false);
  }

  // 눈 덮인 산: 흔든 원뿔
  const cone = (x, z, R, H, seed) => {
    const q = new T.ConeGeometry(R, H, 9, 4).toNonIndexed(), p = q.attributes.position, cc = [];
    for (let i = 0; i < p.count; i++) if (p.getY(i) < H / 2 - .01) {
      const t = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .16 * Math.sin(t * 3 + seed) + .08 * Math.sin(p.getY(i) * .3 + t * 5);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    const lo = C([0x5f86a8, 0x6d7fae, 0x4f8a94][seed % 3]);
    for (let i = 0; i < p.count; i += 3) {
      const e = Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) > H * .27 ? SNOW : lo;
      for (let k = 0; k < 3; k++) cc.push(e.r, e.g, e.b);
    }
    q.setAttribute("color", new T.Float32BufferAttribute(cc, 3));
    q.computeVertexNormals();
    const o = new T.Mesh(q, peak);
    o.position.set(x, H / 2 - 6, z);
    land.add(o);
  };
  const peak = toon(0xffffff, { vertexColors: true });
  let n = 0;
  for (let z = 20; z > z1; z -= 58) for (const s of [-1, 1]) cone(pathX(z) + s * (125 + r() * 45), z - r() * 30, 34 + r() * 20, 46 + r() * 34, n++);
  for (let i = -2; i < 3; i++) cone(i * 62 + r() * 20, z1 + 18 - r() * 20, 40 + r() * 16, 62 + r() * 36, n++);
  return { land, wind, dispose() { land.traverse(o => { o.geometry?.dispose(); o.isInstancedMesh && o.dispose(); }); } };
}
