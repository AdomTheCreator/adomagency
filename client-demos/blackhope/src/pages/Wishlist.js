import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { useWishlist } from '../store/WishlistContext.js';
import { useAuth } from '../store/AuthContext.js';
export default function Wishlist() {
    const { items } = useWishlist();
    const { user } = useAuth();
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: "Wishlist", description: "Your BLACKHOPE wishlist.", path: "/wishlist" }), _jsxs("section", { className: "wishlist-page", children: [_jsxs("div", { className: "wishlist-page__head", children: [_jsx("p", { className: "eyebrow", children: user ? `SAVED FOR ${user.firstName.toUpperCase()}` : 'WISHLIST' }), _jsx("h1", { children: "WISHLIST" }), _jsxs("span", { children: [items.length, items.length === 1 ? ' ITEM' : ' ITEMS'] })] }), items.length ? _jsx(ProductGrid, { products: items }) : _jsxs("div", { className: "wishlist-empty", children: [_jsx("p", { children: "YOUR WISHLIST IS EMPTY." }), _jsx("span", { children: "Save pieces to return to them later." }), _jsx(Link, { to: "/new", className: "button button--black", children: "EXPLORE NEW ARRIVALS" })] })] })] });
}
