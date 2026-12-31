import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useMemo, useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminMetric, AdminPageHead, AdminSheet, AdminStatus, AdminTable, adminStatusLabel } from '../../components/admin/AdminUI.js';

const formatDate = (value) => value
    ? new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
    : '—';

const todayInputValue = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
};

export default function AdminOrders() {
    const [version, setVersion] = useState(0);
    const [selected, setSelected] = useState(null);
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('ALL');
    const [shipping, setShipping] = useState('ALL');
    const [sort, setSort] = useState('NEWEST');
    const [notice, setNotice] = useState('');

    const allOrders = useMemo(() => adminService.getOrders(), [version]);
    const products = useMemo(() => adminService.getProducts(), [version]);
    const productMap = useMemo(() => Object.fromEntries(products.map((product) => [product.id, product])), [products]);

    const rows = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const filtered = allOrders.filter((order) =>
            (status === 'ALL' || order.status === status) &&
            (shipping === 'ALL' || order.shippingStatus === shipping) &&
            (!normalizedQuery || [
                order.id,
                order.customer,
                order.email,
                order.tracking,
                order.carrier,
                ...(order.items || []).map((item) => item.name)
            ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)))
        );

        return [...filtered].sort((a, b) => {
            if (sort === 'OLDEST') return String(a.date).localeCompare(String(b.date));
            if (sort === 'TOTAL_HIGH') return Number(b.total || 0) - Number(a.total || 0);
            if (sort === 'TOTAL_LOW') return Number(a.total || 0) - Number(b.total || 0);
            return String(b.date).localeCompare(String(a.date));
        });
    }, [allOrders, status, shipping, query, sort]);

    const metrics = useMemo(() => ({
        total: allOrders.length,
        action: allOrders.filter((order) => ['PAID', 'PROCESSING'].includes(order.status)).length,
        transit: allOrders.filter((order) => order.shippingStatus === 'IN TRANSIT').length,
        delivered: allOrders.filter((order) => order.status === 'DELIVERED').length
    }), [allOrders]);

    const itemCount = (order) => (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    const openOrder = (order) => {
        setSelected(order);
        setNotice('');
    };

    const save = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const next = adminService.updateOrder(selected.id, {
            status: form.get('status'),
            shippingStatus: form.get('shippingStatus'),
            carrier: form.get('carrier'),
            tracking: form.get('tracking'),
            shippedAt: form.get('shippedAt'),
            estimatedDelivery: form.get('estimatedDelivery'),
            shippingNotes: form.get('shippingNotes')
        });
        setSelected(next);
        setVersion((value) => value + 1);
        setNotice('ORDINE AGGIORNATO.');
    };

    const copyTracking = async () => {
        if (!selected?.tracking) return;
        try {
            await navigator.clipboard.writeText(selected.tracking);
            setNotice('NUMERO TRACKING COPIATO.');
        } catch {
            setNotice('IMPOSSIBILE COPIARE IL TRACKING.');
        }
    };

    const markReady = () => {
        if (!selected) return;
        const next = adminService.updateOrder(selected.id, {
            status: selected.status === 'PAID' ? 'PROCESSING' : selected.status,
            shippingStatus: 'READY'
        });
        setSelected(next);
        setVersion((value) => value + 1);
        setNotice('ORDINE PRONTO PER LA SPEDIZIONE.');
    };

    const markShipped = () => {
        if (!selected) return;
        const next = adminService.updateOrder(selected.id, {
            status: 'SHIPPED',
            shippingStatus: 'IN TRANSIT',
            shippedAt: selected.shippedAt || todayInputValue()
        });
        setSelected(next);
        setVersion((value) => value + 1);
        setNotice('ORDINE SEGNATO COME SPEDITO.');
    };

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'COMMERCIO',
            title: 'ORDINI',
            description: 'Gestisci ordini, preparazione e spedizioni da un’unica area.'
        }),

        _jsx('section', { className: 'admin-metrics-grid admin-orders-metrics', children: [
            _jsx(AdminMetric, { label: 'ORDINI', value: metrics.total }),
            _jsx(AdminMetric, { label: 'DA GESTIRE', value: metrics.action }),
            _jsx(AdminMetric, { label: 'IN TRANSITO', value: metrics.transit }),
            _jsx(AdminMetric, { label: 'CONSEGNATI', value: metrics.delivered })
        ] }),

        _jsxs('div', { className: 'admin-toolbar admin-orders-toolbar', children: [
            _jsx('input', {
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: 'CERCA ORDINE, CLIENTE, TRACKING O PRODOTTO…',
                'aria-label': 'Cerca ordini'
            }),
            _jsx('select', {
                className: status !== 'ALL' ? 'is-active' : '',
                value: status,
                onChange: (event) => setStatus(event.target.value),
                'aria-label': 'Filtra per stato ordine',
                children: ['ALL','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'].map((item) =>
                    _jsx('option', { value: item, children: item === 'ALL' ? 'TUTTI GLI STATI' : adminStatusLabel(item) }, item)
                )
            }),
            _jsx('select', {
                className: shipping !== 'ALL' ? 'is-active' : '',
                value: shipping,
                onChange: (event) => setShipping(event.target.value),
                'aria-label': 'Filtra per stato spedizione',
                children: ['ALL','PENDING','READY','IN TRANSIT','DELIVERED','RETURNED'].map((item) =>
                    _jsx('option', { value: item, children: item === 'ALL' ? 'TUTTE LE SPEDIZIONI' : adminStatusLabel(item) }, item)
                )
            }),
            _jsx('select', {
                className: sort !== 'NEWEST' ? 'is-active' : '',
                value: sort,
                onChange: (event) => setSort(event.target.value),
                'aria-label': 'Ordina gli ordini',
                children: [
                    _jsx('option', { value: 'NEWEST', children: 'PIÙ RECENTI' }),
                    _jsx('option', { value: 'OLDEST', children: 'MENO RECENTI' }),
                    _jsx('option', { value: 'TOTAL_HIGH', children: 'TOTALE PIÙ ALTO' }),
                    _jsx('option', { value: 'TOTAL_LOW', children: 'TOTALE PIÙ BASSO' })
                ]
            })
        ] }),

        _jsx(AdminTable, {
            className: 'admin-orders-table',
            rows,
            onRowClick: openOrder,
            emptyTitle: 'NESSUN ORDINE TROVATO',
            emptyBody: 'Modifica la ricerca o i filtri per visualizzare altri ordini.',
            columns: [
                {
                    key: 'id',
                    label: 'ORDINE',
                    render: (row) => _jsxs('div', { className: 'admin-order-id-cell', children: [
                        _jsx('strong', { children: row.id }),
                        _jsxs('small', { children: [
                            itemCount(row),
                            itemCount(row) === 1 ? ' ARTICOLO' : ' ARTICOLI'
                        ] })
                    ] })
                },
                {
                    key: 'customer',
                    label: 'CLIENTE',
                    render: (row) => _jsxs('div', { className: 'admin-order-list-customer', children: [
                        _jsx('strong', { children: row.customer }),
                        _jsx('small', { children: row.email })
                    ] })
                },
                { key: 'date', label: 'DATA', render: (row) => formatDate(row.date) },
                { key: 'total', label: 'TOTALE', render: (row) => _jsx('strong', { className: 'admin-order-list-total', children: formatPrice(row.total) }) },
                { key: 'paymentStatus', label: 'PAGAMENTO', render: (row) => _jsx(AdminStatus, { children: row.paymentStatus }) },
                { key: 'status', label: 'ORDINE', render: (row) => _jsx(AdminStatus, { children: row.status }) },
                { key: 'shippingStatus', label: 'SPEDIZIONE', render: (row) => _jsx(AdminStatus, { children: row.shippingStatus }) }
            ]
        }),

        _jsx(AdminSheet, {
            open: Boolean(selected),
            onClose: () => setSelected(null),
            title: selected?.id || 'ORDINE',
            wide: true,
            children: selected ? _jsxs('div', { className: 'admin-order-detail', children: [
                _jsxs('section', { className: 'admin-order-hero', children: [
                    _jsxs('div', { className: 'admin-order-hero__customer', children: [
                        _jsx('span', { children: 'CLIENTE' }),
                        _jsx('strong', { children: selected.customer }),
                        _jsx('a', { href: `mailto:${selected.email}`, children: selected.email })
                    ] }),
                    _jsxs('div', { className: 'admin-order-hero__total', children: [
                        _jsx('span', { children: 'TOTALE ORDINE' }),
                        _jsx('strong', { children: formatPrice(selected.total) }),
                        _jsx('small', { children: formatDate(selected.date) })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-order-state-grid', children: [
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'STATO ORDINE' }),
                        _jsx(AdminStatus, { children: selected.status })
                    ] }),
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'PAGAMENTO' }),
                        _jsx(AdminStatus, { children: selected.paymentStatus })
                    ] }),
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'SPEDIZIONE' }),
                        _jsx(AdminStatus, { children: selected.shippingStatus })
                    ] }),
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'METODO' }),
                        _jsx('strong', {
                            children: (selected.shippingMethod || 'STANDARD DELIVERY') === 'STANDARD DELIVERY'
                                ? 'SPEDIZIONE STANDARD'
                                : selected.shippingMethod || '—'
                        })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-order-section', children: [
                    _jsxs('header', { className: 'admin-order-section__head', children: [
                        _jsx('span', { children: 'ARTICOLI' }),
                        _jsxs('small', { children: [
                            itemCount(selected),
                            itemCount(selected) === 1 ? ' ARTICOLO' : ' ARTICOLI'
                        ] })
                    ] }),
                    _jsx('div', { className: 'admin-order-items', children: selected.items.map((item, index) => {
                        const product = productMap[item.productId];
                        return _jsxs('article', { className: 'admin-order-item', children: [
                            _jsx('div', { className: 'admin-order-item__media', children:
                                product?.images?.[0]
                                    ? _jsx('img', { src: product.images[0], alt: item.name })
                                    : _jsx('span', { children: '—' })
                            }),
                            _jsxs('div', { className: 'admin-order-item__main', children: [
                                _jsx('strong', { children: item.name }),
                                _jsxs('small', { children: [
                                    item.variant || '—',
                                    ' · ',
                                    item.size || '—'
                                ] })
                            ] }),
                            _jsxs('div', { className: 'admin-order-item__qty', children: [
                                _jsx('span', { children: 'Q.TÀ' }),
                                _jsx('strong', { children: item.quantity })
                            ] }),
                            _jsxs('div', { className: 'admin-order-item__price', children: [
                                _jsx('span', { children: 'TOTALE' }),
                                _jsx('strong', { children: formatPrice(Number(item.price || 0) * Number(item.quantity || 0)) })
                            ] })
                        ] }, `${item.productId}-${item.size || ''}-${index}`);
                    }) })
                ] }),

                _jsxs('section', { className: 'admin-order-section', children: [
                    _jsxs('header', { className: 'admin-order-section__head', children: [
                        _jsx('span', { children: 'GESTIONE ORDINE' }),
                        _jsx('small', { children: 'Aggiorna stato e preparazione' })
                    ] }),

                    _jsxs('div', { className: 'admin-order-quick-actions', children: [
                        _jsx('button', {
                            type: 'button',
                            className: 'admin-button admin-button--ghost',
                            onClick: markReady,
                            disabled: ['DELIVERED','CANCELLED','REFUNDED'].includes(selected.status),
                            children: 'PRONTO PER SPEDIZIONE'
                        }),
                        _jsx('button', {
                            type: 'button',
                            className: 'admin-button admin-button--ghost',
                            onClick: markShipped,
                            disabled: ['DELIVERED','CANCELLED','REFUNDED'].includes(selected.status),
                            children: 'SEGNA COME SPEDITO'
                        })
                    ] }),

                    _jsxs('form', { className: 'admin-form admin-order-workflow', onSubmit: save, children: [
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: [
                                'STATO ORDINE',
                                _jsx('select', {
                                    name: 'status',
                                    value: selected.status,
                                    onChange: (event) => setSelected({ ...selected, status: event.target.value }),
                                    children: ['PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED'].map((item) =>
                                        _jsx('option', { value: item, children: adminStatusLabel(item) }, item)
                                    )
                                })
                            ] }),
                            _jsxs('label', { children: [
                                'STATO SPEDIZIONE',
                                _jsx('select', {
                                    name: 'shippingStatus',
                                    value: selected.shippingStatus,
                                    onChange: (event) => setSelected({ ...selected, shippingStatus: event.target.value }),
                                    children: ['PENDING','READY','IN TRANSIT','DELIVERED','RETURNED'].map((item) =>
                                        _jsx('option', { value: item, children: adminStatusLabel(item) }, item)
                                    )
                                })
                            ] })
                        ] }),

                        _jsx('div', { className: 'admin-order-subsection-title', children: 'SPEDIZIONE' }),

                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: [
                                'CORRIERE',
                                _jsx('input', {
                                    name: 'carrier',
                                    value: selected.carrier || '',
                                    onChange: (event) => setSelected({ ...selected, carrier: event.target.value }),
                                    placeholder: 'DHL, UPS, FEDEX…'
                                })
                            ] }),
                            _jsxs('label', { children: [
                                'NUMERO TRACKING',
                                _jsxs('div', { className: 'admin-order-tracking-field', children: [
                                    _jsx('input', {
                                        name: 'tracking',
                                        value: selected.tracking || '',
                                        onChange: (event) => setSelected({ ...selected, tracking: event.target.value }),
                                        placeholder: 'NUMERO TRACKING'
                                    }),
                                    selected.tracking && _jsx('button', {
                                        type: 'button',
                                        onClick: copyTracking,
                                        children: 'COPIA'
                                    })
                                ] })
                            ] })
                        ] }),

                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: [
                                'DATA SPEDIZIONE',
                                _jsx('input', {
                                    name: 'shippedAt',
                                    type: 'date',
                                    value: selected.shippedAt || '',
                                    onChange: (event) => setSelected({ ...selected, shippedAt: event.target.value })
                                })
                            ] }),
                            _jsxs('label', { children: [
                                'CONSEGNA PREVISTA',
                                _jsx('input', {
                                    name: 'estimatedDelivery',
                                    type: 'date',
                                    value: selected.estimatedDelivery || '',
                                    onChange: (event) => setSelected({ ...selected, estimatedDelivery: event.target.value })
                                })
                            ] })
                        ] }),

                        _jsxs('label', { children: [
                            'NOTE SPEDIZIONE',
                            _jsx('textarea', {
                                name: 'shippingNotes',
                                value: selected.shippingNotes || '',
                                onChange: (event) => setSelected({ ...selected, shippingNotes: event.target.value }),
                                rows: 4,
                                placeholder: 'Note interne sulla preparazione e spedizione…'
                            })
                        ] }),

                        notice && _jsx('p', { className: 'admin-order-notice', role: 'status', children: notice }),

                        _jsx('div', { className: 'admin-order-savebar', children:
                            _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA ORDINE' })
                        })
                    ] })
                ] })
            ] }) : null
        })
    ] });
}
