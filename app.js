const form = document.querySelector("#config-form");
const model = document.querySelector("#model");
const initials = document.querySelector("#initials");
const sample = document.querySelector("#sample");
const stamp = document.querySelector("#stamp");
const status = document.querySelector(".form-status");
const skins = { Коньяк: "#94502e", Бордо: "#713539", Графит: "#474443" };

function renderSample() {
  const color = form.elements.color.value;
  sample.style.setProperty("--hide", skins[color]);
  stamp.textContent = initials.value
    .toLocaleUpperCase("ru")
    .replace(/[^А-ЯЁA-Z]/gu, "");
  document.querySelector("#sample-caption").textContent = color;
  status.textContent = "";
}

for (const link of document.querySelectorAll("[data-product]")) {
  link.addEventListener("click", () => {
    model.value = link.dataset.product;
    renderSample();
  });
}

form.addEventListener("input", renderSample);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const lines = [
    "КРОЙ — индивидуальный подбор",
    "",
    "Изделие: " + model.value,
    "Оттенок кожи: " + form.elements.color.value,
    "Тиснение: " + (stamp.textContent || "Без инициалов"),
    "",
    "Демонстрационная спецификация.",
  ];
  const file = new Blob(["\uFEFF", lines.join("\r\n")], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  download.href = url;
  download.download = "Крой — подбор изделия.txt";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  status.textContent = "Готово. Спецификация подготовлена для скачивания.";
});
renderSample();
