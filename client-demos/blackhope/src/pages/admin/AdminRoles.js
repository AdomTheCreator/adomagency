import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { AdminPageHead } from '../../components/admin/AdminUI.js';
const permissionList = ['commerce','catalog','customers','content','analytics','system'];
const permissionLabels = {
    commerce: 'COMMERCIO',
    catalog: 'CATALOGO',
    customers: 'CLIENTI',
    content: 'CONTENUTI',
    support: 'ASSISTENZA',
    analytics: 'ANALISI',
    system: 'SISTEMA'
};
const roleLabels = {
    'SUPER ADMIN': 'SUPER AMMINISTRATORE',
    ADMIN: 'AMMINISTRATORE',
    ORDERS: 'ORDINI',
    INVENTORY: 'CATALOGO',
    CONTENT: 'CONTENUTI'
};
const roleDescriptions = {
    'Full access': 'Accesso completo',
    'General store management': 'Gestione generale del negozio',
    'Orders and customers': 'Ordini e clienti',
    'Products and inventory': 'Prodotti e scorte',
    'Website, media and newsletter': 'Sito web, contenuti e newsletter'
};
export default function AdminRoles() {
    const [version, setVersion] = useState(0); const roles = adminService.getRoles();
    const toggle = (role, permission) => { const permissions = role.permissions.includes(permission) ? role.permissions.filter((item) => item !== permission) : [...role.permissions, permission]; adminService.updateRole(role.id, { permissions }); setVersion((v) => v + 1); };
    return _jsxs('div', { key: version, children: [_jsx(AdminPageHead, { eyebrow: 'SISTEMA', title: 'UTENTI E RUOLI', description: 'Modello dei permessi predisposto per la futura autorizzazione lato server.' }), _jsx('div', { className: 'admin-role-grid', children: roles.map((role) => _jsxs('article', { children: [_jsx('span', { children: roleLabels[role.name] || role.name }), _jsx('p', { children: roleDescriptions[role.description] || role.description }), _jsx('div', { children: permissionList.map((permission) => _jsxs('label', { children: [_jsx('input', { type: 'checkbox', checked: role.permissions.includes(permission), disabled: role.name === 'SUPER ADMIN', onChange: () => toggle(role, permission) }), permissionLabels[permission] || permission.toUpperCase()] }, permission)) })] }, role.id)) })] });
}
