const menu = document.querySelector(".mobile-nav");
document.addEventListener("click", (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
if (document.body.dataset.page === "index") {
  const destinations = document.body.classList.contains("wood")
    ? {
        collection: "projects.html",
        compare: "weave.html",
        approach: "projects.html#estimates",
        brief: "estimate.html",
      }
    : {
        collection: "collection.html",
        bag: "bag.html",
        wallet: "wallet.html",
        belt: "belt.html",
        custom: "configure.html",
        spec: "configure.html#spec",
        craft: "materials.html",
      };
  const fragment = location.hash.slice(1);
  if (Object.hasOwn(destinations, fragment))
    location.replace(destinations[fragment]);
}
const comparison = document.querySelector("#compare-range");
if (comparison)
  comparison.addEventListener("input", () => {
    comparison.parentElement.style.setProperty(
      "--split",
      comparison.value + "%",
    );
    comparison.setAttribute(
      "aria-valuetext",
      comparison.value + "% до реставрации",
    );
  });
for (const gallery of document.querySelectorAll(".product-gallery")) {
  const image = gallery.querySelector(".gallery-main img");
  const caption = gallery.querySelector("figcaption");
  const options = gallery.querySelectorAll("button[data-photo]");
  for (const button of options)
    button.addEventListener("click", () => {
      image.src = button.dataset.photo;
      image.alt = button.dataset.description;
      caption.textContent = button.dataset.description;
      for (const option of options)
        option.setAttribute("aria-pressed", String(option === button));
    });
}
