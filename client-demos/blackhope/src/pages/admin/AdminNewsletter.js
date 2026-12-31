import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useMemo, useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { AdminMetric, AdminPageHead, AdminSheet, AdminStatus, AdminTable } from '../../components/admin/AdminUI.js';

const formatDate = (value) => value
    ? new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
    : '—';

const normalizeInterests = (value) => [...new Set(
    String(value || '')
        .split(',')
        .map((item) => item.trim().toUpperCase())
        .filter(Boolean)
)];

export default function AdminNewsletter() {
    const [version, setVersion] = useState(0);
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('ALL');
    const [interest, setInterest] = useState('ALL');
    const [sort, setSort] = useState('NEWEST');
    const [selectedId, setSelectedId] = useState(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [notice, setNotice] = useState('');

    const subscribers = useMemo(() => adminService.getNewsletter(), [version]);

    const interests = useMemo(() => [...new Set(
        subscribers.flatMap((item) => item.interests || []).filter(Boolean)
    )].sort(), [subscribers]);

    const metrics = useMemo(() => {
        const active = subscribers.filter((item) => item.status === 'SUBSCRIBED').length;
        const unsubscribed = subscribers.filter((item) => item.status === 'UNSUBSCRIBED').length;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recent = subscribers.filter((item) =>
            item.status === 'SUBSCRIBED' &&
            item.subscribedAt &&
            new Date(item.subscribedAt) >= thirtyDaysAgo
        ).length;
        return {
            total: subscribers.length,
            active,
            unsubscribed,
            recent
        };
    }, [subscribers]);

    const rows = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const filtered = subscribers.filter((item) =>
            (status === 'ALL' || item.status === status) &&
            (interest === 'ALL' || (item.interests || []).includes(interest)) &&
            (!normalizedQuery || [
                item.email,
                ...(item.interests || [])
            ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)))
        );

        return [...filtered].sort((a, b) => {
            if (sort === 'OLDEST') return String(a.subscribedAt || '').localeCompare(String(b.subscribedAt || ''));
            if (sort === 'EMAIL') return a.email.localeCompare(b.email);
            return String(b.subscribedAt || '').localeCompare(String(a.subscribedAt || ''));
        });
    }, [subscribers, status, interest, query, sort]);

    const selected = selectedId ? subscribers.find((item) => item.id === selectedId) || null : null;

    const refresh = () => setVersion((value) => value + 1);

    const openSubscriber = (row) => {
        setSelectedId(row.id);
        setNotice('');
    };

    const toggle = (row, event) => {
        event?.stopPropagation?.();
        adminService.updateNewsletter(row.id, {
            status: row.status === 'SUBSCRIBED' ? 'UNSUBSCRIBED' : 'SUBSCRIBED'
        });
        refresh();
        setNotice(row.status === 'SUBSCRIBED' ? 'ISCRITTO DISISCRITTO.' : 'ISCRIZIONE RIATTIVATA.');
    };

    const saveSubscriber = (event) => {
        event.preventDefault();
        if (!selected) return;
        const form = new FormData(event.currentTarget);
        adminService.updateNewsletter(selected.id, {
            status: form.get('status'),
            interests: normalizeInterests(form.get('interests'))
        });
        refresh();
        setNotice('ISCRITTO AGGIORNATO.');
    };

    const createSubscriber = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const email = String(form.get('email') || '').trim().toLowerCase();
        if (!email) {
            setNotice('INSERISCI UN INDIRIZZO EMAIL.');
            return;
        }
        adminService.addNewsletterSubscriber(email, normalizeInterests(form.get('interests')));
        setCreateOpen(false);
        refresh();
        setNotice('ISCRITTO AGGIUNTO.');
    };

    const exportCsv = () => {
        const csv = [
            'email,status,subscribed_at,interests',
            ...subscribers.map((item) =>
                `${item.email},${item.status},${item.subscribedAt},"${(item.interests || []).join('|')}"`
            )
        ].join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'blackhope-newsletter.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CONTENUTI',
            title: 'NEWSLETTER',
            description: `${rows.length} iscritt${rows.length === 1 ? 'o' : 'i'} nella vista corrente.`,
            action: _jsxs('div', { className: 'admin-newsletter-head-actions', children: [
                _jsx('button', {
                    className: 'admin-button admin-button--ghost',
                    onClick: exportCsv,
                    children: 'ESPORTA CSV'
                }),
                _jsx('button', {
                    className: 'admin-button admin-button--black',
                    onClick: () => {
                        setCreateOpen(true);
                        setNotice('');
                    },
                    children: 'AGGIUNGI ISCRITTO'
                })
            ] })
        }),

        _jsx('section', { className: 'admin-metrics-grid admin-newsletter-metrics', children: [
            _jsx(AdminMetric, { label: 'CONTATTI', value: metrics.total }),
            _jsx(AdminMetric, { label: 'ISCRITTI ATTIVI', value: metrics.active }),
            _jsx(AdminMetric, { label: 'DISISCRITTI', value: metrics.unsubscribed }),
            _jsx(AdminMetric, { label: 'NUOVI 30 GG', value: metrics.recent })
        ] }),

        notice && _jsx('p', { className: 'admin-page-notice', role: 'status', children: notice }),

        _jsxs('div', { className: 'admin-toolbar admin-newsletter-toolbar', children: [
            _jsx('input', {
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: 'CERCA EMAIL O INTERESSE…',
                'aria-label': 'Cerca iscritti newsletter'
            }),
            _jsx('select', {
                className: status !== 'ALL' ? 'is-active' : '',
                value: status,
                onChange: (event) => setStatus(event.target.value),
                'aria-label': 'Filtra per stato iscrizione',
                children: [
                    _jsx('option', { value: 'ALL', children: 'TUTTI GLI STATI' }),
                    _jsx('option', { value: 'SUBSCRIBED', children: 'ISCRITTI' }),
                    _jsx('option', { value: 'UNSUBSCRIBED', children: 'DISISCRITTI' })
                ]
            }),
            _jsx('select', {
                className: interest !== 'ALL' ? 'is-active' : '',
                value: interest,
                onChange: (event) => setInterest(event.target.value),
                'aria-label': 'Filtra per interesse',
                children: [
                    _jsx('option', { value: 'ALL', children: 'TUTTI GLI INTERESSI' }),
                    ...interests.map((item) => _jsx('option', { value: item, children: item }, item))
                ]
            }),
            _jsx('select', {
                className: sort !== 'NEWEST' ? 'is-active' : '',
                value: sort,
                onChange: (event) => setSort(event.target.value),
                'aria-label': 'Ordina iscritti',
                children: [
                    _jsx('option', { value: 'NEWEST', children: 'PIÙ RECENTI' }),
                    _jsx('option', { value: 'OLDEST', children: 'MENO RECENTI' }),
                    _jsx('option', { value: 'EMAIL', children: 'EMAIL A–Z' })
                ]
            })
        ] }),

        _jsx('div', { className: 'admin-newsletter-table-view', children: _jsx(AdminTable, {
            rows,
            rowKey: 'id',
            onRowClick: openSubscriber,
            emptyTitle: 'NESSUN ISCRITTO TROVATO',
            emptyBody: 'Modifica la ricerca o i filtri per visualizzare altri contatti.',
            columns: [
                {
                    key: 'email',
                    label: 'EMAIL',
                    render: (row) => _jsx('strong', { className: 'admin-newsletter-email', children: row.email })
                },
                {
                    key: 'subscribedAt',
                    label: 'DATA ISCRIZIONE',
                    render: (row) => formatDate(row.subscribedAt)
                },
                {
                    key: 'interests',
                    label: 'INTERESSI',
                    render: (row) => (row.interests || []).length
                        ? _jsx('div', { className: 'admin-newsletter-interests', children:
                            row.interests.map((item) => _jsx('span', { children: item }, item))
                        })
                        : '—'
                },
                {
                    key: 'status',
                    label: 'STATO',
                    render: (row) => _jsx(AdminStatus, { children: row.status })
                },
                {
                    key: 'action',
                    label: 'AZIONE',
                    render: (row) => _jsx('button', {
                        className: 'admin-text-link',
                        onClick: (event) => toggle(row, event),
                        children: row.status === 'SUBSCRIBED' ? 'DISISCRIVI' : 'REISCRIVI'
                    })
                }
            ]
        }) }),

        _jsx('div', { className: 'admin-newsletter-mobile-list', children: rows.length ? rows.map((row) => _jsxs('button', {
            type: 'button',
            className: 'admin-newsletter-mobile-card',
            onClick: () => openSubscriber(row),
            children: [
                _jsxs('div', { className: 'admin-newsletter-mobile-card__head', children: [
                    _jsx('strong', { children: row.email }),
                    _jsx(AdminStatus, { children: row.status })
                ] }),
                _jsxs('div', { className: 'admin-newsletter-mobile-card__foot', children: [
                    _jsx('small', { children: formatDate(row.subscribedAt) }),
                    _jsx('span', {
                        children: (row.interests || []).length
                            ? row.interests.slice(0, 2).join(' · ')
                            : 'NESSUN INTERESSE'
                    })
                ] })
            ]
        }, row.id)) : _jsxs('div', { className: 'admin-newsletter-mobile-empty', children: [
            _jsx('strong', { children: 'NESSUN ISCRITTO TROVATO' }),
            _jsx('p', { children: 'Modifica la ricerca o i filtri per visualizzare altri contatti.' })
        ] }) }),

        _jsx(AdminSheet, {
            open: Boolean(selected),
            onClose: () => setSelectedId(null),
            title: 'DETTAGLIO ISCRITTO',
            children: selected ? _jsxs('form', {
                className: 'admin-form admin-newsletter-editor',
                onSubmit: saveSubscriber,
                children: [
                    _jsxs('div', { className: 'admin-newsletter-subscriber-head', children: [
                        _jsxs('div', { children: [
                            _jsx('span', { children: 'EMAIL' }),
                            _jsx('strong', { children: selected.email }),
                            _jsx('small', { children: `ISCRITTO DAL ${formatDate(selected.subscribedAt).toUpperCase()}` })
                        ] }),
                        _jsx(AdminStatus, { children: selected.status })
                    ] }),

                    _jsxs('label', { children: [
                        'STATO',
                        _jsx('select', {
                            name: 'status',
                            defaultValue: selected.status,
                            children: [
                                _jsx('option', { value: 'SUBSCRIBED', children: 'ISCRITTO' }),
                                _jsx('option', { value: 'UNSUBSCRIBED', children: 'DISISCRITTO' })
                            ]
                        })
                    ] }),

                    _jsxs('label', { children: [
                        'INTERESSI',
                        _jsx('input', {
                            name: 'interests',
                            defaultValue: (selected.interests || []).join(', '),
                            placeholder: 'MEN, WOMEN, EDITORIAL'
                        }),
                        _jsx('small', {
                            className: 'admin-newsletter-help',
                            children: 'Separa gli interessi con una virgola.'
                        })
                    ] }),

                    _jsxs('div', { className: 'admin-form__actions', children: [
                        _jsx('button', {
                            className: 'admin-button admin-button--black',
                            children: 'SALVA ISCRITTO'
                        }),
                        _jsx('button', {
                            type: 'button',
                            className: 'admin-button admin-button--ghost',
                            onClick: () => toggle(selected),
                            children: selected.status === 'SUBSCRIBED' ? 'DISISCRIVI' : 'REISCRIVI'
                        })
                    ] })
                ]
            }) : null
        }),

        _jsx(AdminSheet, {
            open: createOpen,
            onClose: () => setCreateOpen(false),
            title: 'AGGIUNGI ISCRITTO',
            children: _jsxs('form', {
                className: 'admin-form admin-newsletter-editor',
                onSubmit: createSubscriber,
                children: [
                    _jsxs('label', { children: [
                        'EMAIL',
                        _jsx('input', {
                            name: 'email',
                            type: 'email',
                            required: true,
                            placeholder: 'cliente@example.com'
                        })
                    ] }),
                    _jsxs('label', { children: [
                        'INTERESSI',
                        _jsx('input', {
                            name: 'interests',
                            placeholder: 'MEN, WOMEN, EDITORIAL'
                        }),
                        _jsx('small', {
                            className: 'admin-newsletter-help',
                            children: 'Opzionale. Separa gli interessi con una virgola.'
                        })
                    ] }),
                    _jsx('button', {
                        className: 'admin-button admin-button--black',
                        children: 'AGGIUNGI ISCRITTO'
                    })
                ]
            })
        })
    ] });
}
