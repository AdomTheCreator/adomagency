(async () => {
  "use strict";

  const root = document.querySelector("[data-menu-root]");
  const search = document.querySelector("[data-menu-search]");
  const filter = document.querySelector("[data-menu-filter]");
  if (!root) return;

  const { load, formatPrice, escapeHtml } = window.PizzaMenuStore;
  let data = { categories: [], items: [] };

  const renderFilters = () => {
    if (!filter) return;
    filter.innerHTML = `<option value="all">Tutte le categorie</option>` + data.categories
      .filter((category) => category.active)
      .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
      .join("");
  };

  const render = () => {
    const query = (search?.value || "").trim().toLocaleLowerCase("it");
    const selected = filter?.value || "all";

    const categories = data.categories.filter((category) => category.active && (selected === "all" || category.id === selected));
    const sections = categories.map((category) => {
      const items = data.items.filter((item) => {
        if (!item.active || item.categoryId !== category.id) return false;
        if (!query) return true;
        return [item.name, item.ingredients, item.description, item.badge].join(" ").toLocaleLowerCase("it").includes(query);
      });

      if (!items.length) return "";

      const cards = items.map((item) => {
        const price = formatPrice(item.price);
        const body = item.ingredients || item.description;
        return `
          <article class="menu-item">
            <div class="menu-item__head">
              <h3>${escapeHtml(item.name)}</h3>
              ${price ? `<span class="menu-item__price">${price}</span>` : ""}
            </div>
            <div>
              ${body ? `<p>${escapeHtml(body)}</p>` : ""}
            </div>
            <div class="menu-item__footer">
              <span class="menu-item__empty">Impasto classico · informazioni e variazioni su richiesta</span>
              <div class="menu-item__meta">
                ${item.badge ? `<span class="menu-item__badge">${escapeHtml(item.badge)}</span>` : ""}
              </div>
            </div>
          </article>`;
      }).join("");

      return `
        <section class="menu-category-section" id="${escapeHtml(category.id)}">
          <div class="menu-category-header">
            <div><p class="eyebrow">Menu</p><h2>${escapeHtml(category.name)}</h2></div>
            <p>${escapeHtml(category.description)}</p>
          </div>
          <div class="menu-grid">${cards}</div>
        </section>`;
    }).filter(Boolean).join("");

    root.innerHTML = sections || `<div class="menu-no-results">Nessuna pizza corrisponde alla ricerca. Prova con un altro nome o seleziona tutte le categorie.</div>`;
  };

  try {
    data = await load({ allowLocalOverride: false });
    renderFilters();
    render();
    search?.addEventListener("input", render);
    filter?.addEventListener("change", render);
  } catch (error) {
    console.error(error);
    root.innerHTML = `<div class="menu-no-results">Il menu non è disponibile in questo momento. Chiama la pizzeria per informazioni.</div>`;
  }
})();
