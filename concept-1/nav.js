document.body.dataset.panel = "blue";
const $ = (s) => document.querySelector(s),
  bar = $("#bar"),
  drawer = $("#drawer"),
  catalog = $("#catalog"),
  toggle = $("#toggle"),
  burger = $("#burger"),
  mobile = matchMedia("(max-width:1200px)");
const cats = $(".categories");
for (const link of bar.querySelectorAll("nav a:not(:first-child)"))
  $(".pages").append(link.cloneNode(true));
const groups = [...catalog.children];
groups.forEach((group, i) => {
  const b = document.createElement("button");
  b.textContent = group.querySelector(".menu-category:not(.menu-all)").textContent;
  b.setAttribute("aria-expanded", "false");
  const cell = document.createElement("div");
  cell.className = "drawer-category";
  const panel = document.createElement("div");
  panel.className = "drawer-operation-panel";
  panel.id = "drawer-operations-" + i;
  panel.inert = true;
  b.setAttribute("aria-controls", panel.id);

  const list = group.querySelector(".menu-subservices").cloneNode(true);
  list.removeAttribute("id");
  list.className = "operations";
  panel.append(list);
  cell.append(b, panel);
  cats.append(cell);
  b.onclick = () => {
    const open = b.getAttribute("aria-expanded") === "false";
    b.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    panel.classList.toggle("expanded", open);
  };
});
const services = document.querySelector("#areas");
function sync() {
  const top = services?.getBoundingClientRect().top ?? Infinity;
  const opened = !drawer.hidden || !catalog.hidden;
  const solid = top <= innerHeight * 0.6;
  bar.classList.toggle("solid", solid || !drawer.hidden);
  bar.classList.toggle(
    "between",
    !opened && !solid && scrollY > bar.offsetHeight,
  );
}
addEventListener("resize", sync);
bar.addEventListener("focusin", sync);
let openTimer, closeTimer;
function panel(open = false) {
  clearTimeout(openTimer);
  clearTimeout(closeTimer);
  drawer.hidden = !(open && mobile.matches);
  catalog.hidden = !(open && !mobile.matches);
  catalog.inert = catalog.hidden;
  burger.setAttribute("aria-expanded", String(!drawer.hidden));
  burger.setAttribute(
    "aria-label",
    drawer.hidden ? "Открыть меню" : "Закрыть меню",
  );
  toggle.setAttribute("aria-expanded", String(!catalog.hidden));
  document.body.classList.toggle("locked", !drawer.hidden);
  for (const el of document.querySelectorAll("main section,aside"))
    el.inert = !drawer.hidden;
  sync();
}
for (const el of [toggle, catalog]) {
  el.addEventListener("pointerenter", (e) => {
    if (mobile.matches || e.pointerType !== "mouse") return;
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    if (el === toggle && catalog.hidden)
      openTimer = setTimeout(() => {
        if (!mobile.matches && toggle.matches(":hover")) panel(true);
      }, 220);
  });
  el.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || mobile.matches) return;
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (
        !mobile.matches &&
        !catalog.matches(":hover") &&
        !toggle.matches(":hover")
      )
        panel();
    }, 140);
  });
}
toggle.onclick = (e) =>
  panel(e.detail === 0 || e.pointerType === "touch" ? catalog.hidden : true);
burger.onclick = () => panel(drawer.hidden);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (!catalog.hidden || !drawer.hidden)) {
    panel();
    (mobile.matches ? burger : toggle).focus();
  }
});
document.addEventListener("click", (e) => {
  if (
    !e.target.closest("#drawer,#catalog,#burger,#toggle") ||
    e.target.closest("a")
  )
    panel();
});
document.addEventListener("focusin", (e) => {
  if (!catalog.hidden && !e.target.closest("#bar,#catalog")) panel();
});
mobile.addEventListener("change", () => panel());
addEventListener("scroll", sync, { passive: true });
sync();
for (const link of document.querySelectorAll(
  "#bar nav a,#bar .phone,#catalog a,#drawer .pages a,#drawer .categories button,#drawer .contacts a:not(.cta)",
)) {
  if (link.querySelector("svg")) continue;
  const label = document.createElement("span");
  label.className = "nav-label";
  label.append(...link.childNodes);
  link.append(label);
}
