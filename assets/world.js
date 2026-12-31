// 홈페이지 전체를 잇는 3D 언덕. 스크롤하면 카메라가 길을 따라가고, 글 묶음마다 정거장이 하나씩 있습니다.
// 정거장은 화면에 있는 글에서 자동으로 만들어집니다. 프로젝트를 더하거나 숨기면 언덕도 따라 바뀝니다.
import * as T from "./three.module.min.js";
import { TOYS, Y, ORANGE, INK, toon, mesh, live, bake, box, tube, robot } from "./toys.js";
import { STEP, clamp, smooth, pathX, height, makeSky, makeLand } from "./land.js";
import { DIM, NEAR, E, C, animal, sculpt } from "./monstar.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement, hero = $(".hero"), canvas = $("#world"), panel = $("#panel"), tag = $("#tag"), chips = $("#chips");
const calm = { matches: false, addEventListener() {} }; // 운영체제 움직임 줄이기 설정과 관계없이 동물들이 움직입니다.
const TAU = Math.PI * 2;

/* ---------- 구역마다 다른 하늘과 빛 ---------- */
const MOODS = {
  hero: { top: 0xffb400, mid: 0xffcb35, low: 0xffeeb4, disc: 0xfffbe6, puff: 0xfff6da, sun: 0xfff0cf, power: 3, sky: 0xfff1cc, fill: 2.2, stars: 0, dim: 0 },
  live: { top: 0x3f9be0, mid: 0x86cbf4, low: 0xe2f5ff, disc: 0xfff6cf, puff: 0xffffff, sun: 0xfff1d6, power: 3, sky: 0xdcefff, fill: 2.2, stars: 0, dim: 0 },
  now: { top: 0x0d1a40, mid: 0x223a70, low: 0x5b6fa8, disc: 0xfdf6d8, puff: 0x4a5f96, sun: 0x9db8ff, power: 1.5, sky: 0x7f96d8, fill: 1.35, stars: 1, dim: .5 },
  tools: { top: 0x43aeb0, mid: 0x9adcc9, low: 0xfff4d2, disc: 0xfffbe6, puff: 0xffffff, sun: 0xfff0cf, power: 2.9, sky: 0xe6fff2, fill: 2.1, stars: 0, dim: 0 },
  history: { top: 0xd1501a, mid: 0xf28c38, low: 0xffd792, disc: 0xfff3c0, puff: 0xffc79a, sun: 0xffd3a0, power: 2.8, sky: 0xffdcb8, fill: 1.9, stars: 0, dim: 0 },
  works: { top: 0x6a4a94, mid: 0xd97a92, low: 0xffd3a0, disc: 0xfff0d0, puff: 0xffc4c4, sun: 0xffd9c0, power: 2.6, sky: 0xf0d0e8, fill: 1.9, stars: .35, dim: 0 },
  contact: { top: 0x2b2558, mid: 0xa8527c, low: 0xffbb62, disc: 0xfff3c0, puff: 0xd98a92, sun: 0xffc890, power: 2.4, sky: 0xd9b0d8, fill: 1.7, stars: .8, dim: .12 },
};
const raw = h => new T.Color().setHex(h, T.LinearSRGBColorSpace);
for (const m of Object.values(MOODS)) {
  m.fog = new T.Color(m.low);
  for (const k of ["top", "mid", "low", "disc"]) m[k] = raw(m[k]);
  for (const k of ["puff", "sun", "sky"]) m[k] = new T.Color(m[k]);
}

/* ---------- 거리함수로 빚은 꿀벌 ---------- */
function makeBee() {
  const b = new T.Group(), body = sculpt([
    { color: "#ffcf1f", c1: "#33203f", pat: "-", k: .06, cell: .022, line: .014, prims: [E(0, 0, 0, .27, .21, .21), E(.23, .04, 0, .17, .165, .17)] },
    { color: "#33203f", cell: .02, line: .01, prims: [E(-.13, 0, 0, .045, .202, .202)] },
    { color: "#33203f", cell: .02, line: .01, prims: [E(.02, 0, 0, .042, .222, .222)] },
    { color: "#33203f", cell: .016, line: .008, prims: [C([-.25, 0, 0], .05, [-.36, -.01, 0], .012)] },
    ...[-1, 1].flatMap(s => [
      { color: "#33203f", cell: .014, line: .006, prims: [C([.28, .17, s * .05], .012, [.36, .3, s * .1], .012), E(.37, .31, s * .105, .028, .028, .028)] },
      { color: "#ffffff", cell: .014, line: .008, prims: [E(.35, .07, s * .085, .04, .06, .05)] },
      { color: "#33203f", cell: .012, line: .001, gloss: 1, prims: [E(.378, .07, s * .092, .022, .036, .03)] },
    ]),
  ]);
  b.add(body);
  const wm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false });
  const wings = [-1, 1].map(s => {
    const h = new T.Group(), w = new T.Mesh(new T.CircleGeometry(.24, 20), wm);
    h.position.set(-.02, .18, 0);
    w.rotation.x = -Math.PI / 2;
    w.position.z = s * .23;
    w.scale.set(.66, 1.05, 1);
    h.add(w);
    body.add(h);
    return h;
  });
  return { b, body, wings };
}

/* ---------- 글자가 들어가는 판 (간판, 책 표지) ---------- */
function textPlane(w, h, bg, draw) {
  const c = document.createElement("canvas"), k = 220;
  c.width = w * k;
  c.height = h * k;
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  const paint = () => {
    const x = c.getContext("2d");
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    draw(x, c.width, c.height);
    t.needsUpdate = true;
    redraw();
  };
  paint();
  return { m: new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })), paint };
}
const TITLE = '"Black Han Sans", "Malgun Gothic", sans-serif';
function writeIn(x, text, cx, cy, w, h, max, color) {   // 칸에 맞게 줄을 나누고 크기를 줄입니다.
  x.fillStyle = color;
  x.textAlign = "center";
  x.textBaseline = "middle";
  for (let size = max; size > 14; size -= 3) {
    x.font = `400 ${size}px ${TITLE}`;
    const lines = [""];
    for (const word of text.split(" ").flatMap(p => x.measureText(p).width > w ? [...p] : [p + " "])) {
      if (x.measureText((lines.at(-1) + word).trim()).width > w && lines.at(-1)) lines.push("");
      lines[lines.length - 1] += word;
    }
    if (lines.length * size * 1.15 > h && size > 18) continue;
    lines.forEach((l, i) => x.fillText(l.trim(), cx, cy + (i - (lines.length - 1) / 2) * size * 1.15));
    return;
  }
}

/* ---------- 벌집 ---------- */
const R = 1.2, GAP = R * Math.sqrt(3) * 1.06;
function hexGeo(r, h, bevel) {
  const s = new T.Shape();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new T.ExtrudeGeometry(s, { depth: h, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  return g;
}
// 로고와 같은 배치. 각도는 오른쪽이 0도, 위쪽이 90도
const PLAN = [120, 60, 0, 300, 240, 180].map((at, i) => ({ slot: i + 1, at, color: i === 1 ? ORANGE : Y }));

let redraw = () => {};
function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  const RATIOS = [1.5, 1.2, 1, .8].map(r => Math.min(r, devicePixelRatio || 1));
  let level = 0;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .2, 700);
  camera.layers.enable(1);                    // MonStar 외곽선이 있는 층
  NEAR.value = 7.5;
  scene.fog = new T.Fog(0xffffff, 70, 430);
  const fill = new T.HemisphereLight(0xffffff, 0x8fae72, 2), sun = new T.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.normalBias = .05;
  sun.shadow.radius = 3;
  scene.add(fill, sun, sun.target);
  const sky = makeSky(scene);

  /* ---------- 첫 화면의 벌집 ---------- */
  const stand = new T.Group(), hive = new T.Group();   // stand: 보는 쪽으로 기울인 받침
  stand.rotation.x = .72;
  stand.add(hive);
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
  const bee = makeBee(), beeAt = new T.Vector3(2, 6, 2);
  bee.b.scale.setScalar(1.15);
  // 음영 프로그램은 뒤에서 준비하고, 끝나면 등장시킵니다. 기다리는 동안에도 화면은 움직입니다.
  const enter = (o, done) => renderer.compileAsync(o, camera, scene).then(() => { scene.add(o); done?.(); redraw(); });
  enter(bee.b);

  function setToy(holder, name) {
    holder.traverse(o => o.geometry?.dispose());
    holder.clear();
    if (!name) return null;
    const move = (TOYS[name] || TOYS.book)(holder);
    bake(holder);
    return move;
  }

  /* ---------- 정거장 ---------- */
  let stops = [], land = null, sign = "";
  const linkOf = el => $("h3 a", el);
  const titleOf = el => ($("h3", el)?.textContent || "").trim();
  const shown = el => !!el && !el.closest("[hidden], .off");
  const click = (g, el) => g.traverse(o => { o.userData.go = el; });

  function billboard(g, el) {
    const src = $("img", el)?.getAttribute("src");
    const b = new T.Group();
    for (const x of [-2.1, 2.1]) mesh(box(.24, 4.7, .24), 0x9a6a45, x, 2.3, -.2, b);
    mesh(box(5.9, 3.85, .22), 0x6b4a34, 0, 3.05, 0, b);
    mesh(box(5.6, 3.55, .06), INK, 0, 3.05, .12, b);
    bake(b);
    const blank = textPlane(5.44, 3.4, "#ffc61a", (x, w, h) => writeIn(x, titleOf(el), w / 2, h / 2, w * .8, h * .7, 150, "#17130a"));
    blank.m.position.set(0, 3.05, .165);
    b.add(blank.m);
    texts.push(blank.paint);
    if (src) {
      const img = new Image();
      img.onload = () => {
        const t = new T.Texture(img);
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        t.needsUpdate = true;
        blank.m.material.map.dispose();
        blank.m.material.map = t;
        redraw();
      };
      img.src = src;
    }
    click(b, linkOf(el));
    b.userData.name = titleOf(el);
    g.add(b);
    // 옆에 놓인 모형
    const holder = new T.Group(), base = new T.Group();
    mesh(hexGeo(.95, .3, .05), INK, 0, .02, 0, base);
    mesh(hexGeo(.82, .3, .05), Y, 0, .12, 0, base);
    bake(base);
    holder.position.y = .47;
    base.add(holder);
    base.position.set(2.25, 0, 2.3);
    g.add(base);
    const move = setToy(holder, el.dataset.toy || "book");
    click(base, linkOf(el));
    return (t, k, over) => {
      move?.(t);
      base.rotation.y = -.25 + Math.sin(t * .5) * .3;
      b.rotation.y = look.x * .09;
      b.scale.setScalar(1 + (over === b ? .025 : 0));
    };
  }
  const beats = { gaps: [], at: 0 };
  document.addEventListener("codebee:beat", e => { beats.gaps = e.detail; beats.at = clock; redraw(); });
  function rhythm(g) {
    const glow = toon(0xffc61a, { emissive: 0xffa800, emissiveIntensity: .55 }), pillars = [];
    for (let i = 0; i < 12; i++) {
      const a = (i - 5.5) * .16, m = new T.Mesh(hexGeo(.27, 1, .03), glow), foot = new T.Mesh(hexGeo(.36, .16, .03), toon(0x2a3560));
      m.castShadow = foot.receiveShadow = true;
      m.position.set(Math.sin(a) * 6.5, .1, 3.4 - Math.cos(a) * 4.4);
      foot.position.copy(m.position).setY(0);
      g.add(m, foot);
      pillars.push(m);
    }
    return (t, k) => pillars.forEach((m, i) => {
      const list = beats.gaps, big = Math.max(...list, 1), v = list[i - 12 + list.length];
      const to = list.length ? (v ? .3 + v / big * 2.6 : .12) : 1 + Math.sin(t * 1.5 + i * .9) * .55 + Math.sin(t * 2.7 + i * 2.1) * .35;
      m.scale.y += (to - m.scale.y) * k(9);
    });
  }
  function shelf(g, el) {
    const items = $$("[data-list=tools] > li", el).filter(shown).slice(0, 14), all = [];
    const cols = 3, rows = Math.ceil(items.length / cols);
    items.forEach((li, i) => {
      const row = Math.floor(i / cols), n = Math.min(cols, items.length - row * cols), p = new T.Group(), h = .5 + (rows - 1 - (rows - 1 - row)) * 1.12;
      mesh(hexGeo(.98, h, .05), INK, 0, -.3, 0, p);
      mesh(hexGeo(.86, .22, .05), (i + row) % 4 === 1 ? ORANGE : Y, 0, h - .3 + .08, 0, p);
      bake(p);
      const holder = new T.Group();
      holder.position.y = h + .08;
      holder.scale.setScalar(.82);
      p.add(holder);
      const move = setToy(holder, li.dataset.toy || "book");
      p.position.set((i % cols - (n - 1) / 2) * 2.15 + (row % 2 ? .35 : -.35), 0, 1.6 - row * 1.55);
      click(p, linkOf(li));
      p.userData.name = titleOf(li);
      g.add(p);
      all.push({ p, move, li, y: 0, h });
    });
    return (t, k, over) => {
      for (const [i, a] of all.entries()) {
        const on = over === a.p || a.li.matches(":hover, :focus-within");
        a.y += ((on ? .55 : 0) - a.y) * k(10);
        a.p.position.y = a.y;
        a.move?.(t + i);
        if (on) beeGoal = a.p.localToWorld(v2.set(.2, a.h + 2, .3)).clone();
      }
    };
  }
  function cutout(g, src, w, h, x, z, turn) {
    const img = new Image(), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, alphaTest: .35, opacity: 0, side: T.DoubleSide, toneMapped: false }));
    img.onload = () => {
      const t = new T.Texture(img);
      t.colorSpace = T.SRGBColorSpace;
      t.needsUpdate = true;
      m.material.map = t;
      m.material.opacity = 1;
      m.material.needsUpdate = true;
      m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .35 });
      m.castShadow = true;
      redraw();
    };
    img.src = src;
    m.position.set(x, h / 2 + .32, z);
    m.rotation.y = turn;
    g.add(m);
    return m;
  }
  function memory(g, el) {
    const deck = new T.Group();
    mesh(box(8, .3, 3.4), 0xc98a55, 0, .15, -.4, deck);
    for (let i = -3; i < 4; i++) mesh(box(.04, .02, 3.4), 0x8a5a3c, i * 1.1, .31, -.4, deck);
    bake(deck);
    g.add(deck);
    const puppets = [["maker", 3, 3, -2.5, -1.2, .16], ["pigpotato", 2.7, 2.7, .1, -.2, 0], ["robot", 2.8, 3.1, 2.6, -1.1, -.16]]
      .map(([n, w, h, x, z, r]) => cutout(g, `/assets/${n}.webp`, w, h, x, z, r));
    const names = $$("[data-list=history] > li", el).filter(shown).slice(0, 6);
    names.forEach((li, i) => {
      const s = new T.Group();
      mesh(box(.1, .9, .1), 0x8a5a3c, 0, .42, 0, s);
      mesh(box(1.66, .56, .1), 0xe0b57e, 0, .98, 0, s);
      bake(s);
      const p = textPlane(1.54, .44, "#f6dcae", (x, w, h) => writeIn(x, titleOf(li), w / 2, h / 2, w * .92, h * .9, 62, "#17130a"));
      p.m.position.set(0, .98, .056);
      s.add(p.m);
      texts.push(p.paint);
      const a = (i - (names.length - 1) / 2);
      s.position.set(a * 1.95, 0, 2.6 - Math.abs(a) * .25);
      s.rotation.y = -a * .1;
      g.add(s);
    });
    return t => puppets.forEach((m, i) => {
      m.rotation.z = Math.sin(t * 1.4 + i * 2) * .035;
      m.position.y = m.geometry.parameters.height / 2 + .32 + Math.abs(Math.sin(t * 1.4 + i * 2)) * .06;
    });
  }
  function library(g, el) {
    const items = $$("[data-list=works] > li", el).filter(shown).slice(0, 8), COVER = ["#2f5fa8", "#c23a2b", "#2f7d5b", "#8a4b9a", "#d9730c", "#1f6f86"];
    const cols = Math.min(4, items.length), books = items.map((li, i) => {
      const row = Math.floor(i / cols), n = Math.min(cols, items.length - row * cols), b = new T.Group(), color = COVER[i % COVER.length];
      mesh(box(1.7, 2.4, .1), color, 0, 1.2, .2, b);
      mesh(box(1.7, 2.4, .1), color, 0, 1.2, -.2, b);
      mesh(box(.1, 2.4, .5), color, -.8, 1.2, 0, b);
      mesh(box(1.55, 2.24, .32), 0xfff6e2, .02, 1.2, 0, b);
      bake(b);
      const kind = ($("span", li)?.textContent || "").trim();
      const p = textPlane(1.56, 2.26, color, (x, w, h) => {
        x.fillStyle = "#fff6e2";
        x.fillRect(w * .08, h * .1, w * .84, h * .56);
        writeIn(x, titleOf(li), w / 2, h * .38, w * .74, h * .5, 58, "#17130a");
        writeIn(x, kind, w / 2, h * .82, w * .8, h * .2, 40, "#ffffff");
      });
      p.m.position.set(.02, 1.2, .256);
      b.add(p.m);
      texts.push(p.paint);
      const a = i % cols - (n - 1) / 2;
      b.position.set(a * 2, row * 0, .8 - row * 1.9 - Math.abs(a) * .2);
      b.position.y = row * 1.5;
      b.rotation.y = -a * .1;
      if (row) { const base = mesh(box(2.1, 1.5, 1), 0x9a6a45, 0, -.75, 0); const w = new T.Group(); w.add(base); bake(w); b.add(w); }
      if (linkOf(li)) click(b, linkOf(li));
      b.userData.name = titleOf(li);
      g.add(b);
      return { b, li, y: b.position.y, up: 0 };
    });
    return (t, k, over) => {
      for (const a of books) {
        const on = over === a.b || a.li.matches(":hover, :focus-within");
        a.up += ((on ? .4 : 0) - a.up) * k(10);
        a.b.position.y = a.y + a.up;
      }
    };
  }
  function goodbye(g) {
    const r = new T.Group();
    mesh(hexGeo(1.5, .4, .06), INK, 0, 0, 0, r);
    mesh(hexGeo(1.3, .4, .06), Y, 0, .12, 0, r);
    const b = new T.Group();
    b.position.y = .55;
    b.scale.setScalar(2.35);
    r.add(b);
    const move = robot(b);
    bake(r);
    r.position.z = -.6;
    g.add(r);
    return t => move(t, look);
  }
  const KINDS = {   // 폭, 높이: 화면에 다 들어와야 하는 크기. aim: 바라보는 높이
    hero: { w: 7.2, h: 6.2, aim: .55, tilt: .16, make: g => { stand.position.y = 1.9; g.add(stand); return null; } },
    live: { w: 8.6, h: 5.8, aim: 2.5, tilt: .1, make: billboard },
    now: { w: 8, h: 5, aim: 1.7, tilt: .17, make: rhythm },
    tools: { w: 7.4, h: 6.4, aim: 2.5, tilt: .2, make: shelf },
    history: { w: 9, h: 5, aim: 1.7, tilt: .12, make: memory },
    works: { w: 8.4, h: 5, aim: 1.9, tilt: .12, make: library },
    contact: { w: 7.6, h: 5.4, aim: 2, tilt: .1, make: goodbye },
  };
  let texts = [];
  function findStops() {
    const list = [["hero", hero]];
    for (const a of $$("#live article")) list.push(["live", a]);
    list.push(["now", $(".now .wrap")], ["tools", $("#tools .card")], ["history", $("#history .card")]);
    if ($$("#works li").some(shown)) list.push(["works", $("#works")]);
    list.push(["contact", $("footer .card")]);
    return list.filter(([, el]) => el && el.offsetParent !== null && !el.closest("[hidden]"));
  }
  function build() {
    const list = findStops();
    const now = list.map(([k, el]) => k + (k === "hero" || k === "contact" || k === "now" ? "" : el.innerHTML.replace(/<button.*?<\/button>/gs, "") + el.dataset.toy + shown(el))).join("|");
    if (now === sign) { measure(); return; }
    sign = now;
    stand.removeFromParent();                  // 벌집은 다시 씁니다.
    for (const s of stops) {
      scene.remove(s.g);
      s.g.traverse(o => {
        o.geometry?.dispose();
        if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); }
      });
    }
    texts = [];
    stops = list.map(([kind, el], i) => {
      const side = i % 2 ? -1 : 1, z = -i * STEP, x = pathX(z) + side * 5.2, K = KINDS[kind], g = new T.Group();
      g.position.set(x, height(x, z), z);
      scene.add(g);
      const s = { kind, el, i, side, K, g, step: K.make(g, el) };
      el.dataset.side = side > 0 ? "left" : "right";      // 글은 모형의 반대쪽에
      return s;
    });
    $$(".head").forEach(h => { const next = h.nextElementSibling?.querySelector("[data-side]"); if (next) h.dataset.side = next.dataset.side; });
    if (land?.count !== stops.length) {
      if (land) { scene.remove(land.land); land.dispose(); }
      land = makeLand(stops.length, stops.flatMap(s => [[s.g.position.x, s.g.position.z, 9], [s.g.position.x, s.g.position.z + 11, 7]]));
      land.count = stops.length;
      scene.add(land.land);
    }
    const all = texts;
    document.fonts.load(`400 40px ${TITLE}`, [...new Set(document.body.textContent)].join("")).then(() => { if (all === texts) for (const p of all) p(); }, () => {});
    measure();
  }

  /* ---------- 동물 친구들 ---------- */
  const pals = [];
  let dogGoal = null, dogSpeed = 1.9, tickleUntil = 0, dogScrollStop = null;   // 클릭한 곳으로 걷기·뛰기, 간지럽히기
  // 접속할 때마다 동물 친구 5마리를 무작위로 뽑습니다. 첫 번째가 길 안내를 맡습니다.
  const SPECIES = ["dog-1", "rabbit-1", "hedgehog-1", "hamster-1", "cat-1", "fox-1", "panda-1", "alpaca-1", "capybara-3", "croc-1", "giraffe-1", "hippo-1", "horse-1", "lion-1", "otter-1", "raccoon-1", "rhino-1", "snail-1", "tiger-1", "turtle-2"];
  const pickedSpecies = [...SPECIES].sort(() => Math.random() - .5).slice(0, 5);
  const PALS = pickedSpecies.map((key, i) => [key,
    [null, "live", "now", "tools", "history"][i],
    [[-1.6, 3.3], [3.7, .9], [1.9, 3.2], [-2.3, 4.5], [4.7, 2.4]][i]]);
  const END = { [pickedSpecies[1]]: [2.4, .9], [pickedSpecies[2]]: [-1.1, 2.3], [pickedSpecies[3]]: [1.1, 2.3], [pickedSpecies[4]]: [-2.6, .7] };
  const LEAD = { hero: [-3.1, 3.1], tools: [1.2, 5.4], history: [-1.9, 7.6], works: [-3.3, 3.2] };
  function hire() {                            // 한 마리씩 차례로 빚습니다.
    const next = PALS[pals.length];
    if (!next) return;
    const [key, home, spot] = next, a = animal(key, home ? 1.45 : 1.2), g = new T.Group();
    a.root.scale.setScalar(a.size);
    g.add(a.root);
    a.tick(.016, "stand");
    g.rotation.order = "YXZ";
    const p = { key, home, spot, a, g, at: null, yaw: 0, v: 0, gait: "walk", side: 0, sideLeft: 0, pitch: 0, roll: 0, act: "hello", left: 3 };
    enter(g, () => { pals.push(p); setTimeout(hire, 350); });
  }
  // 걸음은 MonStar와 같은 방식입니다: 갈 쪽으로 몸을 돌리고, 몸이 향한 만큼만 나아가고, 모형은 돌아서 갑니다.
  const BODY = 3.1;                            // 구간 모형 둘레로 비워 두는 거리
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function blocker(p, ux, uz, len, X, Z) {     // 앞을 가로막는 모형. 가려는 자리가 바로 그 옆이면 막힌 것이 아닙니다.
    return stops.find(({ g: { position: o } }) => {
      const ox = o.x - p.at.x, oz = o.z - p.at.y, along = ox * ux + oz * uz;
      return along > 0 && along < len + BODY && ox * ox + oz * oz - along * along < BODY * BODY && Math.hypot(X - o.x, Z - o.z) >= BODY;
    });
  }
  function heading(p, dx, dz, X, Z, dt) {
    const d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz), o = blocker(p, dx / d, dz / d, Math.min(d, 2.5), X, Z)?.g.position;
    if ((p.sideLeft -= dt) < 0) p.side = 0;
    if (!o) return a;
    const ox = o.x - p.at.x, oz = o.z - p.at.y, od = Math.hypot(ox, oz);
    p.side ||= dx * oz - dz * ox > 0 ? 1 : -1;
    p.sideLeft = 1.2;
    return Math.atan2(ox, oz) + p.side * ((od > BODY ? Math.asin(BODY / od) : Math.PI / 2) + .05);
  }
  function lean(p, dt) {                       // 비탈을 따라 몸을 기울입니다.
    const { x, y: z } = p.at, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), l = .45 * p.a.size, w = .3 * p.a.size, k = Math.min(1, dt * 10);
    const pitch = Math.atan2(height(x + fx * l, z + fz * l) - height(x - fx * l, z - fz * l), 2 * l);
    const roll = Math.atan2(height(x + fz * w, z - fx * w) - height(x - fz * w, z + fx * w), 2 * w);
    p.pitch += (clamp(pitch, -.6, .6) * .85 - p.pitch) * k;
    p.roll += (clamp(roll, -.45, .45) * .85 - p.roll) * k;
  }
  function movePals(dt, still) {
    for (const p of pals) {
      const lead = !p.home, near = stops[Math.round(seen)], s = lead ? near
        : near.kind === "contact" ? near : stops.find(q => q.kind === p.home);
      p.g.visible = !!s && (lead || s.i - seen < .5 && seen - s.i < 1.1);
      if (!s) continue;
      const spotOf = q => !lead && q.kind === "contact" ? END[p.key] : lead && (q.kind === "hero" && !wide ? [-1.9, 3.5] : LEAD[q.kind]) || p.spot;
      const [ox, oz] = spotOf(s);
      let X = s.g.position.x + ox, Z = s.g.position.z + oz;
      if (lead && !still) {                    // 강아지는 카메라가 지나는 길을 따라 함께 걸어갑니다.
        const i = clamp(Math.floor(seen), 0, stops.length - 1), k = seen - i, A = stops[i], B = stops[Math.min(i + 1, stops.length - 1)];
        const [ax, az] = spotOf(A), [bx, bz] = spotOf(B);
        X = A.g.position.x + ax + (B.g.position.x + bx - A.g.position.x - ax) * k;
        Z = A.g.position.z + az + (B.g.position.z + bz - A.g.position.z - az) * k;
      }
      if (lead) for (const { g: { position: o } } of stops) {   // 따라가는 자리가 모형 속이면 바깥으로
        const x = X - o.x, z = Z - o.z, q = Math.hypot(x, z);
        if (q < BODY && q > .01) { X = o.x + x / q * BODY; Z = o.z + z / q * BODY; }
      }
      if (lead && dogGoal) { X = dogGoal.x; Z = dogGoal.y; }
      if (!p.at || still) p.at = new T.Vector2(X, Z);
      p.stop = s.i;
      let dx = X - p.at.x, dz = Z - p.at.y, d = Math.hypot(dx, dz), v = 0, face = null;
      if (d > 58) { p.at.y += dz * (1 - 40 / d); p.at.x = pathX(p.at.y); dx = X - p.at.x; dz = Z - p.at.y; d = Math.hypot(dx, dz); }
      if (d > (p.v ? .06 : .2)) {
        if (Math.abs(dz) > 7) {                 // 멀면 길을 따라 달립니다.
          const z = p.at.y + Math.sign(dz) * 3;
          dx = pathX(z) - p.at.x;
          dz = z - p.at.y;
        }
        const own = lead && dogGoal, run = dogSpeed > 4 || own?.sent;
        const top = own ? (run ? clamp(d * 1.2, own.sent ? 3 : 7.5, 18) : clamp(d * .6, 1.9, 8)) : clamp(d * 2.2, 1.7, 34);
        face = heading(p, dx, dz, X, Z, dt);
        const off = wrap(face - p.yaw), ahead = clamp((Math.cos(off) - .25) / .75, 0, 1);   // 덜 돌았으면 천천히
        p.v = Math.min(p.v + dt * (own ? run ? 16 : 7 : 40), top, .5 + d * 5);
        v = p.v * ahead;
        const go = Math.min(v * dt, d);
        p.at.x += Math.sin(face) * go;
        p.at.y += Math.cos(face) * go;
        p.gait = v > (p.gait === "run" ? 3.5 : 4.2) ? "run" : v > (p.gait === "walk" ? 2.3 : 1.9) ? "trot" : "walk";
        p.act = "hello";
        p.left = 3.5;
      } else if (lead && dogGoal) {
        dogGoal = null;
        if (dogScrollStop !== null && marks.length) {   // 도착했는데도 안 넘어갔으면 그때 넘깁니다.
          travelTo(dogScrollStop === 0 ? 0 : tops[dogScrollStop], 1200);
          dogScrollStop = null;
        }
      }
      else if ((p.left -= dt) < 0) {
        p.act = p.act === "hello" || Math.random() < .5 ? "wait" : ["love", "hello", "bored"][Math.random() * 3 | 0];
        p.left = { wait: 7, love: 3.1, hello: 3.5, bored: 7.8 }[p.act];
      }
      const moving = face !== null;
      if (!moving) { p.v = 0; face = Math.atan2(camera.position.x - p.at.x, camera.position.z - p.at.y) - Math.sign(ox) * .25; }
      const quick = moving && p.v > 4, spin = wrap(face - p.yaw) * (1 - Math.exp(-dt * (quick ? 9 : 5))), most = dt * (quick ? 9 : 4.5);
      const turned = still ? wrap(face - p.yaw) : clamp(spin, -most, most);
      p.yaw = wrap(p.yaw + turned);
      const steps = still || !dt ? 0 : Math.abs(turned) / dt * .45;      // 제자리에서 돌 때도 발을 딛습니다.
      lean(p, still ? 1 : dt);
      if (!p.g.visible) continue;
      if (lead && dogGoal && !dogGoal.sent && marks.length) {
        // 구간 안에서는 강아지만 움직입니다. 화면 중앙 위쪽을 넘어가면 다음 메뉴로,
        // 아래쪽까지 돌아오면 이전 메뉴로 한 번만 스크롤하고, 강아지도 그 구간 자리에 머뭅니다.
        const goingDown = dogGoal.y < p.at.y - 1, goingUp = dogGoal.y > p.at.y + 1;
        const screen = new T.Vector3(p.at.x, height(p.at.x, p.at.y) + 1, p.at.y).project(camera);
        const sx = screen.x * .5 + .5, sy = -screen.y * .5 + .5;
        const crossed = goingDown ? sy < .58 && sx > .12 && sx < .88 : goingUp && sy > .85 && sx > .12 && sx < .88;
        if (crossed) {
          const i = dogScrollStop !== null ? dogScrollStop
            : clamp(Math.round(want) + (goingDown ? 1 : -1), 0, stops.length - 1);
          if (i !== Math.round(want)) {
            const q = stops[i], [qx, qz] = (q.kind === "hero" && !wide ? [-1.9, 3.5] : LEAD[q.kind]) || [-1.6, 3.3];
            dogGoal = new T.Vector2(q.g.position.x + qx, q.g.position.z + qz);
            dogGoal.sent = true;               // 스크롤은 한 번만 시작합니다. 이제 화면과 함께 달려갑니다.
            travelTo(i === 0 ? 0 : tops[i], dogSpeed > 4 ? 700 : 1700);
          }
          dogScrollStop = null;
        }
      }
      const tickling = lead && performance.now() < tickleUntil;
      if (tickling) { p.act = "love"; p.left = Math.max(p.left, .5); }
      p.g.position.set(p.at.x, height(p.at.x, p.at.y) + .02 + (tickling ? Math.abs(Math.sin(performance.now() * .02)) * .18 : 0), p.at.y);
      p.g.rotation.set(-p.pitch, p.yaw, p.roll + (tickling ? Math.sin(performance.now() * .03) * .14 : 0));
      p.a.tick(Math.min(dt, .05), still ? "stand" : moving ? p.gait : steps > .5 ? "walk" : p.act, moving || steps > .5 ? Math.min(Math.max(v, steps), 9) / p.a.size : undefined);
    }
  }

  /* ---------- 공개 설정과 칩 ---------- */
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
        c.move = setToy(c.toy, name);
        c.toy.traverse(o => { o.userData.cell = c; });
      }
      c.open = shown(c.src);                   // 숨긴 프로젝트의 칸은 비워 둡니다.
      c.toy.visible = c.open;
      c.title = c.src ? titleOf(c.src) : "";
      c.chip.textContent = c.title;
      c.chip.hidden = !c.open;
    }
    build();
    redraw();
  }

  /* ---------- 고르기 ---------- */
  let picked = null, over = null, overThing = null, turn = 0, spin = 0, dragging = null, wide = true;
  const look = new T.Vector2(), lookTo = new T.Vector2();
  function hover(c) {
    if (c && !c.open) c = null;
    if (over === c) return;
    over = c;
    redraw();
  }
  function select(c) {
    const from = picked;
    picked = c;
    hero.classList.toggle("picked", !!c);
    panel.hidden = !c;
    for (const k of cells) k.chip.setAttribute("aria-pressed", k === c);
    if (c) {
      const link = linkOf(c.src);
      if (c !== from) {   // 프로젝트를 눌러 본 횟수 세기 (가입 없는 카운터)
        const repo = link.href.match(/github\.com\/codebee-kr\/([A-Za-z0-9_.-]+)/);
        const slug = repo ? repo[1] : encodeURIComponent(c.title);
        new Image().src = `https://hits.sh/codebee.kr/project/${slug}.svg`;
      }
      const pic = $(".pic img", c.src), panelImg = $("#panel-img", panel);
      panelImg.hidden = !pic;
      if (pic) { panelImg.src = pic.src; panelImg.alt = ""; }
      $("h2", panel).textContent = c.title;
      $("p", panel).textContent = $("p:not(.meta)", c.src).textContent;
      const go = $("a", panel);
      go.href = link.href;
      go.textContent = link.host === location.host ? "바로 열기" : "GitHub에서 보기";
      const file = $('.meta a[href*="/releases"]', c.src), get = $(".get", panel);   // 실행파일이 있으면 Release 페이지도
      get.hidden = !file;
      if (file) { get.href = file.href; get.textContent = file.textContent; }
      panel.focus({ preventScroll: true });
      hover(null);
    } else if (from) from.chip.focus({ preventScroll: true });
    redraw();
  }
  $("button", panel).addEventListener("click", () => select(null));
  addEventListener("keydown", e => { if (e.key === "Escape" && picked) select(null); });

  const ray = new T.Raycaster(), at = new T.Vector2();
  const near = () => stops[Math.round(seen)];
  function hit(e) {
    at.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2);
    ray.setFromCamera(at, camera);
    const s = near();
    if (!s) return null;
    const f = ray.intersectObject(s.g, true).find(h => h.object.visible && (h.object.userData.cell || h.object.userData.go));
    if (!f) return null;
    if (f.object.userData.cell) return { cell: f.object.userData.cell, dist: f.distance };
    let o = f.object;
    while (o.parent !== s.g) o = o.parent;
    return { go: f.object.userData.go, thing: o, dist: f.distance };
  }
  const pointAt = h => {
    hover(h?.cell || null);
    overThing = h?.thing || null;
    canvas.style.cursor = h && (h.go || h.cell.open) ? "pointer" : "";
    redraw();
  };
  canvas.addEventListener("pointerdown", e => {
    dragging = { x: e.clientX, x0: e.clientX, y0: e.clientY, far: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (dragging) {
      if (Math.hypot(e.clientX - dragging.x0, e.clientY - dragging.y0) > 7) dragging.far = true;
      if (dragging.far && near()?.kind === "hero") {
        spin = (e.clientX - dragging.x) * .006;
        turn += spin;
        hover(null);
        redraw();
      }
      dragging.x = e.clientX;
    } else if (e.pointerType === "mouse") pointAt(hit(e));
  });
  const tickle = () => { tickleUntil = performance.now() + 2600; dogGoal = null; wake(); };
  function groundAt(e) {
    at.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2);
    ray.setFromCamera(at, camera);
    const dog = pals[0];
    if (dog && ray.intersectObject(dog.g, true).length) return "dog";
    const f = land && ray.intersectObject(land.land, true)[0];
    if (!f) return null;
    const z = clamp(f.point.z, near().g.position.z - 34, near().g.position.z + 34);
    const goal = new T.Vector2(clamp(f.point.x, pathX(z) - 13, pathX(z) + 13), z);
    goal.dist = f.distance;
    return goal;
  }
  function exploreGoal(e, g) {                 // 화면 위쪽 클릭은 다음 구간, 아래쪽 클릭은 이전 구간으로
    const r = e.clientY / H;
    if (r > .34 && r < .72) { dogScrollStop = null; return g; }
    let dir = r <= .34 ? 1 : -1;
    if (Math.round(want) === 0 && dir < 0) dir = 1;
    if (Math.round(want) === stops.length - 1 && dir > 0) dir = -1;
    const i = clamp(Math.round(want) + dir, 0, stops.length - 1), q = stops[i];
    dogScrollStop = i;
    const [ox, oz] = (q.kind === "hero" && !wide ? [-1.9, 3.5] : LEAD[q.kind]) || [-1.6, 3.3];
    return new T.Vector2(q.g.position.x + ox, q.g.position.z + oz);
  }
  canvas.addEventListener("pointerup", e => {
    if (dragging && !dragging.far) {
      const g = groundAt(e);
      if (g === "dog") tickle();
      else {
        const h = hit(e);
        // 벌집 칸보다 땅이 앞에 있으면 칸 선택이 아니라 강아지 이동으로 봅니다.
        const groundFirst = g && (!h || g.dist < h.dist);
        if (h?.go && !groundFirst) h.go.click();
        else {
          if (near()?.kind === "hero" && !groundFirst) select(h?.cell?.open && h.cell !== picked ? h.cell : null);
          if (g && (groundFirst || !h?.cell)) { dogGoal = exploreGoal(e, g); dogSpeed = 1.9; wake(); }   // 클릭한 곳으로 걷기
        }
      }
    }
    dragging = null;
  });
  canvas.addEventListener("dblclick", e => {
    const g = groundAt(e);
    if (g === "dog") tickle();
    else if (g) { dogGoal = exploreGoal(e, g); dogSpeed = 7.5; wake(); }               // 더블클릭한 곳으로 뛰기
  });

  // 키보드: 화살표 한 번은 걷듯 이동, 빠르게 두 번은 뛰듯 이동, Enter는 간지럽히기
  let travelling = 0, lastArrow = { key: "", at: 0, target: 0 };
  const stopTravel = () => { cancelAnimationFrame(travelling); travelling = 0; };
  addEventListener("wheel", stopTravel, { passive: true });
  addEventListener("touchstart", stopTravel, { passive: true });
  function travelTo(to, span) {
    const from = scrollY, start = performance.now();
    stopTravel();
    const step = now => {
      const k = Math.min(1, (now - start) / span), ease = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      scrollTo({ top: from + (to - from) * ease, behavior: "instant" });
      travelling = k < 1 ? requestAnimationFrame(step) : 0;
    };
    travelling = requestAnimationFrame(step);
  }
  addEventListener("keydown", e => {
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "Enter" && (e.target === document.body || e.target === canvas)) { tickle(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    dogGoal = null;
    const now = performance.now(), again = lastArrow.key === e.key && now - lastArrow.at < 450;
    if (again) { travelTo(lastArrow.target, 650); lastArrow.at = 0; return; }   // 두 번 빠르게: 뛰기
    const dir = e.key === "ArrowDown" ? 1 : -1;
    const i = clamp(Math.round(want) + dir, 0, stops.length - 1);
    const to = i === 0 ? 0 : tops[i];
    lastArrow = { key: e.key, at: now, target: to };
    travelTo(to, 2300);                                                          // 한 번: 걷기
  });
  canvas.addEventListener("pointercancel", () => { dragging = null; });
  canvas.addEventListener("pointerleave", () => { if (!dragging) pointAt(null); });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { lookTo.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); wake(); } }, { passive: true });

  /* ---------- 스크롤 위치를 정거장 번호로 ---------- */
  let W = 1, H = 1, marks = [], tops = [], seen = 0, want = 0, hashAt = -1;
  function measure() {
    marks = stops.map(s => {
      const r = s.el.getBoundingClientRect(), t = r.top + scrollY, half = Math.min(r.height, H) / 2;
      return [t + half, t + r.height - half];
    });
    tops = stops.map(s => Math.max(0, s.el.getBoundingClientRect().top + scrollY - 70));
    if (marks.length) marks[0] = [0, H * .5];
    readScroll();
    redraw();
  }
  function readScroll() {
    const c = scrollY + H * (wide ? .5 : .62), rest = H * (wide ? .2 : .26);
    let i = 0;
    while (i < marks.length - 1 && c > marks[i + 1][0] - rest) i++;
    want = i;
    if (i < marks.length - 1) {
      const a = marks[i][1] + rest, b = marks[i + 1][0] - rest;
      if (c > a) want = i + smooth(a, Math.max(b, a + 1), c);
    }
    if (calm.matches) want = Math.round(want);
    const at = Math.round(want);
    if (at !== hashAt && stops[at]) {   // 주소 표시를 지금 구간에 맞춥니다(공유용).
      hashAt = at;
      const HASH = { live: "#live", tools: "#tools", history: "#history", works: "#works", contact: "#contact" };
      history.replaceState(null, "", location.pathname + location.search + (HASH[stops[at].kind] || ""));
    }
  }
  function resize() {
    W = innerWidth;
    H = canvas.clientHeight;
    wide = W >= 820;
    renderer.setPixelRatio(RATIOS[level]);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    measure();
  }

  /* ---------- 카메라 ---------- */
  const v = new T.Vector3(), v2 = new T.Vector3(), eye = new T.Vector3(), aim = new T.Vector3(), eyeTo = new T.Vector3(), aimTo = new T.Vector3(), shift = new T.Vector2(), shiftTo = new T.Vector2();
  const per = 2 * Math.tan(Math.PI / 10);
  function view(s) {                            // 정거장 하나를 보는 자리
    const K = s.K, pick = s.kind === "hero" && picked, w = pick ? 3.3 : K.w, h = pick ? 3.4 : K.h;
    const free = wide ? (["tools", "history", "works"].includes(s.kind) ? .42 : .5) : .96;
    const d = Math.max(w / (per * camera.aspect * free), h / (per * (wide ? .82 : .5)));
    const a = new T.Vector3(0, K.aim, 0).add(s.g.position);
    if (pick) picked.g.getWorldPosition(a).add(v.set(0, .5, .2));
    else if (s.kind === "hero") a.y += 1.3;
    const yaw = -s.side * (wide ? .16 : .05), tilt = K.tilt;
    const e = new T.Vector3(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)).multiplyScalar(d).add(a);
    e.y = Math.max(e.y, height(e.x, e.z) + 1.1);
    return { a, e, x: wide ? -s.side * (.5 - free / 2) : 0, y: wide ? (s.kind === "hero" ? -.03 : .02) : s.kind === "hero" ? (picked ? -.06 : -.05) : .22 };
  }
  function frameCamera() {
    const i = clamp(Math.floor(seen), 0, stops.length - 1), k = seen - i, A = view(stops[i]);
    if (k < .001 || i === stops.length - 1) { eyeTo.copy(A.e); aimTo.copy(A.a); shiftTo.set(A.x, A.y); return; }
    const B = view(stops[i + 1]), lift = 4 * k * (1 - k);
    eyeTo.lerpVectors(A.e, B.e, k);
    aimTo.lerpVectors(A.a, B.a, smooth(0, .8, k));
    eyeTo.y += lift * 5.5;
    eyeTo.x += (pathX(eyeTo.z) - eyeTo.x) * lift * .8;   // 가는 동안은 길 위로
    aimTo.x += (pathX(aimTo.z) - aimTo.x) * lift * .3;
    shiftTo.set(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k);
  }
  const mood = { fog: new T.Color(), puff: new T.Color(), sun: new T.Color(), sky: new T.Color() };
  function light() {
    const i = clamp(Math.floor(seen), 0, stops.length - 1), k = seen - i, A = MOODS[stops[i].kind], B = MOODS[stops[Math.min(i + 1, stops.length - 1)].kind];
    const mix = n => A[n] + (B[n] - A[n]) * k;
    for (const n of ["top", "mid", "low", "disc"]) sky.U[n].value.lerpColors(A[n], B[n], k);
    for (const n in mood) mood[n].lerpColors(A[n], B[n], k);
    scene.fog.color.copy(mood.fog);
    sky.puff.color.copy(mood.puff);
    sun.color.copy(mood.sun);
    sun.intensity = mix("power");
    fill.color.copy(mood.sky);
    fill.intensity = mix("fill");
    sky.stars.opacity = mix("stars");
    DIM.value = mix("dim");
    const u = stops.length > 1 ? seen / (stops.length - 1) : 0;
    sky.U.at.value.set(-.35 + Math.sin(u * 5) * .5, .2 + Math.sin(u * 7 + .8) * .07, -1);
  }

  /* ---------- 매 프레임 ---------- */
  let rest = 1, clock = 0, last = 0, born = 0, queued = 0, slow = 0, beeGoal = null, active = 0, skip = false, begun = false, ready = false;
  const wake = () => { active = performance.now(); redraw(); };
  redraw = () => { if (ready && !queued && !document.hidden) queued = requestAnimationFrame(frame); };
  function frame(now) {
    queued = 0;
    const still = calm.matches;
    // 아무 조작이 없으면 두 번에 한 번만 그려 기기 부담을 줄입니다.
    if (!still && begun && now - active > 3000 && (skip = !skip)) { redraw(); return; }
    const gap = last ? now - last : 16, dt = Math.min(.1, gap / 1000);
    if (!still && last && now - active < 3000 && gap < 400) {
      slow = gap > 30 ? slow + 1 : Math.max(0, slow - .5);
      if (slow > 30 && level < RATIOS.length - 1) { slow = 0; do level++; while (level < RATIOS.length - 1 && RATIOS[level] === RATIOS[level - 1]); resize(); }
    }
    last = now;
    if (still) { clock = 1.7; born = 9; } else { clock += dt; born += dt; }
    const t = clock, ease = k => still ? 1 : 1 - Math.exp(-dt * k);
    seen += (want - seen) * ease(4.5);
    if (Math.abs(want - seen) < .0005) seen = want;
    look.lerp(lookTo, ease(5));
    beeGoal = null;
    land.wind.value = t;
    light();

    for (const s of stops) {
      const near = s.i - seen, up = still ? 1 : smooth(.97, .5, near);     // 다가가면 땅에서 솟아오릅니다.
      s.g.visible = near < .96 && near > -1.35 || still && Math.abs(near) < .5;
      s.g.scale.setScalar(Math.max(.001, up + Math.sin(up * Math.PI) * .12));
      if (s.g.visible && s.step) s.step(t, ease, overThing);
    }

    if (stops[0].g.visible) {
      if (!dragging && !still) { turn += spin; spin *= Math.exp(-dt * 4); }
      const p = clamp(seen);
      hive.rotation.y = turn + (picked || still ? 0 : Math.sin(t * .35) * .1) + look.x * .1 * (picked ? .3 : 1);
      stand.rotation.x = .72 + (picked ? 0 : look.y * .05);
      for (const c of cells) {
        const k = clamp((born - .1 - c.i * .09) / .55), grow = 1 - (1 - k) ** 3;
        c.lift += ((c === over ? .32 : 0) - c.lift) * ease(10);
        c.g.position.copy(c.dir).multiplyScalar(GAP * (1 + p * .5));
        c.g.position.y = c.lift + (1 - grow) * -2.2;
        c.show += ((picked && picked !== c ? 0 : 1) - c.show) * ease(9);
        c.g.scale.setScalar(Math.max(.001, grow * c.show));
        c.g.visible = c.show > .02;
        if (c.open && c.move) c.move(t + c.i * 1.3);
      }
      middle.scale.setScalar(Math.max(.001, rest += ((picked ? 0 : 1) - rest) * ease(9)));
      middle.visible = rest > .02;
      moveBot(t, look);
      stand.updateWorldMatrix(true, true);
    }
    movePals(dt, still);

    // 벌: 고른 것 위로 날아가고, 평소에는 정거장 둘레를 돕니다.
    const goal = picked || over, s0 = near();
    if (goal) goal.g.getWorldPosition(v).add(v2.set(picked ? -.9 : .1, picked ? 1.7 : 2, .9));
    else if (beeGoal) v.copy(beeGoal);
    else v.copy(s0.g.position).add(v2.set(Math.cos(t * .5) * 2.6, s0.K.aim + 2.1 + Math.sin(t * 1.3) * .25, 1.4 + Math.sin(t * .5) * 1.6));
    const dx = v.x - beeAt.x, dz = v.z - beeAt.z;
    beeAt.lerp(v, ease(2.6));
    bee.b.position.copy(beeAt);
    bee.b.position.y += Math.sin(t * 5) * .05;
    if (Math.hypot(dx, dz) > .12) {
      const w = Math.atan2(-dz, dx), d = Math.atan2(Math.sin(w - bee.b.rotation.y), Math.cos(w - bee.b.rotation.y));
      bee.b.rotation.y += d * ease(6);
    }
    bee.wings.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * (.35 + Math.sin(t * 55) * .5); });

    frameCamera();
    const quick = begun ? ease(8) : 1;
    begun = true;
    eye.lerp(eyeTo, quick);
    aim.lerp(aimTo, quick);
    shift.lerp(shiftTo, quick);
    camera.position.copy(eye);
    camera.position.x += look.x * .45;           // 마우스를 따라 시점이 살짝 움직여 깊이가 보입니다.
    camera.position.y -= look.y * .25;
    camera.lookAt(aim);
    camera.setViewOffset(W, H, shift.x * W, shift.y * H, W, H);
    camera.updateMatrixWorld();
    sky.back.position.copy(camera.position);
    sky.clouds.rotation.y = t * .004;
    sun.target.position.copy(aim);
    sun.position.copy(aim).add(v.set(-9, 17, 12));
    renderer.render(scene, camera);

    const label = over && !picked ? [over.title, over.g, 1.7] : overThing?.userData.name ? [overThing.userData.name, overThing, near().kind === "live" ? 5.3 : 3.6] : null;
    if (label) {
      label[1].getWorldPosition(v).add(v2.set(0, label[2], 0));
      v.project(camera);
      tag.textContent = label[0];
      tag.style.transform = `translate(${clamp((v.x + 1) / 2 * W, 80, W - 80)}px, ${Math.max(44, (1 - v.y) / 2 * H)}px) translate(-50%, -100%)`;
    }
    tag.classList.toggle("on", !!label);
    if (!still) redraw(); else last = 0;
  }

  root.classList.add("world");
  addEventListener("scroll", () => { readScroll(); if (overThing || over) pointAt(null); wake(); }, { passive: true });
  addEventListener("resize", () => { resize(); wake(); });
  new ResizeObserver(measure).observe(document.body);
  document.addEventListener("visibilitychange", () => { last = 0; redraw(); });
  calm.addEventListener("change", () => { readScroll(); redraw(); });
  document.addEventListener("codebee:visibility", sync);
  // 그래픽 연결이 끊기면 그림으로 바꿔 두었다가, 돌아오면 다시 3D로 보여 줍니다.
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); ready = false; root.classList.replace("world", "flat"); });
  canvas.addEventListener("webglcontextrestored", () => { ready = true; root.classList.replace("flat", "world"); last = 0; resize(); });
  W = innerWidth;
  wide = W >= 820;
  sync();
  resize();
  seen = want;
  if (location.hash.length > 1) requestAnimationFrame(() => { $(`#${CSS.escape(location.hash.slice(1))}`)?.scrollIntoView({ behavior: "instant" }); readScroll(); seen = want; });
  renderer.compileAsync(scene, camera).then(() => {
    ready = true;
    redraw();
    canvas.classList.add("on");
    setTimeout(hire, 900);
  });
}

try { start(); } catch (e) {
  console.warn("3D 화면을 켤 수 없어 그림으로 보여 줍니다.", e);
  root.classList.remove("world");
  root.classList.add("flat");
}
