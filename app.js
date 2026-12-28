/* ===== Content source: data/*.csv (edit mode replaces the cache with the GitHub copy) ===== */
const cache = {};
const load = tab => cache[tab] ||= fetch(`data/${tab.toLowerCase()}.csv`, { cache: "no-cache" }).then(r => r.text()).then(parseCSV);

// Minimal CSV parser (handles quotes, commas and newlines inside quotes)
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(v => v.trim()));
  const cols = head.map(h => h.trim().toLowerCase());
  return Object.assign(body.map(r => Object.fromEntries(cols.map((h, i) => [h, (r[i] || "").trim()]))), { cols });
}

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtDate = d => { const [y, m] = d.split("-"); return m ? new Date(y, m - 1).toLocaleString("en", { month: "short", year: "numeric" }).toUpperCase() : d; };
// Marks a rendered item with its CSV row, so edit mode can find it
const row = (tab, list, x) => `data-row="${tab}:${list.indexOf(x)}"`;

/* ===== Render ===== */
// Every list on the page is a view; render() redraws them all from the cache.
const $ = id => document.getElementById(id);
const views = [];
const view = (id, fn) => { if ($(id)) views.push(fn); };
const render = () => Promise.all(views.map(f => f())).then(observe);

// Lab members' names in author lists are bolded. The list comes from Members
// (first initial + surname, e.g. "Wongap Shin" matches "W. Shin"); add past members to LAB_ALUMNI.
const LAB_ALUMNI = ["Taegyu Lee"];
let labNames = [];
const loadPubs = () => Promise.all([load("Members"), load("Publications")]).then(([ms, pubs]) => {
  labNames = [...ms.map(m => m.name.replace(/^Prof\.\s+|,.*$/g, "").trim().split(/\s+/)), ...LAB_ALUMNI.map(n => n.split(/\s+/))]
    .filter(w => w.length > 1).map(w => [w[0][0], w[w.length - 1]]);
  return [ms, pubs];
});
const markLab = a => a.split(", ").map(au => {
  const m = au.match(/^((?:[A-Z][a-z]?\.[\s-]?)+)\s*([A-Z][A-Za-z\u00C0-\u024F'-]+)(.*)$/);
  return m && labNames.some(([i, s]) => m[1][0] === i && m[2] === s) ? `<b class="lab">${m[1].trim()} ${m[2]}</b>${m[3]}` : au;
}).join(", ");

const byYear = (items, key) => items.reduce((m, x) => ((m[x[key].slice(0, 4)] ||= []).push(x), m), {});

view("news-list", async () => {
  const items = await load("News");
  $("news-list").innerHTML = items.slice(0, 5).map(n => `
    <li ${row("News", items, n)}><span class="news-date">${esc(fmtDate(n.date))}</span>
      <div>${n.title ? `<h3>${esc(n.title)}</h3>` : ""}<p>${esc(n.text)}</p></div></li>`).join("");
});

const palettes = [["#f05a01", "#fca601"], ["#2a2c33", "#f05a01"], ["#2f7d4f", "#a6c94a"], ["#fca601", "#f05a01"], ["#2a2c33", "#2f7d4f"]];
// Member photo framing, "zoom x y" (x, y in %): zooms in and picks the part of the photo shown in the frame
const parseFrame = f => { const [z, x, y] = (f || "").split(" ").map(Number); return [z || 1, isNaN(x) ? 50 : x, isNaN(y) ? 0 : y]; };
const frameStyle = f => { if (!f) return ""; const [z, x, y] = parseFrame(f); return `object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%`; };
const face = (p, i) => {
  const [a1, a2] = palettes[i % palettes.length];
  const initials = p.name.split(" ").map(w => w[0]).join("").slice(0, 2);
  return `<div class="avatar" style="--a1:${a1};--a2:${a2}">${p.photo ? `<img loading="lazy" src="${esc(p.photo)}" alt="${esc(p.name)}" style="${frameStyle(p.frame)}">` : initials}</div>`;
};
const pname = p => p.link ? `<a href="${esc(p.link)}">${esc(p.name)}</a>` : esc(p.name);
view("people-list", async () => {
  const people = await load("Members");
  $("people-list").innerHTML = people.map((p, i) => `<div class="person reveal ${p.group === "PI" ? "pi" : ""}" ${row("Members", people, p)}>
      ${face(p, i)}
      <div><h3>${pname(p)}</h3><p class="role">${esc(p.role).replace(/ (\(.*\))$/, " <span>$1</span>")}</p>${p.group === "PI" ? `<p class="brief">PhD, University of Cambridge<br>Former researcher, SK Hynix</p>` : ""}</div>
    </div>`).join("") + '<a class="mem-tile" href="people.html">All<br>members →</a>';
});

const pubLinks = p => p.doi ? `<p class="pub-links"><a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI: ${esc(p.doi)}</a></p>` : "";
const pubTitle = p => (p.link || p.doi) ? `<a href="${esc(p.link || "https://doi.org/" + p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title);
let pubFilter = "featured";
view("pub-list", async () => {
  const [, pubs] = await loadPubs();
  const list = pubFilter === "all" ? pubs : pubs.filter(p => p.featured);
  $("pub-list").innerHTML = list.map(p => `
    <li ${row("Publications", pubs, p)}><span class="pub-year">${esc(p.year)}</span><div>
      <p class="pub-title">${pubTitle(p)}</p>
      <p class="pub-authors">${markLab(esc(p.authors))}</p>
      <p class="pub-journal">${esc(p.journal)}${p.if ? ` <span class="pub-if">IF ${esc(p.if)}</span>` : ""}</p>${pubLinks(p)}</div></li>`).join("");
});
document.querySelectorAll(".pub-filter button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".pub-filter button").forEach(x => x.classList.toggle("on", x === b));
  pubFilter = b.dataset.f; render();
});

/* ===== Sub pages ===== */
const pubItem = all => p => `<li class="reveal" ${row("Publications", all, p)}><div>
  <p class="pub-title">${pubTitle(p)}${p.featured ? ' <span class="badge">Highlight</span>' : ""}</p>
  <p class="pub-authors">${markLab(esc(p.authors))}</p>
  <p class="pub-journal">${esc(p.journal)}${p.if ? ` <span class="pub-if">IF ${esc(p.if)}</span>` : ""}</p>${pubLinks(p)}</div></li>`;

view("pub-stats", async () => {
  const [people, all] = await loadPubs();
  const pi = people.find(p => p.group === "PI") || {};
  const nums = [["Citations", pi.citations], ["h-index", pi.h_index], ["Papers", String(all.length)]].filter(n => n[1]);
  $("pub-stats").innerHTML = nums.map(([k, v]) => `<div class="stat"><b>${esc(v)}</b><span>${k}</span></div>`).join("")
    + (pi.asof ? `<small>Citations and h-index from Google Scholar, as of ${esc(pi.asof)}</small>` : "");
});
let pubYear = "all";
view("pub-years", async () => {
  const [, all] = await loadPubs();
  const years = [...new Set(all.map(p => p.year))];
  if (!years.includes(pubYear)) pubYear = "all";
  $("year-chips").innerHTML = ["all", ...years].map(y => `<button data-y="${y}" class="${y === pubYear ? "on" : ""}">${y === "all" ? "All years" : y}</button>`).join("");
  const draw = () => {
    const q = $("pub-search").value.toLowerCase(), feat = $("only-feat").checked;
    const list = all.filter(p => (pubYear === "all" || p.year === pubYear) && (!feat || p.featured)
      && (p.title + p.authors + p.journal).toLowerCase().includes(q));
    const g = byYear(list, "year");
    $("pub-years").innerHTML = Object.keys(g).sort().reverse().map(y => `
      <div class="year-block"><h2>${y}<small>${g[y].length} paper${g[y].length > 1 ? "s" : ""}</small></h2>
      <ol class="pub-list">${g[y].map(pubItem(all)).join("")}</ol></div>`).join("");
    $("pub-empty").hidden = list.length > 0;
    observe();
  };
  $("year-chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; pubYear = b.dataset.y;
    $("year-chips").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("pub-search").oninput = $("only-feat").onchange = draw;
  draw();
});

view("news-timeline", async () => {
  const items = await load("News");
  const g = byYear(items, "date");
  $("news-timeline").innerHTML = Object.keys(g).sort().reverse().map(y => `
    <div class="tl-year reveal"><h2>${y}</h2><div>${g[y].map(n => `
      <article class="tl-item" ${row("News", items, n)}><span class="news-date">${esc(fmtDate(n.date))}</span>
      ${n.title ? `<h3>${esc(n.title)}</h3>` : ""}<p>${esc(n.text)}</p></article>`).join("")}</div></div>`).join("");
});

const groupNames = { "Postdoc": "Postdoc", "Ph.D.": "PhD students", "M.S.": "Master students", "Undergrad": "Undergraduate students", "Visitor": "Visitors", "Alumni": "Alumni" };
// note: "Heading: item | item || Heading: item" becomes headed lists; "line | line" becomes plain lines
const cv = note => note.includes("||")
  ? note.split(" || ").map(s => { const [hd, ...rest] = s.split(": "); return `<h5>${esc(hd)}</h5><ul class="pi-cv">${rest.join(": ").split(" | ").map(x => `<li>${esc(x)}</li>`).join("")}</ul>`; }).join("")
  : note ? note.split(" | ").map(x => `<p class="note">${esc(x)}</p>`).join("") : "";
view("team-groups", async () => {
  const people = await load("Members");
  const pi = people.find(p => p.group === "PI");
  const orcid = p => p.orcid ? `<a class="orcid" href="${esc(p.orcid)}" target="_blank" rel="noopener"><span class="orcid-id" aria-hidden="true">iD</span>ORCID</a>` : "";
  const piLinks = p => orcid(p) + (p.scholar ? `<a class="scholar" href="${esc(p.scholar)}" target="_blank" rel="noopener">Google Scholar</a>` : "");
  $("pi").innerHTML = pi ? `<div class="pi-side">${face(pi, 0)}<p class="pi-links">${piLinks(pi)}</p></div>
    <div><p class="eyebrow dark">${esc(pi.role)}</p><h2>${pname(pi)}</h2>${cv(pi.note)}<a class="btn btn-primary" href="join.html">Contact</a></div>` : "";
  if (pi) $("pi").setAttribute("data-row", `Members:${people.indexOf(pi)}`);
  const rest = people.filter(p => p !== pi), groups = [...new Set(rest.map(p => p.group))];
  $("team-groups").innerHTML = groups.map(gr => `<div class="team-group reveal"><h3 class="group-title">${esc(groupNames[gr] || gr)}</h3>
    <div class="team-grid ${gr === "Postdoc" ? "wide" : ""}">${rest.filter(p => p.group === gr).map((p, i) => `<div class="member" ${row("Members", people, p)}>${p.scholar ? `<div class="pi-side">${face(p, i + 1)}<p class="pi-links">${piLinks(p)}</p></div>` : face(p, i + 1)}
      <div><h4>${pname(p)}</h4><p class="role">${esc(p.role)}</p>${cv(p.note)}${p.orcid && !p.scholar ? `<p class="m-links">${orcid(p)}</p>` : ""}</div></div>`).join("")}</div></div>`).join("");
});

view("gallery-grid", async () => {
  const items = await load("Gallery");
  $("gallery-grid").innerHTML = items.map(g => `
    <figure class="gal-item reveal" ${row("Gallery", items, g)}><button aria-label="${esc(g.caption)}"><img src="${esc(g.photo)}" alt="${esc(g.caption)}" loading="lazy"></button>
      <figcaption><span class="news-date">${esc(g.date)}</span>${esc(g.caption)}</figcaption></figure>`).join("");
});
if ($("gallery-grid")) {
  const lb = $("lightbox");
  let at = 0;
  const show = i => {
    const all = $("gallery-grid").children;
    at = (i + all.length) % all.length; // after the last photo comes the first
    const img = all[at].querySelector("img");
    lb.querySelector("img").src = img.src; lb.querySelector("img").alt = img.alt;
    lb.querySelector("p").textContent = img.alt + "  ·  " + all[at].querySelector(".news-date").textContent;
  };
  $("gallery-grid").onclick = e => { const f = e.target.closest(".gal-item"); if (!f || document.body.classList.contains("editing")) return;
    show([...f.parentNode.children].indexOf(f)); lb.showModal(); };
  lb.onclick = e => { const nav = e.target.closest(".lb-nav");
    if (nav) show(at + +nav.dataset.step); else if (e.target === lb || e.target.closest(".lb-close")) lb.close(); };
  lb.onkeydown = e => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step) { e.preventDefault(); show(at + step); } };
}

/* ===== Hero: flowing biosignal waves ===== */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if ($("waves")) (function heroWaves() {
  const cv = $("waves"), ctx = cv.getContext("2d");
  const lines = [
    { color: "252,166,1", amp: 38, freq: 0.006, speed: 0.9, y: 0.62, spike: true },
    { color: "166,201,74", amp: 26, freq: 0.009, speed: 0.6, y: 0.7 },
    { color: "240,90,1", amp: 18, freq: 0.013, speed: 1.3, y: 0.78 },
    { color: "255,255,255", amp: 30, freq: 0.004, speed: 0.4, y: 0.55 },
  ];
  let w, h, t = 0;
  const size = () => { w = cv.width = cv.offsetWidth * devicePixelRatio; h = cv.height = cv.offsetHeight * devicePixelRatio; };
  addEventListener("resize", size); size();
  // ECG-like spike shape repeating every 420px
  const ecg = x => { const p = ((x % 420) + 420) % 420; return p > 200 && p < 214 ? -3.2 * Math.sin((p - 200) / 14 * Math.PI) : p > 214 && p < 226 ? 1.2 * Math.sin((p - 214) / 12 * Math.PI) : 0; };
  function frame() {
    ctx.clearRect(0, 0, w, h);
    const s = devicePixelRatio;
    for (const L of lines) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const X = x / s + t * L.speed * 60;
        let y = Math.sin(X * L.freq) * L.amp + Math.sin(X * L.freq * 2.3) * L.amp * 0.3;
        if (L.spike) y += ecg(X) * L.amp;
        ctx.lineTo(x, (h / s * L.y + y) * s);
      }
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, `rgba(${L.color},0)`); g.addColorStop(0.5, `rgba(${L.color},.9)`); g.addColorStop(1, `rgba(${L.color},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = 2 * s; ctx.shadowColor = `rgba(${L.color},.8)`; ctx.shadowBlur = 14 * s;
      ctx.stroke();
    }
    t += 0.016;
    if (!still) requestAnimationFrame(frame);
  }
  frame();
  // keywords drifting along the curve
  const flow = document.getElementById("flow"); let off = 0;
  (function drift() { off = (off - 0.04) % 50; flow.setAttribute("startOffset", off + "%"); if (!still) requestAnimationFrame(drift); })();
})();

/* ===== Featured: plant with ion signals rising through the stem ===== */
if ($("plant")) (function plant() {
  const cv = $("plant"), ctx = cv.getContext("2d");
  let w, h; const dots = [];
  const size = () => { w = cv.width = cv.offsetWidth * devicePixelRatio; h = cv.height = cv.offsetHeight * devicePixelRatio; };
  addEventListener("resize", size); size();
  const stem = t => ({ x: w / 2 + Math.sin(t * 3) * w * 0.04, y: h * 0.92 - t * h * 0.7 });
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    // stem
    ctx.strokeStyle = "#2fc48d"; ctx.lineWidth = 6 * devicePixelRatio; ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.02) { const p = stem(t); ctx.lineTo(p.x, p.y); } ctx.stroke();
    // leaves
    [[0.35, -1], [0.55, 1], [0.75, -1], [0.92, 1]].forEach(([t, d]) => {
      const p = stem(t), L = w * 0.16;
      ctx.fillStyle = "rgba(47,196,141,.85)"; ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(p.x + d * L, p.y - L * 0.9, p.x + d * L * 1.3, p.y - L * 0.2);
      ctx.quadraticCurveTo(p.x + d * L * 0.6, p.y + L * 0.2, p.x, p.y); ctx.fill();
    });
    // sensor chip on the stem
    const c = stem(0.2); ctx.fillStyle = "#f05a01"; ctx.fillRect(c.x - 14 * devicePixelRatio, c.y - 8 * devicePixelRatio, 28 * devicePixelRatio, 16 * devicePixelRatio);
    // rising ion dots
    if (Math.random() < 0.15) dots.push({ t: 0, hue: Math.random() < 0.5 ? "42,212,196" : "198,232,107" });
    for (const d of dots) {
      d.t += 0.004; const p = stem(d.t);
      ctx.fillStyle = `rgba(${d.hue},${1 - d.t})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(d.t * 40) * 6, p.y, 4 * devicePixelRatio, 0, 7); ctx.fill();
    }
    while (dots.length && dots[0].t > 1) dots.shift();
    if (!still) requestAnimationFrame(frame);
  }
  frame();
})();

/* ===== Scroll effects ===== */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
function observe() { document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el)); }
observe();

const counter = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count; let n = 0;
  const step = () => { n = Math.min(end, n + Math.ceil(end / 30)); el.textContent = n; if (n < end) requestAnimationFrame(step); };
  step(); counter.unobserve(el);
}));
document.querySelectorAll("[data-count]").forEach(el => counter.observe(el));

const nav = document.querySelector(".nav");
if (!document.body.classList.contains("sub")) addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 60));

/* ===== Mobile menu: hamburger button opens a side drawer ===== */
const menuBtn = Object.assign(document.createElement("button"), { className: "menu-btn", innerHTML: "<span></span>" });
menuBtn.setAttribute("aria-label", "Open menu"); menuBtn.setAttribute("aria-expanded", "false");
nav.append(menuBtn);
const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); document.body.classList.toggle("menu-open", open); };
menuBtn.onclick = () => setMenu(!nav.classList.contains("open"));
nav.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

render();

/* ===== Edit mode: open the site with #edit at the end of the address; stays on after login ===== */
const startEdit = () => document.querySelector('script[src="edit.js"]') || document.body.append(Object.assign(document.createElement("script"), { src: "edit.js" }));
const wantsEdit = () => localStorage.getItem("gh-token") || /^#(edit$|token=|error=)/.test(location.hash);
if (wantsEdit()) startEdit();
addEventListener("hashchange", () => wantsEdit() && startEdit());

/* ===== Visitor counting (Cloudflare Web Analytics, no cookies) =====
 * This token is public: it can only send page views, not read the numbers. Editors and test copies are not counted. */
const COUNT_TOKEN = "1b422fc2aad7438bb1d748a98ab4d018";
if (!wantsEdit() && location.hostname !== "localhost") {
  const s = Object.assign(document.createElement("script"), { type: "module", src: "https://static.cloudflareinsights.com/beacon.min.js" });
  s.dataset.cfBeacon = JSON.stringify({ token: COUNT_TOKEN });
  document.body.append(s);
}


// Orange bar under banner titles: match the width of the title's longest line
(() => {
  const fit = () => document.querySelectorAll(".hero-bar").forEach(bar => {
    const h = bar.previousElementSibling;
    if (!h) return;
    const r = document.createRange(); r.selectNodeContents(h);
    const w = Math.max(...[...r.getClientRects()].map(x => x.width));
    if (w > 0) bar.style.width = Math.round(w) + "px";
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  addEventListener("resize", fit);
})();

// Winter and new year decorations, December and January (Korean time)
if (["12", "1"].includes(new Date().toLocaleString("en", { timeZone: "Asia/Seoul", month: "numeric" })))
  document.body.append(Object.assign(document.createElement("script"), { src: "xmas.js?v=25" }));
