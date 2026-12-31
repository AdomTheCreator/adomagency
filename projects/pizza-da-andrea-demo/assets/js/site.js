(() => {
  "use strict";

  const nav = document.querySelector("[data-site-nav]");
  const toggle = document.querySelector("[data-menu-toggle]");

  const closeNav = () => {
    if (!nav || !toggle) return;
    nav.dataset.open = "false";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Apri il menu");
    document.body.classList.remove("nav-open");
  };

  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.dataset.open !== "true";
      nav.dataset.open = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
      document.body.classList.toggle("nav-open", open);
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1050) closeNav();
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const getOpeningStatus = () => {
    const now = new Date();
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const opens = 18 * 60;
    const closes = 22 * 60;

    if (day === 2) {
      return { open: false, label: "Oggi chiuso · riapre mercoledì alle 18:00" };
    }
    if (minutes >= opens && minutes < closes) {
      return { open: true, label: "Aperto ora · fino alle 22:00" };
    }
    if (minutes < opens) {
      return { open: false, label: "Apre oggi alle 18:00" };
    }
    if (day === 1) {
      return { open: false, label: "Chiuso ora · riapre mercoledì alle 18:00" };
    }
    return { open: false, label: "Chiuso ora · riapre domani alle 18:00" };
  };

  const status = getOpeningStatus();
  document.querySelectorAll("[data-opening-status]").forEach((node) => {
    node.dataset.open = String(status.open);
    const label = node.querySelector("[data-opening-label]");
    if (label) label.textContent = status.label;
  });
})();
