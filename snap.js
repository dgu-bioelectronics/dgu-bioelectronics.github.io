/* ===== Home page: one wheel notch = one section =====
 * The CSS (end of style.css) does the snapping for the keyboard, scroll bar and touch.
 * Chrome springs back to the same section after a single notch of a mouse wheel, so the wheel is handled here. */
(() => {
  const on = matchMedia("(min-width:901px) and (min-height:600px) and (any-hover:hover)"); // same condition as the CSS
  const panels = [...document.querySelectorAll("body>section,.last")];
  let until = 0, last = 0, prev = 0;
  addEventListener("wheel", e => {
    if (!on.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY
      || document.body.matches(".editing,.menu-open")) return;
    const now = performance.now(), size = Math.abs(e.deltaY), down = e.deltaY > 0;
    // still moving, or the fading tail of the same trackpad swipe
    const same = now < until || (now - last < 120 && size < prev);
    last = now; prev = size;
    if (same) return e.preventDefault();

    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4; // the last section is lower than the window
    const i = atEnd ? panels.length - 1 : panels.findLastIndex(p => p.getBoundingClientRect().top <= innerHeight / 2);
    const box = panels[i].getBoundingClientRect();
    const rest = down ? box.bottom - innerHeight : -box.top; // part of this section not seen yet
    e.preventDefault();
    let y;
    if (rest > 4) y = Math.min(rest, Math.max(size, innerHeight * .4)); // taller than the window: read on first
    else {
      const to = panels[i + (down ? 1 : -1)];
      if (!to) return;
      const b = to.getBoundingClientRect();
      y = down ? b.top : b.bottom - innerHeight;
      until = now + 650;
    }
    scrollBy({ top: down || rest <= 4 ? y : -y, behavior: still ? "instant" : "smooth" });
  }, { passive: false });
})();
