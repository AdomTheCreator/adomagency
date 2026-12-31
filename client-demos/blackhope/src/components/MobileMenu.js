import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OverlayPanel } from './OverlayPanel.js';
import { useUI } from '../store/UIContext.js';
import { useWishlist } from '../store/WishlistContext.js';
import { useAuth } from '../store/AuthContext.js';
import { megaMenus } from '../data/navigation.js';
function MobileSubmenu({ section, onNavigate }) {
    const groups = megaMenus[section];
    return _jsx("div", { className: "mobile-nav__sub", children: groups.flatMap((group) => group.items.map(([label, href], index) => _jsx(Link, { to: href, onClick: onNavigate, children: label }, `${group.title}-${href}-${index}`))) });
}
export function MobileMenu() {
    const { overlay, close, open } = useUI();
    const { count } = useWishlist();
    const { user } = useAuth();
    const [section, setSection] = useState(null);
    useEffect(() => { if (overlay !== 'menu') setSection(null); }, [overlay]);
    const navigate = () => { setSection(null); close(); };
    return _jsxs(OverlayPanel, { open: overlay === 'menu', onClose: close, side: "left", label: "Navigation", className: "mobile-menu", children: [_jsxs("div", { className: "overlay-head", children: [_jsx("button", { className: "wordmark wordmark--small", onClick: navigate, children: "BLACKHOPE" }), _jsx("button", { className: "close-button", onClick: close, "aria-label": "Close menu", children: "CLOSE" })] }), _jsxs("nav", { className: "mobile-nav", "aria-label": "Mobile navigation", children: [_jsx(Link, { to: "/new", onClick: navigate, children: "NEW" }), ['MEN', 'WOMEN', 'FOOTWEAR'].map((key) => _jsxs("div", { className: "mobile-nav__group", children: [_jsxs("button", { "aria-expanded": section === key, onClick: () => setSection(section === key ? null : key), children: [key, _jsx("span", { children: section === key ? '−' : '+' })] }), section === key && _jsx(MobileSubmenu, { section: key, onNavigate: navigate })] }, key)), _jsx(Link, { to: "/collections", onClick: navigate, children: "COLLECTIONS" })] }), _jsxs("div", { className: "mobile-menu__utility mobile-menu__utility--icons", children: [_jsxs("button", { onClick: () => { close(); open('search'); }, children: [_jsx("img", { src: "./icons/search.svg", alt: "", width: "16", height: "16" }), _jsx("span", { children: "SEARCH" })] }), _jsxs(Link, { to: "/wishlist", onClick: navigate, children: [_jsx("img", { src: "./icons/heart.svg", alt: "", width: "16", height: "16" }), _jsxs("span", { children: ["WISHLIST", count ? ` (${count})` : ''] })] }), _jsxs(Link, { to: "/account", onClick: navigate, children: [_jsx("img", { src: "./icons/person.svg", alt: "", width: "16", height: "16" }), _jsx("span", { children: user ? user.firstName.toUpperCase() : 'ACCOUNT' })] })] })] });
}
