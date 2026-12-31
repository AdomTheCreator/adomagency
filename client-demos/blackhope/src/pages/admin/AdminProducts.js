import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from 'react/jsx-runtime';
import { useMemo, useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminPageHead, AdminSheet, AdminStatus, AdminTable, adminStatusLabel } from '../../components/admin/AdminUI.js';

const PRODUCT_STATUSES = ['ACTIVE', 'HIDDEN', 'SOLD_OUT', 'COMING_SOON'];
const MAX_LOCAL_IMAGE_SIZE = 4 * 1024 * 1024;

const convertFileToWebp = (file, quality = 0.88) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext('2d');
            if (!context) {
                reject(new Error('CANVAS_UNAVAILABLE'));
                return;
            }
            context.drawImage(image, 0, 0);
            const webp = canvas.toDataURL('image/webp', quality);
            if (!String(webp).startsWith('data:image/webp')) {
                reject(new Error('WEBP_UNSUPPORTED'));
                return;
            }
            resolve(webp);
        };
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
});

export default function AdminProducts() {
    const [version, setVersion] = useState(0);
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('ALL');
    const [selected, setSelected] = useState(null);
    const [statusDraft, setStatusDraft] = useState('ACTIVE');
    const [categoryDraft, setCategoryDraft] = useState('');
    const [subcategoryDraft, setSubcategoryDraft] = useState('');
    const [collectionDraft, setCollectionDraft] = useState('');
    const [notice, setNotice] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [createCategoryDraft, setCreateCategoryDraft] = useState('');
    const [createSubcategoryDraft, setCreateSubcategoryDraft] = useState('');
    const [createCollectionDraft, setCreateCollectionDraft] = useState('');
    const [variantsOpen, setVariantsOpen] = useState(false);
    const [variantGroups, setVariantGroups] = useState([]);

    const products = useMemo(() => adminService.getProducts(), [version]);
    const inventory = useMemo(() => adminService.getInventory(), [version]);
    const taxonomy = adminService.getCategories();
    const categories = taxonomy.map((item) => item.name);
    const collectionOptions = adminService.getCollections();

    const stockByProduct = useMemo(() => inventory.reduce((map, row) => {
        if (!map[row.productId]) map[row.productId] = { available: 0, low: 0, out: 0, variants: 0 };
        const entry = map[row.productId];
        entry.available += Number(row.available || 0);
        entry.variants += 1;
        if (row.status === 'LOW STOCK') entry.low += 1;
        if (row.status === 'OUT OF STOCK') entry.out += 1;
        return map;
    }, {}), [inventory]);

    const withStock = products.map((product) => {
        const stock = stockByProduct[product.id] || { available: 0, low: 0, out: 0, variants: 0 };
        const stockStatus = stock.available === 0
            ? 'OUT OF STOCK'
            : (stock.low > 0 || stock.out > 0)
                ? 'LOW STOCK'
                : 'IN STOCK';
        return { ...product, stock, stockStatus };
    });

    const rows = withStock.filter((product) =>
        (category === 'ALL' || product.category === category) &&
        (!query || [product.name, product.sku, product.subcategory, product.collection, product.adminStatus, product.stockStatus]
            .some((value) => String(value || '').toLowerCase().includes(query.toLowerCase())))
    );

    const soldOutCount = withStock.filter((product) => product.stockStatus === 'OUT OF STOCK').length;
    const lowStockCount = withStock.filter((product) => product.stockStatus === 'LOW STOCK').length;

    const refresh = () => setVersion((value) => value + 1);
    const subcategoriesFor = (categoryName) => taxonomy.find((item) => item.name === categoryName)?.subcategories || [];

    const openProduct = (product) => {
        setSelected(product);
        setStatusDraft(product.statusSetting || 'ACTIVE');
        setCategoryDraft(product.category);
        setSubcategoryDraft(product.subcategory);
        setCollectionDraft(product.collection);
        setNotice('');
    };

    const refreshSelected = () => {
        const next = adminService.getProducts().find((product) => product.id === selected?.id) || null;
        setSelected(next);
        if (next) {
            setCategoryDraft(next.category);
            setSubcategoryDraft(next.subcategory);
            setCollectionDraft(next.collection);
        }
        refresh();
        return next;
    };

    const changeCategory = (value) => {
        const subs = subcategoriesFor(value);
        setCategoryDraft(value);
        setSubcategoryDraft((current) => subs.includes(current) ? current : (subs[0] || ''));
    };

    const openCreate = () => {
        const firstCategory = taxonomy[0]?.name || '';
        const firstSub = subcategoriesFor(firstCategory)[0] || '';
        setCreateCategoryDraft(firstCategory);
        setCreateSubcategoryDraft(firstSub);
        setCreateCollectionDraft(
            collectionOptions.find((item) => item.visible)?.title ||
            collectionOptions[0]?.title ||
            ''
        );
        setCreateOpen(true);
    };

    const changeCreateCategory = (value) => {
        const subs = subcategoriesFor(value);
        setCreateCategoryDraft(value);
        setCreateSubcategoryDraft(subs[0] || '');
    };

    const save = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const next = adminService.updateProduct(selected.id, {
            name: form.get('name'),
            price: Number(form.get('price')),
            category: categoryDraft,
            subcategory: subcategoryDraft,
            collection: collectionDraft,
            statusSetting: statusDraft,
            featured: form.get('featured') === 'on'
        });
        setSelected(next);
        setStatusDraft(next.statusSetting || 'ACTIVE');
        setCategoryDraft(next.category);
        setSubcategoryDraft(next.subcategory);
        setNotice('PRODOTTO SALVATO.');
        refresh();
    };

    const create = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const product = adminService.createProduct({
            ...Object.fromEntries(form.entries()),
            category: createCategoryDraft,
            subcategory: createSubcategoryDraft,
            collection: createCollectionDraft,
            color: 'BLACK',
            sizes: ['ONE SIZE']
        });
        setCreateOpen(false);
        refresh();
        openProduct(product);
    };

    const duplicate = () => {
        adminService.duplicateProduct(selected.id);
        setSelected(null);
        refresh();
    };

    const commitImages = (images, message = '') => {
        const next = adminService.updateProduct(selected.id, { images });
        setSelected(next);
        setNotice(message);
        refresh();
    };

    const addImageFiles = async (event) => {
        const files = [...(event.target.files || [])];
        event.target.value = '';
        if (!files.length) return;
        const accepted = files.filter((file) => file.type.startsWith('image/') && file.size <= MAX_LOCAL_IMAGE_SIZE);
        const rejected = files.length - accepted.length;
        if (!accepted.length) {
            setNotice('NESSUNA IMMAGINE AGGIUNTA. USA FILE IMMAGINE FINO A 4 MB CIASCUNO.');
            return;
        }
        const dataUrls = await Promise.all(accepted.map((file) => convertFileToWebp(file)));
        commitImages(
            [...(selected.images || []), ...dataUrls],
            rejected ? `${accepted.length} IMMAGINE/I CONVERTITE IN WEBP E AGGIUNTE. ${rejected} FILE IGNORATI.` : `${accepted.length} IMMAGINE/I CONVERTITE IN WEBP E AGGIUNTE.`
        );
    };

    const removeImage = (index) => {
        const images = [...(selected.images || [])];
        images.splice(index, 1);
        commitImages(images, 'IMMAGINE RIMOSSA.');
    };

    const moveImage = (index, direction) => {
        const images = [...(selected.images || [])];
        const target = index + direction;
        if (target < 0 || target >= images.length) return;
        [images[index], images[target]] = [images[target], images[index]];
        commitImages(images, 'ORDINE IMMAGINI AGGIORNATO.');
    };

    const updateStock = (row, value) => {
        adminService.updateInventory(row.key, value);
        const next = refreshSelected();
        if (next?.autoSoldOut) setNotice('ESAURITO IMPOSTATO AUTOMATICAMENTE: TUTTE LE SCORTE DISPONIBILI SONO A 0.');
        else if (selected?.autoSoldOut && next?.adminStatus === 'ACTIVE') setNotice('SCORTE RIPRISTINATE: IL PRODOTTO È DI NUOVO ATTIVO.');
        else setNotice('SCORTE AGGIORNATE.');
    };

    const openVariants = () => {
        setVariantGroups(adminService.getProductVariantGroups(selected.id));
        setVariantsOpen(true);
    };

    const updateGroupName = (groupIndex, value) => setVariantGroups((groups) => groups.map((group, index) => index === groupIndex ? { ...group, name: value } : group));
    const addVariantGroup = () => setVariantGroups((groups) => [...groups, { id: `variant-${Date.now()}`, name: '', values: [''] }]);
    const removeVariantGroup = (groupIndex) => setVariantGroups((groups) => groups.filter((_, index) => index !== groupIndex));
    const updateVariantValue = (groupIndex, valueIndex, value) => setVariantGroups((groups) => groups.map((group, index) => index === groupIndex ? { ...group, values: group.values.map((item, itemIndex) => itemIndex === valueIndex ? value : item) } : group));
    const addVariantValue = (groupIndex) => setVariantGroups((groups) => groups.map((group, index) => index === groupIndex ? { ...group, values: [...group.values, ''] } : group));
    const removeVariantValue = (groupIndex, valueIndex) => setVariantGroups((groups) => groups.map((group, index) => index === groupIndex ? { ...group, values: group.values.length === 1 ? [''] : group.values.filter((_, itemIndex) => itemIndex !== valueIndex) } : group));

    const saveVariants = (event) => {
        event.preventDefault();
        const next = adminService.updateProductVariants(selected.id, variantGroups);
        setSelected(next);
        setVariantsOpen(false);
        setNotice('VARIANTI SALVATE. LE NUOVE COMBINAZIONI COLORE / TAGLIA PARTONO DA SCORTA 0.');
        refresh();
    };

    const inventoryRows = selected ? adminService.getInventoryForProduct(selected.id) : [];
    const totalOnHand = inventoryRows.reduce((sum, row) => sum + row.quantity, 0);
    const totalAvailable = inventoryRows.reduce((sum, row) => sum + row.available, 0);
    const selectedVariantGroups = selected ? adminService.getProductVariantGroups(selected.id) : [];
    const createSubcategories = subcategoriesFor(createCategoryDraft);
    const selectedSubcategories = subcategoriesFor(categoryDraft);

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CATALOGO',
            title: 'PRODOTTI',
            description: `${rows.length} prodotti nel catalogo locale corrente.`,
            action: _jsx('button', { className: 'admin-button admin-button--black', onClick: openCreate, children: 'CREA PRODOTTO' })
        }),

        _jsxs('div', { className: 'admin-toolbar', children: [
            _jsx('input', { type: 'search', value: query, onChange: (event) => setQuery(event.target.value), placeholder: 'CERCA NOME, SKU, COLLEZIONE, STATO…', 'aria-label': 'Cerca prodotti' }),
            _jsx('select', { className: category !== 'ALL' ? 'is-active' : '', value: category, onChange: (event) => setCategory(event.target.value), 'aria-label': 'Filtra per categoria', children: [
                _jsx('option', { value: 'ALL', children: 'TUTTE LE CATEGORIE' }),
                ...categories.map((item) => _jsx('option', { value: item, children: item.toUpperCase() }, item))
            ] })
        ] }),

        (lowStockCount > 0 || soldOutCount > 0) && _jsxs('div', { className: 'admin-products-stock-alerts', children: [
            _jsx('span', { children: 'ATTENZIONE SCORTE' }),
            lowStockCount > 0 && _jsxs('div', { className: 'admin-products-stock-alert admin-products-stock-alert--low', children: [
                _jsx('strong', { children: lowStockCount }),
                _jsx('small', { children: lowStockCount === 1 ? 'PRODOTTO CON SCORTE BASSE' : 'PRODOTTI CON SCORTE BASSE' })
            ] }),
            soldOutCount > 0 && _jsxs('div', { className: 'admin-products-stock-alert admin-products-stock-alert--out', children: [
                _jsx('strong', { children: soldOutCount }),
                _jsx('small', { children: soldOutCount === 1 ? 'PRODOTTO ESAURITO' : 'PRODOTTI ESAURITI' })
            ] })
        ] }),

        _jsx('div', { className: 'admin-products-table-view', children: _jsx(AdminTable, { className: 'admin-products-table', rows, onRowClick: openProduct, columns: [
            { key: 'name', label: 'PRODOTTO', render: (row) => _jsxs('div', { className: 'admin-product-cell', children: [
                row.images?.[0] ? _jsx('img', { src: row.images[0], alt: '' }) : _jsx('span', { className: 'admin-product-cell__empty' }),
                _jsxs('div', { children: [_jsx('strong', { children: row.name }), _jsx('small', { children: row.sku })] })
            ] }) },
            { key: 'category', label: 'CATEGORIA' },
            { key: 'subcategory', label: 'TIPO' },
            { key: 'collection', label: 'COLLEZIONE' },
            { key: 'price', label: 'PREZZO', render: (row) => formatPrice(row.price) },
            { key: 'stockStatus', label: 'SCORTE', render: (row) => _jsxs('div', { className: 'admin-product-stock-cell', children: [
                _jsx(AdminStatus, { children: row.stockStatus }),
                _jsxs('small', { children: [
                    row.stock.available,
                    ' DISPONIBILI',
                    row.stockStatus === 'LOW STOCK' && row.stock.out > 0 ? ` · ${row.stock.out} VARIANT${row.stock.out === 1 ? 'E' : 'I'} ESAURIT${row.stock.out === 1 ? 'A' : 'E'}` : ''
                ] })
            ] }) },
            { key: 'adminStatus', label: 'STATO', render: (row) => _jsxs('div', { className: 'admin-product-status-cell', children: [
                _jsx(AdminStatus, { children: row.adminStatus.replace('_', ' ') }),
                row.autoSoldOut && _jsx('small', { children: 'AUTO / SCORTE 0' })
            ] }) }
        ] }) }),

        _jsx('div', { className: 'admin-products-mobile-list', children: rows.length ? rows.map((row) => _jsxs('button', {
            type: 'button',
            className: 'admin-product-mobile-card',
            onClick: () => openProduct(row),
            children: [
                _jsx('div', { className: 'admin-product-mobile-card__media', children:
                    row.images?.[0]
                        ? _jsx('img', { src: row.images[0], alt: row.name })
                        : _jsx('span', { children: '—' })
                }),
                _jsxs('div', { className: 'admin-product-mobile-card__content', children: [
                    _jsx('strong', { className: 'admin-product-mobile-card__name', children: row.name }),
                    _jsxs('div', { className: 'admin-product-mobile-card__meta', children: [
                        _jsxs('div', { className: 'admin-product-mobile-card__stock', children: [
                            _jsx('span', { children: row.stockStatus === 'OUT OF STOCK' ? 'ESAURITO' : row.stockStatus === 'LOW STOCK' ? 'SCORTE BASSE' : 'DISPONIBILE' }),
                            _jsxs('small', { children: [row.stock.available, ' DISP.'] })
                        ] }),
                        _jsx('strong', { className: 'admin-product-mobile-card__price', children: formatPrice(row.price) })
                    ] })
                ] })
            ]
        }, row.id)) : _jsxs('div', { className: 'admin-product-mobile-empty', children: [
            _jsx('strong', { children: 'NESSUN PRODOTTO TROVATO' }),
            _jsx('p', { children: 'Modifica la ricerca o il filtro categoria.' })
        ] }) }),

        _jsx(AdminSheet, { open: Boolean(selected), onClose: () => setSelected(null), title: selected?.name || 'PRODOTTO', wide: true, children: selected ? _jsxs('div', { className: 'admin-product-editor', children: [
            _jsxs('form', { className: 'admin-form', onSubmit: save, children: [
                _jsx('div', { className: 'admin-product-section-title', children: 'INFORMAZIONI PRODOTTO' }),
                _jsxs('div', { className: 'admin-form__split', children: [
                    _jsxs('label', { children: ['NOME', _jsx('input', { name: 'name', defaultValue: selected.name, required: true })] }),
                    _jsxs('label', { children: ['SKU', _jsx('input', { value: selected.sku, disabled: true, readOnly: true })] })
                ] }),
                _jsxs('div', { className: 'admin-form__split', children: [
                    _jsxs('label', { children: ['CATEGORIA', _jsx('select', { value: categoryDraft, onChange: (event) => changeCategory(event.target.value), required: true, children: taxonomy.map((item) => _jsx('option', { value: item.name, children: item.name.toUpperCase() }, item.name)) })] }),
                    _jsxs('label', { children: ['SOTTOCATEGORIA', _jsx('select', { value: subcategoryDraft, onChange: (event) => setSubcategoryDraft(event.target.value), required: true, disabled: !selectedSubcategories.length, children: selectedSubcategories.length ? selectedSubcategories.map((item) => _jsx('option', { value: item, children: item.toUpperCase() }, item)) : _jsx('option', { value: '', children: 'NESSUNA SOTTOCATEGORIA' }) })] })
                ] }),
                _jsxs('div', { className: 'admin-form__split', children: [
                    _jsxs('label', { children: ['COLLEZIONE', _jsx('select', {
                        value: collectionDraft,
                        onChange: (event) => setCollectionDraft(event.target.value),
                        required: true,
                        children: collectionOptions.length
                            ? collectionOptions.map((item) => _jsx('option', {
                                value: item.title,
                                children: `${item.title}${item.visible ? '' : ' — NASCOSTA'}`
                            }, item.slug))
                            : _jsx('option', { value: '', children: 'NESSUNA COLLEZIONE' })
                    })] }),
                    _jsxs('label', { children: ['PREZZO', _jsx('input', { name: 'price', type: 'number', min: 0, step: '0.01', defaultValue: selected.price })] })
                ] }),
                _jsxs('label', { children: ['STATO', _jsx('select', { name: 'status', value: statusDraft, onChange: (event) => setStatusDraft(event.target.value), children: PRODUCT_STATUSES.map((item) => _jsx('option', { value: item, children: adminStatusLabel(item) }, item)) })] }),
                selected.autoSoldOut && _jsxs('div', { className: 'admin-product-auto-status', children: [
                    _jsx('strong', { children: 'ESAURITO AUTOMATICAMENTE' }),
                    _jsx('p', { children: 'Il prodotto è impostato come ATTIVO, ma tutte le combinazioni colore / taglia hanno scorta disponibile pari a 0. Rifornendo una qualsiasi variante tornerà automaticamente ATTIVO.' })
                ] }),
                _jsxs('div', { className: 'admin-check-row', children: [_jsxs('label', { children: [_jsx('input', { name: 'featured', type: 'checkbox', defaultChecked: selected.featured }), 'IN EVIDENZA'] })] }),
                _jsxs('div', { className: 'admin-form__actions', children: [
                    _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA PRODOTTO' }),
                    _jsx('button', { type: 'button', className: 'admin-button admin-button--ghost', onClick: duplicate, children: 'DUPLICA' })
                ] })
            ] }),

            _jsxs('section', { className: 'admin-product-modal-section admin-product-variants-card', children: [
                _jsxs('div', { className: 'admin-product-section-head', children: [
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'VARIANTI' }),
                        _jsx('small', { children: 'Gestisci opzioni prodotto come taglie e colori all’interno della stessa scheda.' })
                    ] }),
                    _jsx('button', { type: 'button', className: 'admin-button admin-button--ghost', onClick: openVariants, children: selectedVariantGroups.length ? 'MODIFICA VARIANTI' : 'CREA VARIANTI' })
                ] }),
                selectedVariantGroups.length ? _jsx('div', { className: 'admin-variant-summary', children: selectedVariantGroups.map((group) => _jsxs('div', { children: [
                    _jsx('span', { children: group.name.toUpperCase() }),
                    _jsx('p', { children: group.values.join(' · ') || '—' })
                ] }, group.id || group.name)) }) : _jsx('p', { className: 'admin-form__note', children: 'Nessun gruppo variante configurato.' })
            ] }),

            _jsxs('section', { className: 'admin-product-modal-section', children: [
                _jsxs('div', { className: 'admin-product-section-head', children: [
                    _jsxs('div', { children: [_jsx('span', { children: 'IMMAGINI PRODOTTO' }), _jsx('small', { children: `${selected.images?.length || 0} IMMAGINI · LA PRIMA È LA COPERTINA` })] }),
                    _jsx('label', { className: 'admin-product-upload-button', children: ['AGGIUNGI FOTO', _jsx('input', { type: 'file', accept: 'image/*', multiple: true, onChange: addImageFiles })] })
                ] }),
                selected.images?.length ? _jsx('div', { className: 'admin-product-media-grid', children: selected.images.map((src, index) => _jsxs('article', { className: index === 0 ? 'is-cover' : '', children: [
                    _jsx('div', { className: 'admin-product-media-preview', children: _jsx('img', { src, alt: `${selected.name} immagine ${index + 1}` }) }),
                    _jsxs('div', { className: 'admin-product-media-meta', children: [
                        _jsx('span', { children: index === 0 ? 'COPERTINA' : `IMMAGINE ${index + 1}` }),
                        _jsxs('div', { children: [
                            _jsx('button', { type: 'button', disabled: index === 0, onClick: () => moveImage(index, -1), 'aria-label': 'Sposta immagine a sinistra', children: '←' }),
                            _jsx('button', { type: 'button', disabled: index === selected.images.length - 1, onClick: () => moveImage(index, 1), 'aria-label': 'Sposta immagine a destra', children: '→' }),
                            _jsx('button', { type: 'button', onClick: () => removeImage(index), children: 'RIMUOVI' })
                        ] })
                    ] })
                ] }, `${src}-${index}`)) }) : _jsx('div', { className: 'admin-product-media-empty', children: 'NESSUNA IMMAGINE PRODOTTO. USA AGGIUNGI FOTO PER CARICARE LE IMMAGINI.' }),
                _jsx('p', { className: 'admin-form__note', children: 'Le immagini caricate vengono convertite automaticamente in WebP prima del salvataggio locale. In produzione verrà mantenuto lo stesso flusso WebP con URL persistenti nello Storage.' })
            ] }),

            _jsxs('section', { className: 'admin-product-modal-section', children: [
                _jsxs('div', { className: 'admin-product-section-head', children: [
                    _jsxs('div', { children: [_jsx('span', { children: 'SCORTE PER COLORE / TAGLIA' }), _jsx('small', { children: `${totalOnHand} IN GIACENZA · ${totalAvailable} DISPONIBILI` })] }),
                    _jsx(AdminStatus, { children: selected.adminStatus.replace('_', ' ') })
                ] }),
                _jsx('div', { className: 'admin-product-inventory-wrap', children: _jsx('table', { className: 'admin-product-inventory-table', children: _jsxs(_Fragment, { children: [
                    _jsx('thead', { children: _jsxs('tr', { children: [_jsx('th', { children: 'COLORE' }), _jsx('th', { children: 'TAGLIA' }), _jsx('th', { children: 'GIACENZA' }), _jsx('th', { children: 'RISERVATO' }), _jsx('th', { children: 'DISPONIBILE' }), _jsx('th', { children: 'STATO' })] }) }),
                    _jsx('tbody', { children: inventoryRows.map((row) => _jsxs('tr', { children: [
                        _jsx('td', { children: row.color }), _jsx('td', { children: row.size }),
                        _jsx('td', { children: _jsx('input', { className: 'admin-stock-input', type: 'number', min: 0, defaultValue: row.quantity, onBlur: (event) => updateStock(row, event.target.value) }) }),
                        _jsx('td', { children: row.reserved }), _jsx('td', { children: row.available }), _jsx('td', { children: _jsx(AdminStatus, { children: row.status }) })
                    ] }, row.key)) })
                ] }) }) }),
                _jsx('p', { className: 'admin-form__note', children: 'Questa tabella viene generata dalle combinazioni Colore × Taglia. Le scorte vengono gestite direttamente dalla scheda prodotto.' })
            ] }),

            notice && _jsx('p', { className: 'admin-product-editor__notice', role: 'status', children: notice })
        ] }) : null }),

        _jsx(AdminSheet, { open: variantsOpen, onClose: () => setVariantsOpen(false), title: 'VARIANTI', wide: true, children: _jsxs('form', { className: 'admin-variants-editor', onSubmit: saveVariants, children: [
            _jsxs('div', { className: 'admin-variants-editor__intro', children: [
                _jsx('h2', { children: 'VARIANTI' }),
                _jsx('p', { children: 'Crea gruppi come Taglia e Colore. Questi due gruppi generano le combinazioni di scorta utilizzate dal prodotto.' })
            ] }),
            _jsx('div', { className: 'admin-variant-groups', children: variantGroups.map((group, groupIndex) => _jsxs('section', { className: 'admin-variant-group', children: [
                _jsxs('div', { className: 'admin-variant-group__columns', children: [
                    _jsxs('label', { className: 'admin-variant-group__name', children: [
                        _jsx('span', { children: 'NOME GRUPPO VARIANTE' }),
                        _jsx('input', { value: group.name, onChange: (event) => updateGroupName(groupIndex, event.target.value), placeholder: 'Taglia o Colore', required: true })
                    ] }),
                    _jsxs('div', { className: 'admin-variant-values', children: [
                        _jsx('span', { children: 'VALORI VARIANTE' }),
                        ...group.values.map((value, valueIndex) => _jsxs('div', { children: [
                            _jsx('input', { value, onChange: (event) => updateVariantValue(groupIndex, valueIndex, event.target.value), placeholder: valueIndex === 0 ? 'Valore variante' : 'Altro valore', required: true }),
                            _jsx('button', { type: 'button', onClick: () => removeVariantValue(groupIndex, valueIndex), 'aria-label': 'Rimuovi valore variante', children: '×' })
                        ] }, `${group.id}-${valueIndex}`)),
                        _jsx('button', { type: 'button', className: 'admin-variant-add', onClick: () => addVariantValue(groupIndex), children: '+ AGGIUNGI VALORE' })
                    ] })
                ] }),
                _jsx('button', { type: 'button', className: 'admin-variant-remove-group', onClick: () => removeVariantGroup(groupIndex), children: 'RIMUOVI GRUPPO VARIANTE' })
            ] }, group.id || `group-${groupIndex}`)) }),
            _jsx('button', { type: 'button', className: 'admin-variant-add-group', onClick: addVariantGroup, children: '+ AGGIUNGI GRUPPO VARIANTE' }),
            _jsxs('div', { className: 'admin-variants-editor__actions', children: [
                _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA MODIFICHE' }),
                _jsx('button', { type: 'button', className: 'admin-button admin-button--ghost', onClick: () => setVariantsOpen(false), children: 'ANNULLA' })
            ] })
        ] }) }),

        _jsx(AdminSheet, { open: createOpen, onClose: () => setCreateOpen(false), title: 'CREA PRODOTTO', children: _jsxs('form', { className: 'admin-form', onSubmit: create, children: [
            _jsxs('label', { children: ['NOME', _jsx('input', { name: 'name', required: true })] }),
            _jsxs('label', { children: ['SKU', _jsx('input', { name: 'sku', required: true })] }),
            _jsxs('div', { className: 'admin-form__split', children: [
                _jsxs('label', { children: ['GENERE', _jsx('select', { name: 'gender', children: [_jsx('option', { value: 'MEN', children: 'UOMO' }), _jsx('option', { value: 'WOMEN', children: 'DONNA' }), _jsx('option', { value: 'UNISEX', children: 'UNISEX' })] })] }),
                _jsxs('label', { children: ['PREZZO', _jsx('input', { name: 'price', type: 'number', min: 0, required: true })] })
            ] }),
            _jsxs('div', { className: 'admin-form__split', children: [
                _jsxs('label', { children: ['CATEGORIA', _jsx('select', { value: createCategoryDraft, onChange: (event) => changeCreateCategory(event.target.value), required: true, children: taxonomy.map((item) => _jsx('option', { value: item.name, children: item.name.toUpperCase() }, item.name)) })] }),
                _jsxs('label', { children: ['SOTTOCATEGORIA', _jsx('select', { value: createSubcategoryDraft, onChange: (event) => setCreateSubcategoryDraft(event.target.value), required: true, disabled: !createSubcategories.length, children: createSubcategories.length ? createSubcategories.map((item) => _jsx('option', { value: item, children: item.toUpperCase() }, item)) : _jsx('option', { value: '', children: 'NESSUNA SOTTOCATEGORIA' }) })] })
            ] }),
            _jsxs('label', { children: ['COLLEZIONE', _jsx('select', {
                value: createCollectionDraft,
                onChange: (event) => setCreateCollectionDraft(event.target.value),
                required: true,
                children: collectionOptions.length
                    ? collectionOptions.map((item) => _jsx('option', {
                        value: item.title,
                        children: `${item.title}${item.visible ? '' : ' — NASCOSTA'}`
                    }, item.slug))
                    : _jsx('option', { value: '', children: 'NESSUNA COLLEZIONE' })
            })] }),
            _jsxs('label', { children: ['STATO', _jsx('select', { name: 'statusSetting', defaultValue: 'HIDDEN', children: PRODUCT_STATUSES.map((item) => _jsx('option', { value: item, children: adminStatusLabel(item) }, item)) })] }),
            _jsx('p', { className: 'admin-form__note', children: 'Il prodotto viene creato inizialmente con BLACK / ONE SIZE. Dopo la creazione apri Varianti per configurare colori e taglie reali.' }),
            _jsx('button', { className: 'admin-button admin-button--black', children: 'CREA PRODOTTO LOCALE' })
        ] }) })
    ] });
}
