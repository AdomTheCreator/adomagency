import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navigation } from '../data/navigation.js';
import { useCart } from '../store/CartContext.js';
import { useUI } from '../store/UIContext.js';
import { useWishlist } from '../store/WishlistContext.js';
import { useAuth } from '../store/AuthContext.js';
import { MegaMenu } from './MegaMenu.js';

const Icon = ({ src, alt = '' }) => _jsx("img", { src, alt, width: "16", height: "16", "aria-hidden": alt ? undefined : "true" });

export function Header() {
    const { pathname } = useLocation();
    const { count } = useCart();
    const { count: wishlistCount } = useWishlist();
    const { user } = useAuth();
    const { open } = useUI();
    const [mega, setMega] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const onHome = pathname === '/';
    useEffect(() => { setMega(null); }, [pathname]);
    useEffect(() => {
        const updateHeader = () => setScrolled(window.scrollY > 28);
        updateHeader();
        window.addEventListener('scroll', updateHeader, { passive: true });
        return () => window.removeEventListener('scroll', updateHeader);
    }, [pathname]);
    const transparentHome = onHome && !scrolled && !mega;
    return _jsxs(_Fragment, { children: [_jsxs("header", { className: `header ${transparentHome ? 'header--transparent header--home-overlay' : 'header--solid'}`, children: [
        _jsx("button", { className: "header__mobile-menu", onClick: () => open('menu'), "aria-label": "Open menu", children: "MENU" }),
        _jsx("nav", { className: "header__nav", "aria-label": "Primary navigation", children: navigation.map((item) => {
            const isMega = ['MEN', 'WOMEN', 'FOOTWEAR'].includes(item.label);
            return _jsx(Link, { to: item.href, onMouseEnter: () => isMega ? setMega(item.label) : setMega(null), children: item.label }, item.label);
        }) }),
        _jsx(Link, { to: "/", className: "wordmark", "aria-label": "BLACKHOPE home", children: "BLACKHOPE" }),
        _jsxs("div", { className: "header__utility header__utility--icons", children: [
            _jsx("button", { className: "header-icon-button", onClick: () => open('search'), "aria-label": "Search", title: "Search", children: _jsx(Icon, { src: "./icons/search.svg" }) }),
            _jsxs(Link, { to: "/wishlist", className: "header-icon-button", "aria-label": `Wishlist${wishlistCount ? `, ${wishlistCount} items` : ''}`, title: "Wishlist", children: [_jsx(Icon, { src: "./icons/heart.svg" }), wishlistCount > 0 && _jsx("span", { className: "header-icon-badge", children: wishlistCount })] }),
            _jsxs(Link, { to: "/account", className: `header-icon-button header-icon-button--account${user ? ' is-authenticated' : ''}`, "aria-label": user ? `Account, signed in as ${user.firstName}` : 'Account', title: "Account", children: [_jsx(Icon, { src: "./icons/person.svg" }), user && _jsx("span", { className: "header-account-dot", "aria-hidden": "true" })] }),
            _jsxs("button", { className: "header-icon-button", onClick: () => open('cart'), "aria-label": `Bag${count ? `, ${count} items` : ''}`, title: "Bag", children: [_jsx(Icon, { src: "./icons/bag.svg" }), count > 0 && _jsx("span", { className: "header-icon-badge", children: count })] })
        ] }),
        _jsxs("div", { className: "header__mobile-actions", children: [
            _jsx("button", { className: "header__mobile-search header-icon-button", onClick: () => open('search'), "aria-label": "Search", children: _jsx(Icon, { src: "./icons/search.svg" }) }),
            _jsxs("button", { className: "header__mobile-bag header-icon-button", onClick: () => open('cart'), "aria-label": `Bag${count ? `, ${count} items` : ''}`, children: [_jsx(Icon, { src: "./icons/bag.svg" }), count > 0 && _jsx("span", { className: "header-icon-badge", children: count })] })
        ] })
    ] }), _jsx(MegaMenu, { active: mega, onClose: () => setMega(null) })] });
}
