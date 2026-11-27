const products = {
  bag: {
    name: "Маршрут",
    kind: "Дорожная сумка",
    size: "48 × 28 × 25 см",
    color: "Коньяк",
    thread: "В тон",
    texture: "Зернистая",
    edge: "В тон кожи",
    front: "bag.webp",
    use: "bag-open.webp",
    frontAlt: "Коньячная дорожная сумка с двумя короткими ручками",
    useAlt:
      "Внутри открытой дорожной сумки лежат рубашка, свёрнутая футболка и несессер",
    purpose: "Что помещается",
    story:
      "В раскрытой сумке видно, как уложить смену одежды для короткой поездки. Рубашку положите плоско, футболку сверните, несессер поставьте сбоку.",
    details: [
      ["Габариты", "48 × 28 × 25 см"],
      ["Внутри", "Одно основное отделение и боковой карман"],
      ["Конструкция", "Две ручки, широкая молния и латунная фурнитура"],
    ],
  },
  wallet: {
    name: "Контур",
    kind: "Картхолдер",
    size: "10 × 7 см",
    color: "Бордо",
    thread: "В тон",
    texture: "Гладкая",
    edge: "Тёмный урез",
    front: "wallet.webp",
    use: "wallet-filled.webp",
    frontAlt: "Картхолдер Контур из бордовой кожи",
    useAlt: "Три карты в отдельных наружных слотах бордового картхолдера",
    purpose: "Что помещается",
    story:
      "Три карты лежат в отдельных слотах. Края остаются на разной высоте, поэтому нужную карту легко подцепить пальцем. По центру — карман для сложенной купюры.",
    details: [
      ["Размер", "10 × 7 см"],
      ["Снаружи", "Три открытых слота для карт"],
      ["Внутри", "Центральный плоский карман"],
    ],
  },
  belt: {
    name: "Линия",
    kind: "Поясной ремень",
    size: "Ширина 3,5 см",
    color: "Шоколад",
    thread: "В тон",
    texture: "Гладкая",
    edge: "Тёмный урез",
    front: "belt.webp",
    frontAlt: "Тёмно-коричневый ремень с прямоугольной латунной пряжкой",
    purpose: "Посадка по своей мерке",
    story:
      "Цельная полоса кожи проходит в шлёвки джинсов. Рабочее отверстие размечают по привычной посадке вашего ремня.",
    details: [
      ["Ширина", "3,5 см"],
      ["Длина", "По вашей мерке до рабочего отверстия"],
      ["Фурнитура", "Прямоугольная латунная пряжка"],
    ],
  },
};
const skins = {
  Коньяк: "#94502e",
  Бордо: "#713539",
  Шоколад: "#573729",
  Графит: "#474443",
};
const threads = { "В тон": "#785b48", Льняная: "#eed9aa", Чёрная: "#252321" };
const get = (id) => document.getElementById(id);
const form = get("config-form");
const model = get("model");
const modal = get("product-dialog");
let detailKey = "bag";
function mountChoices(id, name, choices) {
  const group = get(id);
  for (const [value, color] of Object.entries(choices)) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    const chip = document.createElement("i");
    chip.style.setProperty("--swatch", color);
    label.append(input, chip, document.createTextNode(value));
    group.append(label);
  }
}
mountChoices("skin-colors", "color", skins);
mountChoices("thread-colors", "thread", threads);
function writeRows(list, rows) {
  list.replaceChildren();
  for (const [label, value] of rows) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    row.append(term, description);
    list.append(row);
  }
}
function selection() {
  const product = products[model.value];
  const rows = [
    ["Модель", product.kind + " «" + product.name + "»"],
    ["Размер", product.size],
  ];
  if (model.value === "belt")
    rows.push([
      "До рабочего отверстия",
      get("length").value ? get("length").value + " см" : "Укажите мерку",
    ]);
  rows.push(
    ["Кожа", get("texture").value + " · " + form.elements.color.value],
    ["Строчка", form.elements.thread.value],
    ["Край", get("edge").value],
    [
      "Тиснение",
      get("initials").value.toLocaleUpperCase("ru") || "Без инициалов",
    ],
  );
  return rows;
}
function render() {
  const color = form.elements.color.value;
  const stitch = form.elements.thread.value;
  const sample = get("sample");
  sample.style.setProperty("--hide", skins[color]);
  sample.style.setProperty(
    "--thread",
    stitch === "В тон"
      ? "color-mix(in srgb, " + skins[color] + " 80%, #e9caa4)"
      : threads[stitch],
  );
  sample.style.setProperty(
    "--edge",
    get("edge").value === "Тёмный урез" ? "#241914" : skins[color],
  );
  sample.dataset.texture = get("texture").value;
  get("stamp").textContent = get("initials").value.toLocaleUpperCase("ru");
  get("sample-caption").textContent = color + " · " + stitch;
  writeRows(get("spec-lines"), selection());
  document.querySelector(".form-status").textContent = "";
}
function useBase(key) {
  const product = products[key];
  model.value = key;
  form.elements.color.value = product.color;
  form.elements.thread.value = product.thread;
  get("texture").value = product.texture;
  get("edge").value = product.edge;
  const belt = key === "belt";
  document.querySelector(".belt-length").hidden = !belt;
  get("length").disabled = !belt;
  get("length").required = belt;
  render();
}
function setView(view) {
  const product = products[detailKey];
  const inUse = view === "use" && product.use;
  const img = get("detail-img");
  img.src = "assets/" + (inUse ? product.use : product.front);
  img.alt = inUse ? product.useAlt : product.frontAlt;
  document
    .querySelectorAll("[data-view]")
    .forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.view === view)),
    );
}
function showProduct(key, guideOnly) {
  detailKey = key;
  const product = products[key];
  get("detail-kind").textContent = product.kind;
  get("detail-name").textContent = product.name;
  get("detail-purpose").textContent = product.purpose;
  get("detail-story").textContent = product.story;
  writeRows(get("detail-spec"), product.details);
  get("measuring-guide").hidden = key !== "belt";
  document.querySelector(".view-switch").hidden = !product.use;
  const link = get("detail-base");
  link.textContent = guideOnly ? "Вернуться к мерке" : "Собрать на основе этой";
  link.dataset.guide = String(guideOnly);
  setView(product.use ? "use" : "front");
  modal.showModal();
  modal.scrollTop = 0;
  if (guideOnly)
    get("measuring-guide").scrollIntoView({
      block: "center",
      behavior: "instant",
    });
}
document
  .querySelectorAll("[data-base]")
  .forEach((link) =>
    link.addEventListener("click", () => useBase(link.dataset.base)),
  );
document
  .querySelectorAll("[data-details]")
  .forEach((button) =>
    button.addEventListener("click", () =>
      showProduct(
        button.dataset.details,
        button.classList.contains("measure-link"),
      ),
    ),
  );
document
  .querySelectorAll("[data-view]")
  .forEach((button) =>
    button.addEventListener("click", () => setView(button.dataset.view)),
  );
modal
  .querySelector(".sheet-close")
  .addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target !== modal) return;
  const bounds = modal.getBoundingClientRect();
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
    modal.close();
});
get("detail-base").addEventListener("click", (event) => {
  modal.close();
  if (event.currentTarget.dataset.guide === "true") {
    event.preventDefault();
    get("length").focus();
  } else {
    useBase(detailKey);
  }
});
model.addEventListener("change", () => useBase(model.value));
form.addEventListener("input", render);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const lines = [
    "КРОЙ — карточка изделия",
    "",
    ...selection().map(([key, value]) => key + ": " + value),
    "",
    "Демонстрационная спецификация.",
  ];
  const file = new Blob(["\uFEFF", lines.join("\r\n")], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Крой — " + products[model.value].name + ".txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  document.querySelector(".form-status").textContent =
    "Готово. Файл со всеми выбранными параметрами подготовлен.";
});
useBase(model.value);
