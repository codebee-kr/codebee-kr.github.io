// 아래쪽 섹션의 움직임: 화면 카드 기울이기, 종이 인형 무대, 리듬 두드리기
{
  const $ = (s, el = document) => el.querySelector(s);
  const calm = { matches: false, addEventListener() {} }; // 운영체제 움직임 줄이기 설정과 관계없이 동물들이 움직입니다.

  // 관리자가 카드를 새로 그려도 움직이도록 문서 전체에서 받습니다.
  let tilted = null;
  const flat = () => { tilted?.style.removeProperty("--rx"); tilted?.style.removeProperty("--ry"); tilted = null; };
  document.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || calm.matches) return;
      const pic = e.target.closest?.(".pic");
      if (pic !== tilted) flat();
      if (!pic) return;
      tilted = pic;
      const r = pic.getBoundingClientRect();
      pic.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 16 + "deg");
      pic.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 12 + "deg");
  });

  // 관리자 기능은 필요할 때만 내려받습니다. 주소 끝에 #admin을 붙여도 열립니다.
  const admin = () => import("/assets/admin.js?v=7").then(m => m.open());
  $("#adminbtn").addEventListener("click", admin);
  if (location.hash === "#admin") admin();

  // 종이 인형 무대: 마우스가 있으면 마우스로, 없으면 스크롤로 시점이 움직입니다.
  const stage = $(".stage");
  const view = (x, y) => { stage.style.setProperty("--x", x.toFixed(3)); stage.style.setProperty("--y", y.toFixed(3)); };
  stage.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || calm.matches) return;
    const r = stage.getBoundingClientRect();
    view((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
  });
  stage.addEventListener("pointerleave", () => view(0, 0));
  if (matchMedia("(hover: none)").matches) addEventListener("scroll", () => {
    if (calm.matches) return;
    const r = stage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) view(((r.top + r.height / 2) / innerHeight * 2 - 1) * .9, 0);
  }, { passive: true });

  // 리듬: 두드린 간격을 막대로 보여 줍니다. 저장하거나 보내지 않습니다.
  const tap = $("#tap"), bars = $("#bars"), say = $("#beat-say");
  let last = 0, gaps = [];
  tap.addEventListener("click", () => {
    const now = performance.now();
    if (last && now - last < 2500) gaps.push(now - last); else gaps = [];
    last = now;
    gaps = gaps.slice(-12);
    document.dispatchEvent(new CustomEvent("codebee:beat", { detail: gaps }));   // 언덕의 빛기둥도 같은 높이로
    const top = Math.max(...gaps, 1);
    bars.replaceChildren(...gaps.map(g => {
      const b = document.createElement("i");
      b.style.height = Math.max(8, g / top * 100) + "%";
      return b;
    }));
    if (gaps.length < 4) { say.textContent = "일정한 박자로 계속 두드려 보세요."; return; }
    const mean = gaps.reduce((a, b) => a + b) / gaps.length;
    const wobble = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / gaps.length) / mean;
    say.textContent = `간격이 평균에서 ${Math.round(wobble * 100)}%쯤 흔들립니다. ` +
      (wobble < .08 ? "아주 고른 리듬이네요." : wobble < .2 ? "조금씩 흔들리는 리듬이네요." : "들쭉날쭉한 리듬이네요.");
  });

  // 상단 메뉴를 누르면 동물들이 걸어갈 시간을 주며 천천히 이동합니다.
  let travelling = 0;
  const stopTravel = () => { cancelAnimationFrame(travelling); travelling = 0; };
  addEventListener("wheel", stopTravel, { passive: true });
  addEventListener("touchstart", stopTravel, { passive: true });
  for (const a of document.querySelectorAll('nav a[href^="#"]')) a.addEventListener("click", e => {
    const target = $(a.getAttribute("href"));
    if (!target || calm.matches) return;
    e.preventDefault();
    history.pushState(null, "", a.getAttribute("href"));
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const from = scrollY, to = Math.max(0, target.getBoundingClientRect().top + scrollY - margin);
    if (Math.abs(to - from) < 4) return;
    const start = performance.now(), span = Math.min(3400, Math.max(1200, Math.abs(to - from) * .55));
    stopTravel();
    const step = now => {
      const k = Math.min(1, (now - start) / span), ease = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      scrollTo({ top: from + (to - from) * ease, behavior: "instant" });
      travelling = k < 1 ? requestAnimationFrame(step) : 0;
    };
    travelling = requestAnimationFrame(step);
  });

  // 로고를 누르면 새로고침 없이, 왔던 길을 빠르게 거슬러 홈으로 돌아갑니다.
  let backtrace = 0;
  const stopBacktrace = () => { cancelAnimationFrame(backtrace); backtrace = 0; };
  addEventListener("wheel", stopBacktrace, { passive: true });
  addEventListener("touchstart", stopBacktrace, { passive: true });
  $(".brand").addEventListener("click", e => {
    e.preventDefault();
    history.replaceState(null, "", location.pathname);
    const from = scrollY;
    if (from < 4) return;
    if (calm.matches) { scrollTo({ top: 0, behavior: "instant" }); return; }
    const start = performance.now(), span = Math.min(1100, Math.max(550, from * .22));
    stopBacktrace();
    const step = now => {
      const k = Math.min(1, (now - start) / span), ease = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      scrollTo({ top: from * (1 - ease), behavior: "instant" });
      backtrace = k < 1 ? requestAnimationFrame(step) : 0;
    };
    backtrace = requestAnimationFrame(step);
  });
}
