// 언덕 곳곳에 놓이는 작은 모형들. MonStar처럼 음영을 세 단계로 나누고 외곽선을 두릅니다.
// 새 모형을 만들면 TOYS에 넣고, admin.js의 TOYS에도 이름을 적어 주세요.
import * as T from "./three.module.min.js";

const Y = 0xffc61a, ORANGE = 0xe8730c, INK = 0x17130a, WOOD = 0xd9a05b;
const ramp = new T.DataTexture(new Uint8Array([125, 195, 255]), 3, 1, T.RedFormat);
ramp.minFilter = ramp.magFilter = T.NearestFilter;
ramp.needsUpdate = true;
const toon = (color, more) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...more });
const mats = {};
const mat = c => mats[c] ??= toon(c);
function mesh(geo, color, x = 0, y = 0, z = 0, parent) {
  const m = new T.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
const live = m => { m.userData.live = true; return m; };   // 따로 움직이는 조각

// 외곽선: 표면을 바깥으로 조금 부풀려 뒷면만 그립니다. 색은 검정이 아니라 자기 색을 진하게 씁니다.
const inkLine = new T.ShaderMaterial({
  side: T.BackSide, uniforms: { grow: { value: .02 } },
  vertexShader: "attribute vec3 out3;attribute vec3 color;varying vec3 c;uniform float grow;void main(){c=color;vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*out3)*grow*min(1.,distance(cameraPosition,w.xyz)/7.);gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader: "varying vec3 c;void main(){gl_FragColor=vec4(sqrt(c)*.3*vec3(1.,.86,.8),1.);}",
});
const painted = toon(0xffffff, { vertexColors: true });
function outlined(pos, nor, col) {
  const geo = new T.BufferGeometry(), sum = new Map(), out = new Float32Array(pos.length);
  const key = i => `${Math.round(pos[i] * 500)},${Math.round(pos[i + 1] * 500)},${Math.round(pos[i + 2] * 500)}`;
  for (let i = 0; i < pos.length; i += 3) {          // 모서리가 벌어지지 않게 같은 자리의 방향을 모읍니다.
    const k = key(i), v = sum.get(k) || [0, 0, 0];
    for (let j = 0; j < 3; j++) v[j] += nor[i + j];
    sum.set(k, v);
  }
  for (let i = 0; i < pos.length; i += 3) out.set(sum.get(key(i)), i);
  for (const [n, a] of [["position", pos], ["normal", nor], ["color", col], ["out3", out]]) geo.setAttribute(n, new T.BufferAttribute(a, 3));
  const one = new T.Mesh(geo, painted), edge = new T.Mesh(geo, inkLine);
  one.castShadow = one.receiveShadow = true;
  edge.raycast = () => {};
  one.add(edge);
  return one;
}
// 함께 움직이는 조각들을 한 덩어리로 합쳐 그리는 횟수를 줄이고, 외곽선을 두릅니다.
function flatten(m, matrix) {
  const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone());
  if (matrix) g.applyMatrix4(matrix);
  const { r, g: gr, b } = m.material.color, n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set([r, gr, b], i * 3);
  return [g.attributes.position.array, g.attributes.normal.array, c];
}
function bake(group) {
  const all = [[], [], []];
  for (const m of [...group.children]) {
    if (m.isGroup) { bake(m); continue; }
    if (!m.isMesh || m.userData.done || m.material.transparent) continue;
    if (m.userData.live) {
      const one = outlined(...flatten(m));
      m.geometry = one.geometry;
      m.material = one.material;
      m.userData.done = true;
      m.add(one.children[0]);
      continue;
    }
    m.updateMatrix();
    flatten(m, m.matrix).forEach((a, i) => all[i].push(a));
    group.remove(m);
  }
  if (!all[0].length) return;
  const join = list => { const out = new Float32Array(list.reduce((a, l) => a + l.length, 0)); let i = 0; for (const l of list) { out.set(l, i); i += l.length; } return out; };
  const one = outlined(...all.map(join));
  one.userData.done = true;
  group.add(one);
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const ball = (r, n = 20) => new T.SphereGeometry(r, n, Math.ceil(n * .7));
const tube = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);

/* ---------- 칸 위의 작은 모형들: (그룹) => 매 프레임 함수(t) ---------- */
function road(g) {
  const sea = mesh(tube(.98, .98, .06, 40), 0x3b9ed8, 0, .03, 0, g);
  sea.scale.z = .78;
  const land = mesh(ball(.86, 32), 0x4fae4a, 0, .04, 0, g);
  land.scale.set(1, .16, .68);
  mesh(new T.ConeGeometry(.36, .5, 9), 0x3c8a3d, 0, .36, 0, g);
  mesh(new T.ConeGeometry(.15, .21, 9), 0xffffff, 0, .51, 0, g);
  const ring = mesh(new T.TorusGeometry(.62, .045, 8, 48), 0x2b2b30, 0, .13, 0, g);
  ring.rotation.x = Math.PI / 2;
  ring.scale.y = .66;
  const car = new T.Group();
  g.add(car);
  mesh(box(.24, .09, .13), 0xe23b2e, 0, .07, 0, car);
  mesh(box(.13, .08, .11), 0xffffff, -.01, .15, 0, car);
  for (const x of [-.07, .07]) for (const z of [-.065, .065]) {
    const w = mesh(tube(.035, .035, .03, 10), INK, x, .03, z, car);
    w.rotation.x = Math.PI / 2;
  }
  return t => {
    const a = t * .7;
    car.position.set(Math.cos(a) * .62, .15, Math.sin(a) * .41);
    car.rotation.y = Math.atan2(-Math.cos(a) * .41, -Math.sin(a) * .62);
  };
}
function monstar(g) {
  mesh(tube(.92, .92, .05, 6), 0x2f7d6b, 0, .025, 0, g);
  const pet = new T.Group();
  g.add(pet);
  const L = 0xd9c8f2;
  mesh(ball(.33), L, 0, .42, 0, pet).scale.set(1, .85, 1.15);
  mesh(ball(.27), 0xf3ecff, 0, .8, .2, pet);
  for (const x of [-.13, .13]) {
    const ear = mesh(new T.ConeGeometry(.07, .24, 8), L, x, 1.07, .14, pet);
    ear.rotation.z = -x * 2;
    mesh(ball(.045, 12), INK, x * .85, .82, .44, pet);
    for (const z of [-.2, .22]) mesh(tube(.07, .08, .24, 10), L, x * 1.2, .15, z, pet);
  }
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? .1 : .22, a = i * Math.PI / 5 + Math.PI / 2;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = live(mesh(new T.ExtrudeGeometry(s, { depth: .07, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), 0xffd53d, .5, 1.2, .1, g));
  return t => {
    pet.position.y = Math.abs(Math.sin(t * 2.4)) * .09;
    pet.rotation.y = Math.sin(t * .8) * .35;
    star.rotation.y = t * 1.6;
    star.position.y = 1.2 + Math.sin(t * 2) * .06;
  };
}
function rattle(g) {
  mesh(tube(.92, .92, .05, 6), 0xbfe0b4, 0, .025, 0, g);
  const parts = [...Array(13)].map((_, i) =>
    live(mesh(ball(i ? .17 - i * .006 : .2, 14), i === 12 ? 0xf2b233 : i % 3 === 2 ? 0xf7e3bd : 0xd9402a, 0, 0, 0, g)));
  for (const z of [-.09, .09]) mesh(ball(.045, 10), INK, .13, .1, z, parts[0]);
  return t => parts.forEach((p, i) => {
    const a = t * .55 - i * .29;
    const r = .56 + Math.sin(a * 3) * .09;
    p.position.set(Math.cos(a) * r, .2 + (i ? 0 : .12) + (i === 12 ? .08 + Math.sin(t * 22) * .03 : 0), Math.sin(a) * r);
    if (!i) p.rotation.y = -a - Math.PI / 2;
  });
}
function putting(g) {
  mesh(tube(.92, .92, .05, 6), 0x3f9b46, 0, .025, 0, g);
  mesh(tube(.08, .08, .02, 20), INK, .66, .055, .28, g);
  mesh(tube(.012, .012, .7, 8), 0xffffff, .66, .4, .28, g);
  mesh(box(.24, .15, .015), 0xe23b2e, .78, .67, .28, g);
  for (const x of [-.42, -.14]) mesh(box(.09, .62, .09), WOOD, x, .36, -.22, g);
  mesh(box(.44, .4, .22), 0x2f5fa8, -.28, .84, -.22, g);
  mesh(ball(.15), WOOD, -.28, 1.18, -.2, g);
  mesh(tube(.17, .17, .05, 18), 0xffffff, -.28, 1.27, -.18, g);
  const arm = new T.Group();
  arm.position.set(-.28, .95, -.02);
  g.add(arm);
  mesh(box(.05, .72, .05), WOOD, 0, -.36, .1, arm);
  mesh(box(.19, .07, .07), INK, 0, -.8, .1, arm);
  const putt = live(mesh(ball(.055, 14), 0xffffff, 0, .1, 0, g));
  return t => {
    const c = t % 4, hit = 1.3;
    arm.rotation.z = c < 1 ? -.55 * c : c < 1.6 ? -.55 + (c - 1) / .6 * 1 : .45 * Math.max(0, 1 - (c - 1.6));
    const k = Math.min(1, Math.max(0, (c - hit) / 1.5)), e = 1 - (1 - k) ** 2;
    putt.position.set(-.17 + e * .83, k === 1 ? .03 : .105, .08 + e * .2);
    putt.visible = c < 3.2;
  };
}
function soccer(g) {
  mesh(box(1.5, .05, 1), 0x3f9b46, 0, .025, 0, g);
  mesh(box(.02, .01, 1), 0xffffff, 0, .055, 0, g);
  for (const s of [-1, 1]) {
    for (const z of [-.22, .22]) mesh(tube(.018, .018, .3, 8), 0xffffff, s * .74, .2, z, g);
    mesh(box(.035, .035, .47), 0xffffff, s * .74, .35, 0, g);
  }
  const bot = color => {
    const b = new T.Group();
    g.add(b);
    mesh(box(.27, .2, .23), color, 0, .17, 0, b);
    mesh(box(.02, .08, .15), 0xffffff, .14, .2, 0, b);
    for (const z of [-.13, .13]) {
      const w = mesh(tube(.08, .08, .04, 14), INK, 0, .12, z, b);
      w.rotation.x = Math.PI / 2;
    }
    return b;
  };
  const a = bot(0xf4f0e6), b = bot(0xe23b2e), o = live(mesh(ball(.085, 14), 0xff8a1f, 0, .14, 0, g));
  return t => {
    const x = Math.sin(t * .9) * .45, z = Math.sin(t * 1.7) * .26;
    o.position.set(x, .14, z);
    o.rotation.set(t * 3, 0, -t * 3);
    a.position.set(-.38 + x * .5, 0, z * .8 - .08);
    b.position.set(.38 + x * .5, 0, z * .7 + .08);
    a.rotation.y = -Math.atan2(z - a.position.z, x - a.position.x);
    b.rotation.y = -Math.atan2(z - b.position.z, x - b.position.x);
  };
}
function crane(g) {
  mesh(box(1.15, .12, .95), 0xd6336c, 0, .06, 0, g);
  for (const x of [-.53, .53]) for (const z of [-.43, .43]) mesh(box(.05, 1.15, .05), 0xffffff, x, .68, z, g);
  mesh(box(1.15, .07, .95), 0xd6336c, 0, 1.28, 0, g);
  const colors = [0x39b6e8, 0xff5a4e, 0x7ac943, 0xffffff, 0xff9ac1];
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, r = .085 * Math.sqrt(i) + .02;
    mesh(ball(.09, 10), colors[i % 5], Math.cos(a) * r * 1.15, .19 + (i < 5 ? .08 : 0), Math.sin(a) * r, g);
  }
  const claw = new T.Group();
  g.add(claw);
  mesh(tube(.013, .013, .4, 6), INK, 0, .28, 0, claw);
  mesh(tube(.08, .08, .08, 14), 0x8d949c, 0, .07, 0, claw);
  const fingers = [0, 1, 2].map(i => {
    const h = new T.Group();
    h.rotation.y = i * Math.PI * 2 / 3;
    claw.add(h);
    const f = new T.Group();
    f.position.set(.06, .05, 0);
    h.add(f);
    mesh(box(.03, .2, .05), 0x8d949c, 0, -.09, 0, f);
    return f;
  });
  const prize = live(mesh(ball(.09, 10), 0xffd53d, 0, -.12, 0, claw));
  return t => {
    const c = (t % 6) / 6, down = Math.max(0, Math.sin(c * Math.PI * 2 - .4));
    claw.position.set(Math.sin(t * Math.PI / 3) * .26, .82 - down * .38, Math.cos(t * Math.PI / 3) * .16);
    const shut = c > .32 && c < .85;
    for (const f of fingers) f.rotation.z = shut ? -.35 : .45;
    prize.visible = shut;
  };
}
// 새 프로젝트에 고를 수 있는 기본 모형
function book(g) {
  for (const s of [-1, 1]) {
    const c = new T.Group();
    c.rotation.z = s * .16;
    g.add(c);
    mesh(box(.72, .05, 1), 0x2f5fa8, s * .37, .06, 0, c);
    mesh(box(.66, .09, .92), 0xffffff, s * .35, .12, 0, c);
    for (let i = 0; i < 4; i++) mesh(box(.44, .01, .05), 0x9a9486, s * .36, .17, -.27 + i * .18, c);
  }
  const page = new T.Group();
  page.position.y = .16;
  g.add(page);
  mesh(box(.64, .012, .9), 0xfff3d1, .32, 0, 0, page);
  return t => { page.rotation.z = .2 + (1 - Math.cos((t % 4) / 4 * Math.PI)) / 2 * (Math.PI - .4); };
}
function phone(g) {
  const p = new T.Group();
  p.position.y = .82;
  p.rotation.x = -.25;
  g.add(p);
  mesh(box(.74, 1.3, .1), INK, 0, 0, 0, p);
  mesh(box(.64, 1.12, .02), 0x8fd6ee, 0, .02, .055, p);
  const icons = [0xe23b2e, 0x4fae4a, 0xffd53d, 0x2f5fa8, 0xff8a1f, 0xffffff].map((c, i) =>
    live(mesh(box(.15, .15, .04), c, (i % 3 - 1) * .2, .3 - (i > 2 ? .25 : 0), .08, p)));
  return t => {
    p.rotation.y = Math.sin(t * .9) * .4;
    icons.forEach((m, i) => { m.position.z = .08 + Math.max(0, Math.sin(t * 2.4 - i * .8)) * .1; });
  };
}
function chart(g) {
  mesh(box(1.35, .06, .8), 0xffffff, 0, .03, 0, g);
  const bars = [0x4fae4a, 0x2f5fa8, 0xe23b2e, 0xff8a1f].map((c, i) => live(mesh(box(.22, 1, .3), c, -.45 + i * .3, .5, 0, g)));
  return t => bars.forEach((b, i) => {
    const h = .45 + i * .15 + Math.sin(t * 1.4 + i) * .18;
    b.scale.y = h;
    b.position.y = .06 + h / 2;
  });
}
function vote(g) {
  mesh(box(1, .8, .8), 0x2f5fa8, 0, .42, 0, g);
  mesh(box(1.1, .1, .9), 0xffffff, 0, .86, 0, g);
  mesh(box(.5, .02, .1), INK, 0, .92, 0, g);
  mesh(new T.TorusGeometry(.17, .045, 8, 20), 0xe23b2e, 0, .42, .41, g);
  const slip = live(mesh(box(.36, .5, .03), 0xffffff, 0, 1.3, 0, g));
  return t => { slip.position.y = 1.5 - (t * .5 % 1) * .75; slip.rotation.y = Math.sin(t) * .1; };
}
function board(g) {
  mesh(box(1.5, 1.1, .08), 0xd9a05b, 0, .85, 0, g);
  for (const x of [-.6, .6]) mesh(box(.08, .5, .08), 0x8a6550, x, .2, 0, g);
  const notes = [0xffd53d, 0xff9ac1, 0x8fd6ee, 0x9be08a, 0xffb23f, 0xffffff].map((c, i) =>
    live(mesh(box(.34, .34, .03), c, (i % 3 - 1) * .45, 1.1 - (i > 2 ? .48 : 0), .07, g)));
  return t => notes.forEach((n, i) => { n.rotation.z = Math.sin(t * 1.6 + i * 1.7) * .13; });
}
function blocks(g) {
  const all = [0xe23b2e, 0x4fae4a, 0x2f5fa8, 0xffd53d, 0xff8a1f].map((c, i) =>
    live(mesh(box(.42, .42, .42), c, 0, .23, 0, g)));
  return t => all.forEach((b, i) => {
    const row = i < 3 ? 0 : 1;
    b.position.set(row ? (i - 3.5) * .5 : (i - 1) * .5, .23 + row * .44 + Math.max(0, Math.sin(t * 1.8 - i * 1.1)) * .22, 0);
    b.rotation.y = Math.sin(t * .9 + i) * .25;
  });
}
// 스케치북 속 그림이 3D로 튀어나와 춤춥니다 (그림아 움직여라).
function drawing(g) {
  mesh(box(1.5, 1.6, .06), 0xfffaf0, 0, .84, -.48, g);
  mesh(box(1.5, .1, .1), 0xd9402a, 0, 1.66, -.48, g);
  const pencil = (w, h, x, y, turn = 0) => { mesh(box(w, h, .02), INK, x, y, -.44, g).rotation.z = turn; };
  const ring = mesh(new T.TorusGeometry(.2, .025, 6, 24), INK, -.42, 1.24, -.44, g);
  ring.scale.z = .5;
  pencil(.035, .36, -.42, .86);
  pencil(.4, .035, -.42, .9, .35);
  pencil(.035, .34, -.52, .54, -.35);
  pencil(.035, .34, -.32, .54, .35);
  const kid = new T.Group(), SKIN = 0xffd3a8, RED = 0xe8452f, BLUE = 0x3a6fc4;
  kid.position.set(.22, 0, .22);
  g.add(kid);
  mesh(tube(.17, .22, .42, 14), RED, 0, .56, 0, kid);
  mesh(ball(.08, 10), 0xffd53d, 0, .58, .19, kid).scale.z = .4;
  const head = new T.Group();
  head.position.y = 1.02;
  kid.add(head);
  mesh(ball(.3), SKIN, 0, 0, 0, head);
  mesh(ball(.31), 0x7a4a2b, 0, .07, -.05, head).scale.set(1, .92, .95);
  for (const x of [-.1, .1]) mesh(ball(.04, 10), INK, x, -.02, .28, head);
  const limb = (color, tip, x, y, len) => {
    const l = new T.Group();
    l.position.set(x, y, 0);
    kid.add(l);
    mesh(tube(.065, .06, len, 10), color, 0, -len / 2, 0, l);
    mesh(ball(.085, 10), tip, 0, -len, 0, l);
    return l;
  };
  const arms = [-1, 1].map(s => limb(SKIN, SKIN, s * .18, .72, .34)), legs = [-1, 1].map(s => limb(BLUE, INK, s * .1, .4, .3));
  return t => {
    const b = Math.sin(t * 5);
    kid.position.y = .02 + Math.abs(b) * .12;
    kid.rotation.y = Math.sin(t * 1.2) * .5;
    head.rotation.z = b * .14;
    arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 2 + b * .6; });
    legs.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * (.15 + Math.max(0, i ? b : -b) * .5); });
  };
}
const TOYS = { drawing, road, monstar, rattle, putting, soccer, crane, book, phone, chart, vote, board, blocks };

// 가운데 칸: 예전 홈페이지(CODEME.KR)에 손으로 그려 넣었던 주황 로봇
function robot(g) {
  mesh(tube(.33, .25, .55, 7), ORANGE, 0, .66, 0, g);
  mesh(tube(.345, .345, .07, 7), 0xffb23f, 0, .92, 0, g);
  for (let i = -1; i < 2; i++) mesh(box(.06, .3, .03), 0xc81f3a, i * .11, .64, .27, g);
  const head = new T.Group();
  head.position.y = 1.14;
  g.add(head);
  mesh(box(.42, .34, .36), 0x8fd6ee, 0, 0, 0, head);
  for (const x of [-.09, .09]) mesh(box(.045, .14, .02), INK, x, .01, .185, head);
  for (const x of [-.13, .13]) mesh(tube(.05, .05, .4, 10), ORANGE, x, .2, 0, g);
  const arms = [-1, 1].map(s => {
    const a = new T.Group();
    a.position.set(s * .33, .84, 0);
    g.add(a);
    mesh(tube(.05, .05, .42, 10), ORANGE, 0, -.2, 0, a);
    mesh(ball(.085, 12), ORANGE, 0, -.42, 0, a);
    return a;
  });
  return (t, look) => {
    head.rotation.set(look.y * .3, look.x * .8, 0);
    arms[0].rotation.z = -2.5 + Math.sin(t * 6) * .28;
    arms[1].rotation.z = .35 + Math.sin(t * 1.5) * .08;
  };
}

export { TOYS, Y, ORANGE, INK, WOOD, ramp, toon, mesh, live, bake, box, ball, tube, robot };
