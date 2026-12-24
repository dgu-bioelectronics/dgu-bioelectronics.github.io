/* ===== Edit mode =====
 * Loaded by app.js when the address ends with #edit, or the editor is already logged in.
 * Logs in with GitHub (through tools/auth-worker.js), reads data/*.csv from the repository,
 * lets editors change lists and marked text on the page, and saves everything as one commit.
 */
const EDIT = {
  repo: "dgu-bioelectronics/dgu-bioelectronics.github.io",
  branch: "main",       // where edits are saved
  auth: "https://lab-login.dgu-bioelectronics.workers.dev",  // login worker (tools/auth-worker.js)
};

const LABEL = { News: "소식", Members: "멤버", Publications: "논문", Gallery: "사진" };
const GROUPS = [["PI", "교수 (PI)"], ["Postdoc", "박사후연구원"], ["Ph.D.", "박사과정"], ["M.S.", "석사과정"], ["Undergrad", "학부연구생"], ["Visitor", "방문연구원"], ["Alumni", "졸업생"]];
// [column, label, input type, required]
const FIELDS = {
  News: [["date", "날짜", "month", 1], ["title", "제목 (없어도 돼요)"], ["text", "내용", "area", 1]],
  Members: [["group", "구분", "group", 1], ["name", "이름 (영문, 예: Gildong Hong)", "", 1], ["role", "직책 (예: M.S. course)"],
    ["note", "소개", "lines"], ["photo", "사진", "photo"], ["frame", "사진 틀 맞추기", "frame"], ["link", "개인 페이지 주소"], ["scholar", "Google Scholar 주소"],
    ["citations", "인용 수 (교수님만)"], ["h_index", "h-index (교수님만)"], ["asof", "인용 수 기준 시점 (예: 2026.12)"]],
  Publications: [["year", "연도", "number", 1], ["title", "논문 제목", "", 1], ["authors", "저자 (쉼표로 구분, 교신저자는 *)", "", 1],
    ["journal", "저널, 권, 페이지 (예: Advanced Science 12, e04283)"], ["if", "Impact factor"], ["doi", "DOI (예: 10.1002/advs.202504283)"],
    ["link", "링크 (DOI가 없을 때만)"], ["featured", "대표 논문 (Highlights에 보여요)", "check"]],
  Gallery: [["photo", "사진", "photo", 1], ["date", "날짜", "date", 1], ["caption", "설명", "area"]],
};
const HELP = { note: "한 줄에 하나씩 써요. 빈 줄로 묶음을 나누고, 묶음 첫 줄을 \"제목: 내용\"으로 쓰면 제목이 붙어요." };
const LISTS = { "news-list": "News", "news-timeline": "News", "people-list": "Members", "team-groups": "Members",
  "pub-list": "Publications", "pub-years": "Publications", "gallery-grid": "Gallery" };
// When moving up/down, items only swap with neighbours shown in the same group
const SAME = { Members: "group", Publications: "year" };

(async () => {
  /* --- Login --- */
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has("token") || h.has("error")) {
    history.replaceState(null, "", location.pathname + location.search);
    if (h.has("error") || h.get("nonce") !== sessionStorage.getItem("gh-nonce"))
      return alert("로그인하지 못했어요. 다시 시도해 주세요." + (h.get("error") ? `\n(${h.get("error")})` : ""));
    localStorage.setItem("gh-token", h.get("token"));
  }
  const token = localStorage.getItem("gh-token");
  if (!token) {
    if (!EDIT.auth) return alert("로그인 주소가 아직 설정되지 않았어요. edit.js의 auth를 채워 주세요.");
    const nonce = crypto.randomUUID();
    sessionStorage.setItem("gh-nonce", nonce);
    location.href = `${EDIT.auth}/login?return=${encodeURIComponent(location.origin + location.pathname)}&nonce=${nonce}`;
    return;
  }

  /* --- GitHub API --- */
  const gh = (path, opt = {}) => fetch(`https://api.github.com/repos/${EDIT.repo}${path && "/" + path}`,
    { ...opt, headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", ...opt.headers } });
  const api = async (path, opt) => {
    const res = await gh(path, opt);
    if (res.status === 401) { localStorage.removeItem("gh-token"); alert("로그인이 만료됐어요. 다시 로그인해 주세요."); location.reload(); }
    if (!res.ok) throw Object.assign(new Error(`GitHub ${res.status} ${(await res.json().catch(() => ({}))).message || ""}`), { status: res.status });
    return res.json();
  };
  const send = (path, method, body) => api(path, { method, body: JSON.stringify(body) });
  const b64 = bytes => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const text = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0)));
  const shas = {};  // file path -> version we loaded, to notice someone else's save
  const getFile = async path => { const f = await api(`contents/${path}?ref=${EDIT.branch}`); shas[path] = f.sha; return text(f.content); };

  /* --- Load the repository copy --- */
  try { await api(`git/ref/heads/${EDIT.branch}`); }
  catch (e) {
    if (e.status !== 404) return alert("저장소를 열 수 없어요. 연구실 GitHub에 초대됐는지 확인해 주세요.\n" + e.message);
    const main = await api("git/ref/heads/main");
    await send("git/refs", "POST", { ref: `refs/heads/${EDIT.branch}`, sha: main.object.sha });
  }
  await Promise.all(Object.keys(LABEL).map(async t => { cache[t] = Promise.resolve(parseCSV(await getFile(`data/${t.toLowerCase()}.csv`))); }));
  const members = await cache.Members;
  if (!members.cols.includes("frame")) members.cols.push("frame");  // column for photo framing, added on first save
  const page = location.pathname.split("/").pop() || "index.html";
  const texts = [...document.querySelectorAll("[data-edit]")];
  let pageSrc = "";
  if (texts.length) {
    pageSrc = await getFile(page);
    const doc = new DOMParser().parseFromString(pageSrc, "text/html");
    texts.forEach(el => {
      el.textContent = doc.querySelector(`[data-edit="${el.dataset.edit}"]`)?.textContent.trim() ?? el.textContent;
      el.contentEditable = "plaintext-only";
      el.addEventListener("input", () => changed(page));
    });
  }

  /* --- Toolbar --- */
  let changes = 0;
  const dirty = new Set(), photos = {}, urls = {};
  document.body.classList.add("editing");
  const bar = document.createElement("div");
  bar.className = "ed-bar";
  bar.innerHTML = `<b>편집 모드</b><span class="ed-count">변경 없음</span>
    <button class="ed-save" disabled>저장</button><button class="ed-cancel">취소</button><button class="ed-stats" hidden>방문 통계</button><button class="ed-logout">로그아웃</button>`;
  document.body.append(bar);
  const [count, saveBtn] = [bar.querySelector(".ed-count"), bar.querySelector(".ed-save")];
  const status = () => { count.textContent = changes ? `저장 안 된 변경 ${changes}건` : "변경 없음"; saveBtn.disabled = !changes; };
  const changed = k => { dirty.add(k); changes++; status(); };
  const discard = () => !changes || confirm("저장하지 않은 변경을 버릴까요?");
  addEventListener("beforeunload", e => { if (changes) e.preventDefault(); });
  bar.querySelector(".ed-cancel").onclick = () => { if (discard()) { changes = 0; location.reload(); } };
  bar.querySelector(".ed-logout").onclick = () => { if (discard()) { changes = 0; localStorage.removeItem("gh-token"); location.reload(); } };
  saveBtn.onclick = save;

  /* --- Buttons on every item --- */
  const decorate = () => document.querySelectorAll("[data-row]").forEach(el => el.querySelector(":scope > .ed-tools") ||
    el.insertAdjacentHTML("beforeend", `<div class="ed-tools"><button data-a="edit">✏️ 고치기</button><button data-a="up" title="위로">↑</button><button data-a="down" title="아래로">↓</button><button data-a="del" title="지우기">🗑</button></div>`));
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  for (const [id, tab] of Object.entries(LISTS)) $(id)?.insertAdjacentHTML("beforebegin", `<button class="ed-add" data-tab="${tab}">+ ${LABEL[tab]} 추가</button>`);
  await render();

  document.addEventListener("click", async e => {
    const b = e.target.closest(".ed-tools button, .ed-add");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.tab) return openForm(b.dataset.tab, -1);
    const [tab, i] = b.closest("[data-row]").dataset.row.split(":"), rows = await cache[tab], n = +i;
    if (b.dataset.a === "edit") return openForm(tab, n);
    if (b.dataset.a === "del") { if (!confirm("이 항목을 지울까요?\n저장하기 전에는 '취소'로 되돌릴 수 있어요.")) return; rows.splice(n, 1); }
    else {
      const step = b.dataset.a === "up" ? -1 : 1, key = SAME[tab];
      let j = n + step;
      while (key && rows[j] && rows[j][key] !== rows[n][key]) j += step;
      if (!rows[j]) return;
      [rows[n], rows[j]] = [rows[j], rows[n]];
    }
    changed(tab); render();
  }, true);

  /* --- Form for one item --- */
  const dlg = document.createElement("dialog");
  dlg.className = "ed-form";
  document.body.append(dlg);
  const toLines = v => v.replaceAll(" || ", "\n\n").replaceAll(" | ", "\n");
  const fromLines = v => v.trim().split(/\n\s*\n/).map(b => b.split("\n").map(s => s.trim()).filter(Boolean).join(" | ")).filter(Boolean).join(" || ");
  const input = ([k, label, type, req], v, isNew) => {
    const r = req ? "required" : "", lab = `<span>${label}${req ? " *" : ""}</span>`;
    if (type === "area") return `<label>${lab}<textarea name="${k}" rows="4" ${r}>${esc(v)}</textarea></label>`;
    if (type === "lines") return `<label>${lab}<textarea name="${k}" rows="8">${esc(toLines(v))}</textarea><small>${HELP[k]}</small></label>`;
    if (type === "check") return `<label class="ed-check"><input type="checkbox" name="${k}" ${v ? "checked" : ""}> ${label}</label>`;
    if (type === "group") return `<label>${lab}<select name="${k}" ${r}><option value="">고르세요</option>${GROUPS.map(([g, t]) => `<option value="${g}" ${g === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
    if (type === "photo") return `<label>${lab}<img class="ed-preview" src="${esc(v)}" alt="" ${v ? "" : "hidden"}>
      <input type="file" accept="image/jpeg,image/png,image/webp" ${req && isNew ? "required" : ""}><small>${v ? "바꾸려면 새 사진을 고르세요." : "사진 파일을 고르세요."} 크기는 자동으로 줄여요.</small></label>`;
    if (type === "frame") return `<div class="ed-frame"><span>${label}</span>
      <div class="ed-boxes"><div class="ed-box tall"><img alt=""></div><div class="ed-box round"><img alt=""></div></div>
      <label class="ed-zoom">확대 <input type="range" min="1" max="3" step="0.05"></label>
      <small>사진을 끌어서 보이는 부분을 옮기고, 막대로 확대해요.</small>
      <button type="button" class="ed-reset">원래대로</button><input type="hidden" name="${k}" value="${esc(v)}"></div>`;
    if (type === "date") return `<label>${lab}<input type="date" name="${k}" value="${esc(v.replaceAll(".", "-"))}" ${r}></label>`;
    return `<label>${lab}<input type="${type || "text"}" name="${k}" value="${esc(v)}" ${r}></label>`;
  };
  async function openForm(tab, n) {
    const rows = await cache[tab], r = rows[n] || {}, fields = FIELDS[tab];
    dlg.innerHTML = `<form method="dialog"><h3>${LABEL[tab]} ${n < 0 ? "추가" : "고치기"}</h3>
      ${fields.map(f => input(f, r[f[0]] || "", n < 0)).join("")}
      <div class="ed-actions"><button value="close" formnovalidate>닫기</button><button value="ok" class="ed-primary">적용</button></div></form>`;
    const form = dlg.querySelector("form"), file = form.querySelector("[type=file]");
    const preview = form.querySelector(".ed-preview"), frame = form.querySelector(".ed-frame");
    let reframe = () => {};
    if (frame) {
      // Drag inside a box to move the photo, slider to zoom; both previews show the same framing
      let [z, x, y] = parseFrame(r.frame);
      const zoom = frame.querySelector("[type=range]"), boxes = frame.querySelectorAll(".ed-box");
      const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
      const show = () => {
        const f = z === 1 && x === 50 && y === 0 ? "" : `${z} ${x} ${y}`;
        form.elements.frame.value = f;
        zoom.value = z;
        frame.hidden = preview.hidden;
        boxes.forEach(b => { const im = b.firstChild; if (im.getAttribute("src") !== preview.getAttribute("src")) im.src = preview.getAttribute("src"); im.style.cssText = frameStyle(f || "1 50 0"); });
      };
      reframe = () => { [z, x, y] = [1, 50, 0]; show(); };
      zoom.oninput = () => { z = +zoom.value; show(); };
      frame.querySelector(".ed-reset").onclick = reframe;
      boxes.forEach(b => b.onpointerdown = e => {
        e.preventDefault(); b.setPointerCapture(e.pointerId);
        let [px, py] = [e.clientX, e.clientY];
        b.onpointermove = m => { x = clamp(x - (m.clientX - px) / b.clientWidth * 100); y = clamp(y - (m.clientY - py) / b.clientHeight * 100); [px, py] = [m.clientX, m.clientY]; show(); };
        b.onpointerup = () => b.onpointermove = null;
      });
      show();
    }
    if (file) file.onchange = () => { preview.src = URL.createObjectURL(file.files[0]); preview.hidden = false; reframe(); };
    form.onsubmit = async e => {
      if (e.submitter?.value !== "ok") return;
      const fd = new FormData(form), item = { ...r };
      for (const [k, , type] of fields) {
        if (type === "photo") continue;
        const v = (fd.get(k) || "").trim();
        item[k] = type === "check" ? (v ? "yes" : "") : type === "lines" ? fromLines(v) : type === "date" ? v.replaceAll("-", ".") : v;
      }
      if (file?.files[0]) {
        const slug = (item.name || "photo").replace(/,.*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "photo";
        item.photo = `img/${tab === "Members" ? "people" : "gallery"}/${slug}-${Date.now().toString(36)}.jpg`;
        photos[item.photo] = await shrink(file.files[0], tab === "Members" ? 800 : 1600);
      }
      if (n < 0) tab === "Members" ? rows.push(item) : rows.unshift(item); else rows[n] = item;
      changed(tab); render();
    };
    dlg.showModal();
  }

  /* --- Visitor numbers: the worker sends them only after checking with GitHub that this login can write here --- */
  const STATS_ERROR = { 401: "로그인이 만료됐어요. 로그아웃한 뒤 다시 로그인해 주세요.", 403: "저장소에 쓰기 권한이 있는 편집자만 볼 수 있어요.",
    503: "Cloudflare 설정이 아직 끝나지 않았어요." };
  const country = c => { try { return new Intl.DisplayNames("ko", { type: "region" }).of(c); } catch { return c; } };
  // Anyone with a GitHub account can log in, so the button appears only for people who can write here
  api("").then(r => { bar.querySelector(".ed-stats").hidden = r.permissions?.push !== true; }).catch(() => {});
  bar.querySelector(".ed-stats").onclick = async () => {
    const show = html => { dlg.innerHTML = `<form method="dialog"><h3>방문 통계</h3>${html}<div class="ed-actions"><button>닫기</button></div></form>`; };
    show("<p>불러오는 중…</p>");
    dlg.showModal();
    try {
      const res = await fetch(`${EDIT.auth}/stats`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const { detail } = await res.json().catch(() => ({}));
        return show(`<p>${STATS_ERROR[res.status] || "통계를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요."}</p><small>이유: ${esc(detail || `${res.status}, 중계 서버(lab-login)에 최신 auth-worker.js를 붙여넣었는지 확인해 주세요.`)}</small>`);
      }
      const s = await res.json(), num = n => n.toLocaleString("ko");
      const days = Array.from({ length: 30 }, (_, i) => {
        const name = new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10);
        return s.days.find(d => d.name === name) || { name, visits: 0, views: 0 };
      });
      const max = Math.max(1, ...days.map(d => d.visits));
      const label = d => `${+d.name.slice(5, 7)}월 ${+d.name.slice(8)}일: 방문 ${num(d.visits)}, 본 페이지 ${num(d.views)}`;
      const tile = (t, n) => `<div><span>${t}</span><b>${num(days.slice(-n).reduce((a, d) => a + d.visits, 0))}</b></div>`;
      const list = (t, rows, key, name) => `<table><caption>${t}</caption>${rows.map(r => `<tr><td>${esc(name(r.name))}</td><td>${num(r[key])}</td></tr>`).join("") || "<tr><td>아직 없어요</td></tr>"}</table>`;
      show(`<div class="ed-tiles">${tile("오늘", 1)}${tile("최근 7일", 7)}${tile("최근 30일", 30)}</div>
        <div class="ed-days">${days.map(d => `<button type="button" aria-label="${label(d)}"><i style="height:${d.visits / max * 100}%"></i></button>`).join("")}</div>
        <small class="ed-day">${label(days[29])}</small>
        ${list("많이 본 페이지 (30일)", s.pages, "views", n => n)}
        ${list("들어온 곳 (30일)", s.referrers, "visits", n => n || "직접 방문 또는 알 수 없음")}
        ${list("나라 (30일)", s.countries, "visits", country)}
        <small>날짜는 한국 시간 오전 9시에 바뀌어요. 방문이 많으면 Cloudflare가 일부만 세어 추정한 숫자일 수 있어요. 편집 모드로 로그인한 브라우저는 세지 않아요.</small>`);
      dlg.querySelectorAll(".ed-days button").forEach((b, i) => b.onpointerenter = b.onfocus = b.onclick = () => { dlg.querySelector(".ed-day").textContent = label(days[i]); });
    } catch (e) { show(`<p>통계를 불러오지 못했어요. 인터넷 연결과 Cloudflare 설정을 확인해 주세요.</p><small>이유: ${esc(e.message)}</small>`); }
  };

  /* --- Photos --- */
  // Shrinks to at most `max` px on the long side and saves as JPEG, so phone photos stay small
  const shrink = (f, max) => new Promise((ok, fail) => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height));
      const c = Object.assign(document.createElement("canvas"), { width: Math.round(im.width * s), height: Math.round(im.height * s) });
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      c.toBlob(ok, "image/jpeg", 0.85);
    };
    im.onerror = () => { alert("이 사진 형식은 열 수 없어요. JPG나 PNG로 골라 주세요."); fail(); };
    im.src = URL.createObjectURL(f);
  });
  // Photos that are new or only in the repository (not in this copy of the site) are shown from memory or GitHub
  addEventListener("error", async e => {
    const im = e.target, path = im.getAttribute?.("src");
    if (im.tagName !== "IMG" || !path || /^(blob|https?):/.test(path) || im.dataset.edTried) return;
    im.dataset.edTried = 1;
    urls[path] ||= URL.createObjectURL(photos[path] || await (await gh(`contents/${path}?ref=${EDIT.branch}`, { headers: { Accept: "application/vnd.github.raw" } })).blob());
    im.src = urls[path];
  }, true);

  /* --- Save: every changed file in one commit --- */
  const cell = v => /[",\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
  const toCSV = rows => [rows.cols, ...rows.map(r => rows.cols.map(c => r[c] || ""))].map(r => r.map(cell).join(",")).join("\r\n") + "\r\n";
  const pageText = () => texts.reduce((s, el) => s.replace(new RegExp(`(<(\\w+)[^>]*data-edit="${el.dataset.edit}"[^>]*>)[\\s\\S]*?(</\\2>)`),
    (_, open, tag, close) => open + esc(el.textContent.trim()) + close), pageSrc);

  async function save() {
    saveBtn.disabled = true; saveBtn.textContent = "저장 중…";
    try {
      const files = {};
      for (const k of dirty) {
        if (k === page) files[page] = pageText();
        else files[`data/${k.toLowerCase()}.csv`] = toCSV(await cache[k]);
      }
      const used = (await Promise.all(Object.keys(LABEL).map(t => cache[t]))).flat().map(r => r.photo);
      for (const p in photos) if (used.includes(p)) files[p] = photos[p];
      const ref = await api(`git/ref/heads/${EDIT.branch}`);
      for (const path in shas) if (files[path] != null && (await api(`contents/${path}?ref=${ref.object.sha}`)).sha !== shas[path]) throw new Error("conflict");
      const tree = await Promise.all(Object.entries(files).map(async ([path, d]) => {
        const bytes = typeof d === "string" ? new TextEncoder().encode(d) : new Uint8Array(await d.arrayBuffer());
        return { path, mode: "100644", type: "blob", sha: (await send("git/blobs", "POST", { content: b64(bytes), encoding: "base64" })).sha };
      }));
      const base = await api(`git/commits/${ref.object.sha}`);
      const t = await send("git/trees", "POST", { base_tree: base.tree.sha, tree });
      const c = await send("git/commits", "POST", { message: `Edit ${[...dirty].join(", ")} on the site`, tree: t.sha, parents: [ref.object.sha] });
      await send(`git/refs/heads/${EDIT.branch}`, "PATCH", { sha: c.sha });
      tree.forEach(f => { if (f.path in shas) shas[f.path] = f.sha; });
      for (const p in photos) { urls[p] ||= URL.createObjectURL(photos[p]); delete photos[p]; }
      dirty.clear(); changes = 0;
      saveBtn.textContent = "저장";
      count.textContent = "저장했어요 ✓";
      saveBtn.disabled = true;
    } catch (e) {
      saveBtn.textContent = "저장"; saveBtn.disabled = false;
      alert(e.message === "conflict" || e.status === 422
        ? "다른 분이 먼저 수정해서 저장하지 못했어요. 지금 고친 내용을 따로 적어 두고 새로고침한 뒤 다시 해 주세요."
        : "저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.\n" + e.message);
    }
  }
})();
