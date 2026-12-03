const chart = document.querySelector("#plot"),
  A = 354,
  B = 677.5,
  u = (B - A) / 2,
  m = u / 440,
  xs = [60, 500, 940, 1380],
  levels = [A - u, A, B, B + u];
let paths = xs.map((x) => "M" + x + " 0V810"),
  labels = "";
for (const y of levels)
  for (const k of [-m, m])
    paths.push("M0 " + (y - 720 * k) + "L1440 " + (y + 720 * k));
for (const x of xs) {
  labels += '<text x="' + x + '" y="46">' + x + "</text>";
  for (const y of levels)
    for (const z of levels)
      if (
        z > y &&
        Math.abs(z - y - 2 * Math.abs(x - 720) * m) < 0.01 &&
        (y + z) / 2 < 810
      )
        labels += '<circle cx="' + x + '" cy="' + (y + z) / 2 + '" r="6"/>';
}
for (const [y, t] of [
  [A, "A · Портрет"],
  [B, "B · Кнопка"],
])
  labels +=
    '<circle cx="720" cy="' +
    y +
    '" r="8"/><text x="720" y="' +
    (y - 34) +
    '">' +
    t +
    "</text>";
chart.innerHTML =
  '<path d="' +
  paths.join(" ") +
  '" stroke="#565EC1" stroke-width="1.1" stroke-dasharray="4 4"/><g fill="white" text-anchor="middle" font-size="26">' +
  labels +
  "</g>";
document.querySelector("#switch").onclick = function () {
  let g = chart.querySelector("g");
  g.style.display = g.style.display ? "" : "none";
  this.textContent = g.style.display ? "Показать разметку" : "Скрыть разметку";
};
