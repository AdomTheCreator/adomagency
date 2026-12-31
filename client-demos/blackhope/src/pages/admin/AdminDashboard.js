import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminMetric, AdminPageHead, AdminStatus, AdminTable } from '../../components/admin/AdminUI.js';

export default function AdminDashboard() {
    const metrics = adminService.getDashboard();
    const orders = adminService.getOrders().slice(0, 5);
    const lowStock = adminService.getInventory().filter((row) => row.status !== 'IN STOCK').slice(0, 6);

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CENTRO DI CONTROLLO',
            title: 'DASHBOARD',
            description: 'Stato del commercio, criticità delle scorte e attività operative che richiedono attenzione.'
        }),

        _jsx('section', { className: 'admin-metrics-grid', children: [
            _jsx(AdminMetric, { label: 'FATTURATO', value: formatPrice(metrics.revenue), meta: 'DATI ORDINI LOCALI' }),
            _jsx(AdminMetric, { label: 'ORDINI', value: metrics.orders, meta: `${metrics.ordersToday} OGGI` }),
            _jsx(AdminMetric, { label: 'ORDINE MEDIO', value: formatPrice(metrics.averageOrder) }),
            _jsx(AdminMetric, { label: 'CLIENTI', value: metrics.customers }),
            _jsx(AdminMetric, { label: 'SCORTE BASSE', value: metrics.lowStock }),
            _jsx(AdminMetric, { label: 'ESAURITO', value: metrics.outOfStock }),
            _jsx(AdminMetric, { label: 'NEWSLETTER', value: metrics.newsletter })
        ] }),

        _jsxs('div', { className: 'admin-dashboard-split', children: [
            _jsxs('section', { className: 'admin-panel admin-dashboard-panel', children: [
                _jsxs('header', { className: 'admin-panel__head', children: [
                    _jsx('span', { children: 'ORDINI RECENTI' }),
                    _jsx(Link, { to: '/admin/commerce/orders', children: 'VEDI TUTTI' })
                ] }),

                _jsx('div', { className: 'admin-dashboard-table-view', children:
                    _jsx(AdminTable, {
                        columns: [
                            { key: 'id', label: 'ORDINE' },
                            { key: 'customer', label: 'CLIENTE' },
                            { key: 'status', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.status }) },
                            { key: 'total', label: 'TOTALE', render: (row) => formatPrice(row.total) }
                        ],
                        rows: orders
                    })
                }),

                _jsx('div', { className: 'admin-dashboard-mobile-list', children:
                    orders.map((order) => _jsxs(Link, {
                        to: '/admin/commerce/orders',
                        className: 'admin-dashboard-mobile-row',
                        children: [
                            _jsxs('div', { className: 'admin-dashboard-mobile-row__head', children: [
                                _jsx('strong', { children: order.id }),
                                _jsx(AdminStatus, { children: order.status })
                            ] }),
                            _jsx('span', { className: 'admin-dashboard-mobile-row__primary', children: order.customer }),
                            _jsxs('div', { className: 'admin-dashboard-mobile-row__foot', children: [
                                _jsx('small', { children: new Date(order.date).toLocaleDateString('it-IT') }),
                                _jsx('strong', { children: formatPrice(order.total) })
                            ] })
                        ]
                    }, order.id))
                })
            ] }),

            _jsxs('section', { className: 'admin-panel admin-dashboard-panel', children: [
                _jsxs('header', { className: 'admin-panel__head', children: [
                    _jsx('span', { children: 'AVVISI SCORTE' }),
                    _jsx(Link, { to: '/admin/catalog/products', children: 'VEDI PRODOTTI' })
                ] }),

                _jsx('div', { className: 'admin-dashboard-table-view', children:
                    _jsx(AdminTable, {
                        columns: [
                            { key: 'product', label: 'PRODOTTO' },
                            { key: 'size', label: 'TAGLIA' },
                            { key: 'available', label: 'DISPONIBILE' },
                            { key: 'status', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.status }) }
                        ],
                        rows: lowStock
                    })
                }),

                _jsx('div', { className: 'admin-dashboard-mobile-list', children:
                    lowStock.map((row) => _jsxs(Link, {
                        to: '/admin/catalog/products',
                        className: 'admin-dashboard-mobile-row admin-dashboard-mobile-row--stock',
                        children: [
                            _jsxs('div', { className: 'admin-dashboard-mobile-row__head', children: [
                                _jsx('strong', { children: row.product }),
                                _jsx(AdminStatus, { children: row.status })
                            ] }),
                            _jsxs('div', { className: 'admin-dashboard-stock-meta', children: [
                                row.color && _jsxs('span', { children: [_jsx('small', { children: 'COLORE' }), row.color] }),
                                _jsxs('span', { children: [_jsx('small', { children: 'TAGLIA' }), row.size || '—'] }),
                                _jsxs('span', { children: [_jsx('small', { children: 'DISPONIBILE' }), row.available] })
                            ] })
                        ]
                    }, row.key))
                })
            ] })
        ] })
    ] });
}
