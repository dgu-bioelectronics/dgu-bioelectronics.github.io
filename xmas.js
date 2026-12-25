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

  // Fireworks: a 15-second show. Every spark is thrown out on a sphere, slowed by the air and pulled down,
  // and drawn with the streak it leaves behind.
  const SHOW = 15, RISE = 0.9;
  const KINDS = { // drag, fall, life (s), streak (s), steps the streak is drawn in, sparks
    peony: { drag: 2.6, fall: 0.3, life: 2.1, streak: 0.22, steps: 4, sparks: 130 },
    chrysanthemum: { drag: 2.1, fall: 0.34, life: 2.5, streak: 0.6, steps: 7, sparks: 110 },
    willow: { drag: 1.9, fall: 0.5, life: 3.3, streak: 1.3, steps: 11, sparks: 90 },
  };
  const COLORS = [["#ff4d3d", "#ffd27a"], ["#4fa3ff", "#ffffff"], ["#56e08a", "#ffd27a"], ["#c07bff", "#7fd4ff"], ["#ff6fae", "#fff1d0"], ["#ffb03a", "#ff5a2b"]];
  const any = list => list[Math.floor(Math.random() * list.length)];
  function sphere(n, speed) {
    return Array.from({ length: n }, () => {
      const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - z * z) * speed * (0.92 + Math.random() * 0.13);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, seed: Math.random() };
    });
  }
  function makeShow(home) {
    const wide = innerWidth > 900, shells = [];
    const add = (at, name) => {
      const kind = KINDS[name], [outer, inner] = name === "willow" ? ["#ffbe55", ""] : any(COLORS), n = kind.sparks * (wide ? 1 : 0.7);
      shells.push({ at: Math.min(at, SHOW - RISE - kind.life), kind, size: 0.7 + Math.random() * 0.5, lean: Math.random() - 0.5,
        // on the home banner: in the dark part next to (on phones, above) the photo; in Join us: left and right of its text
        x: !home ? (0.72 + Math.random() * 0.56) % 1 : wide ? 0.28 + Math.random() * 0.2 : 0.45 + Math.random() * 0.45,
        y: home ? 0.2 + Math.random() * (wide ? 0.3 : 0.2) : 0.3 + Math.random() * 0.2,
        stars: [{ color: outer, sparks: sphere(n, 1) }, ...(inner ? [{ color: inner, sparks: sphere(n * 0.4, 0.5) }] : [])] });
    };
    for (let at = 0.1; at < 10; at += 0.5 + Math.random() * 0.4) add(at, any(["peony", "peony", "chrysanthemum", "chrysanthemum", "willow"]));
    ["willow", "peony", "chrysanthemum", "willow", "peony", "chrysanthemum"].forEach((name, i) => add(10.4 + i * 0.22, name)); // the finale
    return shells;
  }
  function drawShell(ctx, shell, time, w, floor) {
    const { kind } = shell, age = time - shell.at, t = age - RISE;
    if (age < 0 || t > kind.life) return;
    const X = shell.x * w, Y = shell.y * floor, R = Math.min(w * (innerWidth > 900 ? 0.14 : 0.3), floor * 0.36) * shell.size;
    const line = (color, alpha, width) => { ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.stroke(); };
    if (t < 0) { // climbing
      const at = a => { const left = (1 - Math.max(0, a) / RISE) ** 2; return [X + shell.lean * 60 * left, Y + left * (floor - Y)]; };
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(...at(age - i * 0.03)); ctx.lineTo(...at(age - (i + 1) * 0.03));
        line("#ffdf9e", (1 - i / 6) * 0.75 * Math.min(1, -t * 4), 1.8 - i * 0.2);
      }
      return;
    }
    const flash = Math.max(0, 1 - t / 0.7);
    if (flash) { // the light of the burst
      const glow = ctx.createRadialGradient(X, Y, 0, X, Y, R * 1.3);
      glow.addColorStop(0, shell.stars[0].color); glow.addColorStop(1, "transparent");
      ctx.globalAlpha = flash ** 2 * 0.4; ctx.fillStyle = glow; ctx.fillRect(X - R * 1.3, Y - R * 1.3, R * 2.6, R * 2.6);
    }
    const fade = Math.min(1, (1 - t / kind.life) * 1.7) ** 1.4, step = kind.streak / kind.steps;
    for (const { color, sparks } of shell.stars) {
      // towards the end the sparks glitter and go out one by one
      const lit = sparks.filter(s => t < kind.life * 0.5 || (t < kind.life * (0.7 + s.seed * 0.3) && Math.sin(t * 38 + s.seed * 90) > -0.35));
      for (let i = kind.steps - 1; i >= 0; i--) {
        const t1 = t - i * step, t0 = Math.max(0, t1 - step);
        if (t1 <= 0) continue;
        const e0 = 1 - Math.exp(-kind.drag * t0), e1 = 1 - Math.exp(-kind.drag * t1);
        const f0 = Y + kind.fall * R * (t0 - e0 / kind.drag), f1 = Y + kind.fall * R * (t1 - e1 / kind.drag);
        ctx.beginPath();
        for (const s of lit) { ctx.moveTo(X + s.x * R * e0, f0 + s.y * R * e0); ctx.lineTo(X + s.x * R * e1, f1 + s.y * R * e1); }
        const alpha = fade * (1 - i / kind.steps) ** 1.5;
        if (i < 2) line(color, alpha * 0.16, 6);
        line(color, alpha * 0.85, 1.5 - i / kind.steps * 0.8);
        if (!i) line("#fff", fade * Math.max(0.25, 1 - t * 1.6), 1.3); // white-hot at first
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
    // Fireworks over the home banner and over Join us, once in each place per page view
    const home = area === hero && !!title;
    let show = newYear && !still && (home || up) ? makeShow(home) : null, time = 0;
    const draw = (now, dt) => {
      ctx.clearRect(0, 0, w, h);
      if (show) {
        time += dt;
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (const shell of show) drawShell(ctx, shell, time, w, up || h);
        ctx.globalCompositeOperation = "source-over";
        if (time > SHOW) show = null;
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
