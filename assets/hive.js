// 첫 화면의 3D 벌집. 옛 CodeBee 로고(검은 칸 하나를 여섯 칸이 둘러싼 모양)를 그대로 세웠습니다.
// 칸에 넣을 프로젝트는 아래쪽 소개 목록에서 data-cell(칸 번호)과 data-toy(모형 이름)로 고릅니다.
import * as T from "./three.module.min.js";

const $ = (s, el = document) => el.querySelector(s);
const hero = $(".hero"), canvas = $("#hive"), panel = $("#panel"), tag = $("#tag"), chips = $("#chips");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const Y = 0xffc61a, ORANGE = 0xe8730c, INK = 0x17130a, WOOD = 0xd9a05b;
const mats = {};
const mat = c => mats[c] ??= new T.MeshStandardMaterial({ color: c, roughness: .62 });
function mesh(geo, color, x = 0, y = 0, z = 0, parent) {
  const m = new T.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
const live = m => { m.userData.live = true; return m; };   // 따로 움직이는 조각
// 함께 움직이는 조각들을 한 덩어리로 합쳐 그리는 횟수를 줄입니다.
const painted = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
function bake(group) {
  const pos = [], nor = [], col = [];
  for (const m of [...group.children]) {
    if (m.isGroup) { bake(m); continue; }
    if (!m.isMesh || m.userData.live || m.children.length || m.material.transparent) continue;
    m.updateMatrix();
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
    const { r, g: gr, b } = m.material.color, n = g.attributes.position.count;
    pos.push(g.attributes.position.array);
    nor.push(g.attributes.normal.array);
    for (let i = 0; i < n; i++) col.push(r, gr, b);
    group.remove(m);
  }
  if (!pos.length) return;
  const join = list => { const out = new Float32Array(list.reduce((a, l) => a + l.length, 0)); let i = 0; for (const l of list) { out.set(l, i); i += l.length; } return out; };
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(join(pos), 3));
  geo.setAttribute("normal", new T.BufferAttribute(join(nor), 3));
  geo.setAttribute("color", new T.BufferAttribute(new Float32Array(col), 3));
  const one = new T.Mesh(geo, painted);
  one.castShadow = one.receiveShadow = true;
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
const TOYS = { road, monstar, rattle, putting, soccer, crane, book, phone, chart };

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
function makeBee() {
  const b = new T.Group(), body = new T.Group();
  b.add(body);
  mesh(ball(.2), 0xffd21f, 0, 0, 0, body).scale.set(1.35, 1, 1);
  for (const x of [-.12, .02]) {
    const s = mesh(tube(.206, .206, .065, 28), INK, x, 0, 0, body);
    s.rotation.z = Math.PI / 2;
    if (x < 0) s.scale.set(.93, 1, .93);
  }
  mesh(new T.ConeGeometry(.045, .14, 8), INK, -.31, 0, 0, body).rotation.z = Math.PI / 2;
  for (const z of [-.085, .085]) {
    mesh(ball(.055, 12), 0xffffff, .2, .06, z, body);
    mesh(ball(.03, 10), INK, .245, .065, z, body);
    mesh(tube(.01, .01, .16, 6), INK, .19, .22, z * .7, body).rotation.z = -.4;
  }
  const wm = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .78, side: T.DoubleSide });
  const wings = [-1, 1].map(s => {
    const h = new T.Group(), w = new T.Mesh(new T.CircleGeometry(.2, 20), wm);
    h.position.set(0, .17, 0);
    w.rotation.x = -Math.PI / 2;
    w.position.z = s * .2;
    w.scale.set(.72, 1.05, 1);
    h.add(w);
    body.add(h);
    return h;
  });
  return { b, body, wings };
}

/* ---------- 벌집 ---------- */
const R = 1.2, GAP = R * Math.sqrt(3) * 1.06;
function hexGeo(r, h, bevel) {
  const s = new T.Shape();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new T.ExtrudeGeometry(s, { depth: h, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  g.rotateX(-Math.PI / 2);
  return g;
}
// 로고와 같은 배치. 각도는 오른쪽이 0도, 위쪽이 90도
const PLAN = [120, 60, 0, 300, 240, 180].map((at, i) => ({ slot: i + 1, at, color: i === 1 ? ORANGE : Y }));

function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  let ratio = Math.min(devicePixelRatio || 1, 1.75);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new T.HemisphereLight(0xffffff, 0xf0a800, 2.1));
  const sun = new T.DirectionalLight(0xfff4d8, 2.9);
  sun.position.set(-4, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
  sun.shadow.normalBias = .03;
  scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: 0x8a4b00, opacity: .3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.42;
  floor.receiveShadow = true;
  scene.add(floor);

  const hive = new T.Group();
  scene.add(hive);
  const rim = hexGeo(R * 1.02, .34, .05), top = hexGeo(R * .84, .3, .05);
  function cell(color) {
    const g = new T.Group();
    mesh(rim, INK, 0, -.36, 0, g);
    mesh(top, color, 0, -.2, 0, g);
    hive.add(g);
    return g;
  }
  const middle = cell(INK), bot = new T.Group();
  bot.position.y = .15;
  bot.scale.setScalar(1.3);
  middle.add(bot);
  const moveBot = robot(bot);
  bake(middle);

  const cells = PLAN.map((p, i) => {
    const a = p.at * Math.PI / 180, g = cell(p.color), toy = new T.Group();
    toy.position.y = .15;
    g.add(toy);
    const c = { ...p, i, g, toy, dir: new T.Vector3(Math.cos(a), 0, -Math.sin(a)), lift: 0, show: 1, move: null, src: null };
    bake(g);
    g.traverse(o => { o.userData.cell = c; });
    return c;
  });
  const bee = makeBee();
  bake(bee.b);
  bee.b.scale.setScalar(1.15);
  scene.add(bee.b);
  const beeAt = new T.Vector3(1, 4, 3);

  /* 공개 설정: 숨긴 프로젝트의 칸은 비워 둡니다. */
  const isOpen = c => !!c.src && !c.src.closest("[hidden], .off");
  for (const c of cells) {
    c.chip = document.createElement("button");
    c.chip.type = "button";
    c.chip.addEventListener("click", () => select(c));
    c.chip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover(c); });
    c.chip.addEventListener("pointerleave", () => hover(null));
    c.chip.addEventListener("focus", () => hover(c));
    c.chip.addEventListener("blur", () => hover(null));
    chips.append(c.chip);
  }
  function sync() {
    if (picked) select(null);
    for (const c of cells) {
      c.src = $(`[data-cell="${c.slot}"]`);
      const name = c.src ? c.src.dataset.toy || "book" : "";
      if (name !== c.name) {
        c.name = name;
        c.toy.traverse(o => o.geometry?.dispose());
        c.toy.clear();
        c.move = name ? (TOYS[name] || book)(c.toy) : null;
        bake(c.toy);
        c.toy.traverse(o => { o.userData.cell = c; });
      }
      c.open = isOpen(c);
      c.toy.visible = c.open;
      c.title = c.src ? $("h3", c.src).textContent.trim() : "";
      c.chip.textContent = c.title;
      c.chip.hidden = !c.open;
    }
    draw();
  }

  /* 고르기 */
  let picked = null, over = null, turn = 0, spin = 0, dragging = null, wide = true;
  const look = new T.Vector2(), lookTo = new T.Vector2();
  function hover(c) {
    if (c && !c.open) c = null;
    if (over === c) return;
    over = c;
    canvas.style.cursor = c ? "pointer" : "";
    tag.textContent = c ? c.title : "";
    draw();
  }
  function select(c) {
    const from = picked;
    picked = c;
    shift();
    hero.classList.toggle("picked", !!c);
    panel.hidden = !c;
    for (const k of cells) k.chip.setAttribute("aria-pressed", k === c);
    if (c) {
      const link = $("h3 a", c.src);
      $("h2", panel).textContent = c.title;
      $("p", panel).textContent = $("p:not(.meta)", c.src).textContent;
      const go = $("a", panel);
      go.href = link.href;
      go.textContent = link.host === location.host ? "바로 열기" : "GitHub에서 보기";
      panel.focus({ preventScroll: true });
      hover(null);
    } else if (from) from.chip.focus({ preventScroll: true });
    draw();
  }
  $("button", panel).addEventListener("click", () => select(null));
  addEventListener("keydown", e => { if (e.key === "Escape" && picked) select(null); });

  const ray = new T.Raycaster(), at = new T.Vector2();
  function hit(e) {
    const r = canvas.getBoundingClientRect();
    at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(at, camera);
    const f = ray.intersectObject(hive, true).find(h => h.object.visible);
    return f?.object.userData.cell || null;
  }
  canvas.addEventListener("pointerdown", e => {
    dragging = { x: e.clientX, x0: e.clientX, y0: e.clientY, far: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (dragging) {
      if (Math.hypot(e.clientX - dragging.x0, e.clientY - dragging.y0) > 7) dragging.far = true;
      if (dragging.far) {
        spin = (e.clientX - dragging.x) * .006;
        turn += spin;
        hover(null);
        draw();
      }
      dragging.x = e.clientX;
    } else if (e.pointerType === "mouse") hover(hit(e));
  });
  canvas.addEventListener("pointerup", e => {
    if (dragging && !dragging.far) {
      const c = hit(e);
      select(c && c.open && c !== picked ? c : null);
    }
    dragging = null;
  });
  canvas.addEventListener("pointercancel", () => { dragging = null; });
  canvas.addEventListener("pointerleave", () => { if (!dragging) hover(null); });
  hero.addEventListener("pointermove", e => lookTo.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));

  /* 화면 크기와 카메라 */
  const eye = new T.Vector3(), aim = new T.Vector3(), eyeTo = new T.Vector3(), aimTo = new T.Vector3(), v = new T.Vector3();
  let W = 1, H = 1;
  function shift() {
    // 넓은 화면은 오른쪽, 좁은 화면은 글 아래에 벌집을 둡니다.
    camera.setViewOffset(W, H, wide ? -W * .225 : 0, wide ? -H * .02 : -H * (picked ? .055 : .045), W, H);
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    wide = W >= 820;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    shift();
    draw();
  }
  function frameCamera() {
    const per = 2 * Math.tan(Math.PI / 12), span = picked ? (wide ? 3.1 : 3.2) : 6.9;
    const d = Math.max(span / (per * camera.aspect * (wide ? .5 : .96)), span * .88 / (per * (wide ? .86 : .56)));
    if (picked) picked.g.getWorldPosition(aimTo).add(v.set(0, .45, 0));
    else aimTo.set(0, .1, 0);
    const tilt = picked ? .62 : .9;
    eyeTo.set(0, Math.sin(tilt), Math.cos(tilt)).multiplyScalar(d).add(aimTo);
  }

  /* 매 프레임 */
  let rest = 1, t = 0, last = 0, born = 0, visible = true, queued = 0, slow = 0;
  const running = () => visible && !document.hidden && !calm.matches;
  function draw() { if (!queued) queued = requestAnimationFrame(frame); }
  function frame(now) {
    queued = 0;
    const still = calm.matches, dt = Math.min(.25, last ? (now - last) / 1000 : .016);
    if (!still && last && now - last > 45 && now - last < 400) { if (++slow === 40 && ratio > 1) { ratio = 1; resize(); } }
    last = now;
    if (!still) { t += dt; born += dt; } else { t = 1.7; born = 9; }
    const ease = k => still ? 1 : 1 - Math.exp(-dt * k);
    if (!dragging && !still) { turn += spin; spin *= Math.exp(-dt * 4); }
    const p = still ? 0 : Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1)));
    look.lerp(lookTo, ease(5));
    hive.rotation.y = turn + (picked || still ? 0 : Math.sin(t * .35) * .1) + look.x * .1 * (picked ? .3 : 1) + p * 1.3;
    hive.rotation.x = picked ? 0 : look.y * .05;

    for (const c of cells) {
      const k = Math.min(1, Math.max(0, (born - .1 - c.i * .09) / .55)), grow = 1 - (1 - k) ** 3;
      c.lift += ((c === over ? .32 : 0) - c.lift) * ease(10);
      c.g.position.copy(c.dir).multiplyScalar(GAP * (1 + p * .75));
      c.g.position.y = c.lift + (1 - grow) * -2.2 + p * (c.i % 2 ? 1.6 : .5);
      c.show += ((picked && picked !== c ? 0 : 1) - c.show) * ease(9);   // 하나를 고르면 나머지는 물러납니다.
      c.g.scale.setScalar(Math.max(.001, grow * c.show));
      c.g.visible = c.show > .02;
      c.g.rotation.set(p * c.dir.z * .8, 0, -p * c.dir.x * .8);
      if (c.open && c.move) c.move(t + c.i * 1.3);
    }
    middle.scale.setScalar(Math.max(.001, rest += ((picked ? 0 : 1) - rest) * ease(9)));
    middle.visible = rest > .02;
    moveBot(t, look);
    hive.updateMatrixWorld();

    // 벌: 고른 칸으로 날아가고, 평소에는 벌집 위를 돕니다.
    const goal = picked || over;
    if (goal) goal.g.getWorldPosition(v).add(eyeTo.set(picked ? -1 : .1, picked ? 1.45 : 1.85, .3));
    else v.set(Math.cos(t * .5) * 2.5, 2 + Math.sin(t * 1.3) * .2, Math.sin(t * .5) * 1.7);
    const dx = v.x - beeAt.x, dz = v.z - beeAt.z;
    beeAt.lerp(v, ease(3.2));
    bee.b.position.copy(beeAt);
    bee.b.position.y += Math.sin(t * 5) * .04;
    if (Math.hypot(dx, dz) > .12) {
      const want = Math.atan2(-dz, dx), d = Math.atan2(Math.sin(want - bee.b.rotation.y), Math.cos(want - bee.b.rotation.y));
      bee.b.rotation.y += d * ease(6);
    }
    bee.wings.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * (.35 + Math.sin(t * 55) * .5); });

    frameCamera();
    if (!eye.lengthSq()) { eye.copy(eyeTo); aim.copy(aimTo); }
    eye.lerp(eyeTo, ease(3.6));
    aim.lerp(aimTo, ease(3.6));
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);

    if (over && !picked) {
      over.g.getWorldPosition(v).add(eyeTo.set(0, 1.5, 0));
      v.project(camera);
      tag.style.transform = `translate(${(v.x + 1) / 2 * W}px, ${(1 - v.y) / 2 * H}px) translate(-50%, -100%)`;
      tag.classList.add("on");
    } else tag.classList.remove("on");
    if (running()) draw(); else last = 0;
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw(); }).observe(hero);
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener("visibilitychange", draw);
  calm.addEventListener("change", draw);
  document.addEventListener("codebee:visibility", sync);
  canvas.addEventListener("webglcontextlost", () => hero.classList.add("flat"));
  resize();
  sync();
  hero.classList.add("ready");
}

try { start(); } catch (e) {
  console.warn("3D 화면을 켤 수 없어 그림으로 보여 줍니다.", e.message);
  hero.classList.add("flat");
}
