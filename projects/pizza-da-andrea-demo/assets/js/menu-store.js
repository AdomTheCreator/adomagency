(() => {
  "use strict";

  const CONFIG = window.PIZZA_SITE_CONFIG || {};
  const LOCAL_KEY = "pizza-da-andrea-menu-local";

  const normalizeCategory = (row) => ({
    id: String(row.id),
    name: row.name || "Senza nome",
    description: row.description || "",
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    active: row.active !== false
  });

  const normalizeItem = (row) => ({
    id: String(row.id),
    name: row.name || "Senza nome",
    categoryId: String(row.category_id ?? row.categoryId ?? "classiche"),
    ingredients: row.ingredients || "",
    description: row.description || "",
    price: row.price === null || row.price === undefined || row.price === "" ? null : Number(row.price),
    badge: row.badge || "",
    featured: Boolean(row.featured),
    seasonal: Boolean(row.seasonal),
    active: row.active !== false,
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0)
  });

  const sortData = (data) => {
    data.categories.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "it"));
    data.items.sort((a, b) => {
      const categoryA = data.categories.find((category) => category.id === a.categoryId)?.sortOrder ?? 999;
      const categoryB = data.categories.find((category) => category.id === b.categoryId)?.sortOrder ?? 999;
      return categoryA - categoryB || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "it");
    });
    return data;
  };

  const loadLocalFile = async () => {
    const response = await fetch("assets/data/menu.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Impossibile caricare il menu locale.");
    const payload = await response.json();
    return sortData({
      updatedAt: payload.updatedAt || "",
      categories: (payload.categories || []).map(normalizeCategory),
      items: (payload.items || []).map(normalizeItem),
      source: "file"
    });
  };

  const loadLocalOverride = () => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return null;
      const payload = JSON.parse(raw);
      return sortData({
        updatedAt: payload.updatedAt || "",
        categories: (payload.categories || []).map(normalizeCategory),
        items: (payload.items || []).map(normalizeItem),
        source: "local"
      });
    } catch (error) {
      console.warn("Menu locale non leggibile:", error);
      return null;
    }
  };

  const loadSupabase = async () => {
    const base = String(CONFIG.SUPABASE_URL || "").replace(/\/$/, "");
    const key = String(CONFIG.SUPABASE_ANON_KEY || "");
    if (!base || !key) return null;

    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const [categoryResponse, itemResponse] = await Promise.all([
      fetch(`${base}/rest/v1/menu_categories?select=*&active=eq.true&order=sort_order.asc`, { headers, cache: "no-store" }),
      fetch(`${base}/rest/v1/menu_items?select=*&active=eq.true&order=sort_order.asc`, { headers, cache: "no-store" })
    ]);

    if (!categoryResponse.ok || !itemResponse.ok) {
      throw new Error("Il menu online non è al momento disponibile.");
    }

    const [categories, items] = await Promise.all([categoryResponse.json(), itemResponse.json()]);
    return sortData({
      updatedAt: new Date().toISOString().slice(0, 10),
      categories: categories.map(normalizeCategory),
      items: items.map(normalizeItem),
      source: "supabase"
    });
  };

  const load = async ({ allowLocalOverride = true } = {}) => {
    const hasRemoteConfig = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
    if (allowLocalOverride && !hasRemoteConfig) {
      const localOverride = loadLocalOverride();
      if (localOverride) return localOverride;
    }

    try {
      const remote = await loadSupabase();
      if (remote) return remote;
    } catch (error) {
      console.warn(error.message);
    }

    return loadLocalFile();
  };

  const saveLocal = (data) => {
    const payload = {
      updatedAt: new Date().toISOString().slice(0, 10),
      categories: data.categories.map(normalizeCategory),
      items: data.items.map(normalizeItem)
    };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
    return payload;
  };

  const clearLocal = () => localStorage.removeItem(LOCAL_KEY);

  const formatPrice = (price) => {
    if (price === null || price === undefined || Number.isNaN(Number(price))) return "";
    return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(price));
  };

  const escapeHtml = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  window.PizzaMenuStore = {
    load,
    loadLocalFile,
    loadLocalOverride,
    saveLocal,
    clearLocal,
    formatPrice,
    escapeHtml,
    normalizeCategory,
    normalizeItem,
    sortData,
    LOCAL_KEY
  };
})();
