// 관리자 모드. "관리자" 버튼을 누르거나 주소 끝에 #admin을 붙이면 불러옵니다.
// GitHub에 있는 index.html을 읽어 초안(draft)을 만들고, 초안을 고쳐 화면에 비춘 뒤, 저장하면 커밋합니다.
// 공개/비공개 토글은 바로 저장되고, 나머지는 "저장하기"를 눌러야 공개됩니다.
// 토큰은 api.github.com으로만 보냅니다.
const REPO = "https://api.github.com/repos/codebee-kr/codebee-kr.github.io";
const KEY = "codebee-admin-token";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const dialog = $("#login"), loginForm = $("form", dialog), loginError = $(".error", dialog);
const bar = $("#adminbar"), status = $("p", bar), editor = $("#editor");
const saveBtn = $("#adminsave"), undoBtn = $("#adminundo");

const SLOTS = { 1: "왼쪽 위", 2: "오른쪽 위", 3: "오른쪽", 4: "오른쪽 아래", 5: "왼쪽 아래", 6: "왼쪽" };
const TOYS = { book: "펼친 책", phone: "스마트폰", chart: "막대그래프", road: "제주 섬과 자동차", monstar: "동물 친구와 별", rattle: "방울뱀", putting: "퍼팅 로봇", soccer: "로봇축구", crane: "뽑기 기계", vote: "투표함", board: "쪽지 게시판", blocks: "블록", drawing: "스케치북과 춤추는 그림" };
const LISTS = {
  live: { name: "프로젝트", tag: "article", fields: ["title", "url", "desc", "image", "moreText", "moreUrl", "cell", "toy"] },
  tools: { name: "도구", tag: "li", fields: ["title", "url", "desc", "kind", "moreText", "moreUrl", "cell", "toy"] },
  history: { name: "기록", tag: "li", fields: ["title", "desc", "moreText", "moreUrl"] },
  works: { name: "책·논문", tag: "li", fields: ["title", "workKind", "source", "year", "workUrl"] },
  links: { name: "링크", tag: "li", fields: ["title", "url"] },
};

let token = null, savedHTML = "", draft = null;
let wanted = {}, busy = false;         // wanted: 아직 저장되지 않은 토글
const uploads = new Map();             // 저장할 사진: 경로 -> { base64, url }
const previews = new Map();            // 아직 배포되지 않은 사진 미리보기: 경로 -> blob 주소

/* ---------- GitHub ---------- */
class ApiError extends Error { constructor(code) { super("HTTP " + code); this.code = code; } }
class Conflict extends Error {}
async function api(path, method = "GET", body) {
  const res = await fetch(REPO + path, {
    method, cache: "no-store", body: body && JSON.stringify(body),
    headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token },
  });
  if (!res.ok) throw new ApiError(res.status);
  return res.json();
}
const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
const parse = html => new DOMParser().parseFromString(html, "text/html");
const serialize = doc => "<!doctype html>\n" + doc.documentElement.outerHTML;
const readPage = async ref => decode((await api("/contents/index.html?ref=" + ref)).content);

// 사진과 페이지를 커밋 하나로 올립니다. 그사이 다른 커밋이 생겼으면 처음부터 다시 합니다.
async function commit(message, change, images = []) {
  const files = [];
  for (const [path, image] of images) files.push({ path, mode: "100644", type: "blob", sha: (await api("/git/blobs", "POST", { content: image.base64, encoding: "base64" })).sha });
  for (let tries = 0; ; tries++) {
    const head = (await api("/git/ref/heads/main")).object.sha;
    const before = await readPage(head), after = change(before);
    if (after === before && !files.length) return { before, after };
    const base = (await api("/git/commits/" + head)).tree.sha;
    const tree = await api("/git/trees", "POST", { base_tree: base, tree: [...files, { path: "index.html", mode: "100644", type: "blob", content: after }] });
    const made = await api("/git/commits", "POST", { message, tree: tree.sha, parents: [head] });
    try {
      await api("/git/refs/heads/main", "PATCH", { sha: made.sha });
      return { before, after };
    } catch (e) {
      if (![409, 422].includes(e.code) || tries >= 3) throw e;
    }
  }
}
const why = e => e instanceof Conflict
  ? "다른 곳에서 홈페이지가 먼저 바뀌어 저장을 멈췄습니다. 고친 내용을 따로 복사해 두고 “변경 취소”를 눌러 새로 불러와 주세요."
  : [401, 403, 404].includes(e.code)
    ? "저장하지 못했습니다. 토큰의 만료일과 Contents 쓰기 권한을 확인해 주세요."
    : "저장하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.";

/* ---------- 초안과 화면 ---------- */
const inDraft = id => $(`[data-id="${CSS.escape(id)}"]`, draft);
const onPage = id => $(`[data-id="${CSS.escape(id)}"]`);
const dirty = () => !!draft && (uploads.size > 0 || serialize(draft) !== serialize(parse(savedHTML)));
const nameOf = el => (($("h2, h3", el) || $("a", el))?.textContent || "").trim();

function adopt(html) {
  savedHTML = html;
  draft = parse(html);
  uploads.clear();
  wanted = {};
  mirror();
}
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const button = (text, onclick, cls = "") => el("button", { type: "button", textContent: text, onclick, className: cls });

// 초안을 화면에 그대로 비추고 편집 도구를 붙입니다.
function mirror() {
  for (const src of $$("[data-edit]", draft)) {
    const to = $(`[data-edit="${src.dataset.edit}"]`);
    if (to && to.textContent !== src.textContent) to.textContent = src.textContent;
  }
  for (const list of $$("[data-list]")) {
    const src = $(`[data-list="${list.dataset.list}"]`, draft);
    if (!src) continue;
    list.replaceChildren(...[...src.children].map(c => document.importNode(c, true)));
    for (const img of $$("img", list)) {
      const path = img.getAttribute("src").slice(1);
      if (previews.has(path)) img.src = previews.get(path);
    }
  }
  for (const a of $$("[data-nav]")) {
    const src = $(`[data-nav="${a.dataset.nav}"]`, draft);
    if (src) a.textContent = src.textContent;
  }
  decorate();
}
function decorate() {
  for (const x of $$(".switch, .edit, .add")) x.remove();
  const on = !!token;
  document.body.classList.toggle("admin", on);
  bar.hidden = !on;
  for (const t of $$("[data-edit]")) {
    if (on) t.setAttribute("contenteditable", "plaintext-only"); else t.removeAttribute("contenteditable");
  }
  for (const item of $$("[data-id]")) {
    const id = item.dataset.id, src = draft && inDraft(id), open = src ? !src.hidden : !item.hidden;
    item.hidden = !on && !open;
    item.classList.toggle("off", on && !open);
    const nav = $(`[data-nav="${id}"]`);
    if (nav) nav.hidden = !open;
    if (!on || !src) continue;
    const list = item.parentElement.dataset.list, sw = makeSwitch(id, item, open);
    if (!list) { $("h2", item).after(sw); continue; }
    const all = [...item.parentElement.children], at = all.indexOf(item);
    const up = button("위로", () => move(id, -1)), down = button("아래로", () => move(id, 1));
    up.disabled = at === 0;
    down.disabled = at === all.length - 1;
    const edit = button("수정", () => openItem(list, id));
    for (const [b, t] of [[edit, "수정"], [up, "위로 옮기기"], [down, "아래로 옮기기"]]) b.setAttribute("aria-label", `${nameOf(item)} ${t}`);
    item.append(el("div", { className: "edit" }, sw, edit, up, down));
  }
  if (on) for (const list of $$("[data-list]")) {
    const kind = LISTS[list.dataset.list];
    list.after(button(`${kind.name} 추가`, () => openItem(list.dataset.list, null), "add"));
  }
  document.dispatchEvent(new Event("codebee:visibility"));   // 3D 벌집에도 반영
  refresh();
}
function makeSwitch(id, item, open) {
  const sw = el("button", { type: "button", className: "switch", onclick: () => toggle(id) }, el("i"), el("span", { textContent: open ? "공개" : "비공개" }));
  sw.dataset.switch = id;
  sw.setAttribute("role", "switch");
  sw.setAttribute("aria-checked", open);
  sw.setAttribute("aria-label", nameOf(item) + " 공개");
  return sw;
}
function refresh(message) {
  if (!token) return;
  const d = dirty();
  saveBtn.disabled = undoBtn.disabled = busy || !d;
  if (message) status.textContent = message;
  else if (!busy) status.textContent = d ? "아직 저장하지 않은 변경이 있습니다." : "글을 누르면 바로 고칠 수 있습니다. 공개 토글은 누르는 즉시 저장됩니다.";
}

/* ---------- 공개/비공개 ---------- */
function setHidden(html, changes) {
  for (const [id, open] of Object.entries(changes)) {
    html = html.replace(new RegExp(`<\\w+[^>]*\\sdata-(?:id|nav)="${id}"[^>]*>`, "g"),
      tag => tag.replace(/\shidden(?:="")?(?=[\s>])/g, "").replace(/>$/, open ? ">" : ' hidden="">'));
  }
  return html;
}
function draftHidden(id, open) {
  for (const e of $$(`[data-id="${id}"], [data-nav="${id}"]`, draft)) e.hidden = !open;
}
// 이번 토글을 빼고도 고친 내용이 있는지
const dirtyExcept = changes => uploads.size > 0 || serialize(draft) !== serialize(parse(setHidden(savedHTML, { ...changes, ...wanted })));
function toggle(id) {
  const open = inDraft(id).hidden;
  draftHidden(id, open);
  const fresh = !savedHTML.includes(`data-id="${id}"`);   // 새로 추가하고 아직 저장하지 않은 항목
  if (!fresh) wanted[id] = open;
  decorate();
  $(`[data-switch="${id}"]`)?.focus({ preventScroll: true });
  if (!fresh) saveToggles();
}
async function saveToggles() {
  if (busy) return;                    // 저장 중에 누른 것은 끝난 뒤 이어서 저장됩니다.
  busy = true;
  let changes = {};
  try {
    while (Object.keys(wanted).length) {
      refresh("공개 설정을 저장하는 중입니다…");
      await new Promise(r => setTimeout(r, 700));   // 연달아 누르면 한 번에 저장
      changes = wanted;
      wanted = {};
      const names = Object.entries(changes).map(([id, open]) => `${id} ${open ? "공개" : "비공개"}`).join(", ");
      const { before, after } = await commit("공개 설정 변경: " + names, html => setHidden(html, changes));
      if (before === savedHTML) savedHTML = after;
      else if (!dirtyExcept(changes)) {             // 다른 곳에서 바뀐 내용이 있으면 함께 받아옵니다.
        const more = wanted;
        adopt(after);
        wanted = more;
        for (const [id, open] of Object.entries(more)) draftHidden(id, open);
        decorate();
      }
      changes = {};
    }
    busy = false;
    refresh("공개 설정을 저장했습니다. 방문자 화면에는 1~2분 뒤 반영됩니다.");
  } catch (e) {
    for (const [id, open] of Object.entries({ ...changes, ...wanted })) draftHidden(id, !open);
    wanted = {};
    busy = false;
    decorate();
    refresh(why(e));
  }
}

/* ---------- 내용 저장 ---------- */
async function saveContent() {
  if (busy || !dirty()) return;
  document.activeElement?.blur();
  busy = true;
  refresh("저장하는 중입니다…");
  const next = serialize(draft), images = [...uploads];
  let message;
  try {
    await commit("관리자 페이지에서 내용 수정", html => {
      if (html !== savedHTML) throw new Conflict();
      return next;
    }, images.filter(([path]) => next.includes("/" + path)));
    savedHTML = next;
    for (const [path] of images) uploads.delete(path);
    message = "저장했습니다. 방문자 화면에는 1~2분 뒤 반영됩니다.";
  } catch (e) {
    message = why(e);
  }
  busy = false;
  refresh(message);
  if (Object.keys(wanted).length) saveToggles();
}
async function undo() {
  if (busy || !confirm("저장하지 않은 변경을 모두 버리고 새로 불러올까요?")) return;
  busy = true;
  refresh("새로 불러오는 중입니다…");
  try {
    const html = await readPage("main");
    busy = false;
    adopt(html);
  } catch {
    busy = false;
    refresh("새로 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  }
}

/* ---------- 항목 옮기기, 추가, 수정, 삭제 ---------- */
function move(id, step) {
  const item = inDraft(id), other = step < 0 ? item.previousElementSibling : item.nextElementSibling;
  if (!other) return;
  if (step < 0) other.before(item); else other.after(item);
  mirror();
  $(".edit button:not(.switch)", onPage(id))?.focus({ preventScroll: true });
  onPage(id).scrollIntoView({ block: "nearest" });
}

const goodUrl = v => /^(https?:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|\/(?!\/)[^\s]*)$/i.test(v);
const FIELDS = {
  title: { label: "제목", required: true },
  url: { label: "링크 주소", required: true, url: true, hint: "https://로 시작하는 주소, /로 시작하는 이 사이트 안 주소, mailto:메일주소" },
  desc: { label: "설명", area: true, required: true },
  kind: { label: "오른쪽에 적을 종류", hint: "예: Windows 설치 파일, Google Play, 웹" },
  workKind: { label: "종류", select: () => ["책", "논문", "보고서", "교재"].map(x => [x, x]) },
  source: { label: "출판사나 학술지, 함께 쓴 사람", hint: "예: ○○출판사, 공저" },
  year: { label: "나온 해", hint: "예: 2019" },
  workUrl: { label: "소개 페이지 주소", url: true, hint: "서점이나 논문 검색 페이지 주소입니다. 비워 두어도 됩니다." },
  image: { label: "화면 사진", image: true, hint: "가로 960, 세로 600 비율로 가운데를 잘라 넣습니다." },
  moreText: { label: "아래쪽 작은 링크 이름", hint: "예: 소스 코드, 설치 파일 내려받기. 비워 두면 링크를 넣지 않습니다." },
  moreUrl: { label: "아래쪽 작은 링크 주소", url: true, hint: "실행파일은 저장소 주소 뒤에 /releases/latest를 붙이면 항상 최신 버전으로 갑니다." },
  cell: { label: "첫 화면 벌집 칸", hint: "이미 찬 칸을 고르면 원래 있던 프로젝트가 벌집에서 빠집니다.",
    select: () => [["", "넣지 않음"], ...Object.entries(SLOTS).map(([n, where]) => {
      const now = $(`[data-cell="${n}"]`, draft);
      return [n, where + (now ? ` (지금: ${nameOf(now)})` : " (비어 있음)")];
    })] },
  toy: { label: "3D 모형", select: () => Object.entries(TOYS) },
};
function readItem(list, item) {
  const link = $(list === "links" ? "a" : "h3 a", item);
  const more = list === "live" || list === "tools" ? $(".meta a", item) : list === "history" ? $("a", item) : null;
  const [workKind = "", year = ""] = list === "works" ? ($("span", item)?.textContent || "").split(", ") : [];
  return {
    workKind: workKind || "책", year, source: $("p", item)?.textContent.trim() || "", workUrl: link?.getAttribute("href") || "",
    title: nameOf(item), url: link?.getAttribute("href") || "", desc: $("p:not(.meta)", item)?.textContent.trim() || "",
    kind: $("span", item)?.textContent || "", image: $("img", item)?.getAttribute("src") || "",
    moreText: more?.textContent || "", moreUrl: more?.getAttribute("href") || "",
    cell: item.dataset.cell || "", toy: item.dataset.toy || "book",
  };
}
function writeItem(list, item, v) {
  const make = (tag, ...kids) => { const e = draft.createElement(tag); e.append(...kids); return e; };
  const a = (href, inside) => { const e = make("a", inside); e.setAttribute("href", href); return e; };
  const more = v.moreText && v.moreUrl ? a(v.moreUrl, v.moreText) : null;
  const meta = () => { if (!more) return null; const p = make("p", more); p.className = "meta"; return p; };
  let kids;
  if (list === "live") {
    let pic = null;
    if (v.image) {
      const img = make("img");
      for (const [k, x] of [["src", v.image], ["width", 960], ["height", 600], ["loading", "lazy"], ["alt", ""]]) img.setAttribute(k, x);
      pic = a(v.url, img);
      for (const [k, x] of [["class", "pic"], ["tabindex", "-1"], ["aria-hidden", "true"]]) pic.setAttribute(k, x);
    }
    kids = [pic, make("h3", a(v.url, v.title)), make("p", v.desc), meta()];
  } else if (list === "tools") kids = [make("h3", a(v.url, v.title)), make("p", v.desc), make("span", v.kind), meta()];
  else if (list === "history") kids = [make("h3", v.title), make("p", v.desc), more];
  else if (list === "works") kids = [make("h3", v.workUrl ? a(v.workUrl, v.title) : v.title), v.source ? make("p", v.source) : null, make("span", [v.workKind, v.year].filter(Boolean).join(", "))];
  else kids = [a(v.url, v.title)];
  item.replaceChildren(...kids.filter(Boolean).flatMap(k => ["\n        ", k]), "\n      ");
  if (!LISTS[list].fields.includes("cell")) return;
  if (v.cell) {
    for (const other of $$(`[data-cell="${v.cell}"]`, draft)) if (other !== item) delete other.dataset.cell;
    item.dataset.cell = v.cell;
  } else delete item.dataset.cell;
  item.dataset.toy = v.toy;
}
function openItem(list, id) {
  const kind = LISTS[list], item = id && inDraft(id);
  openEditor(item ? `${kind.name} 수정` : `${kind.name} 추가`, kind.fields.map(f => ({ key: f, ...FIELDS[f] })), item ? readItem(list, item) : { toy: "book", workKind: "책" }, v => {
    let target = item;
    if (!target) {
      target = draft.createElement(kind.tag);
      target.dataset.id = "p" + Date.now().toString(36);
      $(`[data-list="${list}"]`, draft).append(target, "\n    ");
    }
    writeItem(list, target, v);
    mirror();
    onPage(target.dataset.id).scrollIntoView({ block: "center" });
  }, item && (() => { item.remove(); mirror(); }));
}
function openSettings() {
  const desc = $('meta[name="description"]', draft), og = $('meta[property="og:description"]', draft);
  const navs = $$("[data-nav]", draft);
  openEditor("페이지 설정", [
    { key: "title", label: "브라우저 탭 제목", required: true },
    { key: "desc", label: "검색 결과에 나올 설명", area: true, required: true },
    { key: "og", label: "링크를 공유할 때 나올 설명", required: true },
    ...navs.map(n => ({ key: "nav-" + n.dataset.nav, label: `위쪽 메뉴 이름: ${n.textContent}`, required: true })),
  ], { title: draft.title, desc: desc.content, og: og.content, ...Object.fromEntries(navs.map(n => ["nav-" + n.dataset.nav, n.textContent])) }, v => {
    draft.title = v.title;
    desc.content = v.desc;
    og.content = v.og;
    for (const n of navs) n.textContent = v["nav-" + n.dataset.nav];
    mirror();
  });
}

/* ---------- 편집 창 ---------- */
async function shrink(file) {
  const bitmap = await createImageBitmap(file), W = 960, H = 600;
  const k = Math.max(W / bitmap.width, H / bitmap.height), w = bitmap.width * k, h = bitmap.height * k;
  const canvas = el("canvas", { width: W, height: H }), g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, W, H);
  g.drawImage(bitmap, (W - w) / 2, (H - h) / 2, w, h);
  const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .85));
  let bin = "";
  for (const b of new Uint8Array(await blob.arrayBuffer())) bin += String.fromCharCode(b);
  return { base64: btoa(bin), url: URL.createObjectURL(blob) };
}
function openEditor(title, fields, values, apply, remove) {
  const form = el("form", { noValidate: true }), inputs = {};
  let picture = null, badPicture = false;
  form.append(el("h2", { textContent: title, id: "editor-title" }));
  for (const f of fields) {
    const id = "f-" + f.key, value = values[f.key] ?? "";
    const row = el("div", { className: "row" }, el("label", { htmlFor: id, textContent: f.label }));
    let input;
    if (f.select) {
      input = el("select", {}, ...f.select().map(([v, t]) => el("option", { value: v, textContent: t })));
      input.value = value;
    } else if (f.image) {
      input = el("input", { type: "file", accept: "image/*" });
      const shown = el("img", { alt: "", className: "thumb" });
      if (value) shown.src = previews.get(value.slice(1)) || value; else shown.hidden = true;
      row.append(shown);
      input.addEventListener("change", async () => {
        badPicture = false;
        picture = null;
        input.setCustomValidity("");
        if (!input.files[0]) return;
        try {
          picture = await shrink(input.files[0]);
          shown.src = picture.url;
          shown.hidden = false;
        } catch {
          badPicture = true;
          input.setCustomValidity("이 파일은 사진으로 읽을 수 없습니다. JPG나 PNG 파일을 골라 주세요.");
          input.reportValidity();
        }
      });
    } else {
      input = el(f.area ? "textarea" : "input", { value });
      if (f.area) input.rows = 4;
    }
    input.id = id;
    inputs[f.key] = input;
    row.append(input);
    if (f.hint) {
      row.append(el("small", { id: id + "-hint", textContent: f.hint }));
      input.setAttribute("aria-describedby", id + "-hint");
    }
    form.append(row);
  }
  const actions = el("div", { className: "actions" });
  if (remove) actions.append(button("이 항목 삭제", () => { editor.close(); remove(); }, "danger"));
  actions.append(button("취소", () => editor.close()), el("button", { type: "submit", textContent: "적용" }));
  form.append(actions);
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (badPicture) { inputs.image.reportValidity(); return; }
    const out = {};
    for (const f of fields) out[f.key] = f.image ? values[f.key] || "" : inputs[f.key].value.trim().replace(/\s+/g, " ");
    for (const f of fields) {
      if (f.image) continue;
      const v = out[f.key];
      const wrong = f.required && !v ? "내용을 적어 주세요."
        : f.url && v && !goodUrl(v) ? "https://, / 또는 mailto:로 시작하는 주소를 적어 주세요."
        : f.key === "moreUrl" && out.moreText && !v ? "링크 주소도 적어 주세요." : "";
      inputs[f.key].setCustomValidity(wrong);
      if (wrong) { inputs[f.key].reportValidity(); return; }
    }
    if (picture) {
      const path = `assets/uploads/${Date.now().toString(36)}.jpg`;
      uploads.set(path, picture);
      previews.set(path, picture.url);
      out.image = "/" + path;
    }
    editor.close();
    apply(out);
  });
  editor.replaceChildren(form);
  editor.showModal();
}

/* ---------- 글 바로 고치기 ---------- */
const textAt = e => token && e.target.closest?.("[data-edit]");
const twin = (t, doc) => $(`[data-edit="${t.dataset.edit}"]`, doc);
document.addEventListener("input", e => {
  const t = textAt(e);
  if (!t) return;
  const src = twin(t, draft);
  if (src) src.textContent = t.textContent.replace(/\s+/g, " ").trim();
  refresh();
});
document.addEventListener("keydown", e => {
  const t = textAt(e);
  if (t && e.key === "Enter" && !e.isComposing) { e.preventDefault(); t.blur(); }
});
document.addEventListener("focusout", e => {
  const t = textAt(e), src = t && twin(t, draft);
  if (!src) return;
  if (!src.textContent) src.textContent = twin(t, parse(savedHTML))?.textContent || "제목";   // 빈 글은 되돌립니다.
  if (t.textContent !== src.textContent) t.textContent = src.textContent;
  refresh();
});
document.addEventListener("click", e => {
  const a = token && e.target.closest?.("[data-list] a");
  if (!a) return;
  e.preventDefault();   // 관리자 모드에서는 링크로 이동하지 않고 수정 창을 엽니다.
  openItem(a.closest("[data-list]").dataset.list, a.closest("[data-id]").dataset.id);
}, true);

/* ---------- 로그인 ---------- */
function forget() {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}
async function login(value, remember) {
  token = value;
  let html;
  try {
    const repo = await api("");
    if (!repo.permissions?.push) throw new ApiError(403);
    html = await readPage("main");
  } catch (e) {
    token = null;
    if ([401, 403, 404].includes(e.code)) {
      forget();
      return "이 토큰으로는 관리할 수 없습니다. 토큰을 다시 확인해 주세요.";
    }
    return "GitHub에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
  }
  forget();
  (remember ? localStorage : sessionStorage).setItem(KEY, value);
  adopt(html);
  return null;
}
function openLogin(message = "") {
  loginError.textContent = message;
  if (!dialog.open) dialog.showModal();
}
export async function open() {
  if (token) return;
  const kept = localStorage.getItem(KEY), value = kept || sessionStorage.getItem(KEY);
  if (!value) return openLogin();
  const message = await login(value, !!kept);
  if (message) openLogin(message);
}
function exit() {
  if (busy) { status.textContent = "저장이 끝난 뒤 다시 눌러 주세요."; return false; }
  if (dirty()) {
    if (!confirm("저장하지 않은 변경이 있습니다. 버리고 나갈까요?")) return false;
    adopt(savedHTML);
  }
  token = null;
  decorate();
  return true;
}
loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  const submit = $("[type=submit]", loginForm);
  submit.disabled = true;
  const message = await login(loginForm.token.value.trim(), loginForm.remember.checked);
  submit.disabled = false;
  loginError.textContent = message || "";
  if (!message) { loginForm.reset(); dialog.close(); }
});
$("[data-close]", dialog).addEventListener("click", () => dialog.close());
saveBtn.addEventListener("click", saveContent);
undoBtn.addEventListener("click", undo);
$("#adminset").addEventListener("click", openSettings);
$("#adminexit").addEventListener("click", exit);
$("#adminlogout").addEventListener("click", () => { if (exit()) forget(); });
addEventListener("beforeunload", e => { if (token && (busy || dirty())) e.preventDefault(); });
