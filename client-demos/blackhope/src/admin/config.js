export const adminNavigation = [
    { label: 'DASHBOARD', items: [{ label: 'Panoramica', to: '/admin/dashboard' }] },
    { label: 'COMMERCIO', items: [
        { label: 'Ordini', to: '/admin/commerce/orders' },
        { label: 'Resi', to: '/admin/commerce/returns' }
    ] },
    { label: 'CATALOGO', items: [
        { label: 'Prodotti', to: '/admin/catalog/products' },
        { label: 'Collezioni', to: '/admin/catalog/collections' },
        { label: 'Categorie', to: '/admin/catalog/categories' }
    ] },
    { label: 'CLIENTI', items: [{ label: 'Clienti', to: '/admin/customers' }] },
    { label: 'CONTENUTI', items: [
        { label: 'Sito web', to: '/admin/content/website' },
        { label: 'Newsletter', to: '/admin/content/newsletter' }
    ] },
    { label: 'ANALISI', items: [
        { label: 'Panoramica', to: '/admin/analytics/overview' },
        { label: 'Traffico', to: '/admin/analytics/traffic' },
        { label: 'Prodotti', to: '/admin/analytics/products' },
        { label: 'Vendite', to: '/admin/analytics/sales' }
    ] },
    { label: 'SISTEMA', items: [
        { label: 'Utenti e ruoli', to: '/admin/system/roles' },
        { label: 'Impostazioni', to: '/admin/system/settings' }
    ] }
];

export const adminRouteLabels = adminNavigation.flatMap((group) => group.items).reduce((map, item) => {
    map[item.to] = item.label;
    return map;
}, {});

export const adminCapabilities = {
    local: [
        'modifiche catalogo', 'quantità magazzino', 'flusso ordini demo',
        'lista newsletter', 'CMS sito web', 'immagini e contenuti homepage', 'impostazioni', 'anteprima ruoli'
    ],
    backend: ['autenticazione produzione', 'pagamenti', 'esecuzione rimborsi', 'disattivazione clienti', 'ordini reali'],
    storage: ['salvataggio immagini sito in produzione', 'salvataggio media prodotti/collezioni'],
    analytics: ['visitatori', 'sessioni', 'visualizzazioni pagina', 'sorgente traffico', 'report dispositivi e browser']
};
