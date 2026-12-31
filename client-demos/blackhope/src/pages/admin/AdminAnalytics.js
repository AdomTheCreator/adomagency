import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminMetric, AdminPageHead, AdminStatus, AdminTable } from '../../components/admin/AdminUI.js';

const paidStatuses = new Set(['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED']);

const formatDate = (value) => value
    ? new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
    : '—';

const statusLabels = {
    PAID: 'PAGATO',
    PROCESSING: 'IN LAVORAZIONE',
    SHIPPED: 'SPEDITO',
    DELIVERED: 'CONSEGNATO',
    CANCELLED: 'ANNULLATO',
    REFUNDED: 'RIMBORSATO'
};

function AnalyticsNav({ mode }) {
    const items = [
        ['overview', 'PANORAMICA', '/admin/analytics/overview'],
        ['traffic', 'TRAFFICO', '/admin/analytics/traffic'],
        ['products', 'PRODOTTI', '/admin/analytics/products'],
        ['sales', 'VENDITE', '/admin/analytics/sales']
    ];

    return _jsx('nav', {
        className: 'admin-analytics-nav',
        'aria-label': 'Sezioni analisi',
        children: items.map(([key, label, to]) => _jsx(Link, {
            to,
            className: mode === key ? 'is-active' : '',
            children: label
        }, key))
    });
}

function BarList({ rows, valueLabel = (value) => String(value) }) {
    const max = Math.max(1, ...rows.map((row) => Number(row.value || 0)));
    return _jsx('div', { className: 'admin-analytics-bars', children: rows.length
        ? rows.map((row) => _jsxs('div', { className: 'admin-analytics-bar-row', children: [
            _jsxs('div', { className: 'admin-analytics-bar-row__head', children: [
                _jsx('span', { children: row.label }),
                _jsx('strong', { children: valueLabel(row.value) })
            ] }),
            _jsx('div', { className: 'admin-analytics-bar-track', children:
                _jsx('span', { style: { width: `${Math.max(2, (Number(row.value || 0) / max) * 100)}%` } })
            })
        ] }, row.key || row.label))
        : _jsx('div', { className: 'admin-analytics-panel-empty', children: 'NESSUN DATO DISPONIBILE' })
    });
}

export default function AdminAnalytics({ mode = 'overview' }) {
    const dashboard = adminService.getDashboard();
    const orders = adminService.getOrders();
    const products = adminService.getProducts();
    const inventory = adminService.getInventory();
    const customers = adminService.getCustomers();

    const paidOrders = orders.filter((order) => paidStatuses.has(order.status));
    const productMap = Object.fromEntries(products.map((product) => [product.id, product]));

    const salesByProduct = {};
    paidOrders.forEach((order) => {
        (order.items || []).forEach((item) => {
            const key = item.productId || item.name;
            const product = productMap[item.productId];
            if (!salesByProduct[key]) {
                salesByProduct[key] = {
                    id: key,
                    name: item.name,
                    category: product?.category || '—',
                    units: 0,
                    revenue: 0,
                    stock: product?.stock?.available ?? 0,
                    stockStatus: product?.stockStatus || 'IN STOCK'
                };
            }
            salesByProduct[key].units += Number(item.quantity || 0);
            salesByProduct[key].revenue += Number(item.price || 0) * Number(item.quantity || 0);
        });
    });

    const productPerformance = products.map((product) => {
        const sold = salesByProduct[product.id] || salesByProduct[product.name] || {};
        return {
            id: product.id,
            name: product.name,
            category: product.category,
            units: sold.units || 0,
            revenue: sold.revenue || 0,
            stock: product.stock?.available ?? 0,
            stockStatus: product.stockStatus || 'IN STOCK'
        };
    }).sort((a, b) => b.revenue - a.revenue || b.units - a.units);

    const dayMap = {};
    paidOrders.forEach((order) => {
        const day = String(order.date || '').slice(0, 10);
        dayMap[day] = (dayMap[day] || 0) + Number(order.total || 0);
    });
    const dailySales = Object.entries(dayMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, value]) => ({
            key: date,
            label: formatDate(date),
            value
        }));

    const orderStatusRows = ['PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED']
        .map((status) => ({
            key: status,
            label: statusLabels[status],
            value: orders.filter((order) => order.status === status).length
        }))
        .filter((row) => row.value > 0);

    const topProducts = productPerformance.filter((item) => item.units > 0).slice(0, 5);
    const catalogHealth = {
        total: products.length,
        low: products.filter((product) => product.stockStatus === 'LOW STOCK').length,
        out: products.filter((product) => product.stockStatus === 'OUT OF STOCK').length,
        available: products.filter((product) => product.stockStatus === 'IN STOCK').length
    };

    const analyticsHead = (title, description) => _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'ANALISI',
            title,
            description
        }),
        _jsx(AnalyticsNav, { mode })
    ] });

    if (mode === 'traffic') {
        return _jsxs('div', { children: [
            analyticsHead('TRAFFICO', 'Dati di acquisizione e comportamento del sito.'),
            _jsx('section', { className: 'admin-metrics-grid admin-analytics-metrics', children: [
                _jsx(AdminMetric, { label: 'VISITATORI', value: '—' }),
                _jsx(AdminMetric, { label: 'SESSIONI', value: '—' }),
                _jsx(AdminMetric, { label: 'VISUALIZZAZIONI', value: '—' }),
                _jsx(AdminMetric, { label: 'CONVERSIONE', value: '—' })
            ] }),
            _jsxs('section', { className: 'admin-analytics-unavailable', children: [
                _jsx('span', { children: 'SORGENTE ANALYTICS' }),
                _jsx('strong', { children: 'NON COLLEGATA' })
            ] })
        ] });
    }

    if (mode === 'products') {
        return _jsxs('div', { children: [
            analyticsHead('PRODOTTI', 'Performance commerciale e stato del catalogo.'),
            _jsx('section', { className: 'admin-metrics-grid admin-analytics-metrics', children: [
                _jsx(AdminMetric, { label: 'PRODOTTI', value: catalogHealth.total }),
                _jsx(AdminMetric, { label: 'DISPONIBILI', value: catalogHealth.available }),
                _jsx(AdminMetric, { label: 'SCORTE BASSE', value: catalogHealth.low }),
                _jsx(AdminMetric, { label: 'ESAURITI', value: catalogHealth.out })
            ] }),

            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'PERFORMANCE PRODOTTI' }),
                    _jsx('small', { children: `${productPerformance.length} PRODOTTI` })
                ] }),

                _jsx('div', { className: 'admin-analytics-products-table', children: _jsx(AdminTable, {
                    rows: productPerformance,
                    rowKey: 'id',
                    columns: [
                        { key: 'name', label: 'PRODOTTO' },
                        { key: 'category', label: 'CATEGORIA' },
                        { key: 'units', label: 'UNITÀ VENDUTE' },
                        { key: 'revenue', label: 'FATTURATO', render: (row) => formatPrice(row.revenue) },
                        { key: 'stock', label: 'SCORTE' },
                        { key: 'stockStatus', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.stockStatus }) }
                    ]
                }) }),

                _jsx('div', { className: 'admin-analytics-products-mobile', children:
                    productPerformance.map((row) => _jsxs('article', { className: 'admin-analytics-product-card', children: [
                        _jsxs('div', { className: 'admin-analytics-product-card__head', children: [
                            _jsx('strong', { children: row.name }),
                            _jsx(AdminStatus, { children: row.stockStatus })
                        ] }),
                        _jsxs('div', { className: 'admin-analytics-product-card__meta', children: [
                            _jsxs('span', { children: [_jsx('small', { children: 'VENDUTI' }), _jsx('strong', { children: row.units })] }),
                            _jsxs('span', { children: [_jsx('small', { children: 'FATTURATO' }), _jsx('strong', { children: formatPrice(row.revenue) })] }),
                            _jsxs('span', { children: [_jsx('small', { children: 'SCORTE' }), _jsx('strong', { children: row.stock })] })
                        ] })
                    ] }, row.id))
                })
            ] })
        ] });
    }

    if (mode === 'sales') {
        return _jsxs('div', { children: [
            analyticsHead('VENDITE', 'Andamento degli ordini e del fatturato.'),
            _jsx('section', { className: 'admin-metrics-grid admin-analytics-metrics', children: [
                _jsx(AdminMetric, { label: 'FATTURATO', value: formatPrice(dashboard.revenue) }),
                _jsx(AdminMetric, { label: 'ORDINI PAGATI', value: paidOrders.length }),
                _jsx(AdminMetric, { label: 'ORDINE MEDIO', value: formatPrice(dashboard.averageOrder) }),
                _jsx(AdminMetric, { label: 'CONSEGNATI', value: orders.filter((order) => order.status === 'DELIVERED').length })
            ] }),

            _jsxs('div', { className: 'admin-analytics-grid', children: [
                _jsxs('section', { className: 'admin-analytics-panel', children: [
                    _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                        _jsx('span', { children: 'FATTURATO PER GIORNO' }),
                        _jsx('small', { children: `${dailySales.length} GIORNI` })
                    ] }),
                    _jsx(BarList, { rows: dailySales, valueLabel: formatPrice })
                ] }),
                _jsxs('section', { className: 'admin-analytics-panel', children: [
                    _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                        _jsx('span', { children: 'STATO ORDINI' }),
                        _jsx('small', { children: `${orders.length} ORDINI` })
                    ] }),
                    _jsx(BarList, { rows: orderStatusRows })
                ] })
            ] }),

            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'ORDINI RECENTI' }),
                    _jsx('small', { children: `${orders.length} TOTALI` })
                ] }),

                _jsx('div', { className: 'admin-analytics-sales-table', children: _jsx(AdminTable, {
                    rows: [...orders].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 12),
                    columns: [
                        { key: 'id', label: 'ORDINE' },
                        { key: 'customer', label: 'CLIENTE' },
                        { key: 'date', label: 'DATA', render: (row) => formatDate(row.date) },
                        { key: 'total', label: 'TOTALE', render: (row) => formatPrice(row.total) },
                        { key: 'status', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.status }) }
                    ]
                }) }),

                _jsx('div', { className: 'admin-analytics-sales-mobile', children:
                    [...orders].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 12).map((order) =>
                        _jsxs('article', { className: 'admin-analytics-order-card', children: [
                            _jsxs('div', { className: 'admin-analytics-order-card__head', children: [
                                _jsx('strong', { children: order.id }),
                                _jsx(AdminStatus, { children: order.status })
                            ] }),
                            _jsx('span', { children: order.customer }),
                            _jsxs('div', { className: 'admin-analytics-order-card__foot', children: [
                                _jsx('small', { children: formatDate(order.date) }),
                                _jsx('strong', { children: formatPrice(order.total) })
                            ] })
                        ] }, order.id)
                    )
                })
            ] })
        ] });
    }

    return _jsxs('div', { children: [
        analyticsHead('PANORAMICA', 'Sintesi delle performance commerciali del negozio.'),

        _jsx('section', { className: 'admin-metrics-grid admin-analytics-metrics', children: [
            _jsx(AdminMetric, { label: 'FATTURATO', value: formatPrice(dashboard.revenue) }),
            _jsx(AdminMetric, { label: 'ORDINI', value: dashboard.orders }),
            _jsx(AdminMetric, { label: 'ORDINE MEDIO', value: formatPrice(dashboard.averageOrder) }),
            _jsx(AdminMetric, { label: 'CLIENTI', value: customers.length })
        ] }),

        _jsxs('div', { className: 'admin-analytics-grid', children: [
            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'ANDAMENTO VENDITE' }),
                    _jsx(Link, { to: '/admin/analytics/sales', children: 'VEDI VENDITE' })
                ] }),
                _jsx(BarList, { rows: dailySales, valueLabel: formatPrice })
            ] }),

            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'STATO ORDINI' }),
                    _jsx('small', { children: `${orders.length} ORDINI` })
                ] }),
                _jsx(BarList, { rows: orderStatusRows })
            ] })
        ] }),

        _jsxs('div', { className: 'admin-analytics-grid admin-analytics-grid--secondary', children: [
            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'PRODOTTI PRINCIPALI' }),
                    _jsx(Link, { to: '/admin/analytics/products', children: 'VEDI PRODOTTI' })
                ] }),
                _jsx('div', { className: 'admin-analytics-ranking', children: topProducts.length
                    ? topProducts.map((item, index) => _jsxs('div', { children: [
                        _jsx('span', { children: String(index + 1).padStart(2, '0') }),
                        _jsxs('div', { children: [
                            _jsx('strong', { children: item.name }),
                            _jsxs('small', { children: [item.units, ' UNITÀ'] })
                        ] }),
                        _jsx('strong', { children: formatPrice(item.revenue) })
                    ] }, item.id))
                    : _jsx('div', { className: 'admin-analytics-panel-empty', children: 'NESSUNA VENDITA PRODOTTO' })
                })
            ] }),

            _jsxs('section', { className: 'admin-analytics-panel', children: [
                _jsxs('header', { className: 'admin-analytics-panel__head', children: [
                    _jsx('span', { children: 'STATO CATALOGO' }),
                    _jsx(Link, { to: '/admin/catalog/products', children: 'APRI CATALOGO' })
                ] }),
                _jsx('div', { className: 'admin-analytics-catalog-health', children: [
                    _jsxs('div', { children: [_jsx('span', { children: 'DISPONIBILI' }), _jsx('strong', { children: catalogHealth.available })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'SCORTE BASSE' }), _jsx('strong', { children: catalogHealth.low })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'ESAURITI' }), _jsx('strong', { children: catalogHealth.out })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'NEWSLETTER' }), _jsx('strong', { children: dashboard.newsletter })] })
                ] })
            ] })
        ] })
    ] });
}
