if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const area = document.querySelector("#areas");
  const observer = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      for (const entry of entries
        .filter((x) => x.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)) {
        const el = entry.target;
        el.style.setProperty("--wait", delay + "ms");
        el.classList.add("shown");
        observer.unobserve(el);
        delay += 55;
      }
    },
    { rootMargin: "0px 0px -4% 0px" },
  );
  area.querySelectorAll(".intro svg,.bend,h2,.all,.direction").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}
if (location.search.includes("grid")) {
  const grid = document.createElement("div");
  grid.setAttribute("aria-hidden", "true");
  grid.style.cssText =
    "position:absolute;inset:0 var(--edge);display:grid;gap:var(--gap);pointer-events:none;z-index:999";
  function draw() {
    grid.style.height =
      document.querySelector("main").offsetHeight +
      document.querySelector("aside").offsetHeight +
      "px";
    let n = innerWidth > 1100 ? 12 : innerWidth > 680 ? 8 : 4;
    grid.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
    grid.innerHTML =
      '<i style="background:#ff79601a;border-inline:1px solid #ff826680"></i>'.repeat(
        n,
      );
  }
  draw();
  document.fonts.ready.then(draw);
  addEventListener("resize", draw);
  document.body.append(grid);
}
