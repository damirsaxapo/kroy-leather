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
    frontAlt: "Коньячная дорожная сумка с двумя короткими ручками",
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
    frontAlt: "Картхолдер Контур из бордовой кожи",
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
function useBase(key, initialColor = null) {
  const product = products[key];
  model.value = key;
  get("base-photo").src = "assets/" + product.front;
  get("base-photo").alt = product.frontAlt;
  get("base-name").textContent = product.kind + " «" + product.name + "»";
  get("base-url").href = key + ".html";
  form.elements.color.value = Object.hasOwn(skins, initialColor)
    ? initialColor
    : product.color;
  form.elements.thread.value = product.thread;
  get("texture").value = product.texture;
  get("edge").value = product.edge;
  const belt = key === "belt";
  document.querySelector(".belt-length").hidden = !belt;
  get("length").disabled = !belt;
  get("length").required = belt;
  render();
}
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
const params = new URLSearchParams(location.search);
const preset = params.get("model");
useBase(
  Object.hasOwn(products, preset) ? preset : model.value,
  params.get("color"),
);
