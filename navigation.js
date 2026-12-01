const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function animateIn(element, distance = 14) {
  if (!element || reducedMotion.matches) return;
  for (const animation of element.getAnimations()) animation.cancel();
  element.animate(
    [
      { opacity: 0.3, transform: "translateY(" + distance + "px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 420, easing: "cubic-bezier(.2,.72,.24,1)" },
  );
}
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
  const routes = {
    collection: "collection.html",
    bag: "bag.html",
    belt: "belt.html",
    wallet: "wallet.html",
    custom: "configure.html",
    spec: "configure.html#spec",
    craft: "materials.html",
  };
  const id = location.hash.slice(1);
  if (Object.hasOwn(routes, id)) location.replace(routes[id]);
}
const exhibit = document.querySelector(".exhibit");
if (exhibit) {
  const choices = [...exhibit.querySelectorAll("[data-exhibit]")];
  const frames = [...exhibit.querySelectorAll(".film-frame")];
  const cinema = exhibit.querySelector(".cinema");
  let current = 0;
  let start = null;
  let suppressClick = false;
  function show(index) {
    index = (index + choices.length) % choices.length;
    if (index === current) return;
    current = index;
    const item = choices[current].dataset;
    frames.forEach((frame, i) => {
      frame.classList.toggle("is-current", i === index);
      frame.setAttribute("aria-hidden", String(i !== index));
    });
    choices.forEach((choice, i) =>
      choice.setAttribute("aria-pressed", String(i === index)),
    );
    document.getElementById("expo-index").textContent = item.index;
    document.getElementById("expo-kind").textContent = item.kind;
    document.getElementById("expo-name").textContent = item.name;
    document.getElementById("expo-line").textContent = item.line;
    exhibit.querySelector(".object-link").href = item.exhibit + ".html";
    animateIn(exhibit.querySelector(".slide-copy"));
  }
  frames.forEach((frame, i) =>
    frame.setAttribute("aria-hidden", String(i !== 0)),
  );
  choices.forEach((button, i) =>
    button.addEventListener("click", () => show(i)),
  );
  exhibit
    .querySelectorAll("[data-step]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        show(current + Number(button.dataset.step)),
      ),
    );
  exhibit.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      show(current + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  exhibit.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a,button")) return;
    start = { x: event.clientX, y: event.clientY };
    exhibit.setPointerCapture(event.pointerId);
  });
  exhibit.addEventListener("pointermove", (event) => {
    if (!start || reducedMotion.matches) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > Math.abs(event.clientY - start.y)) {
      cinema.style.transform =
        "translateX(" +
        Math.max(-12, Math.min(12, dx * 0.08)) +
        "px) scale(1.025)";
    }
  });
  exhibit.addEventListener("pointerup", (event) => {
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
      show(current + (dx < 0 ? 1 : -1));
      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, 150);
    }
    start = null;
    cinema.style.transform = "";
  });
  exhibit.addEventListener(
    "click",
    (event) => {
      if (suppressClick) event.preventDefault();
    },
    true,
  );
  exhibit.addEventListener("pointercancel", () => {
    start = null;
    cinema.style.transform = "";
  });
}
const catalog = document.querySelector(".catalog-grid");
if (catalog) {
  const filters = [...document.querySelectorAll("[data-filter]")];
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filters.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === button)),
      );
      catalog.classList.toggle("filtered", filter !== "all");
      for (const card of catalog.children) {
        card.hidden = filter !== "all" && filter !== card.dataset.category;
        if (!card.hidden) animateIn(card);
      }
      document.getElementById("result-count").textContent =
        filter === "all" ? "3 изделия" : "1 изделие";
    }),
  );
}
const gallery = document.querySelector(".product-gallery");
if (gallery) {
  const photo = gallery.querySelector(".gallery-main img");
  const caption = gallery.querySelector("figcaption");
  const options = [...gallery.querySelectorAll("[data-photo]")];
  options.forEach((button) =>
    button.addEventListener("click", () => {
      options.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === button)),
      );
      photo.src = button.dataset.photo;
      photo.alt = button.dataset.description;
      caption.textContent = photo.alt;
      animateIn(photo, 5);
    }),
  );
  const lightbox = document.querySelector(".lightbox");
  gallery.querySelector(".enlarge").addEventListener("click", () => {
    lightbox.querySelector("img").src = photo.src;
    lightbox.querySelector("img").alt = photo.alt;
    lightbox.querySelector("p").textContent = photo.alt;
    lightbox.showModal();
  });
  lightbox
    .querySelector(".dismiss")
    .addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
}
const materials = [...document.querySelectorAll("[data-material]")];
materials.forEach((button) =>
  button.addEventListener("click", () => {
    materials.forEach((other) =>
      other.setAttribute("aria-pressed", String(other === button)),
    );
    document.getElementById("material-name").textContent =
      button.dataset.material;
    document.getElementById("material-copy").textContent =
      button.dataset.description;
    document.querySelector(".atlas-photo img").style.transformOrigin =
      button.dataset.point;
    document.getElementById("configure-sample").href =
      "configure.html?" +
      new URLSearchParams({ color: button.dataset.material });
    animateIn(document.getElementById("material-name"), 7);
  }),
);
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(
    (records) => {
      for (const record of records)
        if (record.isIntersecting) {
          animateIn(record.target, 18);
          observer.unobserve(record.target);
        }
    },
    { threshold: 0.18 },
  );
  document
    .querySelectorAll(".stage-text,.section-head,.tail>div:first-child")
    .forEach((el) => observer.observe(el));
}
