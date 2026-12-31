import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from 'react/jsx-runtime';
import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { adminNavigation, adminRouteLabels } from '../../admin/config.js';
import { adminService } from '../../services/admin/AdminService.js';

function AdminLogin({ onSignedIn }) {
    const preview = adminService.getPreviewCredentials();
    const [error, setError] = useState('');
    const submit = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        try {
            const session = adminService.signIn(form.get('email'), form.get('password'));
            onSignedIn(session);
        } catch {
            setError('CONTROLLA LE CREDENZIALI ADMIN.');
        }
    };
    return _jsx('main', { className: 'admin-login', children: _jsxs('section', { children: [
        _jsx('div', { className: 'admin-login__brand', children: 'BLACKHOPE' }),
        _jsx('p', { className: 'admin-eyebrow', children: 'AMMINISTRAZIONE' }),
        _jsx('h1', { children: 'ACCESSO INTERNO' }),
        _jsxs('form', { onSubmit: submit, children: [
            _jsxs('label', { children: ['EMAIL', _jsx('input', { name: 'email', type: 'email', defaultValue: preview.email, required: true })] }),
            _jsxs('label', { children: ['PASSWORD', _jsx('input', { name: 'password', type: 'password', defaultValue: preview.password, required: true })] }),
            _jsx('button', { className: 'admin-button admin-button--black', children: 'ACCEDI' })
        ] }),
        error && _jsx('p', { className: 'admin-login__error', children: error }),
        _jsx('p', { className: 'admin-login__demo-note', children: 'DEMO · CREDENZIALI PREINSERITE' }),
        _jsx(Link, { to: '/', className: 'admin-text-link', children: 'TORNA AL NEGOZIO' })
    ] }) });
}

export default function AdminLayout() {
    const [session, setSession] = useState(() => adminService.getAdminSession());
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const location = useLocation();
    const navigate = useNavigate();
    const notifications = adminService.getNotifications();
    const searchResults = useMemo(() => adminService.search(query), [query]);
    const currentLabel = adminRouteLabels[location.pathname] || 'BLACKHOPE ADMIN';
    const dedicatedLogin = location.pathname === '/admin/login';
    const completeSignIn = (nextSession) => {
        setSession(nextSession);
        navigate('/admin/dashboard', { replace: true });
    };

    if (dedicatedLogin) return _jsx(AdminLogin, { onSignedIn: completeSignIn });
    if (!session) return _jsx(AdminLogin, { onSignedIn: completeSignIn });

    const signOut = () => { adminService.signOut(); setSession(null); };
    const goResult = (result) => { navigate(result.to); setQuery(''); };

    return _jsxs('div', { className: 'admin-shell', children: [
        _jsxs('aside', { className: `admin-sidebar${mobileOpen ? ' is-open' : ''}`, children: [
            _jsxs('div', { className: 'admin-sidebar__head', children: [
                _jsx(Link, { to: '/admin/dashboard', children: 'BLACKHOPE' }),
                _jsx('span', { children: 'ADMIN' })
            ] }),
            _jsx('nav', { className: 'admin-nav', children: adminNavigation.map((group) => _jsxs('section', { children: [
                _jsx('span', { children: group.label }),
                group.items.map((item) => _jsx(NavLink, {
                    to: item.to,
                    onClick: () => setMobileOpen(false),
                    className: ({ isActive }) => isActive ? 'active' : '',
                    children: item.label
                }, item.to))
            ] }, group.label)) }),
            _jsxs('div', { className: 'admin-sidebar__foot', children: [
                _jsx(Link, { to: '/', children: 'VEDI NEGOZIO ↗' }),
                _jsx('button', { onClick: signOut, children: 'ESCI' })
            ] })
        ] }),
        mobileOpen && _jsx('button', { className: 'admin-mobile-backdrop', 'aria-label': 'Chiudi navigazione', onClick: () => setMobileOpen(false) }),
        _jsxs('div', { className: 'admin-main', children: [
            _jsxs('header', { className: 'admin-topbar', children: [
                _jsxs('div', { className: 'admin-topbar__left', children: [
                    _jsx('button', { className: 'admin-menu-toggle', onClick: () => setMobileOpen(true), 'aria-label': 'Apri navigazione Admin', children: 'MENU' }),
                    _jsx('span', { children: currentLabel })
                ] }),
                _jsxs('div', { className: 'admin-search', children: [
                    _jsx('input', { type: 'search', value: query, onChange: (event) => setQuery(event.target.value), placeholder: 'CERCA PRODOTTI, SKU, ORDINI, CLIENTI…', 'aria-label': 'Ricerca globale Admin', autoComplete: 'off' }),
                    query && _jsx('div', { className: 'admin-search__results', children: searchResults.length ? searchResults.map((result, index) => _jsxs('button', { onClick: () => goResult(result), children: [
                        _jsx('span', { children: ({ PRODUCT: 'PRODOTTO', ORDER: 'ORDINE', CUSTOMER: 'CLIENTE', CATEGORY: 'CATEGORIA' }[result.type] || result.type) }),
                        _jsxs('div', { children: [_jsx('strong', { children: result.title }), _jsx('small', { children: result.meta })] })
                    ] }, `${result.type}-${index}`)) : _jsx('p', { children: 'NESSUN RISULTATO' }) })
                ] }),
                _jsxs('div', { className: 'admin-topbar__right', children: [
                    _jsx('span', { className: 'admin-data-chip', children: 'DEMO LOCALE' }),
                    _jsxs('button', { className: 'admin-notification-button', onClick: () => setNotificationsOpen(!notificationsOpen), children: ['NOTIFICHE', notifications.length ? ` (${notifications.length})` : ''] }),
                    _jsx('span', { children: session.role === 'SUPER ADMIN' ? 'SUPER AMMINISTRATORE' : session.role })
                ] }),
                notificationsOpen && _jsxs('div', { className: 'admin-notifications', children: [
                    _jsxs('header', { children: [_jsx('span', { children: 'NOTIFICHE' }), _jsx('button', { onClick: () => setNotificationsOpen(false), children: 'CHIUDI' })] }),
                    notifications.length ? notifications.map((item) => _jsxs(Link, { to: item.to, onClick: () => setNotificationsOpen(false), children: [
                        _jsx('span', { children: ({ INVENTORY: 'SCORTE', SUPPORT: 'ASSISTENZA', RETURN: 'RESO' }[item.type] || item.type) }), _jsx('strong', { children: item.title }), _jsx('small', { children: item.body })
                    ] }, item.id)) : _jsx('p', { children: 'NESSUNA NOTIFICA ATTIVA' })
                ] })
            ] }),
            _jsx('main', { className: 'admin-content', children: _jsx(Outlet, {}) })
        ] })
    ] });
}
