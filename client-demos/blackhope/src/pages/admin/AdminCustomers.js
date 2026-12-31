import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from 'react/jsx-runtime';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminMetric, AdminPageHead, AdminSheet, AdminStatus, AdminTable, adminStatusLabel } from '../../components/admin/AdminUI.js';

const formatDate = (value) => value
    ? new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
    : '—';

const formatDateTime = (value) => value
    ? new Intl.DateTimeFormat('it-IT', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(new Date(value))
    : 'NON DISPONIBILE';

export default function AdminCustomers() {
    const [version, setVersion] = useState(0);
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('ALL');
    const [country, setCountry] = useState('ALL');
    const [sort, setSort] = useState('RECENT');
    const [selectedId, setSelectedId] = useState(null);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [notice, setNotice] = useState('');

    const customers = useMemo(() => adminService.getCustomers(), [version]);
    const countries = [...new Set(customers.map((item) => item.country).filter(Boolean))].sort();
    const customerMetrics = useMemo(() => {
        const buyers = customers.filter((item) => item.orders > 0);
        const totalSpent = customers.reduce((sum, item) => sum + Number(item.spent || 0), 0);
        return {
            total: customers.length,
            buyers: buyers.length,
            totalSpent,
            averageValue: customers.length ? totalSpent / customers.length : 0
        };
    }, [customers]);

    const rows = useMemo(() => {
        const filtered = customers.filter((row) =>
            (status === 'ALL' || row.status === status) &&
            (country === 'ALL' || row.country === country) &&
            (!query || [row.firstName, row.lastName, row.email, row.country]
                .some((value) => String(value || '').toLowerCase().includes(query.toLowerCase())))
        );

        return [...filtered].sort((a, b) => {
            if (sort === 'SPENT') return b.spent - a.spent;
            if (sort === 'ORDERS') return b.orders - a.orders;
            if (sort === 'LAST_ORDER') return String(b.lastOrder || '').localeCompare(String(a.lastOrder || ''));
            return String(b.registeredAt || '').localeCompare(String(a.registeredAt || ''));
        });
    }, [customers, status, country, query, sort]);

    const selected = selectedId ? adminService.getCustomerDetail(selectedId) : null;
    const selectedOrder = selected?.ordersList.find((order) => order.id === selectedOrderId) || null;

    const openCustomer = (row) => {
        setSelectedId(row.id);
        setSelectedOrderId(null);
        setNotice('');
    };

    const refresh = () => setVersion((value) => value + 1);

    const saveProfile = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        adminService.updateCustomerProfile(selected.id, {
            firstName: form.get('firstName'),
            lastName: form.get('lastName'),
            country: form.get('country'),
            phone: form.get('phone')
        });
        refresh();
        setNotice('PROFILO CLIENTE AGGIORNATO.');
    };

    const saveAddress = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        adminService.updateCustomerAddress(selected.id, {
            firstName: form.get('firstName'),
            lastName: form.get('lastName'),
            address1: form.get('address1'),
            address2: form.get('address2'),
            city: form.get('city'),
            postalCode: form.get('postalCode'),
            country: form.get('country'),
            phone: form.get('phone')
        });
        refresh();
        setNotice('INDIRIZZO CLIENTE AGGIORNATO.');
    };

    const saveNotes = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        adminService.updateCustomerNotes(selected.id, form.get('notes'));
        refresh();
        setNotice('NOTE INTERNE SALVATE.');
    };

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CLIENTI',
            title: 'CLIENTI',
            description: `${rows.length} client${rows.length === 1 ? 'e' : 'i'} nella vista corrente.`
        }),

        _jsx('section', { className: 'admin-metrics-grid admin-customers-metrics', children: [
            _jsx(AdminMetric, { label: 'CLIENTI', value: customerMetrics.total }),
            _jsx(AdminMetric, { label: 'HANNO ACQUISTATO', value: customerMetrics.buyers }),
            _jsx(AdminMetric, { label: 'SPESA TOTALE', value: formatPrice(customerMetrics.totalSpent) }),
            _jsx(AdminMetric, { label: 'VALORE MEDIO CLIENTE', value: formatPrice(customerMetrics.averageValue) })
        ] }),

        _jsxs('div', { className: 'admin-toolbar admin-customers-toolbar', children: [
            _jsx('input', {
                value: query,
                onChange: (event) => setQuery(event.target.value),
                type: 'search', placeholder: 'CERCA CLIENTE, EMAIL O PAESE…', 'aria-label': 'Cerca clienti'
            }),
            _jsx('select', {
                className: status !== 'ALL' ? 'is-active' : '',
                'aria-label': 'Filtra clienti per stato',
                value: status,
                onChange: (event) => setStatus(event.target.value),
                children: [
                    _jsx('option', { value: 'ALL', children: 'TUTTI GLI STATI' }),
                    _jsx('option', { value: 'ACTIVE', children: 'ATTIVO' }),
                    _jsx('option', { value: 'DISABLED', children: 'DISABILITATO' })
                ]
            }),
            _jsx('select', {
                className: country !== 'ALL' ? 'is-active' : '',
                'aria-label': 'Filtra clienti per paese',
                value: country,
                onChange: (event) => setCountry(event.target.value),
                children: [
                    _jsx('option', { value: 'ALL', children: 'TUTTI I PAESI' }),
                    ...countries.map((item) => _jsx('option', { value: item, children: item.toUpperCase() }, item))
                ]
            }),
            _jsx('select', {
                className: sort !== 'RECENT' ? 'is-active' : '',
                'aria-label': 'Ordina clienti',
                value: sort,
                onChange: (event) => setSort(event.target.value),
                children: [
                    _jsx('option', { value: 'RECENT', children: 'CLIENTI PIÙ RECENTI' }),
                    _jsx('option', { value: 'SPENT', children: 'SPESA PIÙ ALTA' }),
                    _jsx('option', { value: 'ORDERS', children: 'PIÙ ORDINI' }),
                    _jsx('option', { value: 'LAST_ORDER', children: 'ORDINE PIÙ RECENTE' })
                ]
            })
        ] }),

        _jsx('div', { className: 'admin-customers-table-view', children: _jsx(AdminTable, {
            rows,
            rowKey: 'id',
            onRowClick: openCustomer,
            columns: [
                {
                    key: 'firstName',
                    label: 'CLIENTE',
                    render: (row) => _jsxs('div', { className: 'admin-customer-name-cell', children: [
                        _jsx('strong', { children: `${row.firstName} ${row.lastName}`.trim() }),
                        _jsx('small', { children: row.email })
                    ] })
                },
                { key: 'country', label: 'PAESE' },
                { key: 'orders', label: 'ORDINI' },
                { key: 'spent', label: 'SPESA TOTALE', render: (row) => formatPrice(row.spent) },
                { key: 'averageOrder', label: 'ORDINE MEDIO', render: (row) => formatPrice(row.averageOrder) },
                { key: 'lastOrder', label: 'ULTIMO ORDINE', render: (row) => formatDate(row.lastOrder) },
                { key: 'status', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.status }) }
            ]
        }) }),

        _jsx('div', { className: 'admin-customers-mobile-list', children: rows.length ? rows.map((row) => _jsxs('button', {
            type: 'button',
            className: 'admin-customer-mobile-card',
            onClick: () => openCustomer(row),
            children: [
                _jsxs('div', { className: 'admin-customer-mobile-card__head', children: [
                    _jsxs('div', { className: 'admin-customer-mobile-card__identity', children: [
                        _jsx('strong', { children: `${row.firstName} ${row.lastName}`.trim() }),
                        _jsx('small', { children: row.email })
                    ] }),
                    _jsx(AdminStatus, { children: row.status })
                ] }),
                _jsxs('div', { className: 'admin-customer-mobile-card__meta', children: [
                    _jsxs('span', { children: [
                        _jsx('small', { children: 'ORDINI' }),
                        _jsx('strong', { children: row.orders })
                    ] }),
                    _jsxs('span', { children: [
                        _jsx('small', { children: 'SPESA TOTALE' }),
                        _jsx('strong', { children: formatPrice(row.spent) })
                    ] })
                ] })
            ]
        }, row.id)) : _jsxs('div', { className: 'admin-customer-mobile-empty', children: [
            _jsx('strong', { children: 'NESSUN CLIENTE TROVATO' }),
            _jsx('p', { children: 'Modifica la ricerca o i filtri per visualizzare altri clienti.' })
        ] }) }),

        _jsx(AdminSheet, {
            open: Boolean(selected),
            onClose: () => {
                setSelectedId(null);
                setSelectedOrderId(null);
            },
            title: selected ? `${selected.firstName} ${selected.lastName}` : 'CLIENTE',
            wide: true,
            children: selected ? _jsxs('div', { className: 'admin-customer-workspace', children: [
                _jsxs('header', { className: 'admin-customer-overview-head', children: [
                    _jsxs('div', { children: [
                        _jsx('span', { children: 'CLIENTE' }),
                        _jsx('h2', { children: `${selected.firstName} ${selected.lastName}`.trim() }),
                        _jsx('p', { children: selected.email })
                    ] }),
                    _jsx(AdminStatus, { children: selected.status })
                ] }),

                _jsxs('div', { className: 'admin-customer-metrics', children: [
                    _jsxs('div', { children: [_jsx('span', { children: 'ORDINI' }), _jsx('strong', { children: selected.orders })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'SPESA TOTALE' }), _jsx('strong', { children: formatPrice(selected.spent) })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'ORDINE MEDIO' }), _jsx('strong', { children: formatPrice(selected.averageOrder) })] }),
                    _jsxs('div', { children: [_jsx('span', { children: 'ULTIMO ORDINE' }), _jsx('strong', { children: formatDate(selected.lastOrder) })] })
                ] }),

                notice && _jsx('p', { className: 'admin-customer-notice', role: 'status', children: notice }),

                _jsxs('section', { className: 'admin-customer-section', children: [
                    _jsxs('div', { className: 'admin-customer-section__head', children: [
                        _jsx('span', { children: 'PROFILO' }),
                        _jsxs('small', { children: [
                            'REGISTRATO ', formatDate(selected.registeredAt),
                            ' · ULTIMO ACCESSO ', formatDateTime(selected.lastAccess)
                        ] })
                    ] }),
                    _jsxs('form', { className: 'admin-customer-form', onSubmit: saveProfile, children: [
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: ['NOME', _jsx('input', { name: 'firstName', defaultValue: selected.firstName, required: true })] }),
                            _jsxs('label', { children: ['COGNOME', _jsx('input', { name: 'lastName', defaultValue: selected.lastName })] })
                        ] }),
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: ['EMAIL', _jsx('input', { value: selected.email, disabled: true, readOnly: true })] }),
                            _jsxs('label', { children: ['TELEFONO', _jsx('input', { name: 'phone', defaultValue: selected.phone || '' })] })
                        ] }),
                        _jsxs('label', { children: ['PAESE', _jsx('input', { name: 'country', defaultValue: selected.country || 'Italy' })] }),
                        _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA PROFILO' })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-customer-section', children: [
                    _jsxs('div', { className: 'admin-customer-section__head', children: [
                        _jsx('span', { children: 'INDIRIZZO PREDEFINITO' }),
                        _jsx('small', { children: selected.address ? 'INDIRIZZO SALVATO' : 'NESSUN INDIRIZZO SALVATO' })
                    ] }),
                    _jsxs('form', { className: 'admin-customer-form', onSubmit: saveAddress, children: [
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: ['NOME', _jsx('input', { name: 'firstName', defaultValue: selected.address?.firstName || selected.firstName })] }),
                            _jsxs('label', { children: ['COGNOME', _jsx('input', { name: 'lastName', defaultValue: selected.address?.lastName || selected.lastName })] })
                        ] }),
                        _jsxs('label', { children: ['INDIRIZZO', _jsx('input', { name: 'address1', defaultValue: selected.address?.address1 || '' })] }),
                        _jsxs('label', { children: ['INDIRIZZO 2', _jsx('input', { name: 'address2', defaultValue: selected.address?.address2 || '' })] }),
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: ['CAP', _jsx('input', { name: 'postalCode', defaultValue: selected.address?.postalCode || '' })] }),
                            _jsxs('label', { children: ['CITTÀ', _jsx('input', { name: 'city', defaultValue: selected.address?.city || '' })] })
                        ] }),
                        _jsxs('div', { className: 'admin-form__split', children: [
                            _jsxs('label', { children: ['PAESE', _jsx('input', { name: 'country', defaultValue: selected.address?.country || selected.country || 'Italy' })] }),
                            _jsxs('label', { children: ['TELEFONO', _jsx('input', { name: 'phone', defaultValue: selected.address?.phone || selected.phone || '' })] })
                        ] }),
                        _jsx('button', { className: 'admin-button admin-button--ghost', children: selected.address ? 'SALVA INDIRIZZO' : 'AGGIUNGI INDIRIZZO' })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-customer-section', children: [
                    _jsxs('div', { className: 'admin-customer-section__head', children: [
                        _jsx('span', { children: 'STORICO ORDINI' }),
                        _jsxs('small', { children: [selected.ordersList.length, selected.ordersList.length === 1 ? ' ORDINE' : ' ORDINI'] })
                    ] }),

                    selected.ordersList.length
                        ? _jsx('div', { className: 'admin-customer-orders', children: selected.ordersList.map((order) => _jsxs('button', {
                            type: 'button',
                            className: selectedOrderId === order.id ? 'is-active' : '',
                            onClick: () => setSelectedOrderId(selectedOrderId === order.id ? null : order.id),
                            children: [
                                _jsx('strong', { children: order.id }),
                                _jsx('span', { children: formatDate(order.date) }),
                                _jsx(AdminStatus, { children: order.status }),
                                _jsx('span', { children: formatPrice(order.total) }),
                                _jsx('span', { className: 'admin-customer-order-arrow', children: selectedOrderId === order.id ? '−' : '+' })
                            ]
                        }, order.id)) })
                        : _jsx('div', { className: 'admin-customer-empty', children: 'NESSUN ORDINE PER QUESTO CLIENTE.' }),

                    selectedOrder && _jsxs('div', { className: 'admin-customer-order-detail', children: [
                        _jsxs('div', { className: 'admin-customer-order-detail__head', children: [
                            _jsxs('div', { children: [
                                _jsx('span', { children: 'DETTAGLIO ORDINE' }),
                                _jsx('strong', { children: selectedOrder.id })
                            ] }),
                            _jsx(Link, { to: '/admin/commerce/orders', className: 'admin-text-link', children: 'APRI ORDINI' })
                        ] }),
                        _jsx(AdminTable, {
                            rows: selectedOrder.items,
                            rowKey: 'productId',
                            columns: [
                                { key: 'name', label: 'ARTICOLO' },
                                { key: 'variant', label: 'COLORE' },
                                { key: 'size', label: 'TAGLIA' },
                                { key: 'quantity', label: 'Q.TÀ' },
                                { key: 'price', label: 'PREZZO', render: (row) => formatPrice(row.price) }
                            ]
                        }),
                        _jsxs('div', { className: 'admin-customer-order-meta', children: [
                            _jsxs('p', { children: [_jsx('span', { children: 'PAGAMENTO' }), adminStatusLabel(selectedOrder.paymentStatus)] }),
                            _jsxs('p', { children: [_jsx('span', { children: 'SPEDIZIONE' }), adminStatusLabel(selectedOrder.shippingStatus)] }),
                            _jsxs('p', { children: [_jsx('span', { children: 'CORRIERE' }), selectedOrder.carrier || '—'] }),
                            _jsxs('p', { children: [_jsx('span', { children: 'TRACKING' }), selectedOrder.tracking || '—'] })
                        ] })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-customer-section', children: [
                    _jsxs('div', { className: 'admin-customer-section__head', children: [
                        _jsx('span', { children: 'ARTICOLI SALVATI' }),
                        _jsxs('small', { children: [selected.wishlist.length, selected.wishlist.length === 1 ? ' ARTICOLO' : ' ARTICOLI'] })
                    ] }),
                    selected.wishlist.length
                        ? _jsx('div', { className: 'admin-customer-wishlist', children: selected.wishlist.map((product) => _jsxs(Link, {
                            to: `/product/${product.slug}`,
                            children: [
                                _jsx('div', { children: product.images?.[0]
                                    ? _jsx('img', { src: product.images[0], alt: product.name })
                                    : null
                                }),
                                _jsx('strong', { children: product.name }),
                                _jsx('small', { children: formatPrice(product.price) })
                            ]
                        }, product.id)) })
                        : _jsx('div', { className: 'admin-customer-empty', children: 'NESSUN ARTICOLO SALVATO.' })
                ] }),

                _jsxs('section', { className: 'admin-customer-section admin-customer-grid-section', children: [
                    _jsxs('div', { className: 'admin-customer-marketing', children: [
                        _jsx('span', { children: 'NEWSLETTER' }),
                        selected.newsletter
                            ? _jsxs(_Fragment, { children: [
                                _jsx(AdminStatus, { children: selected.newsletter.status }),
                                _jsxs('p', { children: [
                                    _jsx('small', { children: 'INTERESSI' }),
                                    selected.newsletter.interests?.length ? selected.newsletter.interests.join(' / ') : 'NESSUNA PREFERENZA'
                                ] }),
                                _jsxs('p', { children: [
                                    _jsx('small', { children: 'DATA ISCRIZIONE' }),
                                    formatDate(selected.newsletter.subscribedAt)
                                ] })
                            ] })
                            : _jsx('p', { children: 'NON ISCRITTO' })
                    ] }),

                    _jsxs('div', { className: 'admin-customer-activity', children: [
                        _jsx('span', { children: 'ATTIVITÀ' }),
                        selected.activity.length
                            ? _jsx('div', { children: selected.activity.slice(0, 8).map((item) => _jsxs('article', { children: [
                                _jsx('small', { children: formatDateTime(item.date) }),
                                _jsx('strong', { children: item.label }),
                                _jsx('p', { children: item.detail })
                            ] }, item.id)) })
                            : _jsx('p', { children: 'NESSUNA ATTIVITÀ LOCALE.' })
                    ] })
                ] }),

                _jsxs('section', { className: 'admin-customer-section', children: [
                    _jsxs('div', { className: 'admin-customer-section__head', children: [
                        _jsx('span', { children: 'NOTE INTERNE' }),
                        _jsx('small', { children: 'SOLO ADMIN' })
                    ] }),
                    _jsxs('form', { className: 'admin-customer-notes', onSubmit: saveNotes, children: [
                        _jsx('textarea', {
                            name: 'notes',
                            defaultValue: selected.notes || '',
                            rows: 5,
                            placeholder: 'Aggiungi note di assistenza visibili solo allo staff…'
                        }),
                        _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA NOTE' })
                    ] })
                ] })
            ] }) : null
        })
    ] });
}
