import { products } from '../../data/products.js';
import { collections } from '../../data/collections.js';
import { authService } from '../auth/AuthService.js';
import { customerService } from '../customers/CustomerService.js';
import { siteContentService } from '../content/SiteContentService.js';

const SESSION_KEY = 'blackhope:admin:session:v1';
const STATE_KEY = 'blackhope:admin:state:v1';
const INVENTORY_KEY = 'blackhope:admin:inventory:v1';
const ADMIN_ACCOUNT = {
    id: 'blackhope-admin-local',
    email: 'admin@blackhope.com',
    password: 'BlackhopeAdmin26!',
    name: 'BLACKHOPE ADMIN',
    role: 'SUPER ADMIN'
};

const safeParse = (value, fallback) => {
    try { return JSON.parse(value || '') ?? fallback; }
    catch { return fallback; }
};
const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const seededOrders = [
    { id: 'BH-260829-021', customer: 'Sofia Bianchi', email: 'sofia@blackhope.example', date: '2026-08-29T09:14:00.000Z', total: 680, payment: 'CARD', paymentStatus: 'PAID', status: 'PROCESSING', shippingStatus: 'PENDING', carrier: '', tracking: '', shippedAt: '', estimatedDelivery: '', shippingMethod: 'STANDARD DELIVERY', shippingNotes: '', items: [{ productId: 'bh020', name: 'SOFT STRUCTURE COAT', variant: 'BLACK', size: 'S', quantity: 1, price: 680 }] },
    { id: 'BH-260829-020', customer: 'Luca Romano', email: 'luca@blackhope.example', date: '2026-08-29T07:46:00.000Z', total: 390, payment: 'CARD', paymentStatus: 'PAID', status: 'PAID', shippingStatus: 'PENDING', carrier: '', tracking: '', shippedAt: '', estimatedDelivery: '', shippingMethod: 'STANDARD DELIVERY', shippingNotes: '', items: [{ productId: 'bh004', name: 'FORM LOAFER', variant: 'IVORY', size: '42', quantity: 1, price: 390 }] },
    { id: 'BH-260828-018', customer: 'Giulia Ferri', email: 'giulia@blackhope.example', date: '2026-08-28T15:33:00.000Z', total: 540, payment: 'CARD', paymentStatus: 'PAID', status: 'SHIPPED', shippingStatus: 'IN TRANSIT', carrier: 'DHL', tracking: 'BH-DHL-260828018', shippedAt: '2026-08-29', estimatedDelivery: '2026-09-01', shippingMethod: 'STANDARD DELIVERY', shippingNotes: 'Package collected by carrier.', items: [{ productId: 'bh016', name: 'FORM SLINGBACK', variant: 'IVORY', size: '39', quantity: 1, price: 360 }, { productId: 'bh017', name: 'STUDIO SILK', variant: 'IVORY', size: 'S', quantity: 1, price: 180 }] },
    { id: 'BH-260827-016', customer: 'Marco Villa', email: 'marco@blackhope.example', date: '2026-08-27T11:18:00.000Z', total: 820, payment: 'CARD', paymentStatus: 'PAID', status: 'DELIVERED', shippingStatus: 'DELIVERED', carrier: 'DHL', tracking: 'BH-DHL-260827016', shippedAt: '2026-08-27', estimatedDelivery: '2026-08-29', shippingMethod: 'STANDARD DELIVERY', shippingNotes: 'Delivered successfully.', items: [{ productId: 'bh010', name: 'STRUCTURE COAT', variant: 'BLACK', size: 'M', quantity: 1, price: 820 }] },
    { id: 'BH-260821-014', customer: 'Alex Moretti', email: 'client@blackhope.com', date: '2026-08-21T10:42:00.000Z', total: 580, payment: 'CARD', paymentStatus: 'PAID', status: 'DELIVERED', shippingStatus: 'DELIVERED', carrier: 'DHL', tracking: 'BH-IT-260821014', shippedAt: '2026-08-22', estimatedDelivery: '2026-08-25', shippingMethod: 'STANDARD DELIVERY', shippingNotes: 'Delivered successfully.', items: [{ productId: 'bh001', name: 'BH-01 LOW', variant: 'BLACK', size: '42', quantity: 1, price: 320 }, { productId: 'bh006', name: 'OBJECT HOOD', variant: 'BLACK', size: 'M', quantity: 1, price: 260 }] }
];

const seededContacts = [
    { id: 'contact-001', name: 'Elena Riva', email: 'elena@blackhope.example', subject: 'Order delivery', message: 'Could you confirm the delivery window for my order?', createdAt: '2026-08-29T08:20:00.000Z', status: 'NEW' },
    { id: 'contact-002', name: 'Davide Serra', email: 'davide@blackhope.example', subject: 'Sizing information', message: 'I need help choosing the correct size for the Structure Coat.', createdAt: '2026-08-28T13:05:00.000Z', status: 'IN PROGRESS' }
];

const seededReturns = [
    { id: 'RET-260828-004', orderId: 'BH-260827-016', customer: 'Marco Villa', reason: 'Size exchange', status: 'REQUESTED', total: 820, createdAt: '2026-08-28T17:24:00.000Z' }
];

const seededNewsletter = [
    { id: 'nl-001', email: 'client@blackhope.com', subscribedAt: '2026-08-21T10:00:00.000Z', status: 'SUBSCRIBED', interests: ['MEN', 'EDITORIAL'] },
    { id: 'nl-002', email: 'sofia@blackhope.example', subscribedAt: '2026-08-25T12:10:00.000Z', status: 'SUBSCRIBED', interests: ['WOMEN'] }
];

const seededRoles = [
    { id: 'role-super', name: 'SUPER ADMIN', description: 'Full access', permissions: ['commerce', 'catalog', 'customers', 'content', 'support', 'analytics', 'system'] },
    { id: 'role-admin', name: 'ADMIN', description: 'General store management', permissions: ['commerce', 'catalog', 'customers', 'content', 'support', 'analytics'] },
    { id: 'role-orders', name: 'ORDERS', description: 'Orders and customers', permissions: ['commerce', 'customers', 'support'] },
    { id: 'role-inventory', name: 'INVENTORY', description: 'Products and inventory', permissions: ['catalog'] },
    { id: 'role-content', name: 'CONTENT', description: 'Website, media and newsletter', permissions: ['content'] }
];

const defaultState = {
    productOverrides: {},
    createdProducts: [],
    orders: seededOrders,
    contacts: seededContacts,
    returns: seededReturns,
    newsletter: seededNewsletter,
    customerAdmin: {},
    taxonomy: [
        { name: 'Clothing', subcategories: ['Shirts', 'Hoodies', 'Knitwear', 'Trousers', 'Blazers', 'Jackets', 'Coats', 'Dresses', 'Skirts'], visible: true },
        { name: 'Footwear', subcategories: ['Sneakers', 'Boots', 'Loafers', 'Pumps', 'Mules'], visible: true },
        { name: 'Accessories', subcategories: ['Bags'], visible: true }
    ],
    categoryVisibility: {},
    collectionVisibility: {},
    createdCollections: [],
    collectionOverrides: {},
    deletedCollections: [],
    settings: {
        storeName: 'BLACKHOPE', email: 'clientservices@blackhope.example', currency: 'EUR', country: 'Italy',
        shippingOrigin: 'Italy', lowStockThreshold: 3, taxMode: 'INCLUDED', newsletterProvider: 'NOT CONNECTED'
    },
    roles: seededRoles
};

const clone = (value) => JSON.parse(JSON.stringify(value));

export class LocalAdminService {
    getState() {
        const stored = safeParse(localStorage.getItem(STATE_KEY), null);
        return stored ? { ...clone(defaultState), ...stored } : clone(defaultState);
    }
    saveState(state) { localStorage.setItem(STATE_KEY, JSON.stringify(state)); return state; }

    getAdminSession() { return safeParse(localStorage.getItem(SESSION_KEY), null); }
    signIn(email, password) {
        if (String(email).trim().toLowerCase() !== ADMIN_ACCOUNT.email || password !== ADMIN_ACCOUNT.password) throw new Error('INVALID_ADMIN_CREDENTIALS');
        const session = { id: ADMIN_ACCOUNT.id, email: ADMIN_ACCOUNT.email, name: ADMIN_ACCOUNT.name, role: ADMIN_ACCOUNT.role, signedInAt: now(), localPreview: true };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
    }
    signOut() { localStorage.removeItem(SESSION_KEY); }
    getPreviewCredentials() { return { email: ADMIN_ACCOUNT.email, password: ADMIN_ACCOUNT.password }; }

    getProductRecords() {
        const state = this.getState();
        const base = [...products, ...state.createdProducts];
        return base.map((product) => {
            const override = state.productOverrides[product.id] || {};
            const fallbackStatus = override.statusSetting || (override.published === false ? 'HIDDEN' : 'ACTIVE');
            return {
                ...product,
                archived: false,
                ...override,
                statusSetting: fallbackStatus
            };
        });
    }

    seedStock(product, size, color, index) {
        const raw = `${product.id}-${size}-${color}`.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
        return (raw + index * 7) % 13;
    }

    buildInventoryRows(productRecords) {
        const state = this.getState();
        const overrides = safeParse(localStorage.getItem(INVENTORY_KEY), {});
        const rows = [];
        productRecords.filter((product) => !product.archived).forEach((product) => {
            const colors = product.colorOptions?.length
                ? product.colorOptions
                : [{ name: product.color || 'DEFAULT', availableSizes: product.availableSizes }];
            colors.forEach((color, colorIndex) => {
                const sizes = color.availableSizes?.length
                    ? color.availableSizes
                    : product.availableSizes?.length
                        ? product.availableSizes
                        : product.sizes?.length
                            ? product.sizes
                            : ['ONE SIZE'];
                sizes.forEach((size, sizeIndex) => {
                    const key = `${product.id}:${color.name}:${size}`;
                    const quantity = Number(overrides[key] ?? this.seedStock(product, size, color.name, colorIndex + sizeIndex));
                    const reserved = quantity > 2 && (sizeIndex + colorIndex) % 4 === 0 ? 1 : 0;
                    const available = Math.max(0, quantity - reserved);
                    const threshold = Number(state.settings.lowStockThreshold || 3);
                    rows.push({
                        key,
                        productId: product.id,
                        sku: product.sku,
                        product: product.name,
                        category: product.category,
                        collection: product.collection,
                        color: color.name,
                        size,
                        quantity,
                        reserved,
                        available,
                        status: available === 0 ? 'OUT OF STOCK' : available <= threshold ? 'LOW STOCK' : 'IN STOCK'
                    });
                });
            });
        });
        return rows;
    }

    getProducts() {
        const records = this.getProductRecords();
        const inventory = this.buildInventoryRows(records);
        const availabilityByProduct = inventory.reduce((map, row) => {
            map[row.productId] = (map[row.productId] || 0) + row.available;
            return map;
        }, {});
        return records.map((product) => {
            const statusSetting = product.statusSetting || 'ACTIVE';
            const autoSoldOut = statusSetting === 'ACTIVE' && Number(availabilityByProduct[product.id] || 0) === 0;
            const adminStatus = autoSoldOut ? 'SOLD_OUT' : statusSetting;
            return {
                ...product,
                statusSetting,
                adminStatus,
                autoSoldOut,
                published: adminStatus !== 'HIDDEN',
                availability: adminStatus === 'SOLD_OUT'
                    ? 'SOLD_OUT'
                    : adminStatus === 'COMING_SOON'
                        ? 'COMING_SOON'
                        : adminStatus === 'HIDDEN'
                            ? 'HIDDEN'
                            : 'IN_STOCK'
            };
        });
    }

    updateProduct(id, changes) {
        const state = this.getState();
        const normalized = { ...changes };
        if (normalized.statusSetting) {
            normalized.statusSetting = String(normalized.statusSetting).toUpperCase();
            normalized.published = normalized.statusSetting !== 'HIDDEN';
        }
        if (normalized.images) normalized.images = [...normalized.images].filter(Boolean);
        state.productOverrides[id] = { ...(state.productOverrides[id] || {}), ...normalized, updatedAt: now() };
        this.saveState(state);
        return this.getProducts().find((product) => product.id === id);
    }


    getProductVariantGroups(productId) {
        const product = this.getProductRecords().find((item) => item.id === productId);
        if (!product) return [];
        if (product.variantGroups?.length) return clone(product.variantGroups);
        const colors = product.colorOptions?.length
            ? product.colorOptions.map((option) => option.name)
            : [product.color || 'DEFAULT'];
        const sizes = product.sizes?.length
            ? product.sizes
            : product.availableSizes?.length
                ? product.availableSizes
                : ['ONE SIZE'];
        return [
            { id: 'size', name: 'Size', values: [...new Set(sizes)] },
            { id: 'color', name: 'Color', values: [...new Set(colors)] }
        ];
    }

    updateProductVariants(productId, groups) {
        const product = this.getProductRecords().find((item) => item.id === productId);
        if (!product) return null;
        const normalizedGroups = (groups || []).map((group, index) => ({
            id: group.id || `variant-${index}-${Date.now()}`,
            name: String(group.name || '').trim(),
            values: [...new Set((group.values || []).map((value) => String(value).trim()).filter(Boolean))]
        })).filter((group) => group.name && group.values.length);

        const sizeGroup = normalizedGroups.find((group) => ['size', 'sizes', 'taglia', 'taglie'].includes(group.name.toLowerCase()));
        const colorGroup = normalizedGroups.find((group) => ['color', 'colors', 'colour', 'colore', 'colori'].includes(group.name.toLowerCase()));
        const sizes = sizeGroup?.values?.length ? sizeGroup.values : ['ONE SIZE'];
        const colors = colorGroup?.values?.length ? colorGroup.values : [product.color || 'DEFAULT'];
        const oldColors = product.colorOptions?.length ? product.colorOptions.map((option) => option.name) : [product.color || 'DEFAULT'];
        const oldSizes = product.sizes?.length ? product.sizes : product.availableSizes?.length ? product.availableSizes : ['ONE SIZE'];
        const oldKeys = new Set(oldColors.flatMap((color) => oldSizes.map((size) => `${productId}:${color}:${size}`)));
        const existingByColor = new Map((product.colorOptions || []).map((option) => [option.name, option]));
        const colorOptions = colors.map((name) => {
            const existing = existingByColor.get(name);
            return {
                name,
                swatch: existing?.swatch,
                images: existing?.images?.length ? existing.images : product.images || [],
                availableSizes: sizes
            };
        });

        const inventoryOverrides = safeParse(localStorage.getItem(INVENTORY_KEY), {});
        const newKeys = new Set(colors.flatMap((color) => sizes.map((size) => `${productId}:${color}:${size}`)));
        Object.keys(inventoryOverrides).filter((key) => key.startsWith(`${productId}:`) && !newKeys.has(key)).forEach((key) => delete inventoryOverrides[key]);
        newKeys.forEach((key) => {
            if (!oldKeys.has(key) && inventoryOverrides[key] === undefined) inventoryOverrides[key] = 0;
        });
        localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventoryOverrides));

        return this.updateProduct(productId, {
            variantGroups: normalizedGroups,
            sizes,
            availableSizes: sizes,
            color: colors[0] || product.color || 'DEFAULT',
            colorOptions
        });
    }

    createProduct(input) {
        const state = this.getState();
        const id = uid('local-product');
        const normalizeList = (value, fallback = ['ONE SIZE']) => {
            if (Array.isArray(value)) return value.filter(Boolean);
            const list = String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
            return list.length ? list : fallback;
        };
        const sizes = normalizeList(input.sizes);
        const statusSetting = String(input.statusSetting || 'HIDDEN').toUpperCase();
        const product = {
            id,
            slug: String(input.slug || input.name || id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
            sku: input.sku || `BH-LOCAL-${String(Date.now()).slice(-6)}`,
            name: input.name || 'UNTITLED PRODUCT',
            gender: input.gender || 'UNISEX',
            category: input.category || 'Clothing',
            subcategory: input.subcategory || 'Other',
            collection: input.collection || 'COLLECTION 001',
            price: Number(input.price || 0),
            currency: 'EUR',
            color: input.color || 'BLACK',
            sizes,
            availableSizes: sizes,
            images: Array.isArray(input.images) ? input.images : [],
            description: input.description || '',
            details: [],
            composition: '',
            fit: '',
            featured: false,
            newArrival: true,
            availability: statusSetting === 'SOLD_OUT' ? 'SOLD_OUT' : 'IN_STOCK',
            releasedAt: new Date().toISOString().slice(0, 10),
            localOnly: true,
            statusSetting,
            published: statusSetting !== 'HIDDEN',
            archived: false
        };
        state.createdProducts.unshift(product);
        this.saveState(state);
        return product;
    }

    duplicateProduct(id) {
        const source = this.getProducts().find((product) => product.id === id);
        if (!source) return null;
        return this.createProduct({
            ...source,
            name: `${source.name} COPY`,
            sku: `${source.sku}-COPY`,
            slug: `${source.slug}-copy-${Date.now()}`,
            statusSetting: 'HIDDEN'
        });
    }

    getInventory() {
        return this.buildInventoryRows(this.getProductRecords());
    }

    getInventoryForProduct(productId) {
        return this.getInventory().filter((row) => row.productId === productId);
    }

    updateInventory(key, quantity) {
        const overrides = safeParse(localStorage.getItem(INVENTORY_KEY), {});
        overrides[key] = Math.max(0, Number(quantity || 0));
        localStorage.setItem(INVENTORY_KEY, JSON.stringify(overrides));
        return this.getInventory().find((row) => row.key === key);
    }

    getOrders() { return this.getState().orders; }
    updateOrder(id, changes) { const state = this.getState(); state.orders = state.orders.map((order) => order.id === id ? { ...order, ...changes, updatedAt: now() } : order); this.saveState(state); return state.orders.find((order) => order.id === id); }
    getReturns() { return this.getState().returns; }
    updateReturn(id, changes) { const state = this.getState(); state.returns = state.returns.map((item) => item.id === id ? { ...item, ...changes, updatedAt: now() } : item); this.saveState(state); return state.returns.find((item) => item.id === id); }

    getCustomers() {
        const state = this.getState();
        const accounts = authService.getAccounts().map(({ password, ...account }) => ({
            ...account,
            source: 'LOCAL ACCOUNT'
        }));
        const orderMap = this.getOrders().reduce((map, order) => {
            const key = order.email.toLowerCase();
            map[key] = map[key] || { count: 0, spent: 0, lastOrder: null };
            map[key].count += 1;
            map[key].spent += order.total;
            map[key].lastOrder = !map[key].lastOrder || order.date > map[key].lastOrder
                ? order.date
                : map[key].lastOrder;
            return map;
        }, {});

        return accounts.map((account) => {
            const summary = orderMap[account.email.toLowerCase()] || { count: 0, spent: 0, lastOrder: null };
            const admin = state.customerAdmin?.[account.id] || {};
            return {
                ...account,
                orders: summary.count,
                spent: summary.spent,
                averageOrder: summary.count ? summary.spent / summary.count : 0,
                lastOrder: summary.lastOrder,
                registeredAt: account.createdAt || null,
                lastAccess: account.lastLoginAt || null,
                status: admin.status || 'ACTIVE',
                notes: admin.notes || ''
            };
        });
    }

    getCustomerDetail(customerId) {
        const customer = this.getCustomers().find((item) => item.id === customerId);
        if (!customer) return null;

        const orders = this.getOrders()
            .filter((order) => order.email.toLowerCase() === customer.email.toLowerCase())
            .sort((a, b) => b.date.localeCompare(a.date));

        const newsletter = this.getNewsletter()
            .find((item) => item.email.toLowerCase() === customer.email.toLowerCase()) || null;

        const wishlistKey = `blackhope:wishlist:user:${customer.email.toLowerCase()}:v1`;
        const storedWishlist = safeParse(localStorage.getItem(wishlistKey), null);
        const wishlistIds = Array.isArray(storedWishlist)
            ? storedWishlist
            : customer.email.toLowerCase() === 'client@blackhope.com'
                ? ['bh001', 'bh005', 'bh019']
                : [];
        const productsList = this.getProducts();
        const wishlist = wishlistIds
            .map((id) => productsList.find((product) => product.id === id))
            .filter(Boolean);

        const address = customerService.getStore()?.[customer.id]?.defaultAddress || null;

        const activity = [
            customer.registeredAt && {
                id: `created-${customer.id}`,
                date: customer.registeredAt,
                label: 'ACCOUNT CREATO',
                detail: customer.email
            },
            customer.lastAccess && {
                id: `access-${customer.id}`,
                date: customer.lastAccess,
                label: 'ULTIMO ACCESSO ACCOUNT',
                detail: 'Accesso cliente effettuato'
            },
            newsletter?.subscribedAt && {
                id: `newsletter-${customer.id}`,
                date: newsletter.subscribedAt,
                label: newsletter.status === 'SUBSCRIBED' ? 'ISCRIZIONE NEWSLETTER' : 'NEWSLETTER AGGIORNATA',
                detail: newsletter.interests?.length ? newsletter.interests.join(' / ') : newsletter.status
            },
            ...orders.map((order) => ({
                id: `order-${order.id}`,
                date: order.date,
                label: 'ORDINE EFFETTUATO',
                detail: `${order.id} · ${{ PAID: 'PAGATO', PROCESSING: 'IN LAVORAZIONE', SHIPPED: 'SPEDITO', DELIVERED: 'CONSEGNATO', CANCELLED: 'ANNULLATO', REFUNDED: 'RIMBORSATO' }[order.status] || order.status}`
            }))
        ].filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));

        return {
            ...customer,
            ordersList: orders,
            newsletter,
            wishlist,
            address,
            activity
        };
    }

    updateCustomerProfile(customerId, changes = {}) {
        const accounts = authService.getAccounts();
        const index = accounts.findIndex((account) => account.id === customerId);
        if (index < 0) throw new Error('CUSTOMER_NOT_FOUND');

        const nextAccount = {
            ...accounts[index],
            firstName: String(changes.firstName ?? accounts[index].firstName ?? '').trim() || 'Client',
            lastName: String(changes.lastName ?? accounts[index].lastName ?? '').trim(),
            country: String(changes.country ?? accounts[index].country ?? 'Italy').trim() || 'Italy',
            phone: String(changes.phone ?? accounts[index].phone ?? '').trim()
        };

        const next = [...accounts];
        next[index] = nextAccount;
        authService.persistAccounts(next);
        return this.getCustomerDetail(customerId);
    }

    updateCustomerAddress(customerId, address = {}) {
        const customer = this.getCustomers().find((item) => item.id === customerId);
        if (!customer) throw new Error('CUSTOMER_NOT_FOUND');
        const store = customerService.getStore();
        store[customerId] = {
            ...(store[customerId] || {}),
            defaultAddress: {
                id: store[customerId]?.defaultAddress?.id || `address-${Date.now()}`,
                firstName: String(address.firstName || customer.firstName || '').trim(),
                lastName: String(address.lastName || customer.lastName || '').trim(),
                address1: String(address.address1 || '').trim(),
                address2: String(address.address2 || '').trim(),
                city: String(address.city || '').trim(),
                postalCode: String(address.postalCode || '').trim(),
                country: String(address.country || customer.country || 'Italy').trim(),
                phone: String(address.phone || customer.phone || '').trim()
            }
        };
        customerService.persist(store);
        return this.getCustomerDetail(customerId);
    }

    updateCustomerNotes(customerId, notes = '') {
        const state = this.getState();
        state.customerAdmin = state.customerAdmin || {};
        state.customerAdmin[customerId] = {
            ...(state.customerAdmin[customerId] || {}),
            notes: String(notes || ''),
            updatedAt: now()
        };
        this.saveState(state);
        return this.getCustomerDetail(customerId);
    }

    getContacts() { return this.getState().contacts; }
    addContactMessage(input) { const state = this.getState(); const item = { id: uid('contact'), ...input, createdAt: now(), status: 'NEW' }; state.contacts.unshift(item); this.saveState(state); return item; }
    updateContact(id, changes) { const state = this.getState(); state.contacts = state.contacts.map((item) => item.id === id ? { ...item, ...changes } : item); this.saveState(state); return state.contacts.find((item) => item.id === id); }

    getNewsletter() {
        const state = this.getState();
        const current = safeParse(localStorage.getItem('blackhope.newsletter'), null);
        const list = [...state.newsletter];
        if (current?.email && !list.some((item) => item.email.toLowerCase() === current.email.toLowerCase())) list.unshift({ id: uid('nl'), email: current.email, subscribedAt: current.updatedAt || now(), status: current.subscribed ? 'SUBSCRIBED' : 'UNSUBSCRIBED', interests: Object.entries(current.preferences || {}).filter(([, enabled]) => enabled).map(([key]) => key.toUpperCase()) });
        return list;
    }
    addNewsletterSubscriber(email, interests = []) { const state = this.getState(); const normalized = String(email).trim().toLowerCase(); const existing = state.newsletter.find((item) => item.email.toLowerCase() === normalized); if (existing) { existing.status = 'SUBSCRIBED'; existing.interests = interests; } else state.newsletter.unshift({ id: uid('nl'), email: normalized, subscribedAt: now(), status: 'SUBSCRIBED', interests }); this.saveState(state); return state.newsletter; }
    updateNewsletter(id, changes) { const state = this.getState(); state.newsletter = state.newsletter.map((item) => item.id === id ? { ...item, ...changes } : item); this.saveState(state); return state.newsletter.find((item) => item.id === id); }

    getCategories() {
        const state = this.getState();
        const taxonomy = clone(state.taxonomy || []);
        const productCounts = new Map();
        const subcategoryCounts = new Map();
        this.getProducts().forEach((product) => {
            productCounts.set(product.category, (productCounts.get(product.category) || 0) + 1);
            const subKey = `${product.category}::${product.subcategory}`;
            subcategoryCounts.set(subKey, (subcategoryCounts.get(subKey) || 0) + 1);
            if (!taxonomy.some((item) => item.name === product.category)) {
                taxonomy.push({ name: product.category, subcategories: [product.subcategory], visible: true });
            } else {
                const entry = taxonomy.find((item) => item.name === product.category);
                if (product.subcategory && !entry.subcategories.includes(product.subcategory)) entry.subcategories.push(product.subcategory);
            }
        });
        return taxonomy.map((entry) => ({
            name: entry.name,
            products: productCounts.get(entry.name) || 0,
            subcategories: [...new Set(entry.subcategories || [])].sort(),
            subcategoryCounts: Object.fromEntries((entry.subcategories || []).map((sub) => [sub, subcategoryCounts.get(`${entry.name}::${sub}`) || 0])),
            visible: entry.visible !== false && state.categoryVisibility[entry.name] !== false
        })).sort((a, b) => a.name.localeCompare(b.name));
    }

    createCategory(name, subcategories = []) {
        const state = this.getState();
        const normalized = String(name || '').trim();
        if (!normalized) throw new Error('CATEGORY_NAME_REQUIRED');
        if ((state.taxonomy || []).some((item) => item.name.toLowerCase() === normalized.toLowerCase())) throw new Error('CATEGORY_EXISTS');
        state.taxonomy = [...(state.taxonomy || []), { name: normalized, subcategories: [...new Set(subcategories.map((item) => String(item).trim()).filter(Boolean))], visible: true }];
        this.saveState(state);
        return this.getCategories().find((item) => item.name === normalized);
    }

    updateCategory(originalName, changes = {}) {
        const state = this.getState();
        const taxonomy = [...(state.taxonomy || [])];
        const index = taxonomy.findIndex((item) => item.name === originalName);
        if (index < 0) throw new Error('CATEGORY_NOT_FOUND');
        const nextName = String(changes.name || originalName).trim() || originalName;
        if (taxonomy.some((item, itemIndex) => itemIndex !== index && item.name.toLowerCase() === nextName.toLowerCase())) throw new Error('CATEGORY_EXISTS');
        const usedSubs = this.getProducts().filter((product) => product.category === originalName).map((product) => product.subcategory);
        const requestedSubs = Array.isArray(changes.subcategories) ? changes.subcategories : taxonomy[index].subcategories || [];
        const nextSubs = [...new Set([...requestedSubs, ...usedSubs].map((item) => String(item).trim()).filter(Boolean))];
        taxonomy[index] = { ...taxonomy[index], name: nextName, subcategories: nextSubs, visible: changes.visible ?? taxonomy[index].visible };
        state.taxonomy = taxonomy;
        if (nextName !== originalName) {
            this.getProductRecords().filter((product) => product.category === originalName).forEach((product) => {
                state.productOverrides[product.id] = { ...(state.productOverrides[product.id] || {}), category: nextName, updatedAt: now() };
            });
            if (state.categoryVisibility[originalName] !== undefined) {
                state.categoryVisibility[nextName] = state.categoryVisibility[originalName];
                delete state.categoryVisibility[originalName];
            }
        }
        this.saveState(state);
        return this.getCategories().find((item) => item.name === nextName);
    }

    deleteCategory(name) {
        const state = this.getState();
        if (this.getProducts().some((product) => product.category === name)) throw new Error('CATEGORY_IN_USE');
        state.taxonomy = (state.taxonomy || []).filter((item) => item.name !== name);
        delete state.categoryVisibility[name];
        this.saveState(state);
        return true;
    }

    setCategoryVisibility(name, visible) {
        const state = this.getState();
        state.categoryVisibility[name] = Boolean(visible);
        state.taxonomy = (state.taxonomy || []).map((item) => item.name === name ? { ...item, visible: Boolean(visible) } : item);
        this.saveState(state);
        return visible;
    }
    getCollections() {
        const state = this.getState();
        const deleted = new Set(state.deletedCollections || []);
        const base = [...collections, ...(state.createdCollections || [])]
            .filter((collection) => !deleted.has(collection.slug));
        const productsList = this.getProducts();

        return base.map((collection) => {
            const override = state.collectionOverrides?.[collection.slug] || {};
            const merged = { ...collection, ...override };
            const visible = override.visible !== undefined
                ? Boolean(override.visible)
                : state.collectionVisibility?.[collection.slug] !== false;
            return {
                ...merged,
                visible,
                products: productsList.filter((product) => product.collection === merged.title).length,
                localOnly: Boolean(collection.localOnly)
            };
        });
    }

    createCollection(input = {}) {
        const state = this.getState();
        const title = String(input.title || '').trim();
        if (!title) throw new Error('COLLECTION_TITLE_REQUIRED');

        const slugify = (value) => String(value || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `collection-${Date.now()}`;

        const used = new Set([
            ...collections.map((item) => item.slug),
            ...(state.createdCollections || []).map((item) => item.slug),
            ...(state.deletedCollections || [])
        ]);

        const baseSlug = slugify(title);
        let slug = baseSlug;
        let suffix = 2;
        while (used.has(slug)) {
            slug = `${baseSlug}-${suffix}`;
            suffix += 1;
        }

        const collection = {
            slug,
            title,
            subtitle: String(input.subtitle || '').trim(),
            image: String(input.image || '').trim(),
            description: String(input.description || '').trim(),
            visible: Boolean(input.visible),
            localOnly: true,
            createdAt: now()
        };

        state.createdCollections = [...(state.createdCollections || []), collection];
        state.collectionOverrides = {
            ...(state.collectionOverrides || {}),
            [slug]: { visible: Boolean(input.visible) }
        };
        this.saveState(state);
        return this.getCollections().find((item) => item.slug === slug);
    }

    updateCollection(slug, changes = {}) {
        const current = this.getCollections().find((item) => item.slug === slug);
        if (!current) throw new Error('COLLECTION_NOT_FOUND');

        const state = this.getState();
        const nextTitle = String(changes.title ?? current.title).trim();
        if (!nextTitle) throw new Error('COLLECTION_TITLE_REQUIRED');

        if (nextTitle !== current.title) {
            this.getProductRecords()
                .filter((product) => product.collection === current.title)
                .forEach((product) => {
                    state.productOverrides[product.id] = {
                        ...(state.productOverrides[product.id] || {}),
                        collection: nextTitle,
                        updatedAt: now()
                    };
                });
        }

        state.collectionOverrides = state.collectionOverrides || {};
        state.collectionOverrides[slug] = {
            ...(state.collectionOverrides[slug] || {}),
            title: nextTitle,
            subtitle: String(changes.subtitle ?? current.subtitle ?? '').trim(),
            image: String(changes.image ?? current.image ?? '').trim(),
            description: String(changes.description ?? current.description ?? '').trim(),
            visible: changes.visible !== undefined ? Boolean(changes.visible) : current.visible,
            updatedAt: now()
        };

        state.collectionVisibility = state.collectionVisibility || {};
        state.collectionVisibility[slug] = state.collectionOverrides[slug].visible;
        this.saveState(state);
        return this.getCollections().find((item) => item.slug === slug);
    }

    setCollectionVisibility(slug, visible) {
        return this.updateCollection(slug, { visible: Boolean(visible) });
    }

    deleteCollection(slug) {
        const current = this.getCollections().find((item) => item.slug === slug);
        if (!current) throw new Error('COLLECTION_NOT_FOUND');
        if (current.products > 0) throw new Error('COLLECTION_IN_USE');

        const state = this.getState();
        const isCreated = (state.createdCollections || []).some((item) => item.slug === slug);

        if (isCreated) {
            state.createdCollections = (state.createdCollections || []).filter((item) => item.slug !== slug);
        } else {
            state.deletedCollections = [...new Set([...(state.deletedCollections || []), slug])];
        }

        if (state.collectionOverrides) delete state.collectionOverrides[slug];
        if (state.collectionVisibility) delete state.collectionVisibility[slug];

        this.saveState(state);
        return true;
    }

    getMedia() {
        const items = [];
        const seen = new Set();
        const push = (src, usage) => { if (!src || seen.has(src)) return; seen.add(src); items.push({ id: `media-${items.length + 1}`, src, name: src.split('/').pop(), type: src.includes('/home/') ? 'HOMEPAGE' : src.includes('/collections/') ? 'COLLECTION' : src.includes('/editorial/') ? 'EDITORIAL' : 'PRODUCT', usage }); };
        this.getProducts().forEach((product) => { (product.images || []).forEach((src) => push(src, product.name)); (product.colorOptions || []).forEach((option) => (option.images || []).forEach((src) => push(src, product.name))); });
        this.getCollections().forEach((collection) => push(collection.image, collection.title));
        ['./images/home/hero.webp', './images/home/footwear.webp', './images/home/campaign.webp', './images/home/men.webp', './images/home/women.webp'].forEach((src) => push(src, 'Homepage'));
        return items;
    }

    getSiteContent() { return siteContentService.get(); }
    updateSiteContent(section, changes) { return siteContentService.updateSection(section, changes); }
    getSettings() { return this.getState().settings; }
    updateSettings(changes) { const state = this.getState(); state.settings = { ...state.settings, ...changes }; this.saveState(state); return state.settings; }
    getRoles() { return this.getState().roles; }
    updateRole(id, changes) { const state = this.getState(); state.roles = state.roles.map((role) => role.id === id ? { ...role, ...changes } : role); this.saveState(state); return state.roles.find((role) => role.id === id); }

    getDashboard() {
        const orders = this.getOrders(); const today = new Date().toISOString().slice(0, 10);
        const paidOrders = orders.filter((order) => ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status));
        const inventory = this.getInventory();
        const revenue = paidOrders.reduce((sum, order) => sum + order.total, 0);
        return {
            revenue, orders: orders.length, ordersToday: orders.filter((order) => order.date.startsWith(today)).length,
            processing: orders.filter((order) => order.status === 'PROCESSING').length,
            shipped: orders.filter((order) => order.status === 'SHIPPED').length,
            averageOrder: paidOrders.length ? revenue / paidOrders.length : 0,
            customers: this.getCustomers().length, lowStock: inventory.filter((row) => row.status === 'LOW STOCK').length,
            outOfStock: inventory.filter((row) => row.status === 'OUT OF STOCK').length,
            newsletter: this.getNewsletter().filter((item) => item.status === 'SUBSCRIBED').length
        };
    }

    getNotifications() {
        const inventory = this.getInventory();
        const notifications = [];
        const out = inventory.filter((row) => row.status === 'OUT OF STOCK').slice(0, 3); out.forEach((row) => notifications.push({ id: `stock-${row.key}`, type: 'INVENTORY', title: `${row.product} / ${row.size}`, body: 'Esaurito', to: '/admin/catalog/products' }));
        this.getReturns().filter((item) => item.status === 'REQUESTED').forEach((item) => notifications.push({ id: `return-${item.id}`, type: 'RETURN', title: item.id, body: item.customer, to: '/admin/commerce/returns' }));
        return notifications;
    }

    search(query) {
        const q = String(query || '').trim().toLowerCase(); if (!q) return [];
        const result = [];
        this.getProducts().forEach((product) => { if ([product.name, product.sku, product.category, product.subcategory, product.collection].some((value) => String(value || '').toLowerCase().includes(q))) result.push({ type: 'PRODUCT', title: product.name, meta: product.sku, to: '/admin/catalog/products' }); });
        this.getOrders().forEach((order) => { if ([order.id, order.customer, order.email].some((value) => value.toLowerCase().includes(q))) result.push({ type: 'ORDER', title: order.id, meta: order.customer, to: '/admin/commerce/orders' }); });
        this.getCustomers().forEach((customer) => { if ([customer.firstName, customer.lastName, customer.email].some((value) => String(value || '').toLowerCase().includes(q))) result.push({ type: 'CUSTOMER', title: `${customer.firstName} ${customer.lastName}`.trim(), meta: customer.email, to: '/admin/customers' }); });
        this.getCategories().forEach((category) => { if (category.name.toLowerCase().includes(q)) result.push({ type: 'CATEGORY', title: category.name, meta: `${category.products} prodotti`, to: '/admin/catalog/categories' }); });
        return result.slice(0, 12);
    }
}

export const adminService = new LocalAdminService();
