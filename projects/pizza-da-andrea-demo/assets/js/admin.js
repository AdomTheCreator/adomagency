(() => {
  "use strict";

  const CONFIG = window.PIZZA_SITE_CONFIG || {};
  const Store = window.PizzaMenuStore;
  const configured = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);

  const els = {
    loginPanel: document.querySelector("[data-login-panel]"),
    loginForm: document.querySelector("[data-login-form]"),
    loginDescription: document.querySelector("[data-login-description]"),
    loginButton: document.querySelector("[data-login-button]"),
    loginNote: document.querySelector("[data-login-note]"),
    authFields: document.querySelectorAll("[data-auth-field]"),
    dashboard: document.querySelector("[data-dashboard]"),
    logout: document.querySelector("[data-logout]"),
    modeNotice: document.querySelector("[data-mode-notice]"),
    categoryList: document.querySelector("[data-category-list]"),
    list: document.querySelector("[data-admin-list]"),
    search: document.querySelector("[data-admin-search]"),
    statusFilter: document.querySelector("[data-status-filter]"),
    newItem: document.querySelector("[data-new-item]"),
    exportButton: document.querySelector("[data-export]"),
    modal: document.querySelector("[data-item-modal]"),
    modalTitle: document.querySelector("[data-item-modal-title]"),
    itemForm: document.querySelector("[data-item-form]"),
    categorySelect: document.querySelector("#item-category"),
    deleteItem: document.querySelector("[data-delete-item]"),
    closeModal: document.querySelectorAll("[data-close-modal]"),
    toast: document.querySelector("[data-toast]"),
    stats: {
      total: document.querySelector("[data-stat-total]"),
      active: document.querySelector("[data-stat-active]"),
      seasonal: document.querySelector("[data-stat-seasonal]"),
      categories: document.querySelector("[data-stat-categories]")
    }
  };

  let client = null;
  let mode = configured ? "supabase" : "local";
  let state = { categories: [], items: [] };
  let activeCategory = "all";
  let editingId = null;

  const loadSupabaseLibrary = () => new Promise((resolve, reject) => {
    if (window.supabase) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Impossibile caricare la libreria Supabase."));
    document.head.appendChild(script);
  });

  const showToast = (message, type = "success") => {
    els.toast.textContent = message;
    els.toast.dataset.type = type;
    els.toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => { els.toast.hidden = true; }, 3200);
  };

  const showDashboard = () => {
    els.loginPanel.hidden = true;
    els.dashboard.hidden = false;
    els.logout.hidden = mode !== "supabase";
    if (els.modeNotice) {
      els.modeNotice.hidden = true;
      els.modeNotice.textContent = "";
    }
  };

  const showLogin = () => {
    els.dashboard.hidden = true;
    els.loginPanel.hidden = false;
    els.logout.hidden = true;
  };

  const mapToDatabase = (item) => ({
    id: item.id,
    name: item.name,
    category_id: item.categoryId,
    ingredients: item.ingredients || "",
    description: item.description || "",
    price: item.price,
    badge: item.badge || "",
    featured: Boolean(item.featured),
    seasonal: Boolean(item.seasonal),
    active: Boolean(item.active),
    sort_order: Number(item.sortOrder || 0)
  });

  const loadSupabaseData = async () => {
    const [{ data: categories, error: categoryError }, { data: items, error: itemError }] = await Promise.all([
      client.from("menu_categories").select("*").order("sort_order"),
      client.from("menu_items").select("*").order("sort_order")
    ]);
    if (categoryError) throw categoryError;
    if (itemError) throw itemError;
    state = Store.sortData({
      categories: categories.map(Store.normalizeCategory),
      items: items.map(Store.normalizeItem)
    });
  };

  const loadLocalData = async () => {
    state = Store.loadLocalOverride() || await Store.loadLocalFile();
  };

  const loadData = async () => {
    if (mode === "supabase") await loadSupabaseData();
    else await loadLocalData();
    renderAll();
  };

  const saveLocalState = () => {
    state = Store.sortData(state);
    Store.saveLocal(state);
  };

  const categoryCounts = () => Object.fromEntries(state.categories.map((category) => [
    category.id,
    state.items.filter((item) => item.categoryId === category.id).length
  ]));

  const renderCategories = () => {
    const counts = categoryCounts();
    const totalButton = `<button class="admin-category-button" type="button" data-category="all" data-active="${activeCategory === "all"}"><span>Tutte le pizze</span><span>${state.items.length}</span></button>`;
    const buttons = state.categories.map((category) => `
      <button class="admin-category-button" type="button" data-category="${Store.escapeHtml(category.id)}" data-active="${activeCategory === category.id}">
        <span>${Store.escapeHtml(category.name)}</span><span>${counts[category.id] || 0}</span>
      </button>`).join("");
    els.categoryList.innerHTML = totalButton + buttons;
    els.categoryList.querySelectorAll("[data-category]").forEach((button) => {
      button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        renderAll();
      });
    });
  };

  const getFilteredItems = () => {
    const query = (els.search.value || "").trim().toLocaleLowerCase("it");
    const status = els.statusFilter.value;
    return state.items.filter((item) => {
      if (activeCategory !== "all" && item.categoryId !== activeCategory) return false;
      if (status === "active" && !item.active) return false;
      if (status === "inactive" && item.active) return false;
      if (status === "seasonal" && !item.seasonal) return false;
      if (query && ![item.name, item.ingredients, item.description, item.badge].join(" ").toLocaleLowerCase("it").includes(query)) return false;
      return true;
    });
  };

  const renderList = () => {
    const items = getFilteredItems();
    if (!items.length) {
      els.list.innerHTML = `<div class="admin-empty">Nessuna pizza corrisponde ai filtri selezionati.</div>`;
      return;
    }

    els.list.innerHTML = items.map((item) => {
      const category = state.categories.find((entry) => entry.id === item.categoryId);
      return `
        <article class="admin-item">
          <div>
            <h3>${Store.escapeHtml(item.name)}</h3>
            <p>${Store.escapeHtml(item.ingredients || item.description || "Nessuna descrizione inserita")}</p>
            <div class="admin-item__meta">
              <span class="admin-pill">${Store.escapeHtml(category?.name || item.categoryId)}</span>
              <span class="admin-pill ${item.active ? "admin-pill--green" : "admin-pill--red"}">${item.active ? "Visibile" : "Nascosta"}</span>
              ${item.featured ? `<span class="admin-pill">Home</span>` : ""}
              ${item.seasonal ? `<span class="admin-pill admin-pill--green">Del momento</span>` : ""}
            </div>
          </div>
          <div class="admin-item__right">
            <span class="admin-price">${Store.formatPrice(item.price) || "—"}</span>
            <button class="admin-button admin-button--secondary admin-button--small" type="button" data-edit-item="${Store.escapeHtml(item.id)}">Modifica</button>
          </div>
        </article>`;
    }).join("");

    els.list.querySelectorAll("[data-edit-item]").forEach((button) => {
      button.addEventListener("click", () => openItemModal(button.dataset.editItem));
    });
  };

  const renderStats = () => {
    els.stats.total.textContent = String(state.items.length);
    els.stats.active.textContent = String(state.items.filter((item) => item.active).length);
    els.stats.seasonal.textContent = String(state.items.filter((item) => item.seasonal && item.active).length);
    els.stats.categories.textContent = String(state.categories.length);
  };

  const renderCategorySelect = () => {
    els.categorySelect.innerHTML = state.categories.map((category) => `<option value="${Store.escapeHtml(category.id)}">${Store.escapeHtml(category.name)}</option>`).join("");
  };

  const renderAll = () => {
    renderCategories();
    renderList();
    renderStats();
    renderCategorySelect();
  };

  const openItemModal = (id = null) => {
    editingId = id;
    const item = id ? state.items.find((entry) => entry.id === id) : null;
    els.itemForm.reset();
    els.modalTitle.textContent = item ? "Modifica pizza" : "Nuova pizza";
    els.deleteItem.hidden = !item;

    const elements = els.itemForm.elements;
    elements.id.value = item?.id || "";
    elements.name.value = item?.name || "";
    elements.categoryId.value = item?.categoryId || state.categories[0]?.id || "classiche";
    elements.ingredients.value = item?.ingredients || "";
    elements.description.value = item?.description || "";
    elements.price.value = item?.price ?? "";
    elements.badge.value = item?.badge || "";
    elements.sortOrder.value = item?.sortOrder ?? 100;
    elements.active.checked = item ? item.active : true;
    elements.featured.checked = item ? item.featured : false;
    elements.seasonal.checked = item ? item.seasonal : false;

    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => elements.name.focus(), 40);
  };

  const closeItemModal = () => {
    els.modal.hidden = true;
    document.body.style.overflow = "";
    editingId = null;
  };

  const itemFromForm = () => {
    const formData = new FormData(els.itemForm);
    const rawPrice = String(formData.get("price") || "").replace(",", ".");
    return Store.normalizeItem({
      id: editingId || crypto.randomUUID(),
      name: String(formData.get("name") || "").trim(),
      categoryId: String(formData.get("categoryId") || "classiche"),
      ingredients: String(formData.get("ingredients") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      price: rawPrice === "" ? null : Number(rawPrice),
      badge: String(formData.get("badge") || "").trim(),
      sortOrder: Number(formData.get("sortOrder") || 0),
      active: els.itemForm.elements.active.checked,
      featured: els.itemForm.elements.featured.checked,
      seasonal: els.itemForm.elements.seasonal.checked
    });
  };

  const saveItem = async (item) => {
    if (!item.name) throw new Error("Inserisci il nome della pizza.");
    if (item.price !== null && (!Number.isFinite(item.price) || item.price < 0)) throw new Error("Il prezzo inserito non è valido.");

    if (mode === "supabase") {
      const { error } = await client.from("menu_items").upsert(mapToDatabase(item));
      if (error) throw error;
      await loadSupabaseData();
    } else {
      const index = state.items.findIndex((entry) => entry.id === item.id);
      if (index >= 0) state.items[index] = item;
      else state.items.push(item);
      saveLocalState();
    }
    renderAll();
  };

  const deleteCurrentItem = async () => {
    if (!editingId) return;
    const item = state.items.find((entry) => entry.id === editingId);
    if (!item || !window.confirm(`Eliminare definitivamente “${item.name}”?`)) return;

    try {
      if (mode === "supabase") {
        const { error } = await client.from("menu_items").delete().eq("id", editingId);
        if (error) throw error;
        await loadSupabaseData();
      } else {
        state.items = state.items.filter((entry) => entry.id !== editingId);
        saveLocalState();
      }
      closeItemModal();
      renderAll();
      showToast("Pizza eliminata.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Impossibile eliminare la pizza.", "error");
    }
  };

  const exportJson = () => {
    const payload = JSON.stringify({
      updatedAt: new Date().toISOString().slice(0, 10),
      categories: state.categories,
      items: state.items
    }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "menu.json";
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("File menu.json esportato.");
  };

  const startLocalMode = async () => {
    mode = "local";
    showDashboard();
    await loadData();
  };

  const init = async () => {
    if (!configured) {
      els.authFields.forEach((field) => {
        field.hidden = true;
        field.querySelectorAll("input").forEach((input) => { input.disabled = true; });
      });
      els.loginDescription.textContent = "Apri la gestione locale per aggiornare e provare il menu in questo browser.";
      els.loginButton.textContent = "Apri gestione locale";
      els.loginNote.hidden = false;
      els.loginNote.textContent = "Le modifiche effettuate qui restano in locale in questo browser finché non verrà attivata la gestione online.";
      return;
    }

    await loadSupabaseLibrary();
    client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    const { data } = await client.auth.getSession();
    if (data.session) {
      mode = "supabase";
      showDashboard();
      await loadData();
    } else {
      showLogin();
    }
  };

  els.loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!configured) {
      try { await startLocalMode(); } catch (error) { showToast(error.message, "error"); }
      return;
    }

    const email = document.querySelector("#admin-email").value.trim();
    const password = document.querySelector("#admin-password").value;
    els.loginButton.disabled = true;
    els.loginButton.textContent = "Accesso…";
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      mode = "supabase";
      showDashboard();
      await loadData();
    } catch (error) {
      showToast("Accesso non riuscito. Controlla email e password.", "error");
    } finally {
      els.loginButton.disabled = false;
      els.loginButton.textContent = "Accedi";
    }
  });

  els.logout.addEventListener("click", async () => {
    if (client) await client.auth.signOut();
    showLogin();
  });

  els.search.addEventListener("input", renderList);
  els.statusFilter.addEventListener("change", renderList);
  els.newItem.addEventListener("click", () => openItemModal());
  els.exportButton.addEventListener("click", exportJson);
  els.closeModal.forEach((button) => button.addEventListener("click", closeItemModal));
  els.modal.addEventListener("click", (event) => { if (event.target === els.modal) closeItemModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !els.modal.hidden) closeItemModal(); });

  els.itemForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const item = itemFromForm();
      await saveItem(item);
      closeItemModal();
      showToast("Pizza salvata.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Impossibile salvare la pizza.", "error");
    }
  });

  els.deleteItem.addEventListener("click", deleteCurrentItem);

  init().catch((error) => {
    console.error(error);
    showToast("Errore durante l’avvio dell’area riservata.", "error");
  });
})();
