(() => {
  const guideMode = !!document.querySelector("[data-example]");
  document.body.insertAdjacentHTML(
    "beforeend",
    `<dialog aria-labelledby="request"><button class="close" aria-label="Закрыть">×</button><h2 id="request" tabindex="-1" autofocus>Запросить<br>консультацию</h2>
<form method="dialog" autocomplete="off"><div class="pair"><label><input aria-label="Ваше имя" required placeholder="Ваше имя"></label><label><input aria-label="Телефон" type="tel" placeholder="+7 (___) ___-__-__" required></label></div>
<label><select name="operation" aria-label="Интересующая операция"><option value="">Операция пока не&nbsp;выбрана</option><option value="blepharoplasty">Блефаропластика</option><option value="facelift">Подтяжка лица</option><option value="forehead-lift">Эндоскопическая подтяжка лба</option><option value="otoplasty">Отопластика</option><option value="breast-augmentation">Увеличение груди</option><option value="breast-lift">Подтяжка груди</option><option value="breast-reduction">Уменьшение груди</option><option value="gynecomastia">Коррекция гинекомастии</option><option value="abdominoplasty">Абдоминопластика</option><option value="liposuction">Липосакция</option><option value="body-contouring">Коррекция контуров тела</option><option value="intimate-surgery">Интимная пластика</option><option value="scar-correction">Коррекция рубцов</option></select></label><label><textarea aria-label="Ваш вопрос" rows="2" placeholder="Что вы хотели бы обсудить?"></textarea></label>
<label class="attach">＋　Прикрепить файлы<input type="file" multiple></label>
<label class="agree"><input type="checkbox" required>Я даю согласие на обработку персональных данных</label>
<button class="cta submit">Отправить заявку</button><output>Демонстрация формы. Данные не отправляются.</output></form></dialog>`,
  );
  const params = new URLSearchParams(location.search),
    modal = document.querySelector("dialog");
  for (const a of document.querySelectorAll("main .cta"))
    a.onclick = (e) => {
      e.preventDefault();
      modal.showModal();
    };
  modal.querySelector(".close").onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) {
      let r = modal.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        modal.close();
    }
  };
  modal.querySelector("[type=file]").onchange = (e) =>
    (e.target.parentElement.firstChild.textContent = e.target.files.length
      ? "Файлов выбрано – " + e.target.files.length
      : "＋　Прикрепить файлы");
  modal.onclose = () => {
    modal.querySelector("form").reset();
    modal.querySelector(".attach").firstChild.textContent =
      "＋　Прикрепить файлы";
    modal.querySelector("output").textContent =
      "Демонстрация формы. Данные не отправляются.";
  };
  if (params.has("popup")) modal.showModal();
  if (!guideMode) document.body.classList.add("lower");
  const form = modal.querySelector("form"),
    fields = [...form.querySelectorAll("[required]")],
    statusText = form.querySelector("output"),
    initial = statusText.textContent;
  form.noValidate = true;
  const errors = fields.map((field, i) => {
    const note = document.createElement("span");
    note.className = "validation";
    note.id = "error-" + i;
    note.setAttribute("aria-live", "polite");
    field.setAttribute("aria-describedby", note.id);
    if (i === 2) field.closest("label").after(note);
    else field.after(note);
    return note;
  });
  function validate(field) {
    const i = fields.indexOf(field),
      v = field.value.trim(),
      digits = v.replace(/\D/g, "");
    let msg = "";
    if (i === 0 && !v) msg = "Введите имя";
    if (i === 1) {
      if (!v || v === "+7") msg = "Введите номер телефона";
      else if (
        !/^[+]?[\d\s()–-]+$/.test(v) ||
        !(v.startsWith("+") ? /^7\d{10}$/ : /^(?:[78])?\d{10}$/).test(digits)
      )
        msg = "Укажите 10 цифр после +7";
    }
    if (i === 2 && !field.checked)
      msg = "Подтвердите согласие на обработку данных";
    errors[i].textContent = msg;
    field.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const invalid = fields.filter((f) => !validate(f));
    if (invalid.length) {
      statusText.textContent = initial;
      invalid[0].focus();
      return;
    }
    if (demo === "valid") {
      statusText.textContent =
        "Поля заполнены. В макете заявка не отправляется.";
      return;
    }
    showResult(demo === "error" && !failed);
  };
  fields.forEach((f) =>
    f.addEventListener("input", () => {
      statusText.textContent = initial;
      if (f.hasAttribute("aria-invalid")) validate(f);
    }),
  );
  modal.addEventListener("close", () =>
    fields.forEach((f, i) => {
      f.removeAttribute("aria-invalid");
      errors[i].textContent = "";
    }),
  );
  let demo = params.get("state");
  if (!guideMode) {
    document.body.classList.add("anchored");
    anchoredLines();
  }
  const title = modal.querySelector("#request"),
    result = document.createElement("div");
  result.className = "result";
  result.hidden = true;
  modal.append(result);
  let failed = false;
  function edit() {
    result.hidden = true;
    title.hidden = form.hidden = false;
    modal.setAttribute("aria-labelledby", "request");
    title.focus();
  }
  function showResult(error) {
    failed = error;
    title.hidden = form.hidden = true;
    result.hidden = false;
    result.dataset.result = error ? "error" : "success";
    modal.setAttribute("aria-labelledby", "resultTitle");
    result.innerHTML =
      '<div class="mark" aria-hidden="true">' +
      (error ? "!" : "✓") +
      '</div><h2 id="resultTitle">' +
      (error ? "Не удалось отправить заявку" : "Заявка отправлена") +
      "</h2><p>" +
      (error
        ? "Проверьте подключение к интернету и попробуйте ещё раз. Введённые данные остались в форме."
        : "Мы свяжемся с вами по указанному номеру, чтобы согласовать время консультации.") +
      '</p><button class="cta submit">' +
      (error ? "Повторить отправку" : "Закрыть") +
      "</button>" +
      (error ? '<button class="back">Вернуться к форме</button>' : "") +
      "<output>Демонстрация. Данные не отправлялись.</output>";
    result.querySelector(".submit").onclick = () =>
      error ? showResult(false) : modal.close();
    if (error) result.querySelector(".back").onclick = edit;
    modal.scrollTop = 0;
    result.tabIndex = -1;
    result.focus({ preventScroll: true });
  }
  modal.addEventListener("close", () => {
    failed = false;
    edit();
  });
  function openExample(mode) {
    demo = mode;
    if (!mode) {
      modal.showModal();
      return;
    }
    if (!modal.open) modal.showModal();
    fields[0].value = ["empty", "name"].includes(demo) ? "" : "Анна";
    fields[1].value = ["empty", "phone"].includes(demo)
      ? ""
      : demo === "short"
        ? "+7 (921) 123"
        : " +7 (900) 000-00-00".trim();
    fields[2].checked = !["empty", "consent"].includes(demo);
    form.requestSubmit();
  }
  if (params.has("clean"))
    document.head.insertAdjacentHTML(
      "beforeend",
      "<style>main header,main section{visibility:hidden}aside#areas{display:none!important}</style>",
    );

  if (demo) openExample(demo);
  for (const trigger of document.querySelectorAll("[data-example]")) {
    trigger.onclick = () => {
      trigger.focus({ preventScroll: true });
      openExample(trigger.dataset.example);
    };
  }
})();
