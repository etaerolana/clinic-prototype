function anchoredLines() {
  const hero = document.querySelector("main"),
    svg = hero.querySelector(":scope > svg"),
    photo = hero.querySelector(".photo"),
    btn = hero.querySelector(".light");
  function center(el) {
    let y = el.offsetHeight / 2;
    while (el && el !== hero) {
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return y;
  }
  function draw() {
    const h = hero.clientHeight,
      w = hero.clientWidth,
      x = w / 2,
      a = center(photo),
      b = center(btn);
    const edge = parseFloat(
        getComputedStyle(document.querySelector("#areas")).paddingLeft,
      ),
      pitch = (w - 2 * edge) / 3,
      unit = (b - a) / 2,
      m = unit / pitch;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    const xs = [-1.5, -0.5, 0.5, 1.5].map((n) => x + n * pitch);
    const levels = [a - unit, a, b, b + unit];
    const lines = [];
    for (const y of levels)
      for (const k of [-m, m]) {
        const start = Math.max(0, x + Math.min(-y / k, (h - y) / k)),
          end = Math.min(w, x + Math.max(-y / k, (h - y) / k));
        if (end > start)
          lines.push(
            "M" +
              start +
              " " +
              (y + (start - x) * k) +
              "L" +
              end +
              " " +
              (y + (end - x) * k),
          );
      }
    svg.children[0].setAttribute(
      "d",
      xs.map((u) => "M" + u + " 0V" + h).join(" "),
    );
    svg.children[1].setAttribute("d", lines.join(" "));
    const intro = document.querySelector(".intro"),
      left = intro.querySelector("svg"),
      bend = document.querySelector(".bend"),
      H = intro.offsetHeight,
      W = intro.offsetWidth;
    const heading = intro.querySelector("h2"),
      range = document.createRange();
    const widths = [],
      walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      for (const r of range.getClientRects()) widths.push(r.width);
    }
    const widest = Math.max(intro.querySelector(".all").offsetWidth, ...widths);
    const clearance = w <= 1100 ? Math.max(16, Math.min(24, W * 0.05)) : 16;
    const d = Math.max(
      0,
      Math.min(w <= 1100 ? W * 0.3 : (H * m) / 2, (W - widest) / 2 - clearance),
    );
    left.setAttribute("viewBox", "0 0 " + W + " " + H);
    left.firstElementChild.setAttribute(
      "d",
      `M0 0L${d} ${H / 2} 0 ${H} M${W} 0L${W - d} ${H / 2} ${W} ${H} M0 ${H / 2}H${d} M${W - d} ${H / 2}H${W}`,
    );
    if (w > 1100) {
      bend.style.width = d + 2 + "px";
      bend.style.left = "calc(50% - " + (d / 2 + 1) + "px)";
      bend.setAttribute("viewBox", "0 0 " + (d + 2) + " " + H);
      bend.firstElementChild.setAttribute(
        "d",
        `M${d + 1} 0L1 ${H / 2} ${d + 1} ${H}`,
      );
    }
    svg.dataset.angle = (Math.atan(m) * 180) / Math.PI;
    svg.dataset.axes = xs;
  }
  const ro = new ResizeObserver(draw);
  [
    hero,
    photo,
    btn,
    hero.querySelector("section"),
    document.querySelector(".intro"),
  ].forEach((el) => ro.observe(el));
  draw();
  document.fonts.ready.then(draw);
}

// Глубина первого экрана. Геометрия строится по исходным координатам.
(() => {
  const hero = document.querySelector("main#top");
  if (!hero) return;
  const grid = hero.querySelector(":scope > svg"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = [
    [".photo", -0.19, 0.1],
    ["label", -0.065, 0.04],
    ["h1", -0.065, 0],
    ["p", 0.015, 0],
    ["footer", 0.055, -0.025],
  ].map(([s, y, z]) => [hero.querySelector("section " + s), y, z]);
  let height = 0,
    raf = 0;
  function draw() {
    raf = 0;
    const distance = Math.min(height, Math.max(0, scrollY)),
      t = distance / height;
    for (const [el, speed, zoom] of layers)
      el.style.transform =
        "translate3d(0," +
        distance * speed +
        "px,0) scale(" +
        (1 + zoom * t) +
        ")";
  }
  function move() {
    if (!raf && !motion.matches) raf = requestAnimationFrame(draw);
  }
  function fit() {
    height = Math.max(1, hero.clientHeight);
    if (motion.matches) {
      cancelAnimationFrame(raf);
      raf = 0;
      grid.style.removeProperty("position");
      grid.style.removeProperty("height");
      for (const [el] of layers) el.style.removeProperty("transform");
      return;
    }
    grid.style.position = "fixed";
    grid.style.height = height + "px";
    move();
  }
  new ResizeObserver(fit).observe(hero);
  addEventListener("scroll", move, { passive: true });
  motion.addEventListener("change", fit);
  fit();
})();
