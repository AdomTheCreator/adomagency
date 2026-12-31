import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { formatPrice } from '../../utils/currency.js';
import { AdminPageHead, AdminSheet, AdminStatus, AdminTable, adminStatusLabel } from '../../components/admin/AdminUI.js';
export default function AdminReturns() {
    const [version, setVersion] = useState(0); const [selected, setSelected] = useState(null); const rows = adminService.getReturns();
    const save = (status) => { const next = adminService.updateReturn(selected.id, { status }); setSelected(next); setVersion((v) => v + 1); };
    return _jsxs('div', { key: version, children: [_jsx(AdminPageHead, { eyebrow: 'COMMERCIO', title: 'RESI', description: 'Richieste di reso e relativo flusso di approvazione.' }), _jsx(AdminTable, { rows, onRowClick: setSelected, columns: [{ key: 'id', label: 'RESO' }, { key: 'orderId', label: 'ORDINE' }, { key: 'customer', label: 'CLIENTE' }, { key: 'reason', label: 'MOTIVO' }, { key: 'total', label: 'VALORE', render: (row) => formatPrice(row.total) }, { key: 'status', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.status }) }] }), _jsx(AdminSheet, { open: Boolean(selected), onClose: () => setSelected(null), title: selected?.id || 'RESO', children: selected ? _jsxs('div', { className: 'admin-sheet-stack', children: [_jsx('p', { children: selected.reason }), _jsxs('div', { className: 'admin-action-grid', children: ['APPROVED','REJECTED','RECEIVED','REFUNDED'].map((status) => _jsx('button', { className: 'admin-button admin-button--ghost', onClick: () => save(status), children: adminStatusLabel(status) }, status)) })] }) : null })] });
}
