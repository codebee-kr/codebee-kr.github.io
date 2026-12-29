// 관리자 모드: 토글을 누르면 GitHub API로 index.html의 hidden 속성을 바꿔 커밋합니다.
// 토큰은 api.github.com으로만 보냅니다.
(() => {
  const REPO = "https://api.github.com/repos/codebee-kr/codebee-kr.github.io";
  const FILE = REPO + "/contents/index.html";
  const KEY = "codebee-admin-token";
  const $ = (s, el = document) => el.querySelector(s);
  const items = [...document.querySelectorAll("[data-id]")];
  const dialog = $("#login"), form = $("form", dialog), error = $(".error", dialog);
  const bar = $("#adminbar"), status = $("p", bar);

  let token = null;
  let saved = {};      // GitHub에 저장된 상태: id -> 공개 여부
  let wanted = {};     // 화면에서 고른 상태
  let saving = false;

  class ApiError extends Error {
    constructor(code) { super("HTTP " + code); this.code = code; }
  }
  async function api(url, options = {}) {
    const res = await fetch(url, {
      cache: "no-store", ...options,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token },
    });
    if (!res.ok) throw new ApiError(res.status);
    return res.json();
  }
  const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
  const encode = text => {
    let bin = "";
    for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
    return btoa(bin);
  };

  function readState(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return Object.fromEntries([...doc.querySelectorAll("[data-id]")].map(el => [el.dataset.id, !el.hidden]));
  }
  // 해당 태그의 hidden만 바꾸고 나머지 내용은 그대로 둡니다.
  function writeState(html, changes) {
    for (const [id, open] of Object.entries(changes)) {
      html = html.replace(new RegExp(`<\\w+[^>]*\\sdata-(?:id|nav)="${id}"[^>]*>`, "g"),
        tag => tag.replace(/\shidden(?=[\s>])/g, "").replace(/>$/, open ? ">" : " hidden>"));
    }
    return html;
  }
  const pending = () => Object.fromEntries(Object.entries(wanted).filter(([id, v]) => saved[id] !== v));

  function render() {
    const admin = token !== null;
    document.body.classList.toggle("admin", admin);
    bar.hidden = !admin;
    for (const el of items) {
      const id = el.dataset.id, open = wanted[id] ?? !el.hidden;
      el.hidden = !admin && !open;
      el.classList.toggle("off", admin && !open);
      const nav = $(`[data-nav="${id}"]`);
      if (nav) nav.hidden = !open;
      const sw = $(`[data-switch="${id}"]`);
      if (sw) {
        sw.setAttribute("aria-checked", open);
        sw.lastChild.textContent = open ? "공개" : "비공개";
      }
    }
    document.dispatchEvent(new Event("codebee:visibility"));   // 3D 벌집에도 반영
  }

  function addSwitches() {
    for (const el of items) {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "switch";
      sw.dataset.switch = el.dataset.id;
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-label", $("h2, h3", el).textContent + " 공개");
      sw.append(document.createElement("i"), document.createElement("span"));
      sw.addEventListener("click", () => {
        wanted[el.dataset.id] = !wanted[el.dataset.id];
        render();
        save();
      });
      if (el.matches("article, li")) el.append(sw);
      else $("h2", el).after(sw);
    }
  }

  async function save() {
    if (saving) return;               // 저장 중에 누른 것은 아래 반복에서 이어서 저장됩니다.
    saving = true;
    let conflicts = 0;
    try {
      while (Object.keys(pending()).length) {
        status.textContent = "저장하는 중입니다…";
        await new Promise(r => setTimeout(r, 700));   // 연달아 누르면 한 번에 저장
        const changes = pending();
        const names = Object.keys(changes);
        if (!names.length) break;
        const file = await api(FILE);
        const before = decode(file.content), after = writeState(before, changes);
        if (names.some(id => readState(after)[id] !== changes[id])) throw new Error("mismatch");
        if (after !== before) {
          try {
            await api(FILE, { method: "PUT", body: JSON.stringify({
              message: "공개 설정 변경: " + names.map(id => `${id} ${changes[id] ? "공개" : "비공개"}`).join(", "),
              content: encode(after), sha: file.sha,
            }) });
          } catch (e) {
            if (e.code === 409 && conflicts++ < 3) continue;   // 그사이 파일이 바뀌었으면 다시 읽습니다.
            throw e;
          }
        }
        Object.assign(saved, changes);
      }
      status.textContent = "저장했습니다. 방문자 화면에는 1~2분 뒤 반영됩니다.";
    } catch (e) {
      wanted = { ...saved };
      render();
      status.textContent = [401, 403, 404].includes(e.code)
        ? "저장하지 못했습니다. 토큰의 만료일과 Contents 쓰기 권한을 확인해 주세요."
        : "저장하지 못해 이전 상태로 되돌렸습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.";
    } finally {
      saving = false;
    }
  }

  function forget() {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
  }

  async function login(value, remember) {
    token = value;
    try {
      const repo = await api(REPO);
      if (!repo.permissions?.push) throw new ApiError(403);
      saved = readState(decode((await api(FILE)).content));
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
    wanted = { ...saved };
    if (!$(".switch")) addSwitches();
    status.textContent = "토글을 누르면 바로 저장됩니다.";
    render();
    return null;
  }

  function openLogin(message = "") {
    error.textContent = message;
    dialog.showModal();
  }

  $("#adminbtn").addEventListener("click", async () => {
    if (token) return;
    const kept = localStorage.getItem(KEY), value = kept || sessionStorage.getItem(KEY);
    if (!value) return openLogin();
    const message = await login(value, !!kept);
    if (message) openLogin(message);
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const submit = $("[type=submit]", form);
    submit.disabled = true;
    const message = await login(form.token.value.trim(), form.remember.checked);
    submit.disabled = false;
    error.textContent = message || "";
    if (!message) { form.reset(); dialog.close(); }
  });
  $("[data-close]", dialog).addEventListener("click", () => dialog.close());

  const exit = () => {
    if (saving) { status.textContent = "저장이 끝난 뒤 다시 눌러 주세요."; return false; }
    token = null;
    render();
    return true;
  };
  $("#adminexit").addEventListener("click", exit);
  $("#adminlogout").addEventListener("click", () => { if (exit()) forget(); });
  addEventListener("beforeunload", e => { if (saving) e.preventDefault(); });
})();
