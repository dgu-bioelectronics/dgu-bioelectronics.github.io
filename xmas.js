/* ===== Winter decorations: app.js loads this file only in December and January (Korean time) =====
 * December 1-25: snow, garland and trees. From December 26 to the end of January, also a new year greeting and fireworks. */
(() => {
  const hero = document.querySelector(".hero,.page-hero");
  if (!hero) return;
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .xmas{pointer-events:none}
    .xmas-snow{position:absolute;inset:0;width:100%;height:100%}
    .hero-inner,.page-hero-inner,.join,footer,footer>div{position:relative}
    .join>*{position:relative;z-index:1}
    .xmas-trees{position:absolute;right:0;bottom:100%;width:clamp(120px,12vw,168px);aspect-ratio:24/17;background:url(img/xmas-trees.webp) center/contain no-repeat}
    .xmas-garland{position:relative;z-index:2;height:0}
    .xmas-garland::before{content:"";position:absolute;left:0;right:0;top:-60px;height:110px;background:url(img/xmas-garland.svg) center top/auto 100% repeat-x}
    .xmas-foot::before{top:8px}
    .xmas-foot + footer{padding-top:104px}
    @media (max-width:820px){.xmas-garland::before{top:-42px;height:80px}.xmas-foot::before{top:6px}.xmas-foot + footer{padding-top:80px}.xmas-trees{width:120px}}
    @media (max-width:900px){.foot-main + .foot-bottom{margin-top:100px}}
    .new-year{width:fit-content;margin:14px 0 0;font:600 clamp(2rem,3.1vw,3.3rem)/1.2 "Dancing Script",cursive;color:#ffd27a;text-shadow:0 0 22px rgba(252,166,1,.55)}
    @media (max-width:820px){.new-year{margin-top:10px}}
    @media (min-width:901px) and (max-height:720px){.new-year{margin-top:4px;font-size:1.7rem}.home-hero .hero-bar{margin-top:12px;height:5px}}
    .editing .xmas{display:none}` }));
  const deco = (tag, name) => Object.assign(document.createElement(tag), { className: "xmas xmas-" + name, ariaHidden: "true" });
  hero.after(deco("div", "garland"));
  const footer = document.querySelector("footer");
  footer.before(deco("div", "garland xmas-foot"));

  // New year: the greeting goes under the home banner's title; the year changes by itself
  const [month, day, year] = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Seoul" }).split("/").map(Number);
  const newYear = month === 1 || day > 25;
  const title = document.querySelector(".home-hero .hero-bar");
  if (newYear && title) {
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&text=HapyNewYr0123456789%20&display=swap" }));
    title.after(Object.assign(document.createElement("p"), { className: "xmas new-year", textContent: `Happy New Year ${month === 1 ? year : year + 1}` }));
  }

  // One firework: a spark climbs for .8 s, then opens and falls for 2 s
  const COLORS = ["#ffd27a", "#fca601", "#ff7a2b", "#fff1d0", "#8fd3a5"];
  // on the home banner they open beside the title, in the dark part next to (on phones, above) the photo;
  // in Join us, left and right of its text
  const newBurst = (wait, home) => ({ age: -wait,
    x: !home ? (0.7 + Math.random() * 0.56) % 1 : innerWidth > 900 ? 0.3 + Math.random() * 0.19 : 0.6 + Math.random() * 0.34,
    y: 0.16 + Math.random() * (home && innerWidth > 900 ? 0.5 : 0.28), size: 0.7 + Math.random() * 0.5, turn: Math.random(), color: COLORS[Math.floor(Math.random() * COLORS.length)] });
  function drawBurst(ctx, b, w, floor) {
    const x = b.x * w, y = b.y * floor, dot = (px, py, r, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); };
    ctx.fillStyle = b.color;
    if (b.age < 0) return;
    if (b.age < 0.8) {
      const left = (1 - b.age / 0.8) ** 2;
      for (let i = 0; i < 8; i++) dot(x, y + left * floor * 0.5 + i * 5 * left, 1.6 - i * 0.15, 0.7 - i * 0.08);
      return;
    }
    const t = (b.age - 0.8) / 2, reach = Math.min(150, w * 0.24) * b.size;
    for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < 10 + ring * 6; i++) {
      const a = (i / (10 + ring * 6) + b.turn + ring * 0.03) * Math.PI * 2;
      for (let tail = 0; tail < 4; tail++) { // each spark drags a short fading tail
        const s = Math.max(0, t - tail * 0.025), d = reach * ring / 3 * (1 - (1 - s) ** 3);
        dot(x + Math.cos(a) * d, y + Math.sin(a) * d + s * s * 50, 2.1 - tail * 0.4, (1 - t) * (0.9 - tail * 0.2));
      }
    }
  }

  // Snow behind the text of the banner and the footer; where a Join us section
  // sits right above the footer, the footer's snow starts at its top
  const join = document.querySelector(".join");
  if (join) document.querySelector(".foot-bottom").append(deco("div", "trees")); // standing on the footer's line
  for (const area of [hero, footer]) {
    const cv = deco("canvas", "snow"), ctx = cv.getContext("2d");
    const photos = area.querySelector(".hero-photos");
    photos ? photos.after(cv) : area.prepend(cv); // over the home banner's photos, under its text
    let w, h, up = 0, last = 0, visible = false;
    const size = () => {
      if (join && area === footer) { up = join.offsetHeight; cv.style.cssText = `top:${-up}px;height:calc(100% + ${up}px)`; }
      w = cv.offsetWidth; h = cv.offsetHeight;
      cv.width = w * devicePixelRatio; cv.height = h * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    };
    size();
    const flakes = Array.from({ length: Math.round((innerWidth > 820 ? 40 : 20) * h / (h - up)) }, () => (
      { x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, p: Math.random() * 7 }));
    // Fireworks over the home banner and over Join us: one every 3-4 seconds, six in each place per page view
    const home = area === hero && !!title;
    let shots = newYear && !still && (home || up) ? 6 : 0, burst = newBurst(0.3, home);
    const draw = (now, dt) => {
      ctx.clearRect(0, 0, w, h);
      if (shots) {
        burst.age += dt;
        if (burst.age > 2.8) { shots--; burst = newBurst(0.2 + Math.random(), home); }
        else drawBurst(ctx, burst, w, up || h);
      }
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += (12 + f.r * 9) * dt / h;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        // fainter around the Join us title and button
        ctx.globalAlpha = (0.25 + f.r * 0.18) * (f.y * h < up && Math.abs(f.x - 0.5) * w < 260 ? 0.3 : 1);
        ctx.beginPath(); ctx.arc(f.x * w + Math.sin(now / 1800 + f.p) * 12, f.y * h, f.r, 0, 7); ctx.fill();
      }
    };
    const fit = () => { size(); draw(last, 0); };
    addEventListener("resize", fit); fit();
    if (still) continue; // reduced motion (set in app.js): the flakes stay where they are

    function frame(now) {
      if (!visible) return;
      draw(now, Math.min((now - last) / 1000, 0.05)); last = now;
      requestAnimationFrame(frame);
    }
    // Draw only while this area is on screen
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) { visible = true; requestAnimationFrame(frame); }
      else if (!e.isIntersecting) visible = false;
    }).observe(cv);
  }
})();
