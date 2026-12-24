/* ===== Christmas decorations: app.js loads this file only in December and January (Korean time) ===== */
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
    .editing .xmas{display:none}` }));
  const deco = (tag, name) => Object.assign(document.createElement(tag), { className: "xmas xmas-" + name, ariaHidden: "true" });
  hero.after(deco("div", "garland"));
  const footer = document.querySelector("footer");
  footer.before(deco("div", "garland xmas-foot"));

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
      ctx.scale(devicePixelRatio, devicePixelRatio); ctx.fillStyle = "#fff";
    };
    size();
    const flakes = Array.from({ length: Math.round((innerWidth > 820 ? 40 : 20) * h / (h - up)) }, () => (
      { x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, p: Math.random() * 7 }));
    const draw = (now, dt) => {
      ctx.clearRect(0, 0, w, h);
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
