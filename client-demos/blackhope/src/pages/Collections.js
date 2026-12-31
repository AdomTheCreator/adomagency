import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { adminService } from '../services/admin/AdminService.js';
import { Seo } from '../components/Seo.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';
export default function Collections() {
    const collections = adminService.getCollections().filter((collection) => collection.visible);
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: "Collections", description: "BLACKHOPE collections \u2014 studies in clothing, footwear, proportion and movement.", path: "/collections" }), _jsx("section", { className: "page-title", children: _jsx("h1", { children: "COLLECTIONS" }) }), _jsx("div", { className: "collections-grid", children: collections.map((collection) => _jsxs(Link, { to: `/collections/${collection.slug}`, className: "collection-tile", children: [_jsx(ResponsiveImage, { src: collection.image, alt: collection.title, width: "1200", height: "900" }), _jsxs("div", { children: [_jsx("span", { children: collection.title }), _jsx("small", { children: collection.subtitle })] })] }, collection.slug)) })] });
}
