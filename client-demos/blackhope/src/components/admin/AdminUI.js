import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';

export function AdminPageHead({ eyebrow, title, description, action }) {
    return _jsxs('header', { className: 'admin-page-head', children: [
        _jsxs('div', { children: [
            eyebrow && _jsx('p', { className: 'admin-eyebrow', children: eyebrow }),
            _jsx('h1', { children: title }),
            description && _jsx('p', { className: 'admin-page-head__description', children: description })
        ] }),
        action && _jsx('div', { className: 'admin-page-head__action', children: action })
    ] });
}

export function AdminMetric({ label, value, meta }) {
    return _jsxs('div', { className: 'admin-metric', children: [
        _jsx('span', { children: label }),
        _jsx('strong', { children: value }),
        meta && _jsx('small', { children: meta })
    ] });
}

const STATUS_LABELS_IT = {
    UNKNOWN: 'SCONOSCIUTO',
    ACTIVE: 'ATTIVO',
    DISABLED: 'DISABILITATO',
    VISIBLE: 'VISIBILE',
    HIDDEN: 'NASCOSTO',
    PAID: 'PAGATO',
    PROCESSING: 'IN LAVORAZIONE',
    SHIPPED: 'SPEDITO',
    DELIVERED: 'CONSEGNATO',
    CANCELLED: 'ANNULLATO',
    REFUNDED: 'RIMBORSATO',
    PENDING: 'IN ATTESA',
    READY: 'PRONTO',
    'IN TRANSIT': 'IN TRANSITO',
    RETURNED: 'RESTITUITO',
    REQUESTED: 'RICHIESTO',
    APPROVED: 'APPROVATO',
    REJECTED: 'RIFIUTATO',
    RECEIVED: 'RICEVUTO',
    NEW: 'NUOVO',
    READ: 'LETTO',
    'IN PROGRESS': 'IN CORSO',
    RESOLVED: 'RISOLTO',
    ARCHIVED: 'ARCHIVIATO',
    SUBSCRIBED: 'ISCRITTO',
    UNSUBSCRIBED: 'DISISCRITTO',
    'IN STOCK': 'DISPONIBILE',
    'LOW STOCK': 'SCORTE BASSE',
    'OUT OF STOCK': 'ESAURITO',
    SOLD_OUT: 'ESAURITO',
    'SOLD OUT': 'ESAURITO',
    COMING_SOON: 'IN ARRIVO',
    'COMING SOON': 'IN ARRIVO'
};

export function adminStatusLabel(value) {
    const normalized = String(value || 'UNKNOWN').toUpperCase();
    return STATUS_LABELS_IT[normalized] || normalized.replaceAll('_', ' ');
}

export function AdminStatus({ children }) {
    const value = String(children || 'UNKNOWN').toUpperCase();
    const tone = value.includes('OUT') || value.includes('CANCEL') || value.includes('REJECT') ? 'danger' : value.includes('LOW') || value.includes('PENDING') || value.includes('REQUEST') || value.includes('PROGRESS') ? 'warning' : value.includes('DELIVERED') || value.includes('PAID') || value.includes('ACTIVE') || value.includes('SUBSCRIBED') || value.includes('STOCK') ? 'ok' : 'neutral';
    return _jsx('span', { className: `admin-status admin-status--${tone}`, children: adminStatusLabel(value) });
}

export function AdminEmpty({ title, body, action }) {
    return _jsxs('div', { className: 'admin-empty', children: [
        _jsx('strong', { children: title }),
        body && _jsx('p', { children: body }),
        action && _jsx('div', { className: 'admin-empty__action', children: action })
    ] });
}


const adminColumnClass = (key) => `admin-table__cell--${String(key || 'value').replace(/[^a-z0-9]/gi, '').toLowerCase()}`;

export function AdminTable({
    columns,
    rows = [],
    rowKey = 'id',
    onRowClick,
    emptyTitle = 'NESSUN DATO DISPONIBILE',
    emptyBody = 'Non ci sono elementi da mostrare con i filtri attuali.',
    className = ''
}) {
    const columnCountClass = `admin-table--cols-${Math.min(columns.length, 8)}`;
    const tableWrapClass = `admin-table-wrap${className ? ` ${className}` : ''}`;
    return _jsx('div', { className: tableWrapClass, children: _jsxs('table', {
        className: `admin-table ${columnCountClass}`,
        children: [
            _jsx('thead', { children: _jsx('tr', { children: columns.map((column) => _jsx('th', {
                className: adminColumnClass(column.key),
                scope: 'col',
                children: column.label
            }, column.key)) }) }),
            _jsx('tbody', { children: rows.length ? rows.map((row) => _jsx('tr', {
                className: onRowClick ? 'is-clickable' : '',
                tabIndex: onRowClick ? 0 : undefined,
                onClick: onRowClick ? () => onRowClick(row) : undefined,
                onKeyDown: onRowClick ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onRowClick(row);
                    }
                } : undefined,
                children: columns.map((column) => {
                    const value = column.render ? column.render(row) : row[column.key];
                    const rawValue = row[column.key];
                    return _jsx('td', {
                        className: adminColumnClass(column.key),
                        'data-label': column.mobileLabel || column.label,
                        title: !column.render && typeof rawValue === 'string' ? rawValue : undefined,
                        children: value ?? '—'
                    }, column.key);
                })
            }, row[rowKey] || JSON.stringify(row))) : _jsx('tr', {
                className: 'admin-table__empty-row',
                children: _jsx('td', {
                    colSpan: columns.length,
                    children: _jsxs('div', { className: 'admin-table__empty', children: [
                        _jsx('strong', { children: emptyTitle }),
                        _jsx('p', { children: emptyBody })
                    ] })
                })
            }) })
        ]
    }) });
}

export function AdminSheet({ open, onClose, title, children, wide = false }) {
    if (!open) return null;
    return _jsxs('div', { className: 'admin-sheet-layer', children: [
        _jsx('button', { className: 'admin-sheet-backdrop', 'aria-label': 'Chiudi finestra', onClick: onClose }),
        _jsxs('section', {
            className: `admin-sheet${wide ? ' admin-sheet--wide' : ''}`,
            role: 'dialog',
            'aria-modal': true,
            'aria-label': title,
            children: [
                _jsxs('header', { children: [
                    _jsx('span', { children: title }),
                    _jsx('button', {
                        className: 'admin-sheet__close',
                        type: 'button',
                        'aria-label': 'Chiudi',
                        title: 'Chiudi',
                        onClick: onClose,
                        children: '×'
                    })
                ] }),
                _jsx('div', { className: 'admin-sheet__body', children })
            ]
        })
    ] });
}

export function AdminConfirm({ open, title, body, confirmLabel = 'CONFERMA', onCancel, onConfirm }) {
    if (!open) return null;
    return _jsxs('div', { className: 'admin-confirm-layer', children: [
        _jsx('button', { className: 'admin-confirm-backdrop', 'aria-label': 'Annulla', onClick: onCancel }),
        _jsxs('div', { className: 'admin-confirm', role: 'dialog', 'aria-modal': true, children: [
            _jsx('button', {
                className: 'admin-confirm__close',
                type: 'button',
                'aria-label': 'Chiudi',
                title: 'Chiudi',
                onClick: onCancel,
                children: '×'
            }),
            _jsx('span', { children: 'CONFERMA AZIONE' }),
            _jsx('h2', { children: title }),
            _jsx('p', { children: body }),
            _jsxs('div', { children: [
                _jsx('button', { className: 'admin-button admin-button--ghost', onClick: onCancel, children: 'ANNULLA' }),
                _jsx('button', { className: 'admin-button admin-button--black', onClick: onConfirm, children: confirmLabel })
            ] })
        ] })
    ] });
}
