/* ===== Christmas decorations: app.js loads this file only in December (Korean time) ===== */
(() => {
  const hero = document.querySelector(".hero,.page-hero");
  if (!hero) return;
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .xmas{pointer-events:none}
    .xmas-snow{position:absolute;inset:0;width:100%;height:100%}
    .hero-inner,.page-hero-inner{position:relative}
    .xmas-garland,.xmas-sprig{position:relative;z-index:2;height:0}
    .xmas-garland::before{content:"";position:absolute;left:0;right:0;top:-60px;height:110px;background:url(img/xmas-garland.svg) center top/auto 100% repeat-x}
    .xmas-sprig::before{content:"";position:absolute;left:50%;top:-8px;width:220px;height:62px;margin-left:-110px;background:url(img/xmas-sprig.svg) center/contain no-repeat}
    @media (max-width:820px){.xmas-garland::before{top:-42px;height:80px}.xmas-sprig::before{top:-6px;width:170px;height:48px;margin-left:-85px}}
    .editing .xmas{display:none}` }));
  const deco = (tag, name) => Object.assign(document.createElement(tag), { className: "xmas xmas-" + name, ariaHidden: "true" });
  hero.after(deco("div", "garland"));
  document.querySelector("footer").before(deco("div", "sprig"));

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = deco("canvas", "snow"), ctx = cv.getContext("2d");
  hero.prepend(cv);
  let w, h, last = 0, visible = false;
  const size = () => {
    w = cv.offsetWidth; h = cv.offsetHeight;
    cv.width = w * devicePixelRatio; cv.height = h * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio); ctx.fillStyle = "#fff";
  };
  addEventListener("resize", size); size();
  const flakes = Array.from({ length: innerWidth > 820 ? 40 : 20 }, () => (
    { x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, p: Math.random() * 7 }));
  function frame(now) {
    if (!visible) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += (12 + f.r * 9) * dt / h;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      ctx.globalAlpha = 0.25 + f.r * 0.18;
      ctx.beginPath(); ctx.arc(f.x * w + Math.sin(now / 1800 + f.p) * 12, f.y * h, f.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  // Draw only while the banner is on screen
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) { visible = true; requestAnimationFrame(frame); }
    else if (!e.isIntersecting) visible = false;
  }).observe(cv);
})();
