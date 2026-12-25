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
  const any = list => list[Math.floor(Math.random() * list.length)];
  const ray = (angle, speed) => ({ x: Math.cos(angle) * speed, y: Math.sin(angle) * speed, seed: Math.random() });
  const rays = (n, f) => Array.from({ length: Math.round(n) }, (_, i) => f(i / n * Math.PI * 2, i));
  const ball = (n, speed = 1) => rays(n, () => ray(Math.random() * 7, Math.sqrt(1 - (Math.random() * 2 - 1) ** 2) * speed * (0.92 + Math.random() * 0.13)));
  const turned = (sparks, a) => sparks.map(s => ({ ...s, x: s.x * Math.cos(a) - s.y * Math.sin(a), y: s.x * Math.sin(a) + s.y * Math.cos(a) }));
  const tilt = max => (Math.random() * 2 - 1) * max;
  const BRIGHT = [["#ff4d3d", "#ffd27a"], ["#4fa3ff", "#ffffff"], ["#56e08a", "#ffd27a"], ["#c07bff", "#7fd4ff"], ["#ff6fae", "#fff1d0"]];
  const GOLD = [["#ffbe55"]];
  // drag, fall, life (s), streak (s), steps the streak is drawn in, colours, and the sparks: outer ones, then inner ones
  const KINDS = {
    ball: { drag: 2.6, fall: 0.3, life: 2.2, streak: 0.3, steps: 4, colors: BRIGHT, outer: n => ball(130 * n), inner: n => ball(50 * n, 0.5) },
    willow: { drag: 1.9, fall: 0.5, life: 3.3, streak: 1.3, steps: 11, colors: GOLD, outer: n => ball(90 * n) },
    palm: { drag: 2, fall: 0.5, life: 2.8, streak: 0.9, steps: 9, width: 2.2, colors: [["#ffb03a"], ["#ff6a3d"], ["#8be0a0"]],
      outer: () => rays(13, a => ray(a + tilt(0.12), 1 + tilt(0.1))) },
    saturn: { drag: 2.8, fall: 0.16, life: 2.3, streak: 0.16, steps: 3, width: 2.3, colors: BRIGHT, inner: n => ball(70 * n, 0.5),
      outer: () => turned(rays(64, a => ({ ...ray(a, 1.15), y: Math.sin(a) * 0.36 })), tilt(0.5)) },
    heart: { drag: 2.8, fall: 0.14, life: 2.4, streak: 0.14, steps: 3, width: 2.5, colors: [["#ff4d6d"], ["#ff6fae"]],
      outer: () => turned(rays(64, a => ({ seed: Math.random(), x: Math.sin(a) ** 3, y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 })), tilt(0.2)) },
    star: { drag: 2.8, fall: 0.14, life: 2.4, streak: 0.14, steps: 3, width: 2.5, colors: [["#ffd23f"], ["#6fc3ff"]],
      outer: () => turned(rays(70, (a, i) => { // along the straight edges between 10 corners
        const corner = k => ray(k * Math.PI / 5 - Math.PI / 2, k % 2 ? 0.45 : 1.1), k = Math.floor(i / 7), p = corner(k), q = corner(k + 1), f = i % 7 / 7;
        return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, seed: Math.random() }; }), tilt(0.3)) },
    split: { drag: 2.4, fall: 0.1, life: 0.75, streak: 0.4, steps: 5, width: 2, colors: BRIGHT, outer: () => rays(7, a => ray(a + 0.3, 1.05)) }, // each spark opens again
    small: { drag: 3.2, fall: 0.2, life: 1.5, streak: 0.25, steps: 3, colors: BRIGHT, outer: n => ball(34 * n) },
    fan: { drag: 1.5, fall: 0.75, life: 2.4, streak: 0.5, steps: 6, width: 1.8, colors: [["#ffd27a"], ["#8fd8ff"], ["#ff8a5a"]], // shot up from the ground
      outer: () => rays(17, (a, i) => ray(-Math.PI / 2 + (i / 16 - 0.5) * 1.5, 3 + tilt(0.2))) },
  };
  function makeShow(home) {
    const wide = innerWidth > 900, shells = [];
    let place = Math.random(), bag = [];
    const add = (at, name, x) => {
      const kind = KINDS[name], figure = ["heart", "star", "saturn"].includes(name), rise = name === "fan" ? 0 : RISE;
      place = (place + 0.618) % 1; // golden ratio steps: each one far from the last, and all of the width gets its share
      x ??= home ? 0.07 + place * 0.86 : place < 0.5 ? 0.05 + place * 0.56 : 0.39 + place * 0.56; // in Join us: left and right of its text
      if (home && wide && figure && x < 0.45) x += 0.42; // figures beside the title, not behind it
      const y = name === "fan" ? 1 : !home ? 0.28 + Math.random() * 0.24 : wide ? 0.23 + Math.random() * 0.33 : figure ? 0.55 + Math.random() * 0.15 : 0.14 + Math.random() * 0.5;
      const shell = { at: Math.min(at, SHOW - rise - (name === "split" ? 2.3 : kind.life)), rise, kind, x, y, dx: 0, dy: 0, size: figure ? 0.85 + Math.random() * 0.3 : 0.65 + Math.random() * 0.6, lean: tilt(0.5) };
      const [color, second] = any(kind.colors), n = wide ? 1 : 0.7;
      shell.stars = [{ color, sparks: kind.outer(n) }, ...(kind.inner ? [{ color: second, sparks: kind.inner(n) }] : [])];
      shells.push(shell);
      if (name === "split") for (const s of shell.stars[0].sparks) {
        const reach = 1 - Math.exp(-kind.drag * kind.life);
        shells.push({ ...shell, at: shell.at + RISE + kind.life, rise: 0, kind: KINDS.small, dx: s.x * reach * shell.size, dy: s.y * reach * shell.size, size: shell.size * 0.42,
          stars: [{ color: any([color, second]), sparks: KINDS.small.outer(n) }] });
      }
    };
    for (let at = 0.1; at < 10; at += 0.4 + Math.random() * 0.25) {
      if (!bag.length) bag = ["ball", "willow", "palm", "saturn", "heart", "star", "split", "fan"].sort(() => Math.random() - 0.5); // every kind once, then again
      add(at, bag.pop());
    }
    // the finale, across the whole width
    ["fan", "willow", "ball", "split", "palm", "ball", "willow", "fan"].forEach((name, i) => add(10.6 + i * 0.13, name, home ? 0.08 + i * 0.12 : undefined));
    return shells;
  }
  function drawShell(ctx, shell, time, w, floor) {
    const { kind, rise } = shell, age = time - shell.at, t = age - rise;
    if (age < 0 || t > kind.life) return;
    const unit = Math.min(w * (innerWidth > 900 ? 0.13 : 0.28), floor * 0.34), R = unit * shell.size;
    const X = shell.x * w + shell.dx * unit, Y = shell.y * floor + shell.dy * unit, thick = kind.width || 1.5;
    const line = (color, alpha, width) => { ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.stroke(); };
    if (t < 0) { // climbing
      const at = a => { const left = (1 - Math.max(0, a) / rise) ** 2; return [X + shell.lean * 60 * left, Y + left * (floor - Y)]; };
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(...at(age - i * 0.03)); ctx.lineTo(...at(age - (i + 1) * 0.03));
        line("#ffdf9e", (1 - i / 6) * 0.75 * Math.min(1, -t * 4), 1.8 - i * 0.2);
      }
      return;
    }
    const flash = shell.y < 1 ? Math.max(0, 1 - t / 0.7) : 0;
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
        if (i < 2) line(color, alpha * 0.16, thick * 4);
        line(color, alpha * 0.85, thick * (1 - i / kind.steps * 0.55));
        if (!i) line("#fff", fade * Math.max(0.25, 1 - t * 1.6), thick * 0.85); // white-hot at first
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
        if (home) { // night falls over the bright photos for the length of the show
          ctx.globalAlpha = Math.max(0, Math.min(1, time / 1.2, (SHOW - time) / 1.5)) * 0.78;
          ctx.fillStyle = "#0b0c12"; ctx.fillRect(0, 0, w, h);
        }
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
