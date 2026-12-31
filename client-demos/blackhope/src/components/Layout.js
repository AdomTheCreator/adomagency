import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from './Header.js';
import { Footer } from './Footer.js';
import { MobileMenu } from './MobileMenu.js';
import { SearchOverlay } from './SearchOverlay.js';
import { CartDrawer } from './CartDrawer.js';
import { CookieConsent } from './CookieConsent.js';
export function Layout() {
    const { pathname } = useLocation();
    useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [pathname]);
    return _jsxs("div", { className: "site-shell", children: [_jsx(Header, {}), _jsx("main", { children: _jsx(Outlet, {}) }), _jsx(Footer, {}), _jsx(MobileMenu, {}), _jsx(SearchOverlay, {}), _jsx(CartDrawer, {}), _jsx(CookieConsent, {})] });
}
