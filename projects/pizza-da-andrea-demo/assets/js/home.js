(async () => {
  "use strict";

  const specialsRoot = document.querySelector("[data-specials-grid]");
  const previewRoot = document.querySelector("[data-menu-preview]");
  if (!specialsRoot && !previewRoot) return;

  const { load, formatPrice, escapeHtml } = window.PizzaMenuStore;

  const renderSpecials = (items) => {
    if (!specialsRoot) return;
    const specials = items.filter((item) => item.active && item.seasonal).slice(0, 3);

    if (!specials.length) {
      specialsRoot.innerHTML = `
        <div class="specials-empty">
          <h3>Le proposte cambiano spesso.</h3>
          <p>Chiama la pizzeria per conoscere le pizze stagionali e i fuori menu disponibili questa settimana.</p>
          <a class="btn" href="tel:+390495817342">Chiama 049 581 7342</a>
        </div>`;
      return;
    }

    specialsRoot.innerHTML = specials.map((item) => {
      const description = item.description || item.ingredients || "Disponibilità limitata. Chiamaci per conoscere tutti i dettagli.";
      const price = formatPrice(item.price);
      return `
        <article class="special-card">
          <div>
            <span class="special-card__label">${escapeHtml(item.badge || "Del momento")}</span>
            <h3>${escapeHtml(item.name)}</h3>
            <p>${escapeHtml(description)}</p>
          </div>
          <div class="special-card__bottom">
            <span class="special-card__price">${price || ""}</span>
            <a class="special-card__link" href="tel:+390495817342">Chiedi disponibilità</a>
          </div>
        </article>`;
    }).join("");
  };

  const renderPreview = (items) => {
    if (!previewRoot) return;
    const featured = items.filter((item) => item.active && item.featured).slice(0, 8);
    previewRoot.innerHTML = featured.map((item) => {
      const price = formatPrice(item.price);
      return `
        <article class="menu-preview-item">
          <div>
            <h3>${escapeHtml(item.name)}</h3>
            ${item.ingredients ? `<p>${escapeHtml(item.ingredients)}</p>` : ""}
          </div>
          <div>
            ${price ? `<span class="menu-preview-item__price">${price}</span>` : item.badge ? `<span class="menu-preview-item__tag">${escapeHtml(item.badge)}</span>` : ""}
          </div>
        </article>`;
    }).join("");
  };

  try {
    const data = await load({ allowLocalOverride: false });
    renderSpecials(data.items);
    renderPreview(data.items);
  } catch (error) {
    console.error(error);
    if (specialsRoot) specialsRoot.innerHTML = `<div class="specials-empty"><h3>Le proposte del momento</h3><p>Chiama la pizzeria per conoscere le pizze disponibili questa settimana.</p></div>`;
    if (previewRoot) previewRoot.innerHTML = `<p class="muted">Il menu non è disponibile in questo momento. Contatta direttamente la pizzeria.</p>`;
  }
})();
